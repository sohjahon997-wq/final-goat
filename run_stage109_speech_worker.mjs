import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { handleRequest } from '../serverless/stage109-azure-speech-token/worker.mjs';

let calls = [];
let rateLimitCalls = 0;
let allowRate = true;
let turnstile = { success: true, hostname: 'app.example' };
let azureOk = true;
const originalFetch = globalThis.fetch;
const guardianCode = 'guardian-approval-code-109';
const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(guardianCode));
const guardianHash = Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2, '0')).join('');
globalThis.fetch = async (url, options = {}) => {
  calls.push({ url: String(url), options });
  if (String(url).includes('siteverify')) return new Response(JSON.stringify(turnstile), { status: 200, headers: { 'content-type': 'application/json' } });
  if (String(url).includes('/sts/v1.0/issueToken')) return new Response(azureOk ? 'temporary-azure-speech-token-that-is-not-a-secret-key' : 'denied', { status: azureOk ? 200 : 403 });
  throw new Error('Unexpected outbound request: ' + url);
};
const env = () => ({
  ENABLE_AZURE_SPEECH: 'true',
  ALLOWED_ORIGINS: 'https://app.example',
  TURNSTILE_HOSTNAMES: 'app.example',
  AZURE_SPEECH_KEY: 'azure-secret-key-not-for-client',
  AZURE_SPEECH_REGION: 'eastus',
  TURNSTILE_SECRET_KEY: 'turnstile-secret-not-for-client',
  GUARDIAN_APPROVAL_CODE_SHA256: guardianHash,
  SPEECH_RATE_LIMITER: { limit: async () => { rateLimitCalls++; return { success: allowRate }; } }
});
const baseBody = () => ({ locale: 'en-GB', turnstileToken: 'turnstile-pass-token', guardianApprovalCode: guardianCode, purpose: 'speaking-transcription-and-pronunciation' });
function req(body, options = {}) {
  const headers = new Headers({ Origin: options.origin || 'https://app.example', 'Content-Type': options.contentType || 'application/json', 'CF-Connecting-IP': options.ip || '203.0.113.10' });
  return new Request('https://speech-gateway.example/speech/token', { method: options.method || 'POST', headers, body: options.rawBody ?? (body == null ? undefined : JSON.stringify(body)) });
}
let passed = 0;
async function test(name, fn) { await fn(); passed++; console.log('PASS · ' + name); }

