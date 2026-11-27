#!/usr/bin/env node
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const assert = require('assert');
const ROOT = path.join(__dirname, '..');
const src = fs.readFileSync(path.join(ROOT, 'assets/js/stages/stage109-speaking-intelligence.js'), 'utf8');
const cfg = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/stage109-speaking-intelligence.json'), 'utf8'));
const saved = { stage107WritingRevision: { awl: { entries: [{ headword: 'analysis', forms: ['analyse', 'analytical'], sublist: 1 }] } } };
const document = {
  readyState: 'loading',
  addEventListener() {},
  querySelector() { return null; },
  querySelectorAll() { return []; },
  createElement() { return { dataset: {}, addEventListener() {}, setAttribute() {}, appendChild() {}, remove() {}, style: {} }; },
  head: { appendChild() {} }
};
const window = {
  fetch: async url => ({ ok: true, status: 200, json: async () => cfg }),
  __IELTS_BOOST_CORE__: {
    getStateSnapshot: () => JSON.parse(JSON.stringify(saved)),
    updateState: fn => fn(saved)
  },
  IELTSBoostStage99SpeakingMock: {
    getClipBlob: async () => new Blob(['synthetic-audio'], { type: 'audio/webm' }),
    getState: () => ({ activeAttempt: { id: 'attempt-1', clips: {}, transcripts: {} }, history: [] })
  },
  IELTSBoostStage103ACL: { allEntries: () => [], info: () => ({ fullImport: false }) }
};
const context = { window, document, console, Blob, Date, Math, Number, String, Array, Set, Map, Object, Promise, JSON, RegExp, Intl, URL, Error, Uint8Array, Int16Array, Float32Array, setTimeout, clearTimeout };
vm.createContext(context);
vm.runInContext(src, context, { filename: 'stage109-speaking-intelligence.js' });
const api = window.IELTSBoostStage109SpeakingIntelligence;
assert(api, 'Stage109 API exposed');
let passed = 0;
function test(name, fn) { fn(); passed++; console.log(`PASS · ${name}`); }

