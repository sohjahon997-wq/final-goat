#!/usr/bin/env node
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const assert = require('assert');
const root = path.join(__dirname, '..');
const source = fs.readFileSync(path.join(root, 'assets/js/stages/stage98-listening-mock-voice.js'), 'utf8');
const listeners = {};
const synth = {
  voices: [
    { name: 'English Female Example', lang: 'en-GB', voiceURI: 'en-gb-female', localService: true },
    { name: 'English Male Example', lang: 'en-GB', voiceURI: 'en-gb-male', localService: true },
    { name: 'United States Example', lang: 'en-US', voiceURI: 'en-us-one', localService: true },
    { name: 'French Example', lang: 'fr-FR', voiceURI: 'fr-one', localService: true }
  ],
  getVoices() { return this.voices; },
  speak() {}, cancel() {}, addEventListener() {}
};
const fakeDocument = {
  readyState: 'complete', hidden: false, activeElement: null,
  addEventListener(name, fn) { (listeners[name] ||= []).push(fn); },
  querySelector() { return null; }, querySelectorAll() { return []; },
  createElement() { return { content: { firstElementChild: null }, innerHTML: '', appendChild() {} }; },
  body: { appendChild() {} }
};
class FakeUtterance { constructor(text) { this.text = text; this.voice = null; } }
const context = {
  console, document: fakeDocument,
  location: { href: 'https://example.test/' },
  URL, URLSearchParams, Date, Math, JSON, Object, Array, String, Number, Set, Map, Promise,
  fetch: async () => ({ ok: true, json: async () => ({}) }),
  MutationObserver: undefined,
  speechSynthesis: synth,
  SpeechSynthesisUtterance: FakeUtterance,
  addEventListener() {},
  setTimeout() { return 1; }, clearTimeout() {}, setInterval() { return 1; }, clearInterval() {},
  confirm() { return true; },
  Audio: class {},
  window: null
};
context.window = context;
vm.runInNewContext(source, context, { filename: 'stage98-listening-mock-voice.js' });
const api = context.IELTSBoostStage98Listening;
if (!api || api.version !== '98.0.0-listening-mock-voice') throw new Error('Stage98 public API/release missing');
const tests = [];
function test(name, fn) { try { fn(); tests.push({ name, pass: true }); console.log('PASS · ' + name); } catch (e) { tests.push({ name, pass: false, error: String(e.stack || e) }); console.error('FAIL · ' + name + ' — ' + e.message); } }

test('fresh state has safe voice preferences and no active attempt', () => {
  const s = api.normaliseState(null);
  assert.equal(s.preferences.engine, 'auto');
  assert.equal(s.preferences.femaleVoiceURI, '');
  assert.equal(s.preferences.maleVoiceURI, '');
  assert.equal(s.activeAttempt, null);
  assert.deepEqual(Array.from(s.history), []);
});
test('state normalisation rejects malformed attempts and duplicate day lists', () => {
  const base = api.normaliseState({ activeAttempt: { id: 'bad', days: [1,1,2,3,4,5,6,7] } });
  assert.equal(base.activeAttempt, null);
});
test('state normalisation constrains answers, flags, section indexes and scores', () => {
  const s = api.normaliseState({ activeAttempt: { id:'a', days:[1,2,3,4,5,6,7,8], answers:{'1':2,'2':9,'0':1,'41':3,'bad':0}, flags:[1,1,42,-1,8], activeQuestion:99, currentSection:9, score:80, sectionScores:[12,-2,4,20] } });
  assert.deepEqual({ ...s.activeAttempt.answers }, { '1': 2 });
  assert.deepEqual(Array.from(s.activeAttempt.flags), [1,8]);
  assert.equal(s.activeAttempt.activeQuestion, 40);
  assert.equal(s.activeAttempt.currentSection, 3);
  assert.deepEqual(Array.from(s.activeAttempt.sectionScores), [10,0,4,10]);
});
test('English voice filter ignores non-English voices and sorts British before other English', () => {
  const sorted = api.sortEnglishVoices(synth.voices);
  assert.equal(sorted.length, 3);
  assert.equal(sorted[0].lang, 'en-GB');
  assert.equal(sorted[2].lang, 'en-US');
});
test('native engine requires two distinct selected English voices', () => {
  const result = api.chooseEngine('native','en-gb-female','en-gb-male',synth.voices);
  assert.equal(result.engine, 'native');
  assert.equal(result.canUseNative, true);
});
test('same voice cannot be assigned to both roles', () => {
  const result = api.chooseEngine('auto','en-gb-female','en-gb-female',synth.voices);
  assert.equal(result.engine, 'bundled');
  assert.equal(result.canUseNative, false);
});
test('missing browser-native voices gracefully select bundled MP3 fallback', () => {
  assert.equal(api.chooseEngine('native','a','b',[]).engine, 'bundled');
  assert.equal(api.chooseEngine('auto','a','b',[synth.voices[0]]).engine, 'bundled');
  assert.equal(api.chooseEngine('bundled','a','b',synth.voices).engine, 'bundled');
});
test('Host and Guest labels map to separate selected gender roles', () => {
  const parsed = api.parseSpeakerSegments('Host: Welcome to the interview.\n\nGuest: Thank you.\n\nThat is an important point.\n\nHost: Let us continue.', { Host:'female', Guest:'male' });
  assert.equal(parsed.rows.length, 4);
  assert.deepEqual(Array.from(parsed.rows, x => x.gender), ['female','male','male','female']);
  assert.equal(parsed.hostLabels, 2);
  assert.equal(parsed.guestLabels, 1);
});
test('speaker parser safely defaults unknown roles to male without losing text', () => {
  const parsed = api.parseSpeakerSegments('Host: First line.\n\nGuest: Second line.', {});
  assert.equal(parsed.rows[0].text, 'First line.');
  assert.equal(parsed.rows[1].text, 'Second line.');
  assert.deepEqual(Array.from(parsed.rows, x => x.gender), ['male','male']);
});
test('40-answer scoring returns section-level raw scores', () => {
  const questions = Array.from({length:40},(_,i)=>({ answer:i%4 }));
  const answers = Object.fromEntries(questions.map((q,i)=>[String(i+1),q.answer]));
  const result = api.scoreAnswers(questions,answers);
  assert.deepEqual({ ...result }, { correct:40, total:40, sectionScores:[10,10,10,10], unanswered:0 });
});
test('partial score counts unanswered answers and reports raw score only', () => {
  const questions = Array.from({length:40},(_,i)=>({ answer:0 }));
  const result = api.scoreAnswers(questions,{ '1':0,'2':1,'3':0 });
  assert.equal(result.correct,2);
  assert.equal(result.unanswered,37);
  assert.equal(result.sectionScores[0],2);
  assert.equal(api.formatTime(30000),'00:30');
  assert.equal(api.formatTime(60000),'01:00');
});

const failed = tests.filter(x => !x.pass);
const report = { release: api.version, suite: 'Stage98 Listening Mock and dual voice engine unit tests', passed: tests.length-failed.length, failed: failed.length, total: tests.length, tests };
fs.mkdirSync(path.join(root,'docs'),{recursive:true});
fs.writeFileSync(path.join(root,'docs','STAGE98_UNIT_QA.json'), JSON.stringify(report,null,2)+'\n');
console.log(`\nSTAGE 98 UNIT TESTS: ${report.passed}/${report.total} PASS`);
if (failed.length) process.exit(1);
