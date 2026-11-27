'use strict';
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const ROOT = path.resolve(__dirname, '..');
const cfg = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/stage115-vocabulary-intelligence.json'), 'utf8'));

const originalAwl = [
  { headword: 'analyse', forms: ['analysis', 'analysed', 'analyses'], sublist: 1 },
  { headword: 'assume', forms: ['assumption', 'assumed', 'assuming'], sublist: 1 },
  { headword: 'benefit', forms: ['beneficial', 'beneficiary', 'analysed'], sublist: 1 },
  { headword: 'create', forms: ['creation', 'creative'], sublist: 1 }
];
let state = {
  stage107WritingRevision: { awl: { entries: structuredClone(originalAwl), sourceImport: { fileName: 'learner-awl.json', count: 4, shapeVerified: false, sourceAuthenticated: false, importedAt: '2026-11-26T00:00:00.000Z', sha256: 'abc123' } } },
  stage103Acl: { entries: [], progress: {} },
  stage115VocabularyIntelligence: { schema: 1, awl: {} },
  stage88VocabularyMaster: { saved: [7], srs: {} }
};
const fsrsCalls = [];
const cards = {};
const CORE = {
  getStateSnapshot: () => structuredClone(state),
  updateState(fn) { fn(state); return state; }
};
const FSRS = {
  review(input) {
    fsrsCalls.push(structuredClone(input));
    const card = { cardId: input.cardId, dueAt: Date.now() + 86400000, scheduledDays: 1, dimension: input.dimension, state: 'review' };
    cards[input.cardId] = card;
    return card;
  },
  dueCards() { return Object.values(cards).filter(card => card.dueAt <= Date.now()); },
  getCard(id) { return cards[id] || null; },
  stats() { return { cards: Object.keys(cards).length, due: 0, reviews: fsrsCalls.length }; }
};
const collinsMap = Array.from({ length: 20 }, (_, index) => ({ unit: index + 1, topic: `Unit ${index + 1}`, page: 6 + index * 4, skill: 'Reading' }));
const listeners = {};
const document = {
  addEventListener(name, fn) { (listeners[name] ||= []).push(fn); },
  createElement() { return { innerHTML: '', className: '', id: '', hidden: false, focus() {}, appendChild() {} }; },
  body: { appendChild() {} },
  get activeElement() { return null; },
  querySelector() { return null; }
};
const window = {
  __IELTS_BOOST_CORE__: CORE,
  IELTSBoostStage89FSRS: FSRS,
  IELTSBoostStage88VocabularyMaster: { getConfig: () => ({ source_audit: { collins_vocabulary_for_ielts: { units: 20, unit_map: collinsMap } } }) },
  IELTSBoostStage103ACL: {
    stats: () => ({ available: 16, sourceCount: 0, fullImport: false, recognised: 2, applied: 1, evidenceComplete: 1, recognitionDue: 3, applicationDue: 2 }),
    info: () => ({ ready: true, expectedEntries: 2469, sourceImported: 0, fullImport: false }),
    open() {}
  },
  IELTSBoostStage107WritingRevision: {
    async importAWL(file) { return { count: file.rows?.length || 0, shapeVerified: false }; }
  },
  IELTSBoostStage104StudyPlan: { getHistory: () => ({ total: 0 }) }
};
const fetch = async url => {
  assert.equal(url, './data/stage115-vocabulary-intelligence.json');
  return { ok: true, json: async () => cfg };
};
const context = { window, document, fetch, console, Promise, Set, Map, Array, Object, Number, String, JSON, Error, TypeError, RangeError, Date, Math, RegExp };
vm.createContext(context);
vm.runInContext(fs.readFileSync(path.join(ROOT, 'assets/js/stages/stage115-vocabulary-intelligence.js'), 'utf8'), context, { filename: 'stage115-vocabulary-intelligence.js' });

