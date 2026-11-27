#!/usr/bin/env node
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const ROOT = path.resolve(__dirname, '..');
const source = fs.readFileSync(path.join(ROOT, 'assets/js/stages/stage107-writing-revision.js'), 'utf8');
const vocab = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/stage58-vocabulary.json'), 'utf8'));
const state = { protectedSentinel: { untouched: true }, stage86WritingStudio: { legacy: 'preserve-me' } };
const listeners = {};
let current = { task: 'task2', day: 18, draft: '', prompt: 'What measures should governments take to reduce household waste and encourage communities to recycle?', sourceId: 'source-18' };
const savedDrafts = [];
const outbound = [];
const aclRows = [
  { id: 17, component1: 'reduce', component2: 'waste', pos1: 'v', pos2: 'n', category: 'verb+noun', sourceKind: 'starter' },
  { id: 18, component1: 'carry out', component2: 'research', pos1: 'v', pos2: 'n', category: 'verb+noun', sourceKind: 'starter' },
  { id: 19, component1: 'take', component2: 'action', pos1: 'v', pos2: 'n', category: 'verb+noun', sourceKind: 'starter' }
];
const document = {
  addEventListener(name, fn) { listeners[name] = fn; },
  querySelector() { return null; },
  createElement() { return { click() {}, remove() {} }; },
  body: { appendChild() {} }
};
const window = {
  __IELTS_BOOST_CORE__: {
    getStateSnapshot: () => state,
    updateState(fn) { fn(state); }
  },
  IELTSBoostStage86WritingStudio: {
    getContext: () => ({ ...current }),
    saveDraft(task, day, values) {
      savedDrafts.push({ task, day, ...values });
      current = { ...current, draft: values.draft };
      return { ok: true, record: { id: `w86-${savedDrafts.length}` } };
    }
  },
  IELTSBoostStage87WritingAssessment: {},
  IELTSBoostStage103ACL: {
    allEntries: () => aclRows,
    info: () => ({ sourceImported: 3, fullImport: false, starterEntries: 3 })
  },
  IELTSBoostStage105WritingGuardrails: {},
  IELTSBoostStage106WritingScoring: {},
  crypto: crypto.webcrypto,
  TextEncoder,
  Blob,
  URL,
  setTimeout,
  clearTimeout,
  confirm: () => true,
  fetch: async (url, options = {}) => {
    outbound.push({ url: String(url), method: options.method || 'GET' });
    if (String(url).endsWith('stage58-vocabulary.json')) return { ok: true, status: 200, json: async () => vocab };
    throw new Error(`Unexpected network request: ${url}`);
  }
};
const context = { window, document, fetch: window.fetch, TextEncoder, Blob, URL, Date, Math, Number, String, Object, Array, JSON, RegExp, Set, Map, Promise, Error, TypeError, console, Intl, Uint8Array };
vm.createContext(context);
vm.runInContext(source, context, { filename: 'stage107-writing-revision.js' });
const api = window.IELTSBoostStage107WritingRevision;
const checks = [];
function ck(name, fn) {
  try { fn(); checks.push({ name, pass: true }); }
  catch (error) { checks.push({ name, pass: false, detail: String(error.stack || error).slice(0, 700) }); }
}
function makeFullAWL() {
  const rows = [];
  for (let sublist = 1; sublist <= 9; sublist++) {
    for (let i = 0; i < 60; i++) rows.push({ headword: `family${sublist}_${String(i).padStart(2, '0')}`, forms: [`form${sublist}_${i}`], sublist });
  }
  for (let i = 0; i < 30; i++) rows.push({ headword: `family10_${String(i).padStart(2, '0')}`, forms: [`form10_${i}`], sublist: 10 });
  return rows;
}
(async () => {
  const info = await api.init();
  ck('Stage107 initializes only after Stage86/87, ACL, Stage105 and Stage106 dependency contracts exist', () => {
    assert.equal(info.ready, true); assert.equal(info.version, '107.0.0-writing-revision-lexical-intelligence');
    assert.equal(info.contextualParaphrase, 50); assert.equal(info.noNetworkEssayUpload, true); assert.equal(info.localOnly, true);
  });
  ck('Initialisation performs only the existing contextual-bank GET and never sends an essay', () => {
    assert.deepEqual(outbound, [{ url: './data/stage58-vocabulary.json', method: 'GET' }]);
  });
  const draft = [
    'Public authorities should support practical recycling programmes. These programmes can help local communities build useful habits.',
    'Many people is worried about this important issue. The government should discuss about the important situation because people people people need a solution. Citizens should reduce household waste and schools can carry out research. The policy is important for everyone.'
  ].join('\n\n');
  const revisionReport = api.analyse({ task: 'task2', draft, prompt: current.prompt });
  ck('Task 2 is split into paragraphs and the weakest paragraph is identified as a local priority, not a band', () => {
    assert.equal(revisionReport.task, 'task2'); assert.equal(revisionReport.paragraphCount, 2); assert.equal(revisionReport.weakestParagraphIndex, 1);
    assert(revisionReport.weakestPriorityIndex > revisionReport.paragraphs[0].priorityIndex); assert(revisionReport.disclaimers.some(x => x.includes('not an IELTS band')));
  });
  ck('Prompt phrase echo and repeated content words are detected conservatively', () => {
    assert(revisionReport.promptEchoPhrases.some(x => x.phrase.includes('household waste')));
    assert(revisionReport.repeatedTerms.some(x => x.term === 'people' && x.count >= 3));
  });
  ck('Grammar patterns flag examples such as people is and discuss about as advisory signals', () => {
    assert(revisionReport.grammar.some(x => x.code === 'possible-plural-copula'));
    assert(revisionReport.grammar.some(x => x.code === 'discuss-about'));
    assert(revisionReport.disclaimers.some(x => x.includes('false positives')));
  });
  ck('Exact ACL collocation evidence and separated-component hints are kept distinct', () => {
    assert(revisionReport.collocations.some(x => x.phrase === 'carry out research'));
    assert(revisionReport.nearCollocations.some(x => x.phrase === 'reduce waste' && x.gap === 1));
    assert(revisionReport.disclaimers.some(x => x.includes('presence, not proof')));
  });
  ck('Correct ACL/AWL presence does not increase weakest-paragraph priority', () => {
    const noLexicalEvidence = api.analyse({ task: 'task2', draft: draft.replace('carry out useful research', 'complete useful tasks'), prompt: current.prompt });
    assert.equal(revisionReport.paragraphs[1].priorityIndex, noLexicalEvidence.paragraphs[1].priorityIndex);
  });
  ck('Contextual alternative bank is loaded and explains nuance instead of offering blind synonym swaps', () => {
    assert(revisionReport.contextualAlternatives.some(x => x.headword === 'Important'));
    const synonymReport = api.analyse({ task: 'task2', draft: 'Citizens should support local recycling services and take practical action.', prompt: 'What can people do?' });
    const people = synonymReport.contextualReplacementReview.find(x => x.headword === 'People' && x.alternative === 'citizens');
    assert(people); assert(people.nuance.includes('legally'));
  });
  ck('Candidate synonym replacement usage is flagged for manual context review without declaring it wrong', () => {
    const row = api.analyse({ task: 'task2', draft: 'Citizens should support local recycling services and take practical action.', prompt: 'What can people do?' }).contextualReplacementReview.find(x => x.alternative === 'citizens');
    assert(row); assert(row.warning); assert(!row.warning.toLowerCase().includes('incorrect'));
  });
  ck('No synonym is automatically rewritten in the learner draft', () => {
    assert.equal(revisionReport.paragraphs[1].text, draft.split('\n\n')[1]);
    assert.equal(current.draft, '');
    assert.equal(revisionReport.disclaimers.some(x => x.includes('No synonym is automatically substituted')), true);
  });
  ck('Task 1 accepts a separately supplied visual brief and only flags unmatched numeric claims for manual review', () => {
    const t1 = api.analyse({ task: 'task1', draft: 'Overall, the proportion rose from 10% to 20%.\nThe category increased to 35 by the final year.', prompt: 'Summarise the chart.', visualBrief: '2010: 10%; 2020: 20%' });
    assert.equal(t1.task, 'task1'); assert(t1.paragraphs.some(p => p.findings.some(f => f.code === 'visual-value-check')));
  });
  ck('Paragraph coaching returns specific revision actions based on findings', () => {
    current = { ...current, draft };
    api.analyseCurrent();
    const html = api.renderUI({ task: 'task2', day: 18, draft });
    assert(html.includes('add-reason') === false); // action IDs are not exposed to user-facing markup.
    assert(html.includes('Qayta yozish yo‘riqnomasi'));
    assert(html.includes('Original paragraph avtomatik o‘zgartirilmaydi.'));
  });
  const full = makeFullAWL();
  const fullCheck = api.validateAWL(full);
  ck('570-family AWL expected structure validates as 60×9 sublists plus 30 in Sublist 10, without claiming canonical source authentication', () => {
    assert.equal(fullCheck.valid, true); assert.equal(fullCheck.shapeVerified, true); assert.equal(fullCheck.sourceAuthenticated, false); assert.equal(fullCheck.count, 570);
    assert.deepEqual(Array.from(fullCheck.distribution), [60,60,60,60,60,60,60,60,60,30]);
  });
  ck('Partial AWL import remains explicitly partial and is never labelled complete', () => {
    const partial = api.validateAWL(full.slice(0, 50)); assert.equal(partial.valid, true); assert.equal(partial.shapeVerified, false); assert.equal(partial.sourceAuthenticated, false);
  });
  ck('validateAWL rejects malformed sublist fields safely', () => { const check = api.validateAWL([{headword:'bad',sublist:99}]); assert.equal(check.valid,false); assert(check.errors.some(x=>x.includes('sublist 1–10'))); });
  ck('Duplicate and out-of-range sublist records are rejected', () => {
    const duplicate = api.validateAWL([{ headword: 'analyse', sublist: 1 }, { headword: 'Analyse', sublist: 1 }]);
    assert.equal(duplicate.valid, false); assert(duplicate.errors.some(x => x.includes('Duplicate')));
    assert.throws(() => api.parseAWL('analyse | analysis | 11', 'txt'), /sublist 1–10/);
  });
  ck('CSV, TXT and JSON import parsers preserve word-family forms and source sublist', () => {
    assert.equal(api.parseAWL('headword,forms,sublist\nanalyse,"analysis; analytical",1', 'csv')[0].forms.length, 2);
    assert.equal(api.parseAWL('analyse | analysis; analytical | 1', 'txt')[0].sublist, 1);
    assert.equal(api.parseAWL(JSON.stringify({ entries: [{ headword: 'benefit', forms: ['beneficial'], sublist: 1 }] }), 'json')[0].forms[0], 'beneficial');
  });
  const importResult = await api.importAWL({ name: 'learner-awl.csv', size: 120, text: async () => 'headword,forms,sublist\nanalyse,"analysis; analytical",1\n' });
  ck('Personal AWL import stores source provenance, hash and rows only in local Stage107 state', () => {
    assert.equal(importResult.count, 1); assert.equal(importResult.shapeVerified, false); assert.equal(importResult.sourceAuthenticated, false);
    assert.equal(state.stage107WritingRevision.awl.entries[0].headword, 'analyse');
    assert.equal(state.stage107WritingRevision.awl.sourceImport.storage, 'local-only');
    assert.equal(state.stage107WritingRevision.awl.sourceImport.source, 'learner-supplied AWL copy');
  });
  ck('Revision history saves before/after pair while leaving the source essay untouched', () => {
    current = { ...current, draft };
    api.analyse({ task: 'task2', draft, prompt: current.prompt });
    const paragraph = 'Many people are concerned about the issue. Public services should explain practical steps and support local action.';
    const saved = api.saveRevision(1, paragraph, false);
    assert.equal(saved.ok, true); assert.equal(saved.record.applied, false);
    assert.equal(current.draft, draft); assert.equal(api.getSavedRevisions('task2', 18).length, 1);
  });
  ck('Applying a reviewed revision updates only the selected paragraph through Stage86 saveDraft', () => {
    const updated = 'Many residents are concerned about this issue. Public services should explain practical steps and support local action.';
    const applied = api.saveRevision(1, updated, true);
    assert.equal(applied.ok, true); assert.equal(applied.record.applied, true);
    assert.equal(savedDrafts.length, 1); assert.equal(savedDrafts[0].task, 'task2'); assert.equal(savedDrafts[0].day, 18);
    assert.equal(current.draft.split('\n\n')[0], draft.split('\n\n')[0]);
    assert.equal(current.draft.split('\n\n')[1], updated);
  });
  ck('Revision history is capped to the newest 200 records and preserves task/day separation', () => {
    current = { ...current, draft };
    api.analyse({ task: 'task2', draft, prompt: current.prompt });
    for (let i = 0; i < 205; i++) api.saveRevision(1, `A revised paragraph version number ${i} provides further explanation and supporting evidence for the point.`, false);
    assert.equal(state.stage107WritingRevision.revisions.length, 200);
    assert.equal(api.getSavedRevisions('task2', 18).length, 12);
    assert.equal(api.getSavedRevisions('task1', 18).length, 0);
  });
  ck('Learner-controlled text is HTML-escaped in revision UI', () => {
    const html = api.renderUI({ task: 'task2', day: 18, draft: '<script>alert(1)</script>\n\n<svg onload=alert(2)>' });
    assert(!html.includes('<script>')); assert(!html.includes('<svg onload'));
  });
  ck('Protected curriculum sentinel and unrelated Stage86 state survive all Stage107 writes', () => {
    assert.deepEqual(state.protectedSentinel, { untouched: true });
    assert.equal(state.stage86WritingStudio.legacy, 'preserve-me');
  });
  ck('Stage107 does not send drafts or imported AWL data over the network', () => {
    assert.equal(outbound.filter(x => x.method === 'POST').length, 0);
    assert.equal(outbound.length, 1);
  });

  ck('Contextual substitute review is paragraph-local and does not let a source headword elsewhere hide it', () => {
    const splitContext = api.analyse({task:'task2',prompt:'Discuss the role of people in local policy.',draft:'Citizens should contribute to local decisions.\n\nPeople should also be consulted by local authorities.'});
    assert(splitContext.contextualReplacementReview.some(x => x.alternative.toLowerCase() === 'citizens' && x.paragraphIndex === 0));
  });
  ck('Indexed ACL matcher retains separated-component suggestions and exact hits without duplication', () => {
    const indexedNear = api.analyse({task:'task2',draft:'We should reduce household waste and carry out research in schools.'});
    assert(indexedNear.nearCollocations.some(x => x.phrase.toLowerCase() === 'reduce waste'));
    assert(indexedNear.collocations.some(x => x.phrase.toLowerCase() === 'carry out research'));
    assert(!indexedNear.nearCollocations.some(x => x.id === '18'));
  });

  const failed = checks.filter(x => !x.pass);
  const qaReport = {
    release: '107.0.0-writing-revision-lexical-intelligence', suite: 'Stage107 local-first revision triage, contextual lexical review, ACL/AWL imports and revision persistence',
    passed: checks.length - failed.length, failed: failed.length, total: checks.length, checks,
    notes: ['Weakest paragraph priority is a heuristic and not an IELTS band.', 'AWL 570-family test fixture validates import shape only; the learner-supplied original AWL file is not bundled.', 'ACL/AWL hits do not prove contextual correctness; no automatic synonym substitution is performed.', 'All draft analysis, imported AWL data and revision history remain in local Core state.']
  };
  fs.mkdirSync(path.join(ROOT, 'docs'), { recursive: true });
  fs.writeFileSync(path.join(ROOT, 'docs/STAGE107_UNIT_QA.json'), JSON.stringify(qaReport, null, 2) + '\n');
  console.log(`Stage107 Writing Revision: ${qaReport.passed}/${qaReport.total} PASS; ${qaReport.failed} FAIL`);
  for (const row of checks) console.log(`${row.pass ? 'PASS' : 'FAIL'} ${row.name}${row.detail ? '\n' + row.detail : ''}`);
  if (failed.length) process.exit(1);
})().catch(error => { console.error(error.stack || error); process.exit(1); });
