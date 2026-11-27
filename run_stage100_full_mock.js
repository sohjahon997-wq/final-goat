#!/usr/bin/env node
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const assert = require('assert');
const root = path.join(__dirname, '..');
const source = fs.readFileSync(path.join(root, 'assets/js/stages/stage100-full-mock.js'), 'utf8');
const config = JSON.parse(fs.readFileSync(path.join(root, 'data/stage100-full-mock.json'), 'utf8'));
const listeners = {};
const fakeDocument = { readyState: 'loading', hidden: false, activeElement: null,
  addEventListener(name, fn) { (listeners[name] ||= []).push(fn); }, querySelector() { return null; }, querySelectorAll() { return []; },
  createElement() { return { className: '', setAttribute() {}, appendChild() {}, remove() {}, click() {}, style: {} }; }, body: { appendChild() {} } };
const fakeWindow = { addEventListener() {}, setTimeout() { return 1; }, clearTimeout() {}, confirm: () => true, URL: { createObjectURL: () => 'blob:test', revokeObjectURL() {} } };
const context = { window: fakeWindow, document: fakeDocument, console, Date, Math, JSON, Number, String, Array, Set, Object, Promise, Blob, URL: fakeWindow.URL, fetch: async () => ({ ok: true, json: async () => config }) };
vm.createContext(context); vm.runInContext(source, context, { filename: 'stage100-full-mock.js' });
const api = fakeWindow.IELTSBoostStage100FullMock;
assert(api, 'Stage100 public API must be published');
assert.strictEqual(api.version, '100.1.0-full-mock-timed-sequence');
assert.strictEqual(api.validateConfig(config), true);
const broken = JSON.parse(JSON.stringify(config)); broken.order.reverse(); assert.strictEqual(api.validateConfig(broken), false);
console.log('PASS · Stage100 public API and four-section config');

const baseline = {
  stage98Listening: { history: [{ id: 'old-listen' }], activeAttempt: null },
  stage99SpeakingMock: { history: [{ id: 'old-speak' }], activeAttempt: null },
  stage97Computer: { reading: { passages: ['', '', ''], questions: [], submittedAt: 0, timer: { status: 'idle' } }, writing: { prompts: {}, drafts: {}, submittedAt: 0, timer: { status: 'idle' } } }
};
const session = api.createSession(baseline, 1000);
for (const key of ['listening','reading','writing','speaking']) { session.sections[key].launchCount = 1; session.sections[key].firstStartedAt = 1000; }
assert.strictEqual(session.status, 'active');
assert.strictEqual(session.timerMode, 'timed');
assert.strictEqual(session.remainingMs, 164 * 60 * 1000);
assert.strictEqual(api.formatClock(164 * 60 * 1000), '02:44:00');
assert.strictEqual(api.nextSectionKey(session), 'listening');
assert.strictEqual(api.remainingTime(session, 61_000), 164 * 60 * 1000 - 60_000);
const pausedSession = api.normaliseSession({...session, paused:true, lastResumedAt:null, remainingMs:123456});
assert.strictEqual(api.remainingTime(pausedSession, 999999), 123456);
assert.strictEqual(api.timerDeadline(session), 1000 + 164 * 60 * 1000);
const untimedSession = api.createSession(baseline, 1000, 'untimed');
assert.strictEqual(untimedSession.timerMode, 'untimed');
assert.strictEqual(api.remainingTime(untimedSession, 5000), null);
const legacySession = api.normaliseSession({id:'legacy', status:'active', startedAt:1000, sections:{}});
assert.strictEqual(legacySession.timerMode, 'untimed');
assert.strictEqual(api.nextSectionKey({...session, sections:{...session.sections, listening:{...session.sections.listening,status:'completed'}}}), 'reading');
console.log('PASS · Timed/untimed modes, 164-minute countdown, legacy migration and ordered unlocks');
assert.deepStrictEqual(JSON.parse(JSON.stringify(Object.keys(session.sections))), ['listening', 'reading', 'writing', 'speaking']);
assert.deepStrictEqual(JSON.parse(JSON.stringify(session.sections.listening.baseline.ids)), ['old-listen']);
console.log('PASS · New session captures existing history IDs and section baselines');

let unchanged = api.analyseSession(baseline, session);
assert.strictEqual(unchanged.sections.reading.status, 'pending');
assert.strictEqual(unchanged.sections.writing.status, 'pending');
console.log('PASS · Existing completed work is not misattributed to a new mock');

