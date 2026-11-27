/* IELTS Boost · Stage 110 · Weekly Mentor Review Export
 * Builds a learner-controlled, local-only weekly evidence packet from existing Stage86/87
 * Writing records and Stage99/109 Speaking records. It never copies or uploads source data.
 * PDF is produced through the browser's native Print → Save as PDF flow; JSON and audio
 * are separately downloadable, and an offline ZIP bundle includes JSON + HTML + audio.
 */
(function (g, d) {
  'use strict';

  const VERSION = '110.0.0-weekly-mentor-review-export';
  const ID = 'stage110-weekly-mentor-review-export';
  const CFG_URL = './data/stage110-weekly-mentor-review.json';
  const STATE_KEY = 'stage110MentorReview';
  const $ = (selector, root = d) => root.querySelector(selector);
  const $$ = (selector, root = d) => Array.from(root.querySelectorAll(selector));
  const esc = value => String(value ?? '').replace(/[&<>"']/g, ch => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[ch]));
  const clone = value => JSON.parse(JSON.stringify(value));
  const tidy = value => String(value ?? '').replace(/\u00a0/g, ' ').replace(/[\t ]+/g, ' ').trim();
  const wordCount = value => (String(value || '').match(/[A-Za-z0-9]+(?:['’][A-Za-z0-9]+)*(?:-[A-Za-z0-9]+)*/g) || []).length;
  const nowIso = () => new Date().toISOString();
  const MONTHS_UZ = ['yanvar','fevral','mart','aprel','may','iyun','iyul','avgust','sentabr','oktabr','noyabr','dekabr'];
  const formatBytes = bytes => { const size = Math.max(0, Number(bytes) || 0); return size < 1024 ? `${size} bytes` : `${(size / 1024).toFixed(1)} KB`; };
  const MAX_AUDIO_BYTES = 20 * 1024 * 1024;

  let cfg = null;
  let ready = false;
  let opened = false;
  let overlay = null;
  let observer = null;
  let lastFocus = null;
  let currentWeekStart = '';
  let currentSelections = { writingA: '', writingB: '', speaking: '' };
  let teacherComment = '';
  let persistTimer = null;
  let exportBusy = false;
  const objectUrls = new Set();

  function localDateString(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }
  function parseLocalDate(value) {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(value || ''));
    if (!match) return null;
    const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]), 12, 0, 0, 0);
    if (date.getFullYear() !== Number(match[1]) || date.getMonth() !== Number(match[2]) - 1 || date.getDate() !== Number(match[3])) return null;
    return date;
  }
  function mondayOf(dateValue) {
    const date = dateValue instanceof Date ? new Date(dateValue.getTime()) : parseLocalDate(dateValue);
    if (!date || Number.isNaN(date.getTime())) return '';
    date.setHours(12, 0, 0, 0);
    const delta = (date.getDay() + 6) % 7;
    date.setDate(date.getDate() - delta);
    return localDateString(date);
  }
  function weekRange(weekStartValue) {
    const start = parseLocalDate(weekStartValue);
    if (!start) return null;
    const monday = new Date(start.getFullYear(), start.getMonth(), start.getDate(), 0, 0, 0, 0);
    const end = new Date(monday.getTime()); end.setDate(end.getDate() + 7);
    const sunday = new Date(end.getTime()); sunday.setDate(sunday.getDate() - 1);
    return { start: localDateString(monday), end: localDateString(sunday), startMs: monday.getTime(), endExclusiveMs: end.getTime() };
  }
  function parseTimestamp(value) {
    if (typeof value === 'number' && Number.isFinite(value)) return value > 0 && value < 1e12 ? value * 1000 : value;
    if (typeof value !== 'string' || !value.trim()) return null;
    const time = Date.parse(value);
    return Number.isFinite(time) ? time : null;
  }
  function inWeek(value, range) {
    const time = parseTimestamp(value);
    return !!range && time !== null && time >= range.startMs && time < range.endExclusiveMs;
  }
  function safeId(value, max = 180) { return String(value ?? '').replace(/[\u0000-\u001f]/g, '').slice(0, max); }
  function safeFilename(value, max = 80) { return String(value || 'speaking-audio').toLowerCase().replace(/[^a-z0-9._-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, max) || 'speaking-audio'; }
  function dateLabel(value) {
    const ms = parseTimestamp(value);
    if (ms === null) return 'Sana ko‘rsatilmagan';
    const date = new Date(ms);
    return `${date.getDate()}-${MONTHS_UZ[date.getMonth()]}, ${date.getFullYear()}`;
  }
  function snapshot() {
    try { return g.__IELTS_BOOST_CORE__?.getStateSnapshot?.() || {}; }
    catch (_) { return {}; }
  }
  function rootState(state = snapshot()) {
    const raw = state[STATE_KEY];
    return raw && typeof raw === 'object' ? raw : { schema: 1, preferences: {}, weeks: {} };
  }
  function weekState(weekStart = currentWeekStart, state = snapshot()) {
    const row = rootState(state).weeks?.[weekStart];
    return row && typeof row === 'object' ? row : { selections: {}, teacherComment: '', lastExport: null };
  }
  function saveWeekState(mutator) {
    const core = g.__IELTS_BOOST_CORE__;
    if (!core?.updateState) throw new Error('Mahalliy progress API topilmadi. O‘zgarish saqlanmadi.');
    core.updateState(state => {
      const current = state[STATE_KEY] && typeof state[STATE_KEY] === 'object'
        ? state[STATE_KEY] : { schema: 1, preferences: {}, weeks: {} };
      current.schema = 1;
      current.preferences = current.preferences && typeof current.preferences === 'object' ? current.preferences : {};
      current.weeks = current.weeks && typeof current.weeks === 'object' ? current.weeks : {};
      current.weeks[currentWeekStart] = current.weeks[currentWeekStart] || { selections: {}, teacherComment: '', lastExport: null };
      mutator(current, current.weeks[currentWeekStart]);
      current.updatedAt = nowIso();
      state[STATE_KEY] = current;
    }, false);
    return true;
  }
  function scheduleSave() {
    if (persistTimer) g.clearTimeout(persistTimer);
    persistTimer = g.setTimeout(() => {
      persistTimer = null;
      try {
        saveWeekState((root, week) => {
          week.selections = { ...currentSelections };
          week.teacherComment = String(teacherComment).slice(0, cfg.requirements.teacher_comment_max_chars);
          root.preferences.weekStart = currentWeekStart;
        });
      } catch (error) { showStatus(error.message, true); }
    }, 250);
  }

  function assessmentForWriting(state, day, task, draftId) {
    const bucket = state.stage87WritingAssessment?.byDay?.[String(day)]?.[task];
    const history = Array.isArray(bucket?.history) ? bucket.history : [];
    const match = history.filter(item => item?.draftId === draftId).sort((a, b) => (parseTimestamp(b.savedAt) || 0) - (parseTimestamp(a.savedAt) || 0))[0] || null;
    const selfReviews = state.stage86WritingStudio?.days?.[String(day)]?.[task]?.reviews;
    const selfReview = (Array.isArray(selfReviews) ? selfReviews : []).filter(item => item?.draftId === draftId).sort((a,b) => (parseTimestamp(b.reviewedAt) || 0) - (parseTimestamp(a.reviewedAt) || 0))[0] || null;
    const comparisons = state.stage106WritingAssessment?.byDay?.[String(day)]?.[task]?.comparisons;
    const comparison = (Array.isArray(comparisons) ? comparisons : []).filter(item => item?.aiRecordId === match?.id).sort((a,b) => (parseTimestamp(b.savedAt) || 0) - (parseTimestamp(a.savedAt) || 0))[0] || null;
    return { ai: match, self: selfReview, comparison };
  }

  function collectWritingCandidates(state, range) {
    const days = state.stage86WritingStudio?.days || {};
    const rows = [];
    Object.entries(days).forEach(([dayKey, dayValue]) => {
      const dayNumber = Number(dayKey);
      if (!Number.isInteger(dayNumber) || dayNumber < 1 || dayNumber > 84 || !dayValue || typeof dayValue !== 'object') return;
      ['task1', 'task2'].forEach(task => {
        const taskRow = dayValue[task] || {};
        const drafts = Array.isArray(taskRow.drafts) ? taskRow.drafts : [];
        drafts.forEach((draft, index) => {
          if (!draft || typeof draft !== 'object' || !draft.id || !String(draft.draft || '').trim()) return;
          if (String(draft.task || task) !== task || !inWeek(draft.savedAt, range)) return;
          if (String(draft.draft).length > cfg.requirements.writing_draft_max_chars) return;
          const links = assessmentForWriting(state, dayNumber, task, draft.id);
          rows.push({
            id: safeId(draft.id), task, day: dayNumber, week: Math.ceil(dayNumber / 7),
            savedAt: draft.savedAt, sourceId: safeId(draft.sourceId || '', 160), sourceTitle: safeId(draft.sourceTitle || 'Manba nomi saqlanmagan', 220),
            exposureStatus: safeId(draft.exposureStatus || 'not-recorded', 100), wordCount: Number(draft.wordCount) || wordCount(draft.draft),
            paragraphCount: Number(draft.paragraphCount) || String(draft.draft).trim().split(/\n\s*\n/).filter(x => x.trim()).length,
            minimumWords: Number(draft.minimumWords) || (task === 'task1' ? 150 : 250), draft: String(draft.draft),
            assessment: links.ai ? {
              kind: 'ai-assisted-practice-review', id: safeId(links.ai.id), provenance: safeId(links.ai.provenance || 'AI-assisted practice feedback', 260),
              confidence: safeId(links.ai.confidence || 'not-recorded', 20), mean: links.ai.mean !== null && links.ai.mean !== undefined && Number.isFinite(Number(links.ai.mean)) ? Number(links.ai.mean) : null,
              criteria: links.ai.criteria && typeof links.ai.criteria === 'object' ? clone(links.ai.criteria) : null,
              evidence: links.ai.evidence && typeof links.ai.evidence === 'object' ? clone(links.ai.evidence) : null,
              summary: String(links.ai.summary || '').slice(0, 1800), priorities: Array.isArray(links.ai.priorities) ? links.ai.priorities.slice(0, 5).map(x => String(x).slice(0, 300)) : []
            } : null,
            selfReview: links.self ? {
              provenance: safeId(links.self.provenance || 'Learner self-review', 220), score: links.self.score !== null && links.self.score !== undefined && Number.isFinite(Number(links.self.score)) ? Number(links.self.score) : null,
              ratings: links.self.ratings && typeof links.self.ratings === 'object' ? clone(links.self.ratings) : null,
              evidence: links.self.evidence && typeof links.self.evidence === 'object' ? clone(links.self.evidence) : null,
              summary: String(links.self.summary || '').slice(0, 1600)
            } : null,
            humanAiComparison: links.comparison ? {
              reviewerType: safeId(links.comparison.reviewerType || 'teacher', 40), meanAbsoluteError: Number(links.comparison.meanAbsoluteError),
              maxAbsoluteError: Number(links.comparison.maxAbsoluteError), criterionDeltas: clone(links.comparison.criterionDeltas || {})
            } : null,
            draftIndex: index
          });
        });
      });
    });
    return rows.sort((a, b) => (parseTimestamp(b.savedAt) || 0) - (parseTimestamp(a.savedAt) || 0));
  }

  function collectSpeakingCandidates(state, range) {
    const stored = state.stage99SpeakingMock || {};
    const attempts = [];
    if (stored.activeAttempt && typeof stored.activeAttempt === 'object') attempts.push(stored.activeAttempt);
    if (Array.isArray(stored.history)) attempts.push(...stored.history);
    const analysisRows = Array.isArray(state.stage109SpeakingIntelligence?.analyses) ? state.stage109SpeakingIntelligence.analyses : [];
    const uniqueAttempts = new Map();
    attempts.forEach(attempt => { if (attempt?.id) uniqueAttempts.set(String(attempt.id), attempt); });
    const rows = [];
    uniqueAttempts.forEach(attempt => {
      const clips = attempt.clips && typeof attempt.clips === 'object' ? attempt.clips : {};
      ['part1', 'part2', 'part3'].forEach(part => {
        const clip = clips[part];
        if (!clip?.id) return;
        const createdAt = clip.createdAt || attempt.startedAt || attempt.updatedAt;
        if (!inWeek(createdAt, range)) return;
        const analysis = analysisRows.find(item => item?.attemptId === attempt.id && item?.part === part && item?.clipId === clip.id) || null;
        const manualTranscript = String(attempt.transcripts?.[part] || '');
        const transcript = String(analysis?.transcript || manualTranscript).slice(0, cfg.requirements.transcript_max_chars);
        rows.push({
          ref: `${safeId(attempt.id, 120)}|${part}|${safeId(clip.id, 120)}`,
          attemptId: safeId(attempt.id, 120), testId: safeId(attempt.testId || '', 60), attemptTitle: safeId(attempt.title || 'Speaking Mock', 180),
          attemptStatus: safeId(attempt.status || 'unknown', 24), part, clipId: safeId(clip.id, 120),
          createdAt, durationMs: Math.max(0, Number(clip.durationMs) || 0), bytes: Math.max(0, Number(clip.bytes) || 0),
          mimeType: safeId(clip.mimeType || 'audio/webm', 100), storage: safeId(clip.storage || 'unknown', 30),
          fileName: safeFilename(`speaking-${localDateString(new Date(parseTimestamp(createdAt) || Date.now()))}-${part}.${String(clip.mimeType || '').includes('mp4') ? 'mp4' : 'webm'}`),
          transcript, transcriptAvailable: !!transcript.trim(),
          review: attempt.review && typeof attempt.review === 'object' ? {
            ratings: clone(attempt.review.ratings || {}), strengths: String(attempt.review.strengths || '').slice(0, 1600), targets: String(attempt.review.targets || '').slice(0, 1600)
          } : null,
          analysis: analysis ? {
            createdAt: analysis.createdAt || null, locale: safeId(analysis.locale || '', 12), provider: safeId(analysis.provider || '', 120),
            cloudUploaded: !!analysis.cloudUploaded, isIeltsBand: false,
            pauseAnalysis: analysis.pauseAnalysis || analysis.localPauses || null,
            speechRate: analysis.speechRate || null,
            lexical: analysis.lexical || null,
            pronunciation: analysis.pronunciation || null,
            azureMetadata: analysis.azureMetadata || null
          } : null
        });
      });
    });
    return rows.sort((a, b) => (parseTimestamp(b.createdAt) || 0) - (parseTimestamp(a.createdAt) || 0));
  }

  function defaultSelections(writing, speaking, saved = {}) {
    const valid = id => writing.some(item => item.id === id);
    let a = valid(saved.writingA) ? saved.writingA : '';
    let b = valid(saved.writingB) ? saved.writingB : '';
    if (!a) a = writing.find(item => item.task === 'task1')?.id || writing[0]?.id || '';
    if (!b) b = writing.find(item => item.task === 'task2' && item.id !== a)?.id || writing.find(item => item.id !== a)?.id || '';
    if (a === b) b = writing.find(item => item.id !== a)?.id || '';
    const usableSpeaking = speaking.filter(item => item.transcriptAvailable && item.analysis);
    const speakingRef = usableSpeaking.some(item => item.ref === saved.speaking) ? saved.speaking : usableSpeaking[0]?.ref || '';
    return { writingA: a, writingB: b, speaking: speakingRef };
  }

  function validateSelection(writing, speaking, selections) {
    const errors = [];
    const first = writing.find(item => item.id === selections.writingA);
    const second = writing.find(item => item.id === selections.writingB);
    const audio = speaking.find(item => item.ref === selections.speaking);
    if (!first) errors.push('1-Writing ishi tanlanmagan yoki ushbu haftada saqlanmagan.');
    if (!second) errors.push('2-Writing ishi tanlanmagan yoki ushbu haftada saqlanmagan.');
    if (first && second && first.id === second.id) errors.push('Ikki slot uchun bir xil Writing draft tanlangan.');
    if (!audio) errors.push('Speaking audio tanlanmagan yoki ushbu haftada mavjud emas.');
    else {
      if (!audio.transcriptAvailable) errors.push('Speaking transcript mavjud emas. Avval Stage 109 tahlili yoki Stage 99 transcriptini tayyorlang.');
      if (!audio.analysis) errors.push('Tanlangan Speaking audio uchun Stage 109 tahlili topilmadi. Avval lokal Speaking tahlilini bajaring.');
    }
    if (first && second && first.draft === second.draft && first.id !== second.id) errors.push('Ikki Writing yozuvi matni aynan bir xil; ikkinchi boshqa ishni tanlang.');
    return { valid: errors.length === 0, errors, writing: [first, second].filter(Boolean), speaking: audio || null };
  }

  function buildBundle(state, range, writing, speaking, selections, note, audioInfo = {}) {
    const selected = validateSelection(writing, speaking, selections);
    if (!selected.valid) throw new Error(selected.errors.join(' '));
    const comment = String(note || '').trim().slice(0, cfg.requirements.teacher_comment_max_chars);
    return {
      schema: 'IELTS-Boost.WeeklyMentorReview', schemaVersion: 1, release: VERSION,
      generatedAt: nowIso(), timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'browser-local',
      week: { type: 'calendar-week', firstDay: 'Monday', lastDay: 'Sunday', start: range.start, end: range.end, timezone: 'browser-local' },
      privacy: { localOnly: true, automaticUpload: false, userInitiatedExport: true, selectedRecordsOnly: true },
      policy: { officialIeltsExaminerResult: false, learnerPracticeEvidenceOnly: true, missingScoresInferred: false, aiAndHumanReviewsSeparated: true },
      writing: selected.writing.map(item => ({
        id: item.id, task: item.task, day: item.day, curriculumWeek: item.week, savedAt: item.savedAt,
        source: { id: item.sourceId, title: item.sourceTitle, exposureStatus: item.exposureStatus },
        wordCount: item.wordCount, minimumWords: item.minimumWords, wordMinimumMet: item.wordCount >= item.minimumWords,
        paragraphCount: item.paragraphCount, draft: item.draft,
        aiAssessment: item.assessment, learnerSelfReview: item.selfReview, humanAiComparison: item.humanAiComparison
      })),
      speaking: {
        attemptId: selected.speaking.attemptId, testId: selected.speaking.testId, title: selected.speaking.attemptTitle,
        part: selected.speaking.part, recordedAt: selected.speaking.createdAt, durationMs: selected.speaking.durationMs,
        transcript: selected.speaking.transcript || null, transcriptAvailable: selected.speaking.transcriptAvailable,
        learnerReflection: selected.speaking.review, analysis: selected.speaking.analysis,
        audioAttachment: {
          fileName: safeFilename(audioInfo.fileName || selected.speaking.fileName), mimeType: selected.speaking.mimeType,
          bytes: Number(audioInfo.bytes ?? selected.speaking.bytes) || 0, includedInZipBundle: true,
          embeddedInJson: false, downloadAsSeparateFileAvailable: true
        },
        assessmentNotice: 'Speaking transcript and acoustic metrics are supplementary evidence only; they are not an official IELTS band or examiner decision.'
      },
      mentorComment: comment,
      completeness: { writingItems: 2, speakingAudioItems: 1, audioBlobVerified: true, writingAssessmentMayBeMissing: selected.writing.some(item => !item.assessment && !item.selfReview) },
      sourceStateNote: 'Original progress, drafts, assessments and audio were read only. This export did not modify or delete source records.'
    };
  }

  function crc32(bytes) {
    let crc = 0xFFFFFFFF;
    for (let i = 0; i < bytes.length; i++) {
      crc ^= bytes[i];
      for (let bit = 0; bit < 8; bit++) crc = (crc >>> 1) ^ ((crc & 1) ? 0xEDB88320 : 0);
    }
    return (crc ^ 0xFFFFFFFF) >>> 0;
  }
  function dosDateTime(date = new Date()) {
    const year = Math.max(1980, date.getFullYear());
    const dosTime = (date.getHours() << 11) | (date.getMinutes() << 5) | Math.floor(date.getSeconds() / 2);
    const dosDate = ((year - 1980) << 9) | ((date.getMonth() + 1) << 5) | date.getDate();
    return { dosTime, dosDate };
  }
  async function createStoredZip(files) {
    const encoder = new TextEncoder();
    const locals = [], centrals = [];
    let offset = 0;
    const { dosTime, dosDate } = dosDateTime();
    for (const file of files) {
      const name = encoder.encode(file.name);
      const data = file.bytes instanceof Uint8Array ? file.bytes : new Uint8Array(await file.bytes.arrayBuffer());
      if (!name.length || name.length > 220 || data.length > 0xFFFFFFFF) throw new Error('ZIP fayl nomi yoki hajmi noto‘g‘ri.');
      const crc = crc32(data);
      const local = new Uint8Array(30 + name.length + data.length);
      const lv = new DataView(local.buffer);
      lv.setUint32(0, 0x04034B50, true); lv.setUint16(4, 20, true); lv.setUint16(6, 0x0800, true);
      lv.setUint16(8, 0, true); lv.setUint16(10, dosTime, true); lv.setUint16(12, dosDate, true);
      lv.setUint32(14, crc, true); lv.setUint32(18, data.length, true); lv.setUint32(22, data.length, true);
      lv.setUint16(26, name.length, true); lv.setUint16(28, 0, true);
      local.set(name, 30); local.set(data, 30 + name.length);
      const central = new Uint8Array(46 + name.length);
      const cv = new DataView(central.buffer);
      cv.setUint32(0, 0x02014B50, true); cv.setUint16(4, 20, true); cv.setUint16(6, 20, true);
      cv.setUint16(8, 0x0800, true); cv.setUint16(10, 0, true); cv.setUint16(12, dosTime, true); cv.setUint16(14, dosDate, true);
      cv.setUint32(16, crc, true); cv.setUint32(20, data.length, true); cv.setUint32(24, data.length, true);
      cv.setUint16(28, name.length, true); cv.setUint16(30, 0, true); cv.setUint16(32, 0, true);
      cv.setUint16(34, 0, true); cv.setUint16(36, 0, true); cv.setUint32(38, 0, true); cv.setUint32(42, offset, true);
      central.set(name, 46);
      locals.push(local); centrals.push(central); offset += local.length;
    }
    const centralSize = centrals.reduce((sum, row) => sum + row.length, 0);
    const end = new Uint8Array(22); const ev = new DataView(end.buffer);
    ev.setUint32(0, 0x06054B50, true); ev.setUint16(4, 0, true); ev.setUint16(6, 0, true);
    ev.setUint16(8, files.length, true); ev.setUint16(10, files.length, true);
    ev.setUint32(12, centralSize, true); ev.setUint32(16, offset, true); ev.setUint16(20, 0, true);
    return new Blob([...locals, ...centrals, end], { type: 'application/zip' });
  }

  function reportHtml(bundle, printable = true) {
    const writing = bundle.writing.map((item, index) => {
      const assessment = item.aiAssessment || null;
      const self = item.learnerSelfReview || null;
      const scoreBlock = assessment
        ? `<p><b>AI-assisted task mean:</b> ${assessment.mean == null ? 'Not recorded' : `${esc(assessment.mean)} / 9`} · Confidence: ${esc(assessment.confidence || 'not recorded')} · <small>${esc(assessment.provenance || '')}</small></p>`
        : self ? `<p><b>Learner self-review:</b> ${self.score == null ? 'No mean recorded' : `${esc(self.score)} / 9`} · <small>${esc(self.provenance || '')}</small></p>`
          : '<p class="muted">No linked criterion review was found for this exact saved draft. No score was inferred.</p>';
      const criteria = assessment?.criteria || self?.ratings || {};
      const labels = { task_achievement:'Task Achievement', task_response:'Task Response', coherence_cohesion:'Coherence & Cohesion', lexical_resource:'Lexical Resource', grammatical_range_accuracy:'Grammatical Range & Accuracy' };
      const scoreRows = Object.entries(criteria).map(([key, value]) => {
        const band = typeof value === 'object' ? value.band : value;
        const evidence = assessment?.evidence?.[key]?.quote || self?.evidence?.[key] || '';
        const reason = assessment?.evidence?.[key]?.reason || '';
        return `<tr><th>${esc(labels[key] || key)}</th><td>${band == null ? '—' : esc(band)}</td><td>${esc(evidence)}</td><td>${esc(reason)}</td></tr>`;
      }).join('');
      const comparison = item.humanAiComparison ? `<h3>Human / AI comparison</h3><p class="meta">Reviewer: ${esc(item.humanAiComparison.reviewerType)} · Mean absolute error: ${Number.isFinite(item.humanAiComparison.meanAbsoluteError) ? esc(item.humanAiComparison.meanAbsoluteError) : 'Not recorded'} · Maximum absolute error: ${Number.isFinite(item.humanAiComparison.maxAbsoluteError) ? esc(item.humanAiComparison.maxAbsoluteError) : 'Not recorded'}</p><p class="meta">Criterion deltas: ${esc(Object.entries(item.humanAiComparison.criterionDeltas || {}).map(([key,value]) => `${labels[key] || key}: ${value}`).join(' · ') || 'Not recorded')}</p>` : '';
      return `<section class="writing-item"><h2>Writing ${index + 1} · ${item.task === 'task1' ? 'Academic Task 1' : 'Academic Task 2'}</h2><p class="meta">${esc(dateLabel(item.savedAt))} · Day ${item.day} · ${item.wordCount} words · ${item.paragraphCount} paragraphs · Source: ${esc(item.source.title)}</p><p class="meta">Word minimum: ${item.wordMinimumMet ? 'met' : 'not met'} (${item.minimumWords} required)</p>${scoreBlock}${scoreRows ? `<table><thead><tr><th>Criterion</th><th>Score</th><th>Evidence</th><th>Reason</th></tr></thead><tbody>${scoreRows}</tbody></table>` : ''}${assessment?.summary ? `<h3>Assessment summary</h3><p>${esc(assessment.summary)}</p>` : ''}${assessment?.priorities?.length ? `<h3>Next priorities</h3><ol>${assessment.priorities.map(x => `<li>${esc(x)}</li>`).join('')}</ol>` : ''}${comparison}<h3>Candidate response</h3><pre class="draft">${esc(item.draft)}</pre></section>`;
    }).join('');
    const speaking = bundle.speaking;
    const pause = speaking.analysis?.pauseAnalysis;
    const pace = speaking.analysis?.speechRate;
    const metrics = [
      ['Recording', `${esc(speaking.part)} · ${esc(dateLabel(speaking.recordedAt))} · ${Math.round(speaking.durationMs / 1000)}s`],
      ['Transcript', speaking.transcriptAvailable ? `${wordCount(speaking.transcript)} words` : 'Not available'],
      ['Speech rate', pace?.grossWpm == null ? 'Not available' : `${esc(pace.grossWpm)} gross WPM · ${pace.activeWpm == null ? 'active WPM unavailable' : `${esc(pace.activeWpm)} active WPM`}`],
      ['Pause estimate', pause?.available ? `${esc(pause.pauseCount ?? pause.pauses?.length ?? 0)} pauses · ${Math.round(Number(pause.totalPauseMs) / 1000)}s total` : 'Not available'],
      ['Pronunciation', speaking.analysis?.pronunciation ? 'Azure assistive output available (not IELTS score)' : 'No Azure pronunciation result']
    ];
    const ratingLabels = { fluency:'Fluency', lexical:'Lexical Resource', grammar:'Grammar', pronunciation:'Pronunciation' };
    const ratingRows = Object.entries(speaking.learnerReflection?.ratings || {}).map(([key,value]) => `<tr><th>${esc(ratingLabels[key] || key)}</th><td>${esc(value)}</td></tr>`).join('');
    const speakingReview = speaking.learnerReflection ? `<h3>Learner self-review · not examiner scoring</h3>${ratingRows ? `<table><tbody>${ratingRows}</tbody></table>` : '<p class="muted">No self-ratings saved.</p>'}<p><b>Strengths:</b> ${esc(speaking.learnerReflection.strengths || '—')}</p><p><b>Targets:</b> ${esc(speaking.learnerReflection.targets || '—')}</p>` : '';
    const awlMatches = speaking.analysis?.lexical?.awl?.matches || [];
    const aclMatches = speaking.analysis?.lexical?.acl?.matches || [];
    const awlLabels = awlMatches.slice(0,20).map(item => typeof item === 'string' ? item : item?.headword || item?.word || '').filter(Boolean);
    const aclLabels = aclMatches.slice(0,20).map(item => typeof item === 'string' ? item : item?.phrase || '').filter(Boolean);
    const lexicalBlock = speaking.analysis?.lexical ? `<h3>AWL / ACL transcript matches · supplementary evidence</h3><p>AWL: ${awlMatches.length} matched families · ACL: ${aclMatches.length} matched phrases.</p><p>${awlLabels.length ? `AWL: ${esc(awlLabels.join(', '))}` : 'AWL matches: none recorded.'}</p><p>${aclLabels.length ? `ACL: ${esc(aclLabels.join('; '))}` : 'ACL matches: none recorded.'}</p><p class="muted">Lexical matches indicate that items were found in the transcript; they do not establish correct, natural or context-appropriate use.</p>` : '';
    return `<!doctype html><html lang="uz"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Weekly Mentor Review · ${esc(bundle.week.start)}</title><style>
      :root{color-scheme:light}*{box-sizing:border-box}body{font-family:Arial,Helvetica,sans-serif;color:#1a2734;margin:0;background:#fff;font-size:10.5pt;line-height:1.48}main{max-width:850px;margin:0 auto;padding:28px}h1{font-size:23pt;line-height:1.15;margin:0 0 6px}h2{font-size:16pt;margin:22px 0 5px}h3{font-size:11pt;margin:14px 0 4px}.kicker{font-size:8pt;letter-spacing:1.2px;color:#557184;font-weight:bold}.meta,.muted,small{color:#526373;font-size:9pt}.summary{border:1px solid #dce4eb;border-radius:10px;padding:12px;margin:16px 0;background:#f8fafc}.pill{display:inline-block;border:1px solid #cdd9e2;border-radius:20px;padding:3px 8px;margin:2px;font-size:8pt}.writing-item{break-inside:avoid-page;border-top:1px solid #d6e0e8;padding-top:8px;margin-top:22px}table{width:100%;border-collapse:collapse;font-size:8.5pt;margin:8px 0 12px}th,td{border:1px solid #d7e0e7;padding:6px;vertical-align:top;text-align:left;overflow-wrap:anywhere}th{background:#f3f6f8}.draft,.transcript{white-space:pre-wrap;overflow-wrap:anywhere;font-family:Arial,Helvetica,sans-serif;font-size:9.5pt;line-height:1.5;background:#fafbfc;border:1px solid #e0e6eb;border-radius:8px;padding:12px}.notice{background:#fff7e8;border-left:4px solid #b17a2b;padding:10px;margin:12px 0}.footer{margin-top:24px;padding-top:10px;border-top:1px solid #d9e1e8;color:#5a6876;font-size:8pt}.actions{display:flex;gap:8px;margin-bottom:20px}.actions button{padding:10px 14px;border:0;border-radius:8px;background:#176b8c;color:white;font-weight:bold;cursor:pointer}@page{size:A4;margin:14mm}@media print{main{max-width:none;padding:0}.actions{display:none}.writing-item{break-inside:auto}h2,h3{break-after:avoid}.draft,.transcript{break-inside:auto}}
    </style></head><body><main><div class="actions"><button onclick="window.print()">Print / Save as PDF</button><button onclick="window.close()">Close</button></div><div class="kicker">IELTS BOOST · STAGE 110 · LOCAL-ONLY EXPORT</div><h1>Weekly Mentor Review</h1><p class="meta">${esc(bundle.week.start)} — ${esc(bundle.week.end)} · Generated ${esc(dateLabel(bundle.generatedAt))} · Timezone: ${esc(bundle.timezone)}</p>
      <div class="summary"><b>Packet contents</b><div><span class="pill">2 Writing drafts</span><span class="pill">1 Speaking audio attachment</span><span class="pill">JSON evidence</span></div><p class="meta">Speaking file: ${esc(speaking.audioAttachment.fileName)} · ${esc(formatBytes(speaking.audioAttachment.bytes))} · Downloaded as a separate audio file or included in the ZIP evidence bundle.</p></div>
      <div class="notice"><b>Assessment notice:</b> This packet contains practice evidence, learner self-review and (where available) AI-assisted feedback. It is not an official IELTS result and does not represent an official examiner decision. Missing assessment data is not inferred.</div>
      ${writing}<section class="speaking-item"><h2>Speaking evidence · ${esc(speaking.part)}</h2><p class="meta">${esc(speaking.title)} · Attempt ${esc(speaking.attemptId)}</p><table><tbody>${metrics.map(([k,v])=>`<tr><th>${esc(k)}</th><td>${v}</td></tr>`).join('')}</tbody></table>${speakingReview}${lexicalBlock}${speaking.transcriptAvailable ? `<h3>Transcript</h3><pre class="transcript">${esc(speaking.transcript)}</pre>` : '<p class="muted">Transcript is not available for this audio clip. The audio file is still included in the ZIP evidence bundle.</p>'}</section>
      <section><h2>Mentor / teacher notes</h2><pre class="transcript">${esc(bundle.mentorComment || 'No teacher comment was entered.')}</pre></section>
      <div class="footer">Generated locally by IELTS Boost Stage 110. Selected records only. Source Writing records, Speaking recordings and analysis history were read only; nothing was automatically uploaded or deleted.</div></main>${printable ? '<script>window.addEventListener("load",()=>setTimeout(()=>{try{window.focus();window.print()}catch(_){}} ,350));</script>' : ''}</body></html>`;
  }

  function renderSelect(label, name, options, value, placeholder) {
    return `<label class="s110-field"><span>${esc(label)}</span><select data-s110-select="${name}"><option value="">${esc(placeholder)}</option>${options.map(item => `<option value="${esc(item.value)}" ${item.value === value ? 'selected' : ''}>${esc(item.label)}</option>`).join('')}</select></label>`;
  }
  function statusClass(error) { return error ? 's110-status error' : 's110-status'; }
  function showStatus(message, error = false) {
    const node = $('#s110-status', overlay || d);
    if (node) { node.className = statusClass(error); node.textContent = String(message || ''); }
  }
  function createOverlay() {
    if (overlay && overlay.isConnected) return overlay;
    overlay = d.createElement('div'); overlay.id = 's110-overlay'; overlay.className = 's110-overlay'; overlay.hidden = true;
    overlay.innerHTML = `<section class="s110-dialog" role="dialog" aria-modal="true" aria-labelledby="s110-title"><header class="s110-header"><div><span class="s110-kicker">IELTS BOOST · STAGE 110</span><h1 id="s110-title">Weekly Mentor Review</h1><p>Haftalik 2 ta Writing ishi + 1 ta Speaking audio. Barcha ma’lumotlar ushbu brauzerda yig‘iladi.</p></div><button type="button" class="s110-close" data-s110-action="close" aria-label="Hisobot oynasini yopish">×</button></header><div id="s110-body"></div></section>`;
    d.body.appendChild(overlay);
    return overlay;
  }
  function getCandidateLists() {
    const state = snapshot();
    const range = weekRange(currentWeekStart);
    const writing = collectWritingCandidates(state, range);
    const speaking = collectSpeakingCandidates(state, range);
    return { state, range, writing, speaking };
  }
  function normalizeSelections(writing, speaking) {
    const saved = weekState(currentWeekStart).selections || {};
    const next = defaultSelections(writing, speaking, { ...saved, ...currentSelections });
    if (!currentSelections.writingA && !currentSelections.writingB && !currentSelections.speaking) currentSelections = next;
    else {
      currentSelections = {
        writingA: writing.some(x => x.id === currentSelections.writingA) ? currentSelections.writingA : next.writingA,
        writingB: writing.some(x => x.id === currentSelections.writingB && x.id !== currentSelections.writingA) ? currentSelections.writingB : next.writingB,
        speaking: speaking.some(x => x.ref === currentSelections.speaking) ? currentSelections.speaking : next.speaking
      };
    }
    if (currentSelections.writingA === currentSelections.writingB) currentSelections.writingB = writing.find(x => x.id !== currentSelections.writingA)?.id || '';
  }
  function selectedSummary(writing, speaking) {
    const result = validateSelection(writing, speaking, currentSelections);
    if (!result.valid) return `<div class="s110-empty"><b>Eksport uchun ma’lumot yetarli emas</b><p>${result.errors.map(esc).join('<br>')}</p></div>`;
    const rows = result.writing.map((item, index) => `<div class="s110-selected-row"><b>Writing ${index + 1} · ${item.task === 'task1' ? 'Task 1' : 'Task 2'}</b><span>${item.wordCount} words · ${esc(dateLabel(item.savedAt))}</span><small>${item.assessment ? `Assessment linked · mean ${item.assessment.mean ?? 'not recorded'}` : item.selfReview ? 'Learner self-review linked' : 'No linked score; draft will still be included'}</small></div>`).join('');
    const audio = result.speaking;
    return `<div class="s110-selected-grid">${rows}<div class="s110-selected-row"><b>Speaking · ${esc(audio.part.toUpperCase())}</b><span>${Math.round(audio.durationMs / 1000)} sec · ${Math.round(audio.bytes / 1024)} KB</span><small>${audio.transcriptAvailable ? `${wordCount(audio.transcript)} transcript words` : 'No transcript linked'} · ${audio.analysis ? 'Stage109 analysis linked' : 'No Stage109 analysis'}</small></div></div>`;
  }
  function render() {
    if (!opened) return;
    const host = $('#s110-body', overlay);
    if (!host) return;
    const { range, writing, speaking } = getCandidateLists();
    if (!range) { host.innerHTML = '<p class="s110-empty">Hafta sanasi noto‘g‘ri.</p>'; return; }
    normalizeSelections(writing, speaking);
    const aOptions = writing.map(item => ({ value: item.id, label: `${item.task === 'task1' ? 'Task 1' : 'Task 2'} · ${dateLabel(item.savedAt)} · ${item.wordCount} words · ${item.sourceTitle}` }));
    const bOptions = writing.filter(item => item.id !== currentSelections.writingA).map(item => ({ value: item.id, label: `${item.task === 'task1' ? 'Task 1' : 'Task 2'} · ${dateLabel(item.savedAt)} · ${item.wordCount} words · ${item.sourceTitle}` }));
    const sOptions = speaking.filter(item => item.transcriptAvailable && item.analysis).map(item => ({ value: item.ref, label: `${item.part.toUpperCase()} · ${dateLabel(item.createdAt)} · ${Math.round(item.durationMs / 1000)} sec · ${item.attemptTitle}` }));
    const complete = validateSelection(writing, speaking, currentSelections).valid;
    const current = weekState(currentWeekStart);
    host.innerHTML = `<section class="s110-week-card"><div><span class="s110-kicker">CALENDAR WEEK · MONDAY → SUNDAY</span><h2>${esc(dateLabel(range.start))} – ${esc(dateLabel(range.end))}</h2><p>Faqat shu kalendar haftasida saqlangan Writing draftlari va yozilgan Speaking audio yozuvlari ro‘yxatga olinadi.</p></div><label class="s110-field"><span>Haftaning istalgan sanasi</span><input type="date" data-s110-week value="${esc(currentWeekStart)}"></label></section>
      <section class="s110-counts"><div><strong>${writing.length}</strong><span>Saqlangan Writing draft</span></div><div><strong>${speaking.length}</strong><span>Speaking audio clip</span></div><div><strong>${complete ? '3/3' : `${[currentSelections.writingA,currentSelections.writingB,currentSelections.speaking].filter(Boolean).length}/3`}</strong><span>Tanlangan dalil</span></div></section>
      <section class="s110-card"><div class="s110-card-heading"><div><span class="s110-kicker">WRITING EVIDENCE</span><h2>2 ta Writing ishi</h2><p>Draft matni va unga aynan bog‘langan mavjud baholashlar eksport qilinadi. Baholash yo‘q bo‘lsa, ball taxmin qilinmaydi.</p></div></div><div class="s110-form-grid">${renderSelect('Writing 1', 'writingA', aOptions, currentSelections.writingA, 'Birinchi Writing ishini tanlang')}${renderSelect('Writing 2', 'writingB', bOptions, currentSelections.writingB, 'Ikkinchi Writing ishini tanlang')}</div></section>
      <section class="s110-card"><div class="s110-card-heading"><div><span class="s110-kicker">SPEAKING EVIDENCE</span><h2>1 ta Speaking audio</h2><p>Faqat transcripti va aynan shu audio clip’iga bog‘langan Stage 109 tahlili bor yozuvlar eksportga yaroqli. Yetishmasa, avval Stage 109 lokal tahlilini bajaring.</p></div></div>${renderSelect('Speaking clip', 'speaking', sOptions, currentSelections.speaking, 'Speaking audio tanlang')}</section>
      <section class="s110-card"><div class="s110-card-heading"><div><span class="s110-kicker">MENTOR FEEDBACK</span><h2>O‘qituvchi izohi</h2><p>Izoh faqat ushbu haftalik hisobotga tegishli. Asl o‘quv progressi o‘zgartirilmaydi.</p></div></div><label class="s110-field"><span>Teacher / mentor comment (max ${cfg.requirements.teacher_comment_max_chars} belgi)</span><textarea data-s110-comment maxlength="${cfg.requirements.teacher_comment_max_chars}" rows="5" placeholder="O‘qituvchi kuchli tomonlar, keyingi vazifalar yoki tavsiyalarni yozishi mumkin…">${esc(teacherComment)}</textarea></label></section>
      <section class="s110-preview"><h2>Export preview</h2>${selectedSummary(writing, speaking)}<div class="s110-privacy"><b>Maxfiylik:</b> PDF, JSON, audio va ZIP faqat ushbu qurilmaga yuklanadi. Hech qanday tashqi serverga avtomatik yuborilmaydi. JSON ichiga audio binary kiritilmaydi; audio ZIP ichida alohida fayl sifatida bo‘ladi.</div><label class="s110-confirm"><input type="checkbox" data-s110-confirm><span>Men eksport qilinadigan 2 ta Writing ishi, 1 ta Speaking audio, transcript va shaxsiy izohni tekshirdim. Fayllarni o‘zim ulashaman.</span></label><div class="s110-actions"><button type="button" data-s110-action="pdf" ${complete ? '' : 'disabled'}>PDF / Save as PDF</button><button type="button" data-s110-action="json" ${complete ? '' : 'disabled'}>JSON export</button><button type="button" data-s110-action="audio" ${complete ? '' : 'disabled'}>Speaking audio</button><button type="button" class="primary" data-s110-action="bundle" ${complete ? '' : 'disabled'}>ZIP evidence bundle</button></div><p id="s110-status" class="s110-status" role="status" aria-live="polite">${complete ? '3 ta dalil tanlandi. Eksport qilishdan oldin rozilik katagini belgilang.' : 'Eksportni yoqish uchun aynan 2 ta Writing va 1 ta Speaking audio kerak.'}</p></section>`;
    }

  function currentBundleData() {
    const lists = getCandidateLists();
    const selected = validateSelection(lists.writing, lists.speaking, currentSelections);
    if (!selected.valid) throw new Error(selected.errors.join(' '));
    return { ...lists, selected };
  }
  async function buildCurrentBundle() {
    const { range, writing, speaking, selected } = currentBundleData();
    const blob = await g.IELTSBoostStage99SpeakingMock?.getClipBlob?.(selected.speaking.clipId);
    if (!(blob instanceof Blob) || !blob.size) throw new Error('Tanlangan audio blob topilmadi. Original yozuv o‘chirilmagan bo‘lishi mumkin, lekin brauzer xotirasi tozalangan yoki boshqa qurilmada bo‘lishi mumkin. Audio qayta yuklab/yozib oling.');
    if (blob.size > cfg.requirements.audio_max_bytes || blob.size > MAX_AUDIO_BYTES) throw new Error('Audio 20 MB limitdan oshgan. Qisqaroq recording tanlang.');
    const bundle = buildBundle(snapshot(), range, writing, speaking, currentSelections, teacherComment, { fileName: selected.speaking.fileName, bytes: blob.size });
    return { bundle, audioBlob: blob, audioName: selected.speaking.fileName, lists: { writing: writing.length, speaking: speaking.length } };
  }
  function downloadBlob(blob, filename) {
    const url = g.URL.createObjectURL(blob); objectUrls.add(url);
    const link = d.createElement('a'); link.href = url; link.download = filename; link.style.display = 'none'; d.body.appendChild(link); link.click(); link.remove();
    g.setTimeout(() => { g.URL.revokeObjectURL(url); objectUrls.delete(url); }, 30000);
    return true;
  }
  function exportConfirmed() { return !!$('[data-s110-confirm]', overlay)?.checked; }
  function saveExportAudit(type, bundle) {
    const selection = bundle ? {
      writingDraftIds: bundle.writing.map(x => x.id), speakingAttemptId: bundle.speaking.attemptId,
      speakingClipId: bundle.speaking.audioAttachment.fileName, speakingPart: bundle.speaking.part
    } : null;
    saveWeekState((root, week) => {
      week.selections = { ...currentSelections };
      week.teacherComment = teacherComment.slice(0, cfg.requirements.teacher_comment_max_chars);
      week.lastExport = { type, at: nowIso(), selection, recordCount: 3, localOnly: true };
      root.preferences.weekStart = currentWeekStart;
    });
  }
  function selectedBundleHtml(bundle) { return reportHtml(bundle, true); }
  async function handleExport(action) {
    if (exportBusy) return;
    if (!exportConfirmed()) { showStatus('Avval shaxsiy ma’lumotlar va tanlangan fayllar tekshirilganini tasdiqlang.', true); return; }
    exportBusy = true;
    let printWindow = null;
    if (action === 'pdf') {
      // Open synchronously inside the trusted click before asynchronous IndexedDB access.
      printWindow = g.open('', '_blank');
      if (!printWindow) { exportBusy = false; showStatus('Print oynasi bloklandi. Brauzerda pop-up ruxsatini bering va qayta urinib ko‘ring.', true); return; }
      printWindow.document.write('<!doctype html><title>Preparing mentor report…</title><p>Hisobot tayyorlanmoqda…</p>');
    }
    $$('[data-s110-action]', overlay).forEach(button => { button.disabled = true; });
    try {
      const built = await buildCurrentBundle();
      const jsonText = JSON.stringify(built.bundle, null, 2) + '\n';
      const baseName = `mentor-review-${built.bundle.week.start}`;
      if (action === 'pdf') {
        if (!printWindow || printWindow.closed) throw new Error('Print oynasi yopildi. Qayta urinib ko‘ring.');
        printWindow.document.open(); printWindow.document.write(selectedBundleHtml(built.bundle)); printWindow.document.close();
        showStatus('Print oynasi ochildi. Printer maqsadidan “Save as PDF” ni tanlang. Audio ZIP bundle yoki alohida audio fayl sifatida yuklab olinadi.');
        saveExportAudit('pdf-print', built.bundle);
      } else if (action === 'json') {
        downloadBlob(new Blob([jsonText], { type: 'application/json;charset=utf-8' }), `${baseName}.json`);
        showStatus('JSON yuklab olindi. Audio binary JSON ichiga qo‘shilmadi; uni alohida yoki ZIP bundle orqali yuklab oling.');
        saveExportAudit('json', built.bundle);
      } else if (action === 'audio') {
        downloadBlob(built.audioBlob, built.audioName);
        showStatus('Tanlangan Speaking audio yuklab olindi.');
        saveExportAudit('audio', built.bundle);
      } else if (action === 'bundle') {
        const files = [
          { name: `${baseName}.json`, bytes: new TextEncoder().encode(jsonText) },
          { name: `${baseName}-print.html`, bytes: new TextEncoder().encode(reportHtml(built.bundle, false)) },
          { name: built.audioName, bytes: built.audioBlob }
        ];
        const zip = await createStoredZip(files);
        downloadBlob(zip, `${baseName}-evidence-bundle.zip`);
        showStatus('ZIP evidence bundle yuklab olindi: JSON + print-ready HTML + haqiqiy Speaking audio. PDF uchun HTML faylni ochib Print → Save as PDF qiling.');
        saveExportAudit('zip-bundle', built.bundle);
      }
      renderStatusAfterExport();
    } catch (error) {
      if (printWindow && !printWindow.closed) { try { printWindow.close(); } catch (_) {} }
      showStatus(String(error?.message || error).slice(0, 600), true);
    } finally {
      exportBusy = false;
      $$('[data-s110-action]', overlay).forEach(button => { const complete = currentBundleDataSafe().valid; button.disabled = !complete; });
    }
  }
  function currentBundleDataSafe() {
    try { const v = currentBundleData(); return { valid: v.selected.valid }; } catch (_) { return { valid: false }; }
  }
  function renderStatusAfterExport() {
    const status = $('#s110-status', overlay);
    if (status && !status.classList.contains('error')) status.textContent = 'Eksport amali yakunlandi. Manba ma’lumotlar o‘zgartirilmadi; fayllarni o‘zingiz ulashing.';
  }

  function ensureEntry() {
    const nav = $('#nav');
    if (nav && !nav.querySelector('[data-s110-open]')) {
      const button = d.createElement('button'); button.type = 'button'; button.dataset.s110Open = '1'; button.className = 'nav-btn'; button.textContent = 'Mentor Review'; button.setAttribute('aria-haspopup', 'dialog');
      const anchor = nav.querySelector('[data-s86-open]');
      if (anchor) anchor.insertAdjacentElement('afterend', button); else nav.appendChild(button);
    }
    const mobile = $('#mobileBottom');
    if (mobile && !mobile.querySelector('[data-s110-open]')) {
      const button = d.createElement('button'); button.type = 'button'; button.dataset.s110Open = '1'; button.innerHTML = '<b>▣</b>Mentor'; button.setAttribute('aria-haspopup', 'dialog'); mobile.appendChild(button);
    }
  }
  function open() {
    if (!ready) return false;
    lastFocus = d.activeElement;
    const preferred = rootState().preferences?.weekStart;
    currentWeekStart = mondayOf(preferred || new Date());
    const savedWeek = weekState(currentWeekStart);
    currentSelections = { writingA: safeId(savedWeek.selections?.writingA), writingB: safeId(savedWeek.selections?.writingB), speaking: safeId(savedWeek.selections?.speaking, 300) };
    teacherComment = String(savedWeek.teacherComment || '').slice(0, cfg.requirements.teacher_comment_max_chars);
    overlay = createOverlay(); overlay.hidden = false; opened = true; render();
    $('[data-s110-week]', overlay)?.focus();
    return true;
  }
  function close() {
    if (!overlay || !opened) return;
    opened = false; overlay.hidden = true;
    if (persistTimer) { g.clearTimeout(persistTimer); persistTimer = null; scheduleSaveNow(); }
    if (lastFocus?.isConnected) lastFocus.focus();
  }
  function scheduleSaveNow() {
    try { saveWeekState((root, week) => { week.selections = { ...currentSelections }; week.teacherComment = teacherComment.slice(0, cfg.requirements.teacher_comment_max_chars); root.preferences.weekStart = currentWeekStart; }); }
    catch (error) { console.warn('[Stage110] save failed', error); }
  }
  function onClick(event) {
    if (event.target.closest?.('[data-s110-open]')) { event.preventDefault(); event.stopImmediatePropagation(); open(); return; }
    const action = event.target.closest?.('[data-s110-action]');
    if (action) {
      event.preventDefault(); event.stopImmediatePropagation();
      const name = action.dataset.s110Action;
      if (name === 'close') close();
      else if (name === 'writing') g.IELTSBoostStage86WritingStudio?.open?.();
      else if (['pdf','json','audio','bundle'].includes(name)) handleExport(name);
      return;
    }
    if (opened && event.target === overlay) close();
  }
  function onChange(event) {
    if (!opened) return;
    const target = event.target;
    if (target.matches?.('[data-s110-week]')) {
      const nextWeek = mondayOf(target.value);
      if (!nextWeek) { showStatus('Sana formatini tekshiring.', true); return; }
      scheduleSaveNow(); currentWeekStart = nextWeek;
      const saved = weekState(currentWeekStart);
      currentSelections = { writingA: safeId(saved.selections?.writingA), writingB: safeId(saved.selections?.writingB), speaking: safeId(saved.selections?.speaking, 300) };
      teacherComment = String(saved.teacherComment || '').slice(0, cfg.requirements.teacher_comment_max_chars);
      render(); return;
    }
    if (target.matches?.('[data-s110-select]')) {
      currentSelections[target.dataset.s110Select] = safeId(target.value, 300);
      normalizeSelections(getCandidateLists().writing, getCandidateLists().speaking);
      scheduleSave(); render(); return;
    }
  }
  function onInput(event) {
    if (!opened || !event.target.matches?.('[data-s110-comment]')) return;
    teacherComment = String(event.target.value || '').slice(0, cfg.requirements.teacher_comment_max_chars);
    scheduleSave();
  }
  function onKeydown(event) {
    if (!opened) return;
    if (event.key === 'Escape') { event.preventDefault(); close(); return; }
    if (event.key === 'Tab') {
      const nodes = Array.from(overlay.querySelectorAll('button:not([disabled]),a[href],input:not([disabled]),select:not([disabled]),textarea:not([disabled])')).filter(node => node.offsetParent !== null);
      if (!nodes.length) return;
      const first = nodes[0], last = nodes[nodes.length - 1];
      if (event.shiftKey && d.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && d.activeElement === last) { event.preventDefault(); first.focus(); }
    }
  }
  async function init() {
    if (ready) return info();
    const core = g.__IELTS_BOOST_CORE__;
    if (!core?.getStateSnapshot || !core?.updateState || !g.IELTSBoostStage86WritingStudio || !g.IELTSBoostStage87WritingAssessment || !g.IELTSBoostStage99SpeakingMock?.getClipBlob || !g.IELTSBoostStage109SpeakingIntelligence) throw new Error('Stage110: Writing/Speaking progress bridges are incomplete.');
    const response = await g.fetch(CFG_URL, { cache: 'no-cache', credentials: 'same-origin' });
    if (!response.ok) throw new Error('Stage110 configuration HTTP ' + response.status);
    cfg = await response.json();
    if (cfg.stage !== 110 || cfg.release !== VERSION || cfg.week_policy?.first_day !== 'monday' || cfg.week_policy?.last_day !== 'sunday' || cfg.requirements?.writing_items !== 2 || cfg.requirements?.speaking_audio_items !== 1 || cfg.privacy?.local_only !== true || cfg.privacy?.automatic_upload !== false || cfg.exports?.audio_is_in_bundle !== true) throw new Error('Stage110 configuration contract invalid.');
    currentWeekStart = mondayOf(new Date());
    documentReadyListeners();
    ensureEntry();
    observer = new MutationObserver(ensureEntry);
    if (d.body) observer.observe(d.body, { childList: true, subtree: true });
    ready = true;
    return info();
  }
  function documentReadyListeners() {
    d.addEventListener('click', onClick, true);
    d.addEventListener('change', onChange, true);
    d.addEventListener('input', onInput, true);
    d.addEventListener('keydown', onKeydown, true);
    g.addEventListener('pagehide', () => { if (opened) scheduleSaveNow(); objectUrls.forEach(url => { try { g.URL.revokeObjectURL(url); } catch (_) {} }); objectUrls.clear(); });
  }
  function info() {
    const state = snapshot();
    return {
      ready, version: VERSION, weekPolicy: 'calendar-monday-to-sunday-browser-local', writingItems: 2, speakingAudioItems: 1,
      writingSource: 'stage86WritingStudio.drafts', writingAssessment: 'exact-draftId-stage87-history', speakingSource: 'stage99SpeakingMock.clip-metadata-and-read-only-IndexedDB-blob', speakingAnalysis: 'exact-attemptId-part-clipId-stage109-analysis',
      exports: ['browser-print-pdf', 'json', 'audio', 'zip-json-html-audio'], localOnly: true, automaticUpload: false,
      sourceRecordsReadOnly: true, explicitExportConfirmation: true, savedWeeklyReports: Object.keys(rootState(state).weeks || {}).length,
      audioInJson: false, audioInZip: true, officialIeltsBand: false, externalDependencies: 0
    };
  }
  function destroy() { if (observer) observer.disconnect(); objectUrls.forEach(url => { try { g.URL.revokeObjectURL(url); } catch (_) {} }); objectUrls.clear(); }

  g.IELTSBoostStage110WeeklyMentorReview = Object.freeze({
    version: VERSION, init, open, close, info, mondayOf, weekRange, parseTimestamp, inWeek,
    collectWritingCandidates, collectSpeakingCandidates, defaultSelections, validateSelection, buildBundle, reportHtml, crc32, createStoredZip, destroy
  });
})(window, document);
