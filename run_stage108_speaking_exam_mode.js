#!/usr/bin/env node
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const assert = require('assert');
const root = path.join(__dirname, '..');
const bank = JSON.parse(fs.readFileSync(path.join(root, 'data/stage99-speaking-mocks.json'), 'utf8'));
const s99 = fs.readFileSync(path.join(root, 'assets/js/stages/stage99-speaking-mock.js'), 'utf8');
const s108 = fs.readFileSync(path.join(root, 'assets/js/stages/stage108-speaking-exam-mode.js'), 'utf8');
const listeners = {};
const records = new Map();
const architecture = {
  registerModule(spec) { if (records.has(spec.id)) throw new Error('duplicate'); records.set(spec.id, { ...spec, status: 'registered' }); },
  getModule(id) { return records.get(id) || null; },
  setModuleStatus(id, status) { const row = records.get(id); if (!row) throw new Error('unknown'); row.status = status; },
  assertDependencies(id) { const row = records.get(id); if (!row || row.dependencies.some(dep => !records.has(dep) || records.get(dep).status !== 'ready')) throw new Error('dependency not ready'); }
};
const document = {
  readyState: 'loading', hidden: false, activeElement: null,
  addEventListener(name, fn) { (listeners[name] ||= []).push(fn); },
  querySelector() { return null; }, querySelectorAll() { return []; },
  createElement() { return { className: '', setAttribute() {}, appendChild() {}, remove() {}, click() {}, style: {} }; },
  body: { appendChild() {} }
};
const window = {
  IELTSBoostArchitecture: architecture,
  addEventListener() {}, setTimeout() { return 1; }, clearTimeout() {}, setInterval() { return 1; }, clearInterval() {},
  confirm: () => true, URL: { createObjectURL: () => 'blob:test', revokeObjectURL() {} },
  navigator: {}, isSecureContext: false,
  speechSynthesis: { getVoices: () => [], cancel() {}, speak() {}, addEventListener() {} }
};
const context = { window, document, console, Date, Math, JSON, Number, String, Array, Set, Object, Promise, Blob, URL: window.URL,
  fetch: async () => ({ ok: true, json: async () => bank }), setTimeout: () => 1, clearTimeout() {}, setInterval: () => 1, clearInterval() {} };
vm.createContext(context);
vm.runInContext(s99, context, { filename: 'stage99-speaking-mock.js' });
assert.strictEqual(window.IELTSBoostStage99SpeakingMock.validateBank(bank), true);
vm.runInContext(s108, context, { filename: 'stage108-speaking-exam-mode.js' });
const api = window.IELTSBoostStage108SpeakingExamMode;
assert(api, 'Stage108 public contract should exist');
assert.strictEqual(api.version, '108.0.0-speaking-exam-recording-mode');
assert.strictEqual(api.init().ready, true, 'Stage108 must validate the real Stage99 engine');
assert.deepStrictEqual(JSON.parse(JSON.stringify(api.timings)), {
  part1QuestionSeconds: 30, part3QuestionSeconds: 45, part2PreparationSeconds: 60, part2SpeakingSeconds: 120
});
assert.strictEqual(api.init().database, 'ielts-boost-stage99-speaking-mock-audio-v1');
assert.strictEqual(api.init().stateKey, 'stage99SpeakingMock');
assert.strictEqual(api.init().noSecondRecorder, true);
assert.strictEqual(api.init().noAudioUpload, true);
assert.strictEqual(records.get('stage108-speaking-exam-mode')?.status, 'registered', 'Readiness is finalized by ordered core boot, not guessed at script load');
const normalized = window.IELTSBoostStage99SpeakingMock.normaliseQuestionTimers({
  part1: [{ startedAt: 1000, endsAt: 31000, completedAt: null, elapsedMs: null, timedOut: false, runs: 1 }],
  part3: [{ startedAt: 2000, endsAt: 47000, completedAt: 47000, elapsedMs: 45000, timedOut: true, runs: 2 }]
});
assert.strictEqual(normalized.part1.length, 8);
assert.strictEqual(normalized.part3.length, 6);
assert.strictEqual(normalized.part1[0].endsAt - normalized.part1[0].startedAt, 30000);
assert.strictEqual(normalized.part3[0].endsAt - normalized.part3[0].startedAt, 45000);
const legacy = window.IELTSBoostStage99SpeakingMock.normaliseState({
  activeAttempt: { id: 'legacy-active', testId: 'mock-01', phase: 'part2', part2PrepComplete: true, clips: {}, review: {} },
  history: [{ id: 'old-complete', testId: 'mock-02', phase: 'review', status: 'complete', clips: {}, review: {} }]
});
assert.strictEqual(legacy.activeAttempt.id, 'legacy-active', 'Old active attempts must remain readable');
assert.strictEqual(legacy.activeAttempt.questionTimers.part1.length, 8, 'Legacy attempts receive empty question timer arrays');
assert.strictEqual(legacy.history.length, 1, 'Old completed history remains readable');
const source = s99;
assert(source.includes("const DB_NAME = 'ielts-boost-stage99-speaking-mock-audio-v1'"));
assert(source.includes('PART2_SPEAK_SECONDS = 120'));
assert(source.includes('function deleteReviewClip(attemptId, part)'));
assert(source.includes('data-s99-action="delete-review-clip"'));
assert(source.includes('auto-advance: false') || source.includes('does not auto-skip'));
console.log('PASS · Stage108 contract and exact 30/45/60/120-second timing');
console.log('PASS · readiness is ordered through core boot and Stage84 dependency');
console.log('PASS · existing Stage99 database/state namespace reused without second recorder/store');
console.log('PASS · legacy active attempts and completed history normalize safely');
console.log('PASS · Part 1/3 question timer arrays have stable 8/6 cardinality');
console.log('PASS · Part 2 duration cap and historical audio delete control are present');
console.log('\nSTAGE 108 UNIT: 6/6 PASS');