(async () => {
  test('Stage109 version and cloud defaults are fail-closed', () => {
    assert.strictEqual(api.version, '109.0.0-speaking-performance-intelligence');
    assert.strictEqual(cfg.cloud.enabled, false);
    assert.strictEqual(cfg.cloud.guardian_approval_required, true);
    assert.strictEqual(cfg.cloud.guardian_approval_code_required, true);
    assert.strictEqual(cfg.cloud.default_locale, 'en-GB');
  });
  test('Owner-enabled cloud config is accepted only with HTTPS endpoint and all approval gates', () => {
    const base = { ...cfg.cloud, enabled: true, worker_url: 'https://speech.example/speech/token', turnstile_site_key: '0x1234567890abcdef' };
    assert.strictEqual(api.validateCloudConfig(base), true);
    assert.strictEqual(api.validateCloudConfig({ ...base, worker_url: 'http://speech.example/speech/token' }), false);
    assert.strictEqual(api.validateCloudConfig({ ...base, guardian_approval_code_required: false }), false);
    assert.strictEqual(api.validateCloudConfig({ ...base, explicit_clip_upload_consent_required: false }), false);
    assert.strictEqual(api.validateCloudConfig({ ...base, worker_url: 'https://speech.example/anything' }), false);
  });
  test('Audio analysis enforces a ten-minute decode safety limit', () => {
    assert.strictEqual(api.maxClipDurationMs, 600000);
  });
  test('Local RMS pause estimator detects an 800 ms internal silence', () => {
    const frames = [...Array(35).fill(0.06), ...Array(40).fill(0), ...Array(25).fill(0.06)];
    const result = api.analyseFrameRms(frames, 2000, 20, { pauseThresholdMs: 650, longPauseThresholdMs: 1200 });
    assert.strictEqual(result.available, true);
    assert.strictEqual(result.pauseCount, 1);
    assert.strictEqual(result.pauses[0].durationMs, 800);
    assert.strictEqual(result.longPauseCount, 0);
    assert.match(result.caveat, /taxminiy/);
  });
  test('RMS pause detector marks long pauses from the configured 1,200 ms threshold', () => {
    const frames = [...Array(25).fill(0.07), ...Array(65).fill(0), ...Array(35).fill(0.07)];
    const result = api.analyseFrameRms(frames, 2500, 20, { pauseThresholdMs: 650, longPauseThresholdMs: 1200 });
    assert.strictEqual(result.pauseCount, 1);
    assert.strictEqual(result.longPauseCount, 1);
    assert.strictEqual(result.pauses[0].durationMs, 1300);
  });
  test('RMS pause detector does not count leading/trailing edge silence', () => {
    const frames = [...Array(20).fill(0), ...Array(60).fill(0.08), ...Array(20).fill(0)];
    const result = api.analyseFrameRms(frames, 2000, 20);
    assert.strictEqual(result.pauseCount, 0);
  });
  test('Azure word timestamps identify inter-word pauses using 100 ns ticks', () => {
    const words = [
      { word: 'one', offset: 300 * 10000, duration: 300 * 10000 },
      { word: 'two', offset: 1300 * 10000, duration: 250 * 10000 },
      { word: 'three', offset: 2900 * 10000, duration: 250 * 10000 }
    ];
    const result = api.analyseWordTimings(words, 4000, { pauseThresholdMs: 650, longPauseThresholdMs: 1200 });
    assert.strictEqual(result.available, true);
    assert.strictEqual(result.pauseCount, 2);
    assert.strictEqual(result.longPauseCount, 1);
    assert.strictEqual(result.pauses[0].durationMs, 700);
    assert.strictEqual(result.pauses[1].durationMs, 1350);
  });
  test('Speech rate reports gross and active WPM separately', () => {
    const result = api.speechRate('one two three four five six', 60000, 10000);
    assert.strictEqual(result.wordCount, 6);
    assert.strictEqual(result.grossWpm, 6);
    assert.strictEqual(result.activeWpm, 7.2);
    assert.strictEqual(result.caveat.includes('IELTS'), true);
  });
  test('Speech rate avoids division by zero for empty or unavailable durations', () => {
    assert.strictEqual(api.speechRate('one two', 0, 0).grossWpm, null);
    assert.strictEqual(api.speechRate('one two', 0, 0).activeWpm, null);
  });
  test('AWL exact headword/family forms and ACL exact contiguous collocations are detected', () => {
    const awl = [{ headword: 'analyse', forms: ['analysis', 'analytical'], sublist: 1 }];
    const acl = [{ id: 200, component1: 'public transport', component2: 'investment', pos1: 'n', pos2: 'n', category: 'n-n' }];
    const result = api.lexicalEvidence('The analysis supports public transport investment.', awl, acl);
    assert.strictEqual(result.awl.matches.length, 1);
    assert.strictEqual(result.acl.matches.length, 1);
    assert.strictEqual(result.acl.matches[0].phrase, 'public transport investment');
  });
  test('ACL distant components are not counted as a collocation match', () => {
    const acl = [{ id: 201, component1: 'public transport', component2: 'investment', pos1: 'n', pos2: 'n' }];
    const result = api.lexicalEvidence('Public transport is important for long-term investment.', [], acl);
    assert.strictEqual(result.acl.matches.length, 0);
  });
  test('Lexical frequency explicitly does not claim semantic correctness or IELTS band', () => {
    const result = api.lexicalEvidence('analysis', [{ headword: 'analysis', forms: [], sublist: 1 }], []);
    assert.strictEqual(result.awl.sourceAuthenticated, false);
    assert.match(result.caveat, /isbotlamaydi/);
  });
  test('en-GB pronunciation excludes Azure ProsodyScore even if provider payload contains it', () => {
    const result = api.weightedPronunciation([{ accuracy: 90, fluency: 80, pronunciation: 85, prosody: 55, wordCount: 20 }], 'en-GB');
    assert.strictEqual(result.accuracy, 90);
    assert.strictEqual(result.azureProsody, null);
    assert.strictEqual(result.isIeltsBand, false);
  });
  test('en-US prosody remains separately tagged and never becomes an IELTS band', () => {
    const result = api.weightedPronunciation([{ accuracy: 90, fluency: 80, pronunciation: 85, prosody: 55, wordCount: 20 }], 'en-US');
    assert.strictEqual(result.azureProsody, 55);
    assert.strictEqual(result.locale, 'en-US');
    assert.strictEqual(result.isIeltsBand, false);
  });
  test('Long-audio processing contract uses continuous recognition and never EnableMiscue', () => {
    const source = src;
    assert.match(source, /continuousRecognize\(sdk/);
    assert.match(source, /continuousMode: true/);
    assert.match(source, /enableMiscue: false/);
    assert.strictEqual(cfg.cloud.long_audio_continuous_threshold_seconds, 30);
  });
  const info = await api.init();
  test('Core init reuses existing Stage99 audio DB and requires guardian approval policy', () => {
    assert.strictEqual(info.ready, true);
    assert.strictEqual(info.audioStoreReused, true);
    assert.strictEqual(info.audioCopied, false);
    assert.strictEqual(info.automaticUpload, false);
    assert.strictEqual(info.isIeltsBand, false);
    assert.strictEqual(info.guardianApprovalCodeRequired, true);
    assert.strictEqual(info.azureDefaultLocale, 'en-GB');
    assert.strictEqual(info.enGbProsodyEnabled, false);
  });
  const report = { release: cfg.release, suite: 'Stage109 deterministic local analysis unit tests', passed, failed: 0, total: passed, limitations: 'No real audio device, Azure resource or cloud upload is used in this suite.' };
  fs.mkdirSync(path.join(ROOT, 'docs'), { recursive: true });
  fs.writeFileSync(path.join(ROOT, 'docs/STAGE109_UNIT_QA.json'), JSON.stringify(report, null, 2) + '\n');
  console.log(`\nSTAGE 109 UNIT: ${passed}/${passed} PASS`);
})().catch(error => { console.error(error); process.exit(1); });
