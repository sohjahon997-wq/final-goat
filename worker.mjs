/* Stage 109 Azure Speech short-lived token broker.
 * No audio or transcript is accepted by this Worker. It only issues a short-lived
 * Azure token after exact-origin, Turnstile, rate-limit and guardian approval checks.
 * Disabled by default. Never add secrets to this file or the public repository.
 */
const JSON_HEADERS = {
  'content-type': 'application/json; charset=utf-8',
  'cache-control': 'no-store, private, max-age=0',
  'pragma': 'no-cache',
  'x-content-type-options': 'nosniff',
  'referrer-policy': 'no-referrer',
  'permissions-policy': 'camera=(), microphone=(), geolocation=()'
};
const LOCALES = new Set(['en-GB', 'en-US']);
const MAX_BODY_BYTES = 4096;

function json(data, status = 200, headers = {}) {
  return new Response(JSON.stringify(data), { status, headers: { ...JSON_HEADERS, ...headers } });
}
function origins(env) {
  return String(env.ALLOWED_ORIGINS || '').split(/[;,]/).map(x => x.trim()).filter(Boolean);
}
function originAllowed(request, env) {
  const origin = request.headers.get('Origin') || '';
  let secure = false;
  try { secure = new URL(origin).protocol === 'https:'; } catch (_) {}
  return secure && origins(env).includes(origin) ? origin : null;
}
function cors(origin) {
  return {
    'access-control-allow-origin': origin,
    'access-control-allow-methods': 'POST, OPTIONS',
    'access-control-allow-headers': 'content-type',
    'access-control-max-age': '600',
    'vary': 'Origin'
  };
}
function constantTimeEqual(a, b) {
  const left = new TextEncoder().encode(String(a));
  const right = new TextEncoder().encode(String(b));
  let diff = left.length ^ right.length;
  const size = Math.max(left.length, right.length);
  for (let i = 0; i < size; i++) diff |= (left[i] || 0) ^ (right[i] || 0);
  return diff === 0;
}
async function sha256Hex(value) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(String(value)));
  return Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2, '0')).join('');
}
async function verifyGuardianApproval(code, env) {
  if (!code || String(code).length < 16 || String(code).length > 256) return false;
  const expected = String(env.GUARDIAN_APPROVAL_CODE_SHA256 || '').toLowerCase();
  if (!/^[a-f0-9]{64}$/.test(expected)) return false;
  return constantTimeEqual(await sha256Hex(code), expected);
}
async function verifyTurnstile(token, request, env) {
  if (!env.TURNSTILE_SECRET_KEY || !token) return false;
  const form = new URLSearchParams();
  form.set('secret', env.TURNSTILE_SECRET_KEY);
  form.set('response', String(token));
  const ip = request.headers.get('CF-Connecting-IP');
  if (ip) form.set('remoteip', ip);
  try {
    const response = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: form.toString()
    });
    if (!response.ok) return false;
    const result = await response.json();
    const expectedHostnames = String(env.TURNSTILE_HOSTNAMES || '').split(/[;,]/).map(x => x.trim()).filter(Boolean);
    return result.success === true && expectedHostnames.includes(String(result.hostname || ''));
  } catch (_) { return false; }
}
async function rateLimit(request, env) {
  if (!env.SPEECH_RATE_LIMITER || typeof env.SPEECH_RATE_LIMITER.limit !== 'function') return false;
  const ip = request.headers.get('CF-Connecting-IP');
  if (!ip) return false;
  try {
    const result = await env.SPEECH_RATE_LIMITER.limit({ key: ip });
    return result?.success === true;
  } catch (_) { return false; }
}

export async function handleRequest(request, env = {}) {
  const url = new URL(request.url);
  if (url.pathname !== '/speech/token') return json({ ok: false, message: 'Not found' }, 404);
  const origin = originAllowed(request, env);
  if (!origin) return json({ ok: false, message: 'Origin not allowed' }, 403);
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: { ...cors(origin), ...JSON_HEADERS } });
  if (request.method !== 'POST') return json({ ok: false, message: 'Method not allowed' }, 405, cors(origin));
  if (String(env.ENABLE_AZURE_SPEECH || 'false').toLowerCase() !== 'true') return json({ ok: false, message: 'Speech analysis is not enabled by the project owner.' }, 503, cors(origin));
  if (!env.AZURE_SPEECH_KEY || !env.AZURE_SPEECH_REGION || !env.TURNSTILE_SECRET_KEY || !env.GUARDIAN_APPROVAL_CODE_SHA256) return json({ ok: false, message: 'Speech gateway is not fully configured.' }, 503, cors(origin));
  const contentType = request.headers.get('Content-Type') || '';
  if (!contentType.toLowerCase().includes('application/json')) return json({ ok: false, message: 'JSON body required.' }, 415, cors(origin));
  const contentLength = Number(request.headers.get('Content-Length') || 0);
  if (contentLength > MAX_BODY_BYTES) return json({ ok: false, message: 'Request too large.' }, 413, cors(origin));
  let body;
  try {
    const raw = await request.text();
    if (new TextEncoder().encode(raw).length > MAX_BODY_BYTES) return json({ ok: false, message: 'Request too large.' }, 413, cors(origin));
    body = JSON.parse(raw);
  } catch (_) { return json({ ok: false, message: 'Invalid JSON.' }, 400, cors(origin)); }
  if (!LOCALES.has(body?.locale) || body?.purpose !== 'speaking-transcription-and-pronunciation') return json({ ok: false, message: 'Unsupported request.' }, 400, cors(origin));
  // Do not accept audio, transcript, student identifiers or arbitrary metadata.
  const allowedKeys = new Set(['locale', 'purpose', 'turnstileToken', 'guardianApprovalCode']);
  if (Object.keys(body || {}).some(key => !allowedKeys.has(key))) return json({ ok: false, message: 'Unexpected request fields.' }, 400, cors(origin));
  // Rate-limit before checking the shared guardian approval secret to reduce online guessing.
  if (!await rateLimit(request, env)) return json({ ok: false, message: 'Rate limit reached or rate limiter unavailable.' }, 429, cors(origin));
  if (!await verifyGuardianApproval(body.guardianApprovalCode, env)) return json({ ok: false, message: 'Guardian approval could not be verified.' }, 403, cors(origin));
  if (!await verifyTurnstile(body.turnstileToken, request, env)) return json({ ok: false, message: 'Security verification failed.' }, 403, cors(origin));

  const region = String(env.AZURE_SPEECH_REGION).toLowerCase();
  if (!/^[a-z0-9-]{2,32}$/.test(region)) return json({ ok: false, message: 'Speech region configuration is invalid.' }, 503, cors(origin));
  try {
    const azure = await fetch(`https://${region}.api.cognitive.microsoft.com/sts/v1.0/issueToken`, {
      method: 'POST', headers: { 'Ocp-Apim-Subscription-Key': env.AZURE_SPEECH_KEY }
    });
    if (!azure.ok) return json({ ok: false, message: 'Speech provider token issuance failed.' }, 502, cors(origin));
    const token = await azure.text();
    if (!token || token.length < 20 || token.length > 8192) return json({ ok: false, message: 'Speech provider returned an invalid token.' }, 502, cors(origin));
    return json({ token, region, expiresInSeconds: 540 }, 200, cors(origin));
  } catch (_) {
    return json({ ok: false, message: 'Speech provider is temporarily unavailable.' }, 502, cors(origin));
  }
}

export default { fetch: handleRequest };