const readSnap = JSON.parse(JSON.stringify(baseline));
readSnap.stage97Computer.reading = { passages: ['passage one', 'passage two', 'passage three'], questions: Array.from({ length: 40 }, (_, i) => ({ prompt: `Question ${i + 1}`, answer: i < 37 ? 'answer' : '' })), submittedAt: 2000, timer: { status: 'finished' } };
const readResult = api.detectSectionEvidence('reading', readSnap, session);
const unlaunched = api.createSession(baseline, 1000);
assert.strictEqual(api.detectSectionEvidence('reading', readSnap, unlaunched).status, 'pending');
assert.strictEqual(readResult.status, 'completed'); assert.strictEqual(readResult.result.answered, 37); assert.strictEqual(readResult.result.unanswered, 3);
assert.match(readResult.result.interpretation, /No automatic correctness/);
console.log('PASS · Reading requires a new Finish timestamp and reports coverage, not invented accuracy');

const writeSnap = JSON.parse(JSON.stringify(baseline));
writeSnap.stage97Computer.writing = { prompts: { task1: 'chart', task2: 'essay' }, drafts: { task1: 'word '.repeat(150), task2: 'idea '.repeat(252) }, submittedAt: 2001, timer: { status: 'finished' } };
const writeResult = api.detectSectionEvidence('writing', writeSnap, session);
assert.strictEqual(writeResult.status, 'completed'); assert.strictEqual(writeResult.result.task1Words, 150); assert.strictEqual(writeResult.result.task2Words, 252);
assert.strictEqual(writeResult.result.task1ReferenceMinimumMet, true); assert.strictEqual(writeResult.result.task2ReferenceMinimumMet, true);
console.log('PASS · Writing completion reports per-task word counts without a band score');

const listenSnap = JSON.parse(JSON.stringify(baseline));
listenSnap.stage98Listening.history.push({ id: 'new-listen', title: 'Mock 01', submittedAt: 3000, score: 31, sectionScores: [8, 7, 8, 8], engine: 'native' });
const listenResult = api.detectSectionEvidence('listening', listenSnap, session);
assert.strictEqual(listenResult.status, 'completed'); assert.strictEqual(listenResult.result.score, 31); assert.strictEqual(listenResult.result.total, 40);
console.log('PASS · Listening captures only a new submitted attempt and preserves raw /40');

const speakingSnap = JSON.parse(JSON.stringify(baseline));
speakingSnap.stage99SpeakingMock.history.push({ id: 'new-speak', status: 'complete', completedAt: 4000, title: 'Mock 02', clips: { part1: {}, part2: {}, part3: {} }, review: { ratings: { fluency: 6, lexical: 7, grammar: 6, pronunciation: 7 } } });
const speakResult = api.detectSectionEvidence('speaking', speakingSnap, session);
assert.strictEqual(speakResult.status, 'completed'); assert.strictEqual(speakResult.result.selfReflectionMean, 6.5); assert.deepStrictEqual(JSON.parse(JSON.stringify(speakResult.result.selfRatings)), {fluency:6,lexical:7,grammar:6,pronunciation:7}); assert.strictEqual(speakResult.result.audioParts, 3);
console.log('PASS · Speaking records four-criterion self-reflection and clip count transparently');

const allSnap = JSON.parse(JSON.stringify(baseline));
allSnap.stage98Listening.history.push({ id: 'new-listen', submittedAt: 3000, score: 31, sectionScores: [8, 7, 8, 8] });
allSnap.stage97Computer.reading = readSnap.stage97Computer.reading;
allSnap.stage97Computer.writing = writeSnap.stage97Computer.writing;
allSnap.stage99SpeakingMock.history.push(speakingSnap.stage99SpeakingMock.history[1]);
const full = api.analyseSession(allSnap, session);
assert.strictEqual(full.status, 'completed');
assert.strictEqual(Object.values(full.sections).filter(x => x.status === 'completed').length, 4);
const report = api.buildReport(full);
assert.strictEqual(report.release, api.version); assert.strictEqual(Object.keys(report.sections).length, 4);
assert.match(report.interpretation, /no overall band/i);
assert.strictEqual(Object.hasOwn(report, 'overallBand'), false);
console.log('PASS · Four native completions produce a transparent report with no composite band');

const norm = api.normaliseState({ history: [{ id: 'bad', status: 'active' }, { id: 'partial', status: 'partial' }], activeSession: { id: 'live', status: 'active' } });
assert.strictEqual(norm.history.length, 1); assert.strictEqual(norm.history[0].status, 'partial'); assert.strictEqual(norm.activeSession.id, 'live');
console.log('PASS · Local state normalization retains partial history and active session');

assert.strictEqual(api.wordCount('IELTS-style mock test: 40 questions, well-designed prompts.'), 7);
assert.strictEqual(api.formatDuration(164 * 60000), '2h 44m');
console.log('PASS · Word count and elapsed-duration helpers');

const reportOnly = api.buildReport(api.normaliseSession({ id: 'x', status: 'partial', startedAt: 1000, sections: {} }));
assert.deepStrictEqual(JSON.parse(JSON.stringify(Object.values(reportOnly.sections).map(x => x.status))), ['pending', 'pending', 'pending', 'pending']);
console.log('PASS · Partial session report never infers unrecorded section completion');

console.log('\nSTAGE 100 UNIT: 11/11 PASS');
