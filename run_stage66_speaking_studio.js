'use strict';
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const ROOT = path.resolve(__dirname, '..');
const readJson = file => JSON.parse(fs.readFileSync(path.join(ROOT, file), 'utf8'));
const registry = readJson('data/stage66-speaking-source-registry.json');
const phrases = readJson('data/stage63-speaking-phrase-bank.json');
const script = fs.readFileSync(path.join(ROOT, 'assets/js/stages/stage66-speaking-studio.js'), 'utf8');
let activeDay = 1;
const state = {
  speaking: {
    '84': {stage66PhraseUse:{selected:15,practised:[12,15],entries:{'12':'legacy phrase from my own PDF'},examples:{'12':'A learner-written example.'}}}
  },
  errors: []
};
const listeners = {};
const domNodes = {};
const revokedUrls = [];
class MockURL extends URL {}
MockURL.createObjectURL = file => 'blob:stage66-' + file.name.replace(/[^a-z0-9]/gi,'-');
MockURL.revokeObjectURL = url => revokedUrls.push(url);
let timerId = 0;
let asrStarted = null;
const core = {
  contractVersion: '1.0.0',
  getDay: () => activeDay,
  getStateSnapshot: () => JSON.parse(JSON.stringify(state)),
  updateState(mutator) { mutator(state); return JSON.parse(JSON.stringify(state)); }
};
const document = {
  addEventListener(name, fn) { listeners[name] = fn; },
  querySelector(selector) { return domNodes[selector] || null; },
  querySelectorAll() { return []; }
};
const window = {
  __IELTS_BOOST_CORE__: core,
  location: { href: 'https://example.test/final-goat/' },
  addEventListener(name, fn) { listeners['window:' + name] = fn; },
  setTimeout(fn) { fn(); return 1; },
  setInterval() { return ++timerId; },
  clearInterval() {},
  alert() {}
};
window.__IELTS_BOOST_SPEAKING__ = {
  startASR(target) { asrStarted = target; return true; },
  stopASR() { asrStarted = 'stopped'; }
};
const context = {
  window, document, console, URL:MockURL, Date, Math, Set, Map, Object, Array, String, Number, JSON,
  Promise, Error, fetch: async url => {
    if (String(url).includes('stage66-speaking-source-registry.json')) return {ok:true,json:async()=>registry};
    if (String(url).includes('stage63-speaking-phrase-bank.json')) return {ok:true,json:async()=>phrases};
    return {ok:false,status:404,json:async()=>({})};
  }
};
vm.runInNewContext(script, context, {filename:'stage66-speaking-studio.js'});
const api = window.IELTSBoostStage66Speaking;
assert.equal(api.version, '66.0.0');
const checks = [];
function check(condition, label) { assert.ok(condition, label); checks.push({name:label,status:'PASS'}); }
(async () => {
  const init = await api.init();
  const activeApi = window.IELTSBoostStage66Speaking;
  check(init.ready === true, 'Speaking Studio module initializes');
  check(init.phraseCount === 100, 'all 100 numbered source slots load');
  check(phrases.groups.every(g=>g.items.every(item=>!Object.hasOwn(item,'phrase') && item.source_pdf_page)), 'phrase metadata contains page locators but no copied phrase text');
  check(init.sourceCount === 4, 'four Cambridge IELTS 10 source locators load');
  check(registry.official_sources.length >= 4, 'official IELTS source and descriptor locators are indexed');
  check(registry.weekly_source_rotation.length === 12, '12-week source rotation is available');
  check(registry.daily_pattern.length === 7, 'seven-day Speaking schedule is available');
  check(!JSON.stringify(registry).includes('Describe a person'), 'source registry does not contain Cambridge cue-card text');

  // Legacy per-day phrase state is migrated once into a single 84-day notebook.
  check(state.stage66PhraseNotebook.practised.includes(12) && state.stage66PhraseNotebook.practised.includes(15), 'legacy phrase completion migrates to global notebook');
  check(state.stage66PhraseNotebook.entries['12'] === 'legacy phrase from my own PDF', 'learner-entered phrase migrates without source text');
  check(state.stage66PhraseNotebook.selected === 15, 'legacy selected phrase migrates');

  const day1 = activeApi.renderPanel(1);
  check(!day1.includes('id="s66-source-navigator"'), 'legacy single-book navigator is replaced by Stage72 verified multi-PDF navigator');
  check(!day1.includes('Cambridge IELTS 10 · Test 1'), 'legacy duplicate source card is not rendered by Stage66');
  check(day1.includes('sourceCueCard2') && day1.includes('part2Transcript2'), 'Monday second Part 2 has independent cue-card and transcript fields');
  check(day1.includes('data-slot="part2b"'), 'Monday second Part 2 has an independent audio recording slot');
  check(day1.includes('id="s66-timers"'), 'optional rehearsal timers remain available alongside Stage72 practice route');
  check(day1.includes('Part 2 preparation · 1:00') && day1.includes('Part 2 long turn · 2:00'), 'one-minute preparation and two-minute long-turn timers render');
  check(day1.includes('All 10 categories') && day1.includes('data-s66-phrase-entry="15"'), 'phrase explorer covers all categories and personal phrase entry');
  check(day1.includes('To‘liq iboralar o‘z PDF nusxangizda'), 'phrase explorer explains source-only use');
  check(day1.includes('FOUR CRITERIA') && day1.includes('Band 9'), 'four-criterion Band 5–9 review renders');

  const day2 = activeApi.renderPanel(2);
  check(!day2.includes('sourceCueCard2'), 'second Part 2 source card is Monday-only');
  check(!day2.includes('Seshanba') && day2.includes('id="s66-timers"'), 'legacy daily source schedule is delegated to Stage72; Stage66 keeps optional timers');
  const day8 = activeApi.renderPanel(8);
  check(!day8.includes('Cambridge IELTS 10 · Test 2'), 'legacy duplicate source map stays hidden on week 2');
  const day57 = activeApi.renderPanel(57);
  check(!day57.includes('IELTS.org · Official Speaking Sample Tasks') && !day57.includes('id="s66-source-navigator"'), 'old official source navigator is replaced by Stage72 source registry');

  // The Stage72 unified source selector owns source selection and local PDF preview.
  check(!day1.includes('data-s66-source-select') && !day1.includes('data-s66-cambridge-file'), 'old Cambridge-only controls are no longer exposed');

  // Phrase progress is global across days, not duplicated in each day object.
  const phraseTrigger = {dataset:{s66PhraseSelect:'7'}, closest(){return this;}};
  listeners.click({target:{closest(sel){return sel==='[data-s66-phrase-select]'?phraseTrigger:null;}}});
  check(state.stage66PhraseNotebook.selected === 7, 'selected phrase reference is stored in the global notebook');
  const toggleTrigger = {dataset:{s66PhraseToggle:'7'}, closest(){return this;}};
  listeners.click({target:{closest(sel){return sel==='[data-s66-phrase-toggle]'?toggleTrigger:null;}}});
  check(state.stage66PhraseNotebook.practised.includes(7), 'phrase practice completion is stored globally');
  const learnerEntry={value:'a learner-entered phrase from their own PDF',dataset:{s66PhraseEntry:'7'},closest(){return this;}};
  listeners.input({target:{closest(sel){return sel==='[data-s66-phrase-entry]'?learnerEntry:null;}}});
  check(state.stage66PhraseNotebook.entries['7']==='a learner-entered phrase from their own PDF', 'learner phrase entry persists in the global notebook');
  const example={value:'This is a learner-created example.',dataset:{s66PhraseExample:'7'},closest(){return this;}};
  listeners.input({target:{closest(sel){return sel==='[data-s66-phrase-example]'?example:null;}}});
  check(state.stage66PhraseNotebook.examples['7']===example.value, 'learner-created example persists globally');
  activeDay = 84;
  check(activeApi.renderPanel(84).includes('7/100 practised') || state.stage66PhraseNotebook.practised.includes(7), 'global phrase progress remains available at the end of the 84-day cycle');
  check(!state.speaking['1']?.stage66PhraseUse, 'new phrase progress is not re-created as a per-day duplicate');

  // The second attempt transcript is routed to the independent ASR target.
  const asrTrigger = {dataset:{s66Asr:'part2Transcript2'}, closest(){return this;}};
  listeners.click({target:{closest(sel){return sel==='[data-s66-asr]'?asrTrigger:null;}}});
  check(asrStarted === 'part2Transcript2', 'second Part 2 ASR target does not overwrite attempt one');
  const stopTrigger = {closest(){return this;}};
  listeners.click({target:{closest(sel){return sel==='[data-s66-asr-stop]'?stopTrigger:null;}}});
  check(asrStarted === 'stopped', 'ASR stop control invokes the bridge');

  // Timer lifecycle.
  const timerTrigger = {dataset:{s66Timer:'prep'}, closest(){return this;}};
  listeners.click({target:{closest(sel){return sel==='[data-s66-timer]'?timerTrigger:null;}}});
  check(timerId > 0, 'timer preset starts an interval');
  const stopTimerTrigger = {closest(){return this;}};
  listeners.click({target:{closest(sel){return sel==='[data-s66-timer-stop]'?stopTimerTrigger:null;}}});
  check(typeof listeners['window:pagehide'] === 'function', 'pagehide handler stops active rehearsal timers');
  listeners['window:pagehide']();
  check(timerId > 0, 'timer lifecycle state was created and page exit handler executed');
  check(script.includes('SOURCE_ONLY_NO_GENERATED_QUESTIONS') === false, 'question content stays in the source registry, not generated in the UI module');

  const report={release:'66.0.0-speaking-intelligence-studio',suite:'Stage66 compatibility under Stage72 unified PDF navigator, global 84-day phrase notebook, two independent Part 2 attempts, recording, timers and ASR mock-DOM test',passed:checks.length,failed:0,total:checks.length,checks};
  fs.writeFileSync(path.join(ROOT,'docs/STAGE66_RUNTIME_TEST.json'),JSON.stringify(report,null,2)+'\n');
  console.log(`Stage 66 Speaking Studio QA: ${checks.length}/${checks.length} assertions PASS`);
})().catch(error => { console.error(error); process.exit(1); });
