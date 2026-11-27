#!/usr/bin/env node
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const assert = require('assert');
const root = path.join(__dirname, '..');
const source = fs.readFileSync(path.join(root, 'assets/js/stages/stage99-speaking-mock.js'), 'utf8');
const bank = JSON.parse(fs.readFileSync(path.join(root, 'data/stage99-speaking-mocks.json'), 'utf8'));
const listeners = {};
const fakeDocument = {
  readyState: 'loading', hidden: false, activeElement: null,
  addEventListener(name, fn) { (listeners[name] ||= []).push(fn); },
  querySelector() { return null; }, querySelectorAll() { return []; },
  createElement() { return { className: '', setAttribute() {}, appendChild() {}, remove() {}, click() {}, style: {} }; },
  body: { appendChild() {} }
};
const fakeWindow = {
  addEventListener() {}, setTimeout() { return 1; }, clearTimeout() {}, setInterval() { return 1; }, clearInterval() {},
  confirm: () => true, URL: { createObjectURL: () => 'blob:test', revokeObjectURL() {} },
  navigator: {}, isSecureContext: false,
  speechSynthesis: { getVoices: () => [], cancel() {}, speak() {}, addEventListener() {} }
};
const context = {
  window: fakeWindow, document: fakeDocument, console, Date, Math, JSON, Number, String, Array, Set, Object,
  Promise, Blob, URL: fakeWindow.URL, fetch: async () => ({ ok: true, json: async () => bank }),
  setTimeout: () => 1, clearTimeout() {}, setInterval: () => 1, clearInterval() {}
};
vm.createContext(context);
vm.runInContext(source, context, { filename: 'stage99-speaking-mock.js' });
const api = fakeWindow.IELTSBoostStage99SpeakingMock;
assert(api, 'Stage99 public API should exist');
assert.strictEqual(api.version, '99.0.0-speaking-mock-engine');
assert.strictEqual(api.validateBank(bank), true);
assert.strictEqual(bank.tests.length, 8);
const promptTexts = bank.tests.flatMap(test => [...test.part1.flatMap(topic => topic.questions), test.part2.title, ...test.part3]);
assert.strictEqual(promptTexts.length, 120);
assert.strictEqual(new Set(promptTexts).size, 120, 'All 120 original prompts should be unique');
const invalid = JSON.parse(JSON.stringify(bank)); invalid.tests[0].part3.pop();
assert.strictEqual(api.validateBank(invalid), false, 'Incomplete Part 3 bank must fail validation');
const duplicate = JSON.parse(JSON.stringify(bank)); duplicate.tests[1].id = duplicate.tests[0].id;
assert.strictEqual(api.validateBank(duplicate), false, 'Duplicate test IDs must fail validation');
const state = api.normaliseState({
  preferences: { voiceProfile: 'male', speechRate: 9 },
  activeAttempt: { id: 'active-1', testId: 'mock-01', phase: 'part2', part1Index: 99, part2PrepEndsAt: 1234, clips: { part1: { id: 'clip-1', part: 'part1', bytes: 200, durationMs: 45000, storage: 'indexeddb' } }, review: { ratings: { fluency: 8, lexical: 10, grammar: 0, pronunciation: 6 } } },
  history: [{ id: 'bad', status: 'active' }, { id: 'done', status: 'complete', testId: 'mock-02', clips: {}, review: {} }]
});
assert.strictEqual(state.preferences.voiceProfile, 'male');
assert.strictEqual(state.preferences.speechRate, 1.12, 'Speech rate should be clamped');
assert.strictEqual(state.activeAttempt.part1Index, 7, 'Part 1 question index should be clamped');
assert.strictEqual(state.activeAttempt.clips.part1.id, 'clip-1');
assert.strictEqual(state.activeAttempt.review.ratings.fluency, 8);
assert.strictEqual(state.activeAttempt.review.ratings.lexical, null, 'Out-of-range self-rating must be discarded');
assert.strictEqual(state.history.length, 1, 'Only completed attempts should survive normalization');
assert.deepStrictEqual(JSON.parse(JSON.stringify(api.wordStats('I think, I think, it is useful. Um, you know!'))), { wordCount: 10, fillerCount: 2, repeatedWordCount: 0 });
assert.strictEqual(api.formatDuration(61000), '1:01');
assert.strictEqual(api.formatDuration(-1), '0:00');
console.log('PASS · Stage99 public API and release');
console.log('PASS · 8 original three-part mock sets and 120 unique prompts');
console.log('PASS · strict prompt bank validation and corrupt bank rejection');
console.log('PASS · local state migration, clamp and completed-history filtering');
console.log('PASS · manual transcript word/filler/repetition metrics');
console.log('PASS · duration formatting');
console.log('\nSTAGE 99 UNIT: 6/6 PASS');
