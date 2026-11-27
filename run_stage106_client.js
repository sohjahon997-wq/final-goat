const fs = require('fs');
const vm = require('vm');
const path = require('path');
const assert = require('assert');
const ROOT = path.resolve(__dirname, '..');
const source = fs.readFileSync(path.join(ROOT, 'assets/js/stages/stage106-ai-writing-scoring.js'), 'utf8');
const config = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/stage106-ai-writing-scoring.json'), 'utf8'));
const rubric = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/stage106-writing-rubric-map.json'), 'utf8'));
const checks = [];
function ck(name, fn) { try { fn(); checks.push({ name, pass: true }); } catch (e) { checks.push({ name, pass: false, detail: String(e.stack || e).slice(0, 600) }); } }
const listeners = {};
const outbound = [];
const doc = {
  head: { appendChild() {} },
  addEventListener(name, fn) { listeners[name] = fn; },
  querySelector() { return null; },
  createElement(tag) { return { tagName: tag, setAttribute() {}, appendChild() {} }; }
};
const state = {};
const window = {
  __IELTS_BOOST_CORE__: {
    getStateSnapshot: () => state,
    updateState: fn => fn(state)
  },
  IELTSBoostStage87WritingAssessment: { validate: () => ({ valid: true }), save: () => ({ ok: true }) },
  IELTSBoostStage105WritingGuardrails: { analyse: () => ({ status: 'ok', counts: { blockers: 0, warnings: 0 }, statistics: { wordCount: 160, minimumMet: true }, findings: [] }) },
  IELTSBoostStage86WritingStudio: { getContext: () => ({ day: 5, task: 'task1', draft: 'draft' }) },
  URL, AbortController,
  setTimeout: () => 1,
  clearTimeout() {},
  fetch: async (url, options = {}) => {
    outbound.push({ url: String(url), method: options.method || 'GET' });
    if (String(url).includes('stage106-ai-writing-scoring.json')) return { ok: true, status: 200, json: async () => config };
    if (String(url).includes('stage106-writing-rubric-map.json')) return { ok: true, status: 200, json: async () => rubric };
    throw new Error('Unexpected external request from initialisation: ' + url);
  }
};
const context = vm.createContext({ window, document: doc, URL, AbortController, console, setTimeout: () => 1, clearTimeout() {}, fetch: window.fetch, Date, Math, JSON, String, Number, Boolean, Array, Object, Promise, RegExp, Error });
vm.runInContext(source, context, { filename: 'stage106-ai-writing-scoring.js' });

(async () => {
  let info;
  try { info = await window.IELTSBoostStage106WritingScoring.init(); } catch (e) { checks.push({ name: 'Module initializes from its shipped configuration', pass: false, detail: String(e.stack || e) }); }
  ck('Module exposes the correct release and four criteria for both tasks', () => {
    assert.equal(info.ready, true); assert.equal(info.version, '106.0.0-calibrated-writing-ai-scoring');
    assert.equal(info.task1Criteria, 4); assert.equal(info.task2Criteria, 4);
    assert.equal(info.descriptorUpdate, 'May 2023'); assert.equal(info.rubricBandsPerCriterion, 10);
  });
  ck('May 2023 rubric map loads all ten band cues for the criterion reference UI', () => {
    assert.equal(info.descriptorUpdate, 'May 2023'); assert.equal(info.rubricBandsPerCriterion, 10);
    assert.match(window.IELTSBoostStage106WritingScoring.renderUI({ task: 'task1' }), /Band 9/);
    assert.match(window.IELTSBoostStage106WritingScoring.renderUI({ task: 'task1' }), /Band 0/);
  });
  ck('All four sample anchors are identified but not described as statistical calibration', () => {
    assert.equal(info.benchmarkAnchors, 4); assert.equal(info.benchmarkStatisticallyCalibrated, false);
  });
  ck('Privacy contract requires explicit consent and keeps keys off the client', () => {
    assert.equal(info.explicitConsent, true); assert.equal(info.apiKeyClientSide, false); assert.equal(info.serverStoresDraft, false);
  });
  ck('Serverless path remains disabled until endpoint and public Turnstile key are configured', () => {
    assert.equal(info.serverConfigured, false); assert.equal(info.serverlessEndpoint, false); assert.equal(info.turnstileSiteKeyConfigured, false);
  });
  const html = window.IELTSBoostStage106WritingScoring.renderUI({ task: 'task1', day: 5, draft: 'draft' });
  ck('Unconfigured UI explains deployment requirement and disables the AI action', () => {
    assert.match(html, /Server hali ulanmagan/); assert.match(html, /data-s106-action="assess" disabled/);
  });
  ck('UI explains the uploaded task-level benchmark limitation and local comparison', () => {
    assert.match(html, /umumiy task bandlari/); assert.match(html, /Taqqoslash faqat lokal qurilmada saqlanadi/);
  });
  ck('Task1 and Task2 use distinct criterion names', () => {
    const t1 = window.IELTSBoostStage106WritingScoring.renderUI({ task: 'task1', day: 5 });
    const t2 = window.IELTSBoostStage106WritingScoring.renderUI({ task: 'task2', day: 5 });
    assert.match(t1, /Task Achievement/); assert.doesNotMatch(t1, /Task Response/);
    assert.match(t2, /Task Response/); assert.doesNotMatch(t2, /Task Achievement/);
  });
  ck('Initialisation and rendering never submit essays to an external provider', () => {
    assert.equal(outbound.length, 2); assert(outbound.every(x => x.method === 'GET'));
    assert(outbound.some(x => /stage106-ai-writing-scoring.json$/.test(x.url)));
    assert(outbound.some(x => /stage106-writing-rubric-map.json$/.test(x.url)));
  });
  const oldFetch = window.fetch;
  window.fetch = async (url, options = {}) => {
    outbound.push({ url: String(url), method: options.method || 'GET' });
    throw new Error('AI endpoint must remain unreachable when unconfigured.');
  };
  ck('Calling assess while unconfigured does not issue a network request', () => {
    window.IELTSBoostStage106WritingScoring.assess();
    assert.equal(outbound.length, 2);
  });
  window.fetch = oldFetch;
  ck('Cloudflare Worker config contains placeholders rather than a live secret or guessed user origin', () => {
    const wrangler = fs.readFileSync(path.join(ROOT, 'serverless/cloudflare-worker/wrangler.toml'), 'utf8');
    assert.match(wrangler, /YOUR_GITHUB_USERNAME\.github\.io/);
    assert.doesNotMatch(wrangler, /sk-[A-Za-z0-9]{20,}/);
  });
  ck('Browser assets contain no server API key literal', () => {
    const client = source + fs.readFileSync(path.join(ROOT, 'assets/js/stages/stage87-writing-assessment.js'), 'utf8') + JSON.stringify(config);
    assert.doesNotMatch(client, /sk-(?:proj-)?[A-Za-z0-9_-]{20,}/);
    assert.doesNotMatch(client, /OPENAI_API_KEY\s*[:=]\s*["'][^"']+["']/);
  });
  const failed = checks.filter(x => !x.pass);
  const report = { suite: 'Stage106 browser-client contract and privacy unit tests', passed: checks.length - failed.length, failed: failed.length, total: checks.length, checks };
  fs.mkdirSync(path.join(ROOT, 'docs'), { recursive: true });
  fs.writeFileSync(path.join(ROOT, 'docs/STAGE106_CLIENT_QA.json'), JSON.stringify(report, null, 2) + '\n');
  console.log(JSON.stringify(report, null, 2));
  if (failed.length) process.exit(1);
})().catch(e => { console.error(e); process.exit(1); });