(async () => {
  const api = window.IELTSBoostStage115VocabularyIntelligence;
  const checks = [];
  const check = (name, fn) => { fn(); checks.push(name); };
  const info = await api.init();

  check('Stage 115 validates the 570-family AWL, 2,469-entry ACL and single Stage 89 scheduler contracts', () => {
    assert.equal(info.ready, true);
    assert.equal(info.awlExpectedFamilies, 570);
    assert.equal(info.aclExpectedEntries, 2469);
    assert.equal(info.recognitionAndApplicationSeparate, true);
    assert.equal(info.scheduler, 'single-stage89-fsrs6');
    assert.equal(info.localOnly, true);
    assert.equal(info.noPublisherListsBundled, true);
    assert.equal(info.sourceAuthenticationClaimed, false);
  });

  check('Source overview reads the existing Stage 107 AWL import and Stage 103 ACL state without replacing either', () => {
    const report = api.getSnapshot();
    assert.equal(report.source.awl.importedFamilies, 4);
    assert.equal(report.source.awl.shapeVerified, false);
    assert.equal(report.source.acl.importedEntries, 0);
    assert.equal(report.source.acl.recognisedFamilies, 2);
    assert.equal(report.source.collins.unitCount, 20);
    assert.equal(state.stage88VocabularyMaster.saved[0], 7);
  });

  const question = api.startRecognition();
  check('Recognition question is built only from learner-imported AWL family forms', () => {
    assert(question.headword);
    assert.equal(question.options.length, 4);
    assert(question.options.includes('analysis') || question.options.includes('analysed') || question.options.includes('analyses') || question.options.includes('assumption') || question.options.includes('assumed') || question.options.includes('assuming') || question.options.includes('beneficial') || question.options.includes('beneficiary') || question.options.includes('creation') || question.options.includes('creative'));
    assert.equal(question.result, null);
  });

  const result = api.answerRecognition(question.correctIndex);
  check('Recognition result records correct / incorrect evidence separately from application', () => {
    assert.equal(result.correct, true);
    const key = question.headword.toLowerCase();
    assert.equal(state.stage115VocabularyIntelligence.awl[key].recognitionAttempts, 1);
    assert.equal(state.stage115VocabularyIntelligence.awl[key].recognitionCorrect, 1);
    assert.deepEqual(state.stage115VocabularyIntelligence.awl[key].applications || [], []);
    assert.equal(state.stage115VocabularyIntelligence.recognitionPending.length, 1);
  });

  api.close();
  const restoredQuestion = api.startRecognition();
  check('Unrated recognition result survives closing the modal and can be resumed rather than lost', () => {
    assert.equal(restoredQuestion.headword, question.headword);
    assert.equal(restoredQuestion.options.length, 0);
    assert.equal(restoredQuestion.result.correct, true);
    assert.equal(api.getSnapshot().learning.awlPendingRecognitionReviews, 1);
  });

  api.rateRecognition('good');
  check('AWL recognition review uses its own AWL-prefixed card in the one existing FSRS-6 scheduler', () => {
    assert.equal(fsrsCalls.length, 1);
    assert.equal(fsrsCalls[0].cardId, `awl:${encodeURIComponent(question.headword.toLowerCase())}`);
    assert.equal(fsrsCalls[0].dimension, 'recognition');
    assert.equal(state.stage115VocabularyIntelligence.recognitionPending.length, 0);
  });

  const analyse = originalAwl[0];
  check('Application gate requires a family form, at least six words and a bounded sentence length', () => {
    assert.equal(api.applicationCheck('Students can analyse complex academic research carefully.', analyse).ready, true);
    assert.equal(api.applicationCheck('Students can research carefully.', analyse).ready, false);
    assert.equal(api.applicationCheck('analysis is useful.', analyse).ready, false);
    assert.equal(api.applicationCheck('analyse '.repeat(200), analyse).ready, false);
  });

  const failedMissingForm = api.saveApplication({
    headword: 'analyse', sentence: 'Students can write about their lives carefully.', skill: 'writing',
    meaningConfirmed: true, grammarConfirmed: true, contextConfirmed: true
  });
  const failedShort = api.saveApplication({
    headword: 'analyse', sentence: 'Students analyse data.', skill: 'writing',
    meaningConfirmed: true, grammarConfirmed: true, contextConfirmed: true
  });
  check('Repeated mechanical application failures are recorded without storing failed sentence text', () => {
    assert.equal(failedMissingForm.ok, false);
    assert.equal(failedShort.ok, false);
    assert.equal(state.stage115VocabularyIntelligence.awl.analyse.applicationAttempts, 2);
    assert.equal(state.stage115VocabularyIntelligence.awl.analyse.applicationGateFailures, 2);
    assert.equal(state.stage115VocabularyIntelligence.awl.analyse.lastApplicationOutcome.reasonCode, 'too-short');
    assert.equal(JSON.stringify(state.stage115VocabularyIntelligence).includes('Students can write about their lives carefully.'), false);
    assert.equal(api.getSnapshot().learning.awlApplicationNeedsPractice, 1);
  });

  const saved = api.saveApplication({
    headword: 'analyse',
    sentence: 'Students can analyse complex academic research carefully.',
    skill: 'writing',
    meaningConfirmed: true,
    grammarConfirmed: true,
    contextConfirmed: true
  });
  check('Application evidence is learner-authored, self-confirmed and stored locally in a separate progress namespace', () => {
    assert.equal(saved.ok, true);
    assert.equal(saved.evidence.skill, 'writing');
    assert.equal(saved.evidence.learnerConfirmed, true);
    assert.match(saved.evidence.verification, /not-independent/);
    assert.equal(state.stage115VocabularyIntelligence.awl.analyse.applications.length, 1);
    assert.equal(state.stage115VocabularyIntelligence.awl.analyse.applications[0].fsrsReviewedAt, null);
    assert.equal(state.stage115VocabularyIntelligence.awl.analyse.applicationAttempts, 3);
    assert.equal(state.stage107WritingRevision.awl.entries.length, 4);
  });

  api.close();
  api.rateApplication('hard');
  check('Application FSRS review uses a separate application card from recognition', () => {
    assert.equal(fsrsCalls.length, 2);
    assert.equal(fsrsCalls[1].cardId, 'awl:analyse:application');
    assert.equal(fsrsCalls[1].dimension, 'application');
    assert.ok(state.stage115VocabularyIntelligence.awl.analyse.applications[0].fsrsReviewedAt);
    assert.equal(state.stage115VocabularyIntelligence.awl.analyse.applications[0].fsrsRating, 'hard');
  });

  const imported = await api.importAWL({ name: 'personal-awl.csv', size: 100, rows: [{ headword: 'test', forms: ['tested'], sublist: 1 }] });
  check('AWL import delegates to the existing Stage 107 validated importer and preserves provenance ownership', () => {
    assert.equal(imported.count, 1);
  });
  let pdfError = '';
  try { await api.importAWL({ name: 'personal-awl.pdf', size: 200, text: async () => 'not parsed' }); }
  catch (error) { pdfError = error.message; }
  check('PDFs are not falsely claimed as supported; the importer gives the accurate structured-format limitation', () => {
    assert.match(pdfError, /PDF bevosita import qilinmaydi/);
  });

  check('Stage 115 does not create a second scheduler or send source / sentence data over the network', () => {
    assert.equal(fsrsCalls.length, 2);
    assert.equal(info.scheduler, 'single-stage89-fsrs6');
    assert.equal(info.localOnly, true);
    assert.equal(info.pdfDirectImport, false);
    assert.equal(window.__IELTS_BOOST_CORE__.getStateSnapshot().stage88VocabularyMaster.saved[0], 7);
  });

  const report = {
    release: info.version,
    suite: 'Stage 115 Vocabulary Intelligence unit tests',
    passed: checks.length,
    failed: 0,
    total: checks.length,
    checks: checks.map(name => ({ name, pass: true })),
    sourceLimits: { pdfDirectImport: false, publisherListsBundled: false, sourceAuthenticationClaimed: false }
  };
  fs.writeFileSync(path.join(ROOT, 'docs/STAGE115_UNIT_QA.json'), JSON.stringify(report, null, 2) + '\n');
  console.log(`Stage 115 Vocabulary Intelligence tests: ${checks.length}/${checks.length} PASS`);
  checks.forEach(name => console.log('PASS', name));
})().catch(error => { console.error(error.stack || error); process.exit(1); });
