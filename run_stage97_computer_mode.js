'use strict';
const fs = require('fs');
const vm = require('vm');
const path = require('path');
const sourcePath = path.join(__dirname, '..', 'assets/js/stages/stage97-computer-mode.js');
const source = fs.readFileSync(sourcePath, 'utf8');
const listeners = {};
const document = {
  readyState: 'loading',
  body: { classList: { add() {}, remove() {} }, insertAdjacentHTML() {} },
  querySelector() { return null; },
  querySelectorAll() { return []; },
  addEventListener(type, callback) { listeners[type] = callback; },
  createElement() { return { click() {}, set href(v) {}, set download(v) {} }; }
};
const window = { document, addEventListener() {}, confirm: () => true, console, setTimeout, clearTimeout, setInterval, clearInterval };
const context = { window, document, console, setTimeout, clearTimeout, setInterval, clearInterval, URL, Blob, Date, Math, JSON, Array, Number, String, Object, RegExp };
vm.runInNewContext(source, context, { filename: 'stage97-computer-mode.js' });
const api = window.IELTSBoostStage97ComputerMode;
if (!api || api.version !== '97.0.0-computer-mode') throw new Error('Stage97 API/version missing');
let passed = 0;
const tests = [];
function test(name, fn) { fn(); tests.push(name); passed++; }
test('word counter handles punctuation and contractions', () => {
  if (api.countWords("IELTS-on-computer isn't a mock." ) !== 4) throw new Error('word count mismatch');
});
test('word counter handles Uzbek and Unicode letters', () => {
  if (api.countWords('O‘quvchi yozmoqda: ta’lim va rivojlanish.') !== 5) throw new Error('unicode word count mismatch: ' + api.countWords('O‘quvchi yozmoqda: ta’lim va rivojlanish.'));
});
test('timer formatter emits mm:ss', () => {
  if (api.formatTime(60 * 60 * 1000) !== '60:00') throw new Error('60-minute timer mismatch');
});
test('timer formatter emits hh:mm:ss for longer durations', () => {
  if (api.formatTime(6001 * 1000) !== '01:40:01') throw new Error('hour timer mismatch');
});
test('normalizer produces forty question slots', () => {
  if (api.normaliseState({}).reading.questions.length !== 40) throw new Error('question count mismatch');
});
test('normalizer clamps active question and passage', () => {
  const x = api.normaliseState({ reading: { activeQuestion: 99, activePassage: 0 } });
  if (x.reading.activeQuestion !== 40 || x.reading.activePassage !== 1) throw new Error('normalization clamp mismatch');
});
test('normalizer preserves user prompts and writing drafts', () => {
  const x = api.normaliseState({ writing: { prompts: { task1: 'chart prompt', task2: 'essay prompt' }, drafts: { task1: 'one two', task2: 'one two three' } } });
  if (x.writing.prompts.task1 !== 'chart prompt' || x.writing.drafts.task2 !== 'one two three') throw new Error('writing state lost');
});
test('normalizer constrains highlight ranges', () => {
  const x = api.normaliseState({ reading: { passages: ['abcdef'], highlights: [[{ start: -3, end: 3, type: 'bad' }]] } });
  const mark = x.reading.highlights[0][0];
  if (!mark || mark.start !== 0 || mark.end !== 3 || mark.type !== 'idea') throw new Error('highlight normalization mismatch');
});
test('question status recognizes answered response', () => {
  if (api.questionStatus({ answer: 'yes', flagged: false }) !== 'answered') throw new Error('answered status mismatch');
});
test('question status recognizes unanswered response', () => {
  if (api.questionStatus({ answer: '', flagged: false }) !== 'unanswered') throw new Error('unanswered status mismatch');
});
test('highlight renderer escapes user-supplied text', () => {
  const html = api.renderHighlightedText('<script>alert(1)</script>', []);
  if (html.includes('<script>') || !html.includes('&lt;script&gt;')) throw new Error('unsafe text rendering');
});
test('highlight renderer places semantic mark spans', () => {
  const html = api.renderHighlightedText('alpha beta gamma', [{ start: 6, end: 10, type: 'evidence' }]);
  if (!html.includes('s97-mark-evidence') || !html.includes('beta')) throw new Error('highlight range mismatch');
});
test('source declares spellcheck and autocorrection disabled', () => {
  if (!source.includes('spellcheck="false"') || !source.includes('autocorrect="off"') || !source.includes('autocomplete="off"')) throw new Error('writing editor browser assistance not disabled');
});
test('source does not intercept native clipboard/undo shortcuts', () => {
  if (/preventDefault\(\).*?(Ctrl|Meta)|key\s*===\s*['"](c|v|z)['"]/is.test(source)) throw new Error('native keyboard shortcuts appear intercepted');
});
test('all forty navigator slots are generated from normalized state', () => {
  const state = api.normaliseState({});
  if (state.reading.questions.length !== 40 || state.reading.questions.some(q => !('answer' in q && 'flagged' in q && 'prompt' in q))) throw new Error('navigator model incomplete');
});
console.log(`Stage 97 Computer Mode: ${passed}/${tests.length} PASS`);
for (const name of tests) console.log('PASS', name);