try {
  await test('preflight accepts only configured exact origin and advertises no wildcard', async () => {
    const response = await handleRequest(req(null, { method: 'OPTIONS' }), env());
    assert.equal(response.status, 204);
    assert.equal(response.headers.get('access-control-allow-origin'), 'https://app.example');
    assert.notEqual(response.headers.get('access-control-allow-origin'), '*');
  });
  await test('default disabled gateway fails closed without contacting Azure', async () => {
    const count = calls.length;
    const response = await handleRequest(req(baseBody()), { ...env(), ENABLE_AZURE_SPEECH: 'false' });
    assert.equal(response.status, 503);
    assert.equal(calls.length, count);
  });
  await test('rejects unlisted browser Origin', async () => {
    const response = await handleRequest(req(baseBody(), { origin: 'https://evil.example' }), env());
    assert.equal(response.status, 403);
  });
  await test('rejects insecure HTTP origins even if listed', async () => {
    const response = await handleRequest(req(baseBody(), { origin: 'http://app.example' }), { ...env(), ALLOWED_ORIGINS: 'http://app.example' });
    assert.equal(response.status, 403);
  });
  await test('rejects wrong HTTP method', async () => {
    const response = await handleRequest(req(null, { method: 'GET' }), env());
    assert.equal(response.status, 405);
  });
  await test('rejects non-JSON payloads', async () => {
    const response = await handleRequest(req('not json', { contentType: 'text/plain' }), env());
    assert.equal(response.status, 415);
  });
  await test('rejects oversized request bodies before parsing', async () => {
    const response = await handleRequest(req(null, { rawBody: JSON.stringify({ padding: 'x'.repeat(5000) }) }), env());
    assert.equal(response.status, 413);
  });
  await test('rejects invalid JSON', async () => {
    const response = await handleRequest(req(null, { rawBody: '{bad' }), env());
    assert.equal(response.status, 400);
  });
  await test('rejects unsupported locale', async () => {
    const body = baseBody(); body.locale = 'fr-FR';
    const response = await handleRequest(req(body), env());
    assert.equal(response.status, 400);
  });
  await test('rejects unknown keys including attempts to upload audio or student identifiers', async () => {
    const body = { ...baseBody(), audioBase64: 'AAAA', studentId: 'private' };
    const response = await handleRequest(req(body), env());
    assert.equal(response.status, 400);
  });
  await test('rate-limits before verifying guardian code to reduce online guessing', async () => {
    const before = rateLimitCalls;
    const body = baseBody(); body.guardianApprovalCode = 'not-the-guardian-code';
    const response = await handleRequest(req(body), env());
    assert.equal(response.status, 403);
    assert.equal(rateLimitCalls, before + 1);
  });
  await test('fails closed if rate-limit binding is unavailable or throttles', async () => {
    allowRate = false;
    const response = await handleRequest(req(baseBody()), env());
    allowRate = true;
    assert.equal(response.status, 429);
  });
  await test('verifies Turnstile and exact hostname before contacting Azure', async () => {
    turnstile = { success: false, hostname: 'app.example' };
    let before = calls.filter(x => x.url.includes('/sts/v1.0/issueToken')).length;
    const response = await handleRequest(req(baseBody()), env());
    turnstile = { success: true, hostname: 'wrong.example' };
    const response2 = await handleRequest(req(baseBody()), env());
    assert.equal(response.status, 403);
    assert.equal(response2.status, 403);
    assert.equal(calls.filter(x => x.url.includes('/sts/v1.0/issueToken')).length, before);
    turnstile = { success: true, hostname: 'app.example' };
  });
  await test('issues only short-lived token and never returns the subscription key', async () => {
    const response = await handleRequest(req(baseBody()), env());
    const data = await response.json();
    assert.equal(response.status, 200);
    assert.equal(data.region, 'eastus');
    assert.equal(data.expiresInSeconds, 540);
    assert.match(data.token, /^temporary-azure/);
    assert.ok(response.headers.get('cache-control').includes('no-store'));
    assert.ok(!JSON.stringify(data).includes('azure-secret-key-not-for-client'));
  });
  await test('Azure subscription key is sent only in provider authorization header', async () => {
    const call = calls.find(x => x.url.includes('/sts/v1.0/issueToken'));
    assert.ok(call);
    assert.equal(call.options.headers['Ocp-Apim-Subscription-Key'], 'azure-secret-key-not-for-client');
    assert.ok(!String(call.options.body || '').includes('azure-secret-key-not-for-client'));
    assert.ok(!call.url.includes('azure-secret-key-not-for-client'));
  });
  await test('provider failure returns generic error without exposing provider response text', async () => {
    azureOk = false;
    const response = await handleRequest(req(baseBody()), env());
    const text = await response.text();
    azureOk = true;
    assert.equal(response.status, 502);
    assert.ok(!text.includes('denied'));
    assert.ok(!text.includes('azure-secret-key-not-for-client'));
  });
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
  fs.mkdirSync(path.join(root, 'docs'), { recursive: true });
  fs.writeFileSync(path.join(root, 'docs/STAGE109_WORKER_QA.json'), JSON.stringify({ release: '109.0.0-speaking-performance-intelligence', suite: 'Stage109 Worker fail-closed security tests', passed, failed: 0, total: passed, limitations: 'Azure and Turnstile endpoints are mocked; this is not live deployment acceptance.' }, null, 2) + '\n');
  console.log(`\nSTAGE 109 WORKER: ${passed}/${passed} PASS`);
} finally {
  globalThis.fetch = originalFetch;
}
