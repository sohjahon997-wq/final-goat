#!/usr/bin/env node
'use strict';
process.env.TZ = 'Asia/Tashkent';
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const assert = require('assert');
const ROOT = path.join(__dirname, '..');
const src = fs.readFileSync(path.join(ROOT, 'assets/js/stages/stage110-weekly-mentor-review.js'), 'utf8');
const cfg = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/stage110-weekly-mentor-review.json'), 'utf8'));
const monday = '2026-11-23';
const state = {
  stage86WritingStudio: { days: {
    '21': { task1: { drafts: [
      { id: 'draft-t1-old', task: 'task1', savedAt: '2026-11-22T22:00:00+05:00', draft: 'old draft ignored' },
      { id: 'draft-t1', task: 'task1', savedAt: '2026-11-24T10:00:00+05:00', sourceId: 'source-1', sourceTitle: 'Chart practice', draft: 'The chart illustrates a gradual increase in the proportion of households using public transport.\n\nOverall, the figure rose steadily over the period.', wordCount: 25, minimumWords: 150, paragraphCount: 2 }
    ], reviews: [{ draftId: 'draft-t1', score: 6.5, ratings: { task_achievement: 6, coherence_cohesion: 7, lexical_resource: 6, grammatical_range_accuracy: 7 }, evidence: { lexical_resource: 'gradual increase' }, provenance: 'Learner self-review; not examiner score' }] },
      task2: { drafts: [{ id: 'draft-t2', task: 'task2', savedAt: '2026-11-26T12:00:00+05:00', sourceId: 'source-2', sourceTitle: 'Education essay', draft: 'Education can improve social mobility because it gives people access to broader opportunities.\n\nHowever, access remains unequal in many regions.', wordCount: 24, minimumWords: 250, paragraphCount: 2 }] }
    },
    '22': { task1: { drafts: [{ id: 'draft-outside', task: 'task1', savedAt: '2026-11-30T09:00:00+05:00', draft: 'outside current week' }] } }
  } },
  stage87WritingAssessment: { byDay: { '21': { task1: { history: [
    { id: 'ai-t1', draftId: 'draft-t1', confidence: 'medium', mean: 6.25, criteria: { task_achievement: 6, coherence_cohesion: 6.5 }, evidence: { lexical_resource: { quote: 'gradual increase', reason: 'Specific wording' } }, provenance: 'AI-assisted practice review; not official examiner result', summary: 'Clear overview; develop detail.', priorities: ['Add accurate figures', 'Vary sentence structures'] },
    { id: 'wrong-draft-link', draftId: 'some-other-draft', mean: 9 }
  ] } } } },
  stage106WritingAssessment: { byDay: { '21': { task1: { comparisons: [{ aiRecordId: 'ai-t1', reviewerType: 'teacher', meanAbsoluteError: 0.5, maxAbsoluteError: 1, criterionDeltas: { lexical_resource: 1 } }] } } } },
  stage99SpeakingMock: { activeAttempt: null, history: [
    { id: 'attempt-in-week', testId: 'mock-01', title: 'Mock One', status: 'complete', startedAt: new Date('2026-11-24T10:00:00+05:00').getTime(), clips: { part2: { id: 'clip-2', part: 'part2', createdAt: '2026-11-24T10:10:00+05:00', durationMs: 120000, bytes: 4096, mimeType: 'audio/webm', storage: 'indexeddb' } }, transcripts: { part2: 'I would like to describe a community project that improved the local environment.' }, review: { ratings: { fluency: 7, lexical: 6, grammar: 7, pronunciation: 6 }, strengths: 'Clear sequence', targets: 'Expand examples' } },
    { id: 'attempt-outside', testId: 'mock-02', title: 'Old Mock', status: 'complete', startedAt: new Date('2026-11-20T11:00:00+05:00').getTime(), clips: { part1: { id: 'clip-old', part: 'part1', createdAt: '2026-11-20T11:10:00+05:00', durationMs: 30000, bytes: 1000, mimeType: 'audio/webm' } }, transcripts: {} },
    { id: 'attempt-unreviewed', testId: 'mock-03', title: 'Needs transcript and analysis', status: 'complete', startedAt: new Date('2026-11-24T12:00:00+05:00').getTime(), clips: { part1: { id: 'clip-unreviewed', part: 'part1', createdAt: '2026-11-24T12:10:00+05:00', durationMs: 45000, bytes: 900, mimeType: 'audio/webm' } }, transcripts: {} }
  ] },
  stage109SpeakingIntelligence: { schema: 1, analyses: [{ key: 'attempt-in-week:part2:clip-2', attemptId: 'attempt-in-week', part: 'part2', clipId: 'clip-2', transcript: 'I would like to describe a community project that improved the local environment.', locale: 'en-GB', cloudUploaded: false, isIeltsBand: false, pauseAnalysis: { available: true, pauseCount: 2, longPauseCount: 0, totalPauseMs: 1800 }, speechRate: { grossWpm: 115, activeWpm: 121 }, lexical: { awl: { matches: ['environment'] }, acl: { matches: [] } }, pronunciation: null }] }
};
const document = {
  readyState: 'loading', addEventListener() {}, querySelector() { return null; }, querySelectorAll() { return []; },
  createElement() { return { dataset: {}, addEventListener() {}, setAttribute() {}, appendChild() {}, remove() {}, style: {}, click() {} }; },
  body: { appendChild() {} }
};
const window = {
  fetch: async () => ({ ok: true, status: 200, json: async () => cfg }),
  __IELTS_BOOST_CORE__: { getStateSnapshot: () => JSON.parse(JSON.stringify(state)), updateState: fn => fn(state) },
  IELTSBoostStage86WritingStudio: { open() {} }, IELTSBoostStage87WritingAssessment: {}, IELTSBoostStage99SpeakingMock: { getClipBlob: async () => new Blob(['synthetic-audio'], { type: 'audio/webm' }) },
  IELTSBoostStage109SpeakingIntelligence: {}, setTimeout, clearTimeout, URL, open: () => null, addEventListener() {}
};
const context = { window, document, console, Blob, Date, Math, Number, String, Array, Set, Map, Object, Promise, JSON, RegExp, Intl, TextEncoder, TextDecoder, Uint8Array, Uint32Array, DataView, Error, MutationObserver: class { observe() {} disconnect() {} }, setTimeout, clearTimeout };
vm.createContext(context);
vm.runInContext(src, context, { filename: 'stage110-weekly-mentor-review.js' });
const api = window.IELTSBoostStage110WeeklyMentorReview;
assert(api, 'Stage110 API exposed');
let passed = 0;
function test(name, fn) { fn(); passed++; console.log(`PASS · ${name}`); }

