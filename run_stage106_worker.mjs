import assert from 'node:assert/strict';
import { mkdirSync, writeFileSync } from 'node:fs';
import { handleRequest } from '../serverless/cloudflare-worker/worker.mjs';

const ORIGIN = 'https://boost.example';
const API_KEY = 'server-only-test-key-do-not-leak';
const SECRET = 'turnstile-server-secret-test-only';
const MODEL = 'gpt-6.2-astra';
const checks = [];
function check(name, fn) {
  return Promise.resolve().then(fn).then(() => checks.push({ name, pass: true })).catch(error => {
    checks.push({ name, pass: false, detail: String(error?.stack || error).slice(0, 700) });
  });
}
function env(overrides = {}) {
  return {
    ALLOWED_ORIGINS: ORIGIN,
    TURNSTILE_HOSTNAMES: 'boost.example',
    OPENAI_API_KEY: API_KEY,
    OPENAI_MODEL: MODEL,
    TURNSTILE_SECRET: SECRET,
    AI_RATE_LIMITER: { limit: async () => ({ success: true }) },
    ...overrides
  };
}
function draft(task) {
  const base = task === 'task1'
    ? 'Overall, the share of households increased steadily across the period. By contrast, rural use remained nearly unchanged in the final year. The proportion reached approximately one third by 2020. These figures suggest a clear shift between the two groups.'
    : 'The issue has several dimensions, and I believe universities should provide a balanced approach. One important reason is that students need practical experience. A second consideration is that public funding is limited. For these reasons, a targeted policy would be more effective.';
  return base + ' ' + Array.from({ length: task === 'task1' ? 170 : 270 }, (_, i) => `support${i}`).join(' ');
}
function modelOutput(task, override = {}) {
  const text = draft(task);
  const keys = task === 'task1'
    ? ['task_achievement', 'coherence_cohesion', 'lexical_resource', 'grammatical_range_accuracy']
    : ['task_response', 'coherence_cohesion', 'lexical_resource', 'grammatical_range_accuracy'];
  const quotes = task === 'task1'
    ? ['Overall, the share of households increased steadily across the period.', 'By contrast, rural use remained nearly unchanged in the final year.', 'The proportion reached approximately one third by 2020.', 'These figures suggest a clear shift between the two groups.']
    : ['The issue has several dimensions, and I believe universities should provide a balanced approach.', 'One important reason is that students need practical experience.', 'A second consideration is that public funding is limited.', 'For these reasons, a targeted policy would be more effective.'];
  const criteria = {};
  keys.forEach((key, index) => {
    criteria[key] = {
      band: [6, 6.5, 6, 6.5][index],
      evidence_quote: quotes[index],
      reason: `This exact phrase provides relevant evidence for ${key} but does not demonstrate every descriptor feature.`,
      next_step: 'Develop this point with a more precise example.'
    };
  });
  return {
    task, criteria,
    summary: 'A measured practice review grounded in the submitted response.',
    priorities: ['Clarify the main point', 'Improve evidence', 'Review sentence control'],
    self_reported_confidence: 'medium',
    uncertainty_notes: ['The model cannot inspect an original visual not included in the request.'],
    ...override
  };
}
function fixtureFetch({ turnstile = true, openai = true, response = null, inspect = null } = {}) {
  globalThis.fetch = async (url, options = {}) => {
    const target = String(url);
    if (target.includes('/turnstile/v0/siteverify')) {
      const form = new URLSearchParams(options.body || '');
      assert.equal(form.get('secret'), SECRET, 'Turnstile secret must be sent only to Cloudflare verification');
      return new Response(JSON.stringify({ success: turnstile, hostname: 'boost.example' }), { status: 200, headers: { 'content-type': 'application/json' } });
    }
    if (target === 'https://api.openai.com/v1/responses') {
      const body = JSON.parse(options.body);
      inspect?.(body, options);
      if (!openai) return new Response('provider unavailable', { status: 503 });
      return new Response(JSON.stringify({ status: 'completed', output_text: JSON.stringify(response || modelOutput('task1')) }), { status: 200, headers: { 'content-type': 'application/json' } });
    }
    throw new Error(`Unexpected outbound request: ${target}`);
  };
}
function req(path, method = 'GET', body = undefined, origin = ORIGIN) {
  return new Request(`https://worker.example${path}`, {
    method,
    headers: { Origin: origin, ...(body === undefined ? {} : { 'Content-Type': 'application/json' }), 'CF-Connecting-IP': '203.0.113.10' },
    body: body === undefined ? undefined : typeof body === 'string' ? body : JSON.stringify(body)
  });
}
function payload(task = 'task1', changes = {}) {
  return {
    task,
    prompt: task === 'task1' ? 'Summarise the information shown in the chart.' : 'Discuss whether universities should prioritise practical experience.',
    draft: draft(task),
    visualType: task === 'task1' ? 'chart' : '',
    visualBrief: task === 'task1' ? 'Household share rose from 10% to 33% between 2000 and 2020.' : '',
    consent: true,
    turnstileToken: 'valid-turnstile-token',
    guardrails: { statistics: { wordCount: task === 'task1' ? 176 : 276, minimumMet: true }, counts: { warnings: 0 }, findings: [] },
    ...changes
  };
}
const baseFetch = globalThis.fetch;

await check('Health endpoint reports stateless API health without revealing secrets', async () => {
  const res = await handleRequest(req('/api/health'), env());
  const data = await res.json();
  assert.equal(res.status, 200);
  assert.equal(data.ok, true);
  assert.equal(data.configured, true);
  assert.equal(data.storage, 'stateless');
  assert.equal(JSON.stringify(data).includes(API_KEY), false);
});
await check('Unknown origin is rejected and receives no permissive CORS header', async () => {
  const res = await handleRequest(req('/api/health', 'GET', undefined, 'https://evil.example'), env());
  assert.equal(res.status, 403);
  assert.equal(res.headers.get('access-control-allow-origin'), null);
});
await check('OPTIONS preflight reflects only the configured exact origin', async () => {
  const res = await handleRequest(req('/api/assess', 'OPTIONS'), env());
  assert.equal(res.status, 204);
  assert.equal(res.headers.get('access-control-allow-origin'), ORIGIN);
  assert.equal(res.headers.get('access-control-allow-headers'), 'content-type');
});
await check('Unknown API route returns 404', async () => {
  const res = await handleRequest(req('/api/not-real'), env());
  assert.equal(res.status, 404);
});
await check('Missing rate-limit binding fails closed with 503', async () => {
  const res = await handleRequest(req('/api/assess', 'POST', payload()), env({ AI_RATE_LIMITER: null }));
  assert.equal(res.status, 503);
  assert.equal((await res.json()).error, 'service_not_configured');
});
await check('Rate-limit rejection returns 429 before provider calls', async () => {
  fixtureFetch();
  const res = await handleRequest(req('/api/assess', 'POST', payload()), env({ AI_RATE_LIMITER: { limit: async () => ({ success: false }) } }));
  assert.equal(res.status, 429);
  assert.equal((await res.json()).error, 'rate_limited');
});
await check('Missing server secret fails closed without exposing configuration', async () => {
  fixtureFetch();
  const res = await handleRequest(req('/api/assess', 'POST', payload()), env({ OPENAI_API_KEY: '' }));
  assert.equal(res.status, 503);
  const data = await res.json();
  assert.equal(data.error, 'service_not_configured');
  assert.equal(JSON.stringify(data).includes(API_KEY), false);
});
await check('Malformed JSON is rejected', async () => {
  const res = await handleRequest(req('/api/assess', 'POST', '{bad json'), env());
  assert.equal(res.status, 400);
  assert.equal((await res.json()).error, 'invalid_json');
});
await check('Non-JSON request content type is rejected', async () => {
  const request = new Request('https://worker.example/api/assess', { method: 'POST', headers: { Origin: ORIGIN, 'Content-Type': 'text/plain' }, body: 'x' });
  const res = await handleRequest(request, env());
  assert.equal(res.status, 415);
});
await check('Explicit learner consent is mandatory', async () => {
  const res = await handleRequest(req('/api/assess', 'POST', payload('task1', { consent: false })), env());
  assert.equal(res.status, 400);
  assert.equal((await res.json()).error, 'explicit_consent_required');
});
await check('Missing Turnstile token is rejected', async () => {
  const body = payload(); delete body.turnstileToken;
  const res = await handleRequest(req('/api/assess', 'POST', body), env());
  assert.equal(res.status, 400);
  assert.equal((await res.json()).error, 'challenge_required');
});
await check('Turnstile hostname mismatch fails closed', async () => {
  globalThis.fetch = async url => String(url).includes('siteverify')
    ? new Response(JSON.stringify({ success: true, hostname: 'evil.example' }), { status: 200 })
    : new Response('{}', { status: 200 });
  const res = await handleRequest(req('/api/assess', 'POST', payload()), env());
  assert.equal(res.status, 403);
  assert.equal((await res.json()).error, 'challenge_failed');
});
await check('Failed Turnstile challenge blocks model call', async () => {
  fixtureFetch({ turnstile: false });
  const res = await handleRequest(req('/api/assess', 'POST', payload()), env());
  assert.equal(res.status, 403);
  assert.equal((await res.json()).error, 'challenge_failed');
});
await check('Oversized prompt is rejected before provider call', async () => {
  const res = await handleRequest(req('/api/assess', 'POST', payload('task2', { prompt: 'x'.repeat(3501) })), env());
  assert.equal(res.status, 400);
  assert.equal((await res.json()).error, 'invalid_prompt');
});
await check('Task 1 uses strict task-specific four-criterion schema and provider store=false', async () => {
  let sent = null;
  fixtureFetch({ response: modelOutput('task1'), inspect: body => { sent = body; } });
  const res = await handleRequest(req('/api/assess', 'POST', payload()), env());
  const data = await res.json();
  assert.equal(res.status, 200);
  assert.equal(sent.store, false);
  assert.equal(sent.model, MODEL);
  assert.equal(sent.text.format.type, 'json_schema');
  assert.equal(sent.text.format.strict, true);
  const keys = Object.keys(sent.text.format.schema.properties.criteria.properties);
  assert.deepEqual(keys, ['task_achievement', 'coherence_cohesion', 'lexical_resource', 'grammatical_range_accuracy']);
  assert.equal('task_response' in sent.text.format.schema.properties.criteria.properties, false);
  assert.equal(data.assessment.task_mean, 6.25);
  assert.equal(data.calibration.evidence_integrity.passed, 4);
  assert.equal(data.calibration.benchmark_status, 'reference-anchors-only-not-statistically-calibrated');
  assert.equal(data.calibration.score_adjustment, 0);
  assert.equal(data.privacy.appServerStoresDraft, false);
  assert.equal(JSON.stringify(data).includes(draft('task1')), false);
  assert.equal(JSON.stringify(data).includes(API_KEY), false);
});
await check('Task 2 schema uses Task Response rather than Task Achievement', async () => {
  let sent = null;
  fixtureFetch({ response: modelOutput('task2'), inspect: body => { sent = body; } });
  const res = await handleRequest(req('/api/assess', 'POST', payload('task2')), env());
  const data = await res.json();
  assert.equal(res.status, 200);
  const keys = Object.keys(sent.text.format.schema.properties.criteria.properties);
  assert.deepEqual(keys, ['task_response', 'coherence_cohesion', 'lexical_resource', 'grammatical_range_accuracy']);
  assert.equal(data.assessment.task, 'task2');
  assert.equal(data.calibration.benchmark_anchor_ids.includes('sample-task2-band5-5'), true);
});
await check('AI-invented quote is rejected and no score is returned', async () => {
  const bad = modelOutput('task1');
  bad.criteria.task_achievement.evidence_quote = 'This sentence never existed in the draft.';
  fixtureFetch({ response: bad });
  const res = await handleRequest(req('/api/assess', 'POST', payload()), env());
  assert.equal(res.status, 502);
  assert.equal((await res.json()).error, 'model_evidence_not_in_draft');
});
await check('Invalid half-band value is rejected', async () => {
  const bad = modelOutput('task1'); bad.criteria.lexical_resource.band = 6.3;
  fixtureFetch({ response: bad });
  const res = await handleRequest(req('/api/assess', 'POST', payload()), env());
  assert.equal(res.status, 502);
  assert.equal((await res.json()).error, 'model_band_invalid');
});
await check('AI-supplied overall band and unknown schema properties are rejected defensively', async () => {
  const bad = modelOutput('task1'); bad.overall_band = 7.5;
  fixtureFetch({ response: bad });
  const res = await handleRequest(req('/api/assess', 'POST', payload()), env());
  assert.equal(res.status, 502);
  assert.equal((await res.json()).error, 'model_schema_invalid');
});
await check('Server recomputes minimum-word uncertainty rather than trusting client-supplied statistics', async () => {
  const short = 'Overall, the trend increased. Rural use remained stable. These figures show a contrast. A final comparison is possible.';
  const bad = modelOutput('task1');
  bad.criteria.task_achievement.evidence_quote = 'Overall, the trend increased.';
  bad.criteria.coherence_cohesion.evidence_quote = 'Rural use remained stable.';
  bad.criteria.lexical_resource.evidence_quote = 'These figures show a contrast.';
  bad.criteria.grammatical_range_accuracy.evidence_quote = 'A final comparison is possible.';
  fixtureFetch({ response: bad });
  const body = payload('task1', { draft: short, guardrails: { statistics: { wordCount: 250, minimumMet: true }, counts: { warnings: 0 }, findings: [] } });
  const res = await handleRequest(req('/api/assess', 'POST', body), env());
  const data = await res.json();
  assert.equal(res.status, 200);
  assert.equal(data.assessment.verified_word_count, (short.match(/[A-Za-z0-9]+(?:['’][A-Za-z0-9]+)*(?:-[A-Za-z0-9]+)*/g) || []).length);
  assert.equal(data.assessment.minimum_word_count_met, false);
  assert.equal(data.calibration.uncertainty_flags.some(x => x.includes('below the task minimum')), true);
});
await check('Incomplete criterion explanation is rejected', async () => {
  const bad = modelOutput('task1'); bad.criteria.coherence_cohesion.reason = 'ok';
  fixtureFetch({ response: bad });
  const res = await handleRequest(req('/api/assess', 'POST', payload()), env());
  assert.equal(res.status, 502);
  assert.equal((await res.json()).error, 'model_explanation_incomplete');
});
await check('Provider failure returns a generic safe error', async () => {
  fixtureFetch({ openai: false });
  const res = await handleRequest(req('/api/assess', 'POST', payload()), env());
  assert.equal(res.status, 502);
  const data = await res.json();
  assert.equal(data.error, 'ai_provider_error');
  assert.equal(JSON.stringify(data).includes(draft('task1')), false);
});
await check('Uncertainty is marked heuristic and missing visual brief is not converted into a band deduction', async () => {
  fixtureFetch({ response: modelOutput('task1') });
  const res = await handleRequest(req('/api/assess', 'POST', payload('task1', { visualBrief: '', guardrails: { statistics: { wordCount: 176, minimumMet: true }, counts: { warnings: 0 }, findings: [] } })), env());
  const data = await res.json();
  assert.equal(res.status, 200);
  assert.equal(data.calibration.uncertainty_index >= 25, true);
  assert.equal(data.calibration.score_adjustment, 0);
  assert.equal(data.calibration.confidence_label, 'medium');
  assert.equal(data.calibration.note.includes('not statistically calibrated'), true);
});

// Ensure tests do not leak or leave their mock in a shared process context.
globalThis.fetch = baseFetch;
const failed = checks.filter(x => !x.pass);
const report = { suite: 'Stage106 Cloudflare Worker security, schema, evidence and calibration unit tests', passed: checks.length - failed.length, failed: failed.length, total: checks.length, checks };
mkdirSync(new URL('../docs/', import.meta.url), { recursive: true });
writeFileSync(new URL('../docs/STAGE106_WORKER_QA.json', import.meta.url), JSON.stringify(report, null, 2) + '\n');
console.log(JSON.stringify(report, null, 2));
if (failed.length) process.exit(1);