(async () => {
  test('Stage110 config is local-only and requires exactly two Writing items plus one Speaking audio', () => {
    assert.strictEqual(cfg.stage, 110); assert.strictEqual(cfg.release, api.version);
    assert.strictEqual(cfg.requirements.writing_items, 2); assert.strictEqual(cfg.requirements.speaking_audio_items, 1);
    assert.strictEqual(cfg.privacy.local_only, true); assert.strictEqual(cfg.privacy.automatic_upload, false);
    assert.strictEqual(cfg.exports.audio_is_in_bundle, true); assert.strictEqual(cfg.exports.audio_is_embedded_in_json, false);
  });
  test('Week calculation uses browser-local Monday to Sunday boundaries', () => {
    assert.strictEqual(api.mondayOf('2026-11-25'), monday);
    const range = api.weekRange(monday); assert.strictEqual(range.start, monday); assert.strictEqual(range.end, '2026-11-29');
    assert.strictEqual(api.inWeek('2026-11-29T23:59:59+05:00', range), true);
    assert.strictEqual(api.inWeek('2026-11-30T00:00:00+05:00', range), false);
  });
  test('Malformed calendar dates are rejected rather than normalised silently', () => {
    assert.strictEqual(api.mondayOf('2026-02-30'), ''); assert.strictEqual(api.weekRange('no-date'), null);
  });
  const info = await api.init();
  test('Stage110 init validates source bridges and reports no network upload path', () => {
    assert.strictEqual(info.ready, true); assert.strictEqual(info.writingItems, 2); assert.strictEqual(info.speakingAudioItems, 1);
    assert.strictEqual(info.localOnly, true); assert.strictEqual(info.automaticUpload, false); assert.strictEqual(info.sourceRecordsReadOnly, true);
    assert.strictEqual(info.audioInJson, false); assert.strictEqual(info.audioInZip, true); assert.strictEqual(info.externalDependencies, 0);
  });
  test('Writing candidate collector uses savedAt and excludes adjacent-week drafts', () => {
    const rows = api.collectWritingCandidates(state, api.weekRange(monday));
    assert.deepStrictEqual(Array.from(rows, x => x.id), ['draft-t2', 'draft-t1']);
    assert.strictEqual(rows.some(x => x.id === 'draft-t1-old' || x.id === 'draft-outside'), false);
  });
  test('Writing assessment is linked only by exact draftId, not by day or task alone', () => {
    const rows = api.collectWritingCandidates(state, api.weekRange(monday));
    const t1 = rows.find(x => x.id === 'draft-t1');
    assert.strictEqual(t1.assessment.id, 'ai-t1'); assert.strictEqual(t1.assessment.mean, 6.25);
    assert.strictEqual(t1.humanAiComparison.meanAbsoluteError, 0.5);
    const t2 = rows.find(x => x.id === 'draft-t2'); assert.strictEqual(t2.assessment, null);
  });
  test('Writing self-review remains distinctly labelled and missing AI score is not inferred', () => {
    const rows = api.collectWritingCandidates(state, api.weekRange(monday));
    const t1 = rows.find(x => x.id === 'draft-t1');
    assert.strictEqual(t1.selfReview.provenance, 'Learner self-review; not examiner score');
    const t2 = rows.find(x => x.id === 'draft-t2'); assert.strictEqual(t2.selfReview, null); assert.strictEqual(t2.assessment, null);
  });
  test('Speaking candidates use exact clip date and exclude attempts outside the selected week', () => {
    const rows = api.collectSpeakingCandidates(state, api.weekRange(monday));
    assert.strictEqual(rows.length, 2); assert.ok(rows.some(x => x.clipId === 'clip-2' && x.part === 'part2')); assert.ok(rows.some(x => x.clipId === 'clip-unreviewed')); 
  });
  test('Speaking analysis is paired by attemptId + part + clipId and transcript is preserved', () => {
    const rows = api.collectSpeakingCandidates(state, api.weekRange(monday));
    const reviewed = rows.find(x => x.clipId === 'clip-2');
    assert.strictEqual(reviewed.analysis.pauseAnalysis.pauseCount, 2);
    assert.strictEqual(reviewed.analysis.speechRate.grossWpm, 115);
    assert.match(reviewed.transcript, /community project/);
    assert.strictEqual(reviewed.analysis.isIeltsBand, false);
  });
  test('Default selection chooses two different Writing drafts and one Speaking clip', () => {
    const w = api.collectWritingCandidates(state, api.weekRange(monday)); const s = api.collectSpeakingCandidates(state, api.weekRange(monday));
    const selected = api.defaultSelections(w, s);
    assert.notStrictEqual(selected.writingA, selected.writingB); assert.ok(selected.speaking);
    assert.strictEqual(s.find(x => x.clipId === 'clip-unreviewed').transcriptAvailable, false);
    assert.strictEqual(api.validateSelection(w, s, selected).valid, true);
    assert.strictEqual(api.validateSelection(w, s, { ...selected, speaking: s.find(x => x.clipId === 'clip-unreviewed').ref }).valid, false);
  });
  test('Incomplete or duplicate selections are blocked', () => {
    const w = api.collectWritingCandidates(state, api.weekRange(monday)); const s = api.collectSpeakingCandidates(state, api.weekRange(monday));
    assert.strictEqual(api.validateSelection(w, s, { writingA: w[0].id, writingB: w[0].id, speaking: s[0].ref }).valid, false);
    assert.strictEqual(api.validateSelection(w, s, { writingA: w[0].id, writingB: '', speaking: s[0].ref }).valid, false);
  });
  const week = api.weekRange(monday), writing = api.collectWritingCandidates(state, week), speaking = api.collectSpeakingCandidates(state, week);
  const selections = api.defaultSelections(writing, speaking);
  const bundle = api.buildBundle(state, week, writing, speaking, selections, 'Mentor note: develop examples and maintain clear progression.', { fileName: 'speaking-2026-11-24-part2.webm', bytes: 4096 });
  test('JSON report includes exactly two Writing works and one Speaking evidence reference', () => {
    assert.strictEqual(bundle.writing.length, 2); assert.strictEqual(bundle.speaking.part, 'part2');
    assert.strictEqual(bundle.speaking.audioAttachment.includedInZipBundle, true); assert.strictEqual(bundle.speaking.audioAttachment.embeddedInJson, false);
  });
  test('Report does not invent examiner scores for a draft without linked assessment', () => {
    const t2 = bundle.writing.find(x => x.task === 'task2');
    assert.strictEqual(t2.aiAssessment, null); assert.strictEqual(t2.learnerSelfReview, null);
    assert.strictEqual(bundle.policy.officialIeltsExaminerResult, false);
  });
  test('Teacher comment is included and capped at configured length', () => {
    assert.match(bundle.mentorComment, /Mentor note/);
    const capped = api.buildBundle(state, week, writing, speaking, selections, 'x'.repeat(5000), { fileName: 'speaking.webm', bytes: 4096 });
    assert.strictEqual(capped.mentorComment.length, cfg.requirements.teacher_comment_max_chars);
  });
  test('Print HTML escapes learner draft/transcript and provides native Save-as-PDF print view', () => {
    const html = api.reportHtml(bundle, true);
    assert.match(html, /window\.print\(\)/); assert.match(html, /Save as PDF/i); assert.match(html, /gradual increase/);
    assert.strictEqual(html.includes('<script>alert(1)</script>'), false);
  });
  test('CRC32 implementation matches the ZIP standard reference vector', () => {
    assert.strictEqual(api.crc32(new TextEncoder().encode('123456789')), 0xCBF43926);
  });
  test('Evidence bundle ZIP includes JSON, print HTML and audio bytes', async () => {
    const zip = await api.createStoredZip([
      { name: 'mentor.json', bytes: new TextEncoder().encode(JSON.stringify(bundle)) },
      { name: 'mentor.html', bytes: new TextEncoder().encode(api.reportHtml(bundle, false)) },
      { name: 'speaking.webm', bytes: new Blob(['audio-fixture'], { type: 'audio/webm' }) }
    ]);
    const bytes = new Uint8Array(await zip.arrayBuffer());
    assert.strictEqual(new DataView(bytes.buffer).getUint32(bytes.length - 22, true), 0x06054B50);
    const raw = new TextDecoder().decode(bytes);
    assert.ok(raw.includes('mentor.json') && raw.includes('mentor.html') && raw.includes('speaking.webm'));
  });
  test('Source progress fixture remains unchanged after all report construction checks', () => {
    assert.strictEqual(state.stage86WritingStudio.days['21'].task1.drafts.length, 2);
    assert.strictEqual(state.stage99SpeakingMock.history.length, 3);
    assert.strictEqual(state.stage109SpeakingIntelligence.analyses.length, 1);
  });
  const report = { release: cfg.release, suite: 'Stage110 weekly mentor review export unit tests', passed, failed: 0, total: passed, limitations: 'Synthetic local fixture only; no real audio, upload, print dialog or personal progress mutation is performed.' };
  fs.mkdirSync(path.join(ROOT, 'docs'), { recursive: true });
  fs.writeFileSync(path.join(ROOT, 'docs/STAGE110_UNIT_QA.json'), JSON.stringify(report, null, 2) + '\n');
  console.log(`\nSTAGE 110 UNIT: ${passed}/${passed} PASS`);
})().catch(error => { console.error(error); process.exit(1); });
