/* IELTS Boost · Stage 102 · Longitudinal Mock Review.
 * Compares completed Stage100 Full Mocks using only comparable, explicit evidence.
 * Never predicts an IELTS band or treats process/self-report metrics as proficiency scores.
 */
(function (global, document) {
  'use strict';
  const VERSION = '102.0.0-mock-progress-evidence-timeline';
  const STORAGE_KEY = 'stage102MockProgress';
  const CONFIG_URL = './data/stage102-mock-progress.json';
  const SKILLS = ['listening', 'reading', 'writing', 'speaking'];
  const CRITERIA = [
    ['fluency', 'Fluency & Coherence'], ['lexical', 'Lexical Resource'],
    ['grammar', 'Grammatical Range & Accuracy'], ['pronunciation', 'Pronunciation']
  ];
  const LABELS = { listening: 'Listening', reading: 'Reading', writing: 'Writing', speaking: 'Speaking' };
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const clone = v => JSON.parse(JSON.stringify(v));
  const esc = v => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const finite = (v, fallback = null) => Number.isFinite(Number(v)) ? Number(v) : fallback;
  const clamp = (v, min, max) => Math.max(min, Math.min(max, Number(v) || 0));
  const stamp = v => finite(v, 0);
  const dateLabel = v => v ? new Date(v).toLocaleString(undefined, { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : 'Sana mavjud emas';
  const criterionLabel = key => CRITERIA.find(x => x[0] === key)?.[1] || key;

  function emptyState() { return { schemaVersion: 1, baselineSessionId: '', targetSessionId: '', notes: {}, updatedAt: null }; }
  function normaliseState(value) {
    const base = emptyState();
    if (!value || typeof value !== 'object') return base;
    const notes = {};
    if (value.notes && typeof value.notes === 'object' && !Array.isArray(value.notes)) {
      Object.entries(value.notes).slice(-10).forEach(([id, note]) => {
        const key = String(id).slice(0, 100);
        if (key) notes[key] = String(note || '').slice(0, 600);
      });
    }
    return {
      schemaVersion: 1,
      baselineSessionId: String(value.baselineSessionId || '').slice(0, 100),
      targetSessionId: String(value.targetSessionId || '').slice(0, 100),
      notes,
      updatedAt: finite(value.updatedAt)
    };
  }
  function validateConfig(config) {
    return !!(config && config.stage === 102 && config.schema_version === 1 && config.release === VERSION &&
      config.source_stage === 100 && config.completed_sessions_only === true && config.max_sessions === 10 &&
      config.official_band_prediction === false && config.cross_skill_average === false &&
      config.listening_comparison_requires_same_form_id === true && config.reading_metric === 'answer_coverage_only' &&
      config.writing_metric === 'word_count_process_only' && config.speaking_metric === 'learner_self_report_only');
  }
  function isCompletedMock(session) {
    return !!(session && session.status === 'completed' && SKILLS.every(key => session.sections?.[key]?.status === 'completed'));
  }
  function extractSession(session, diagnosticApi, sourceSnapshot = {}) {
    if (!isCompletedMock(session)) return null;
    const evidence = diagnosticApi?.extractEvidence?.(session);
    if (!evidence) return null;
    const listeningResult = session.sections?.listening?.result || {};
    const listeningCompletedAt = stamp(session.sections?.listening?.completedAt);
    const listeningAttempt = (sourceSnapshot.stage98Listening?.history || []).find(row => stamp(row.submittedAt) === listeningCompletedAt) || null;
    return {
      id: String(session.id || '').slice(0, 100),
      startedAt: stamp(evidence.startedAt || session.startedAt),
      completedAt: stamp(evidence.completedAt || session.completedAt),
      timerMode: evidence.timerMode === 'timed' ? 'timed' : 'untimed',
      listening: {
        score: finite(evidence.listening.score) === null ? null : clamp(evidence.listening.score, 0, 40),
        total: 40,
        testId: String(listeningAttempt?.testId || listeningResult.testId || '').slice(0, 100),
        testTitle: String(listeningAttempt?.title || listeningResult.testTitle || evidence.listening.testTitle || 'Listening mock').slice(0, 120),
        sectionScores: Array.isArray(evidence.listening.sectionScores) && evidence.listening.sectionScores.length === 4
          ? evidence.listening.sectionScores.map(x => clamp(x, 0, 10)) : null
      },
      reading: {
        answered: finite(evidence.reading.answered) === null ? null : clamp(evidence.reading.answered, 0, 40),
        unanswered: finite(evidence.reading.unanswered) === null ? null : clamp(evidence.reading.unanswered, 0, 40)
      },
      writing: {
        task1Words: finite(evidence.writing.task1Words) === null ? null : clamp(evidence.writing.task1Words, 0, 10000),
        task2Words: finite(evidence.writing.task2Words) === null ? null : clamp(evidence.writing.task2Words, 0, 10000),
        task1MinimumMet: typeof evidence.writing.task1MinimumMet === 'boolean' ? evidence.writing.task1MinimumMet : null,
        task2MinimumMet: typeof evidence.writing.task2MinimumMet === 'boolean' ? evidence.writing.task2MinimumMet : null
      },
      speaking: {
        ratings: Object.fromEntries(CRITERIA.map(([key]) => {
          const n = finite(evidence.speaking.ratings?.[key]);
          return [key, n !== null && n >= 1 && n <= 9 ? n : null];
        })),
        ratedCriteria: clamp(evidence.speaking.ratedCriteria || 0, 0, 4)
      }
    };
  }
  function buildTimeline(sessions, diagnosticApi, sourceSnapshot = {}) {
    return (Array.isArray(sessions) ? sessions : []).filter(isCompletedMock)
      .map(row => extractSession(row, diagnosticApi, sourceSnapshot)).filter(Boolean)
      .sort((a, b) => b.completedAt - a.completedAt).slice(0, 10);
  }
  function metric(label, before, after, delta, status, interpretation, group) {
    return { label, before, after, delta, status, interpretation, group };
  }
  function compareSessions(before, after) {
    if (!before || !after || before.id === after.id) return { valid: false, reason: 'Ikki xil yakunlangan mock tanlang.', metrics: [] };
    const rows = [];
    const lb = before.listening, la = after.listening;
    if (lb.score !== null && la.score !== null) {
      const sameForm = !!lb.testId && lb.testId !== 'adaptive' && lb.testId === la.testId;
      rows.push(metric('Listening raw score', `${lb.score}/40`, `${la.score}/40`, sameForm ? la.score - lb.score : null,
        sameForm ? 'comparable' : 'not-comparable', sameForm
          ? 'Bir xil test-form ID. Bu qayta urinish natijasi; testni oldin ko‘rish ta’siri bo‘lishi mumkin.'
          : 'Test form ID bir xil va aniq emas (yoki adaptive). Turli testlar qiyinligi tasdiqlanmagan, delta ko‘rsatilmaydi.', 'listening'));
      if (sameForm && lb.sectionScores && la.sectionScores) {
        lb.sectionScores.forEach((value, index) => rows.push(metric(`Listening Section ${index + 1}`, `${value}/10`, `${la.sectionScores[index]}/10`, la.sectionScores[index] - value,
          'comparable', 'Bir xil test form ichidagi qayta urinish; band yoki umumiy qobiliyat ko‘rsatkichi emas.', 'listening')));
      }
    } else rows.push(metric('Listening raw score', lb.score === null ? 'Mavjud emas' : `${lb.score}/40`, la.score === null ? 'Mavjud emas' : `${la.score}/40`, null, 'missing', 'Bir yoki ikkala sessiyada raw natija mavjud emas.', 'listening'));

    const rb = before.reading.answered, ra = after.reading.answered;
    rows.push(metric('Reading answered coverage', rb === null ? 'Mavjud emas' : `${rb}/40`, ra === null ? 'Mavjud emas' : `${ra}/40`, rb !== null && ra !== null ? ra - rb : null,
      rb !== null && ra !== null ? 'process-comparable' : 'missing', 'Faqat javob qamrovi. To‘g‘rilik yoki Reading proficiency emas.', 'reading'));
    [['Task 1 word count', 'task1Words'], ['Task 2 word count', 'task2Words']].forEach(([label, key]) => {
      const b = before.writing[key], a = after.writing[key];
      rows.push(metric(label, b === null ? 'Mavjud emas' : `${b} words`, a === null ? 'Mavjud emas' : `${a} words`, b !== null && a !== null ? a - b : null,
        b !== null && a !== null ? 'process-comparable' : 'missing', 'Faqat matn uzunligi. Ko‘proq so‘z yozish sifat yoki band oshganini bildirmaydi.', 'writing'));
    });
    [['Task 1 · 150-word reference', 'task1MinimumMet'], ['Task 2 · 250-word reference', 'task2MinimumMet']].forEach(([label, key]) => {
      const b = before.writing[key], a = after.writing[key];
      rows.push(metric(label, b === null ? 'Mavjud emas' : b ? 'Minimum met' : 'Below minimum', a === null ? 'Mavjud emas' : a ? 'Minimum met' : 'Below minimum', null,
        b !== null && a !== null ? 'requirement-status' : 'missing', 'Bu topshiriq reference minimumi holati, Writing band bahosi emas.', 'writing'));
    });
    CRITERIA.forEach(([key, label]) => {
      const b = before.speaking.ratings[key], a = after.speaking.ratings[key];
      rows.push(metric(`Speaking · ${label}`, b === null ? 'Not rated' : `${b}/9 self`, a === null ? 'Not rated' : `${a}/9 self`, b !== null && a !== null ? a - b : null,
        b !== null && a !== null ? 'self-report' : 'missing', 'O‘quvchining o‘z bahosi. O‘zini baholash kalibrovkasi o‘zgarishi mumkin; examiner bahosi emas.', 'speaking'));
    });
    return { valid: true, beforeId: before.id, afterId: after.id, metrics: rows,
      summary: 'Skill’lar alohida shkalada ko‘rsatiladi. Overall band, skill’lararo o‘rtacha yoki avtomatik progress balli hisoblanmaydi.' };
  }
  function recurringSignals(rows) {
    const list = Array.isArray(rows) ? rows.slice(0, 10) : [];
    const signals = [];
    if (list.length < 2) return signals;
    const readRepeated = list.filter(x => x.reading.unanswered !== null && x.reading.unanswered > 0);
    if (readRepeated.length >= 2) signals.push({ skill: 'reading', label: `So‘nggi ${readRepeated.length} ta mock’da javobsiz savollar bo‘lgan`, evidence: readRepeated.map(x => `${x.reading.unanswered}/40 blank`).join(' · '), limit: 'Javob qamrovi signali; javoblar to‘g‘riligini bildirmaydi.' });
    for (const [key, label, min] of [['task1MinimumMet', 'Writing Task 1', 150], ['task2MinimumMet', 'Writing Task 2', 250]]) {
      const repeated = list.filter(x => x.writing[key] === false);
      if (repeated.length >= 2) signals.push({ skill: 'writing', label: `${label} reference minimumi ${repeated.length} ta mock’da bajarilmagan`, evidence: repeated.map(x => `${x.writing[key.replace('MinimumMet', 'Words')]} words`).join(' · '), limit: `${min} so‘z reference minimumi; bu sifat yoki band xulosasi emas.` });
    }
    const lowCounts = {};
    list.forEach(row => {
      const rated = CRITERIA.filter(([key]) => row.speaking.ratings[key] !== null);
      if (rated.length !== 4) return;
      const min = Math.min(...rated.map(([key]) => row.speaking.ratings[key]));
      rated.filter(([key]) => row.speaking.ratings[key] === min).forEach(([key]) => { lowCounts[key] = (lowCounts[key] || 0) + 1; });
    });
    Object.entries(lowCounts).filter(([, count]) => count >= 2).forEach(([key, count]) => signals.push({ skill: 'speaking', label: `${criterionLabel(key)} self-rating ${count} ta mock’da eng past mezonlardan biri bo‘lgan`, evidence: `${count} ta to‘liq 4/4 self-review`, limit: 'Faqat takrorlangan learner self-rating signali; examiner bahosi emas.' }));
    const partCounts = [0, 0, 0, 0];
    list.forEach(row => {
      const scores = row.listening.sectionScores;
      if (!scores || scores.length !== 4) return;
      const min = Math.min(...scores), max = Math.max(...scores);
      if (max - min < 2) return;
      scores.forEach((value, index) => { if (value === min) partCounts[index] += 1; });
    });
    partCounts.forEach((count, index) => { if (count >= 2) signals.push({ skill: 'listening', label: `Part ${index + 1} kamida ${count} mock’da o‘sha mock ichida eng past natija bo‘lgan`, evidence: 'Faqat mavjud 4-part sectionScores bo‘yicha ichki taqqoslash.', limit: 'Mocklar o‘rtasidagi difficulty bir xil deb olinmaydi.' }); });
    return signals;
  }
  function buildReport(rows, beforeId, afterId) {
    const history = Array.isArray(rows) ? rows : [];
    const before = history.find(x => x.id === beforeId) || null;
    const after = history.find(x => x.id === afterId) || null;
    const comparison = compareSessions(before, after);
    return {
      release: VERSION,
      exportedAt: new Date().toISOString(),
      sessions: history.map(row => clone(row)),
      comparison,
      recurringSignals: recurringSignals(history),
      methodology: {
        listening: 'Raw /40 only compared when the exact non-adaptive test form ID matches. Different forms are not directly compared.',
        reading: 'Answered coverage /40 only; no correctness inference.',
        writing: 'Task word counts and reference minimum flags only; no quality inference.',
        speaking: 'Learner self-ratings only; subjective and not examiner-assigned.',
        composite: 'No overall IELTS band, cross-skill average or composite progress score.'
      }
    };
  }
  function csvEscape(value) { const text = String(value == null ? '' : value); return `"${text.replace(/"/g, '""')}"`; }
  function buildCSV(rows) {
    const header = ['session_id', 'completed_at', 'timer_mode', 'listening_raw_40', 'listening_test_id', 'reading_answered_40', 'reading_unanswered_40', 'writing_task1_words', 'writing_task1_minimum_met', 'writing_task2_words', 'writing_task2_minimum_met', 'speaking_fluency_self', 'speaking_lexical_self', 'speaking_grammar_self', 'speaking_pronunciation_self'];
    const lines = [header.map(csvEscape).join(',')];
    (Array.isArray(rows) ? rows : []).forEach(row => lines.push([
      row.id, row.completedAt ? new Date(row.completedAt).toISOString() : '', row.timerMode,
      row.listening.score, row.listening.testId, row.reading.answered, row.reading.unanswered,
      row.writing.task1Words, row.writing.task1MinimumMet, row.writing.task2Words, row.writing.task2MinimumMet,
      row.speaking.ratings.fluency, row.speaking.ratings.lexical, row.speaking.ratings.grammar, row.speaking.ratings.pronunciation
    ].map(csvEscape).join(',')));
    return '\uFEFF' + lines.join('\r\n') + '\r\n';
  }

  let core = null, config = null, overlay = null, observer = null, focusBeforeOpen = null;
  let historyCache = [], baselineId = '', targetId = '';
  function snapshot() { core = global.__IELTS_BOOST_CORE__ || core; try { return core?.getStateSnapshot?.() || {}; } catch (_) { return {}; } }
  function readState() { return normaliseState(snapshot()[STORAGE_KEY]); }
  function saveState(value) {
    core = global.__IELTS_BOOST_CORE__ || core;
    if (!core?.updateState) throw new Error('Stage102 requires the local Stage95 updateState adapter.');
    core.updateState(root => { root[STORAGE_KEY] = clone(normaliseState({ ...value, updatedAt: Date.now() })); }, false);
  }
  function completedHistory() {
    const api = global.IELTSBoostStage100FullMock;
    const diagnostic = global.IELTSBoostStage101Diagnostic;
    const raw = api?.getState?.()?.history || [];
    return buildTimeline(raw, diagnostic, snapshot());
  }
  function refreshHistory() {
    historyCache = completedHistory();
    const saved = readState();
    baselineId = historyCache.some(x => x.id === saved.baselineSessionId) ? saved.baselineSessionId : (historyCache[1]?.id || historyCache[0]?.id || '');
    targetId = historyCache.some(x => x.id === saved.targetSessionId) ? saved.targetSessionId : (historyCache[0]?.id || '');
    if (baselineId === targetId && historyCache.length > 1) baselineId = historyCache[1].id;
    return historyCache;
  }
  function currentBefore() { return historyCache.find(x => x.id === baselineId) || null; }
  function currentAfter() { return historyCache.find(x => x.id === targetId) || null; }
  function notify(message) {
    const node = $('#s102-toast', overlay || document);
    if (node) { node.textContent = message; node.hidden = false; }
    const appToast = $('#toast');
    if (appToast) { appToast.textContent = message; appToast.classList.add('show'); global.setTimeout(() => appToast.classList.remove('show'), 2400); }
  }
  function download(name, content, type) {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a'); anchor.href = url; anchor.download = name; anchor.hidden = true;
    document.body.appendChild(anchor); anchor.click(); anchor.remove();
    global.setTimeout(() => URL.revokeObjectURL(url), 1500);
  }
  function timelineMarkup(rows) {
    if (!rows.length) return '<section class="s102-empty"><h3>Yakunlangan Full Mock topilmadi</h3><p>Stage 100’da kamida bitta 4/4 yakunlangan imtihon bo‘lishi kerak. Partial va timed-out urinishlar progress taqqoslashiga qo‘shilmaydi.</p></section>';
    return `<div class="s102-table-wrap"><table class="s102-table"><thead><tr><th>Sana</th><th>Listening</th><th>Reading</th><th>Writing · min</th><th>Speaking · self</th><th>Mode</th></tr></thead><tbody>${rows.map(row => {
      const minima = [row.writing.task1MinimumMet, row.writing.task2MinimumMet].filter(x => x === true).length;
      return `<tr><td><b>${esc(dateLabel(row.completedAt))}</b><small>${esc(row.id.slice(-10))}</small></td><td><b>${row.listening.score === null ? '—' : `${row.listening.score}/40`}</b><small>${esc(row.listening.testTitle)}</small></td><td><b>${row.reading.answered === null ? '—' : `${row.reading.answered}/40`}</b><small>${row.reading.unanswered === null ? 'coverage unavailable' : `${row.reading.unanswered} blank`}</small></td><td><b>${minima}/2</b><small>T1 ${row.writing.task1Words ?? '—'} · T2 ${row.writing.task2Words ?? '—'}</small></td><td><b>${row.speaking.ratedCriteria}/4</b><small>learner self-review</small></td><td>${row.timerMode === 'timed' ? 'Timed' : 'Untimed'}</td></tr>`;
    }).join('')}</tbody></table></div>`;
  }
  function selectMarkup(id, label) {
    return `<label class="s102-select-field"><span>${label}</span><select data-s102-select="${id}">${historyCache.map(row => `<option value="${esc(row.id)}" ${row.id === (id === 'baseline' ? baselineId : targetId) ? 'selected' : ''}>${esc(dateLabel(row.completedAt))} · ${esc(row.id.slice(-8))}</option>`).join('')}</select></label>`;
  }
  function comparisonMarkup() {
    const before = currentBefore(), after = currentAfter();
    if (historyCache.length < 2) return '<div class="s102-empty-inline">Taqqoslash uchun kamida ikkita to‘liq Full Mock kerak. Bitta yakunlangan sessiya timeline’da saqlanadi.</div>';
    const comparison = compareSessions(before, after);
    if (!comparison.valid) return `<div class="s102-empty-inline">${esc(comparison.reason)}</div>`;
    const rows = comparison.metrics;
    const groupNames = { listening: 'Listening · raw form evidence', reading: 'Reading · coverage only', writing: 'Writing · process only', speaking: 'Speaking · self-report only' };
    return `<div class="s102-comparison-head"><div>${selectMarkup('baseline', 'Oldingi mock')}${selectMarkup('target', 'Taqqoslanayotgan mock')}</div><p>${esc(comparison.summary)}</p></div>
      ${SKILLS.map(skill => `<section class="s102-metric-group"><h3>${groupNames[skill]}</h3><div class="s102-metric-list">${rows.filter(row => row.group === skill).map(row => `<article class="s102-metric ${row.status}"><div class="s102-metric-title"><b>${esc(row.label)}</b><span class="s102-status ${row.status}">${row.status === 'comparable' ? 'Same form ID' : row.status === 'process-comparable' ? 'Process metric' : row.status === 'self-report' ? 'Self-report' : row.status === 'requirement-status' ? 'Requirement status' : row.status === 'not-comparable' ? 'Not comparable' : 'Unavailable'}</span></div><div class="s102-values"><span>${esc(row.before)}</span><span aria-hidden="true">→</span><span>${esc(row.after)}</span><strong>${row.delta === null ? '—' : `${row.delta > 0 ? '+' : ''}${row.delta}`}</strong></div><p>${esc(row.interpretation)}</p></article>`).join('')}</div></section>`).join('')}`;
  }
  function signalsMarkup(rows) {
    const signals = recurringSignals(rows);
    if (!signals.length) return '<div class="s102-empty-inline">Hozircha kamida ikki mock’da qaytalangan process/self-review signali aniqlanmadi. Bu muammo yo‘q degani emas; mavjud dalil cheklangan bo‘lishi mumkin.</div>';
    return `<div class="s102-signals">${signals.map(row => `<article class="s102-signal"><span class="s102-skill ${esc(row.skill)}">${esc(LABELS[row.skill])}</span><h4>${esc(row.label)}</h4><b>${esc(row.evidence)}</b><p>${esc(row.limit)}</p></article>`).join('')}</div>`;
  }
  function noteMarkup() {
    const row = currentAfter();
    if (!row) return '';
    const note = readState().notes[row.id] || '';
    return `<section class="s102-note"><label for="s102-note-text">Shu mock uchun o‘quvchi qaydi · ${esc(dateLabel(row.completedAt))}</label><textarea id="s102-note-text" data-s102-note maxlength="600" rows="3" placeholder="Masalan: internet uzilib qoldi, Listening’ni birinchi marta eshitdim…">${esc(note)}</textarea><small>Faqat sizning qaydingiz. Essay, transcript yoki audio saqlanmaydi.</small></section>`;
  }
  function dialogMarkup() {
    const rows = historyCache;
    const state = readState();
    const summary = `${rows.length} ta to‘liq sessiya · oxirgi 10 ta ko‘rsatiladi`;
    return `<section class="s102-intro"><span class="s102-eyebrow">STAGE 102 · LONGITUDINAL EVIDENCE</span><h2>Mock Progress Timeline & Evidence Comparison</h2><p>Bir nechta to‘liq Academic Mock natijasini vaqt bo‘yicha ko‘ring. Har bir skill o‘zining dalil turi bilan alohida talqin qilinadi.</p><div class="s102-rule-row"><span>${esc(summary)}</span><span>Local-first</span><span>No composite band</span></div></section>
      <div class="s102-content"><section class="s102-section"><div class="s102-section-head"><div><h2>Mock’lar tarixi</h2><p>Faqat Stage 100’da 4/4 yakunlangan sessiyalar.</p></div></div>${timelineMarkup(rows)}</section>
      <section class="s102-section"><div class="s102-section-head"><div><h2>Ikki mock’ni taqqoslash</h2><p>Delta faqat mos o‘lchovlarda chiqariladi.</p></div></div>${comparisonMarkup()}</section>
      <section class="s102-section"><div class="s102-section-head"><div><h2>Qaytalangan kuzatuvlar</h2><p>Oxirgi 10 ta mock’dan kamida ikkitasida uchragan process yoki self-review signallari.</p></div></div>${signalsMarkup(rows)}</section>
      ${noteMarkup()}
      <div class="s102-actions"><button type="button" class="s102-btn quiet" data-s102-action="export-csv" ${rows.length ? '' : 'disabled'}>CSV eksport</button><button type="button" class="s102-btn primary" data-s102-action="export-json" ${rows.length ? '' : 'disabled'}>JSON hisobot</button></div>
      <p class="s102-limits">Talqin chegaralari: Listening raw /40 faqat bir xil, non-adaptive test form ID tasdiqlanganda taqqoslanadi. Reading javob qamrovi — to‘g‘rilik emas. Writing so‘z soni — sifat emas. Speaking — o‘quvchining subyektiv self-rating’i. Bir xil mock’ni qayta topshirishda eslab qolish ta’siri mumkin. Overall IELTS band, skill’lararo o‘rtacha yoki progress balli chiqarilmaydi.</p></div><div id="s102-toast" class="s102-toast" role="status" aria-live="polite" hidden></div>`;
  }
  function ensureOverlay() {
    if (overlay && overlay.isConnected) return overlay;
    const node = document.createElement('div'); node.id = 's102-overlay'; node.className = 's102-overlay'; node.hidden = true;
    node.innerHTML = `<section class="s102-dialog" role="dialog" aria-modal="true" aria-labelledby="s102-dialog-title" tabindex="-1"><header class="s102-header"><div><span class="s102-eyebrow">IELTS BOOST · STAGE 102</span><h1 id="s102-dialog-title">Mock Progress Review</h1></div><button type="button" class="s102-close" data-s102-action="close" aria-label="Close progress review">×</button></header><main id="s102-main" class="s102-main"></main></section>`;
    document.body.appendChild(node); overlay = node; return node;
  }
  function render() { const node = ensureOverlay(); const main = $('#s102-main', node); if (main) main.innerHTML = dialogMarkup(); }
  function open() {
    focusBeforeOpen = document.activeElement; refreshHistory();
    const node = ensureOverlay(); node.hidden = false; render(); $('.s102-close', node)?.focus();
  }
  function close() { if (!overlay) return; overlay.hidden = true; if (focusBeforeOpen?.focus) focusBeforeOpen.focus(); }
  function mountLauncher() {
    const host = $('#app'); if (!host || !core || core.getPage?.() !== 'dashboard') return;
    const stage101 = $('#s101-launch-card', host); if (!stage101) return;
    const existing = $('#s102-launch-card', host);
    if (existing) { if (existing.previousElementSibling !== stage101) stage101.insertAdjacentElement('afterend', existing); return; }
    const card = document.createElement('section'); card.id = 's102-launch-card'; card.className = 's102-launch-card';
    card.innerHTML = `<div class="s102-launch-copy"><span class="s102-eyebrow">STAGE 102 · PROGRESS INTELLIGENCE</span><h2>Mock Progress Timeline & Evidence Comparison</h2><p>Yakunlangan to‘liq mock’lar orasidagi o‘zgarishlarni skill bo‘yicha tekshiring — faqat o‘lchangan dalil doirasida.</p><div class="s102-launch-stats"><span><b>${completedHistory().length}</b> completed mocks</span><span><b>10</b> session history</span><span><b>4</b> separate skills</span></div></div><button type="button" class="s102-btn primary" data-s102-action="open">Progress’ni ko‘rish →</button>`;
    stage101.insertAdjacentElement('afterend', card);
  }
  function persistSelection() {
    const value = readState(); value.baselineSessionId = baselineId; value.targetSessionId = targetId;
    saveState(value);
  }
  function handleChange(event) {
    const target = event.target;
    if (target.matches('[data-s102-select="baseline"]')) {
      baselineId = String(target.value || '');
      if (baselineId === targetId && historyCache.length > 1) { targetId = historyCache.find(x => x.id !== baselineId)?.id || ''; }
      persistSelection(); render(); return;
    }
    if (target.matches('[data-s102-select="target"]')) {
      targetId = String(target.value || '');
      if (targetId === baselineId && historyCache.length > 1) { baselineId = historyCache.find(x => x.id !== targetId)?.id || ''; }
      persistSelection(); render(); return;
    }
    if (target.matches('[data-s102-note]')) {
      const row = currentAfter(); if (!row) return;
      const state = readState(); state.notes[row.id] = String(target.value || '').slice(0, 600); saveState(state);
      notify('Mock qaydi saqlandi.');
    }
  }
  function handleClick(event) {
    const target = event.target.closest('[data-s102-action]'); if (!target) return;
    const action = target.dataset.s102Action;
    try {
      if (action === 'open') { open(); return; }
      if (action === 'close') { close(); return; }
      if (action === 'export-json') {
        const report = buildReport(historyCache, baselineId, targetId);
        download('ielts-boost-stage102-progress-report.json', JSON.stringify(report, null, 2), 'application/json;charset=utf-8');
        notify('JSON hisobot eksport qilindi.'); return;
      }
      if (action === 'export-csv') {
        download('ielts-boost-stage102-mock-timeline.csv', buildCSV(historyCache), 'text/csv;charset=utf-8');
        notify('CSV timeline eksport qilindi.'); return;
      }
    } catch (error) { notify(error.message || String(error)); }
  }
  function handleKeydown(event) {
    if (!overlay || overlay.hidden || event.defaultPrevented) return;
    if (event.key === 'Escape') { event.preventDefault(); close(); return; }
    if (event.key !== 'Tab') return;
    const nodes = $$('button:not([disabled]),a[href],input:not([disabled]),textarea:not([disabled]),select:not([disabled]),[tabindex]:not([tabindex="-1"])', overlay).filter(x => x.offsetParent !== null);
    if (!nodes.length) { event.preventDefault(); $('.s102-dialog', overlay)?.focus(); return; }
    if (event.shiftKey && (document.activeElement === nodes[0] || document.activeElement === $('.s102-dialog', overlay))) { event.preventDefault(); nodes.at(-1).focus(); }
    else if (!event.shiftKey && document.activeElement === nodes.at(-1)) { event.preventDefault(); nodes[0].focus(); }
  }
  async function init() {
    core = global.__IELTS_BOOST_CORE__ || null;
    if (!core?.getStateSnapshot || !core?.updateState || !core?.getPage) throw new Error('Stage102 requires Stage95 core storage adapter.');
    if (!global.IELTSBoostStage100FullMock?.getState || !global.IELTSBoostStage101Diagnostic?.extractEvidence) throw new Error('Stage102 requires Stage100 and Stage101 APIs.');
    const response = await fetch(CONFIG_URL, { cache: 'no-cache', credentials: 'same-origin' });
    if (!response.ok) throw new Error(`Stage102 config HTTP ${response.status}`);
    config = await response.json();
    if (!validateConfig(config)) throw new Error('Stage102 progress config contract invalid.');
    document.addEventListener('click', handleClick);
    document.addEventListener('change', handleChange);
    document.addEventListener('keydown', handleKeydown, true);
    const host = $('#app');
    if (host && global.MutationObserver) { observer = new global.MutationObserver(() => mountLauncher()); observer.observe(host, { childList: true, subtree: true }); }
    mountLauncher();
    return { ready: true, release: VERSION, completedSessions: completedHistory().length, maxSessions: 10, localState: STORAGE_KEY };
  }
  const api = Object.freeze({
    version: VERSION, validateConfig, isCompletedMock, normaliseState, extractSession,
    buildTimeline, compareSessions, recurringSignals, buildReport, buildCSV,
    getHistory: completedHistory, getState: readState, open, close, init
  });
  global.IELTSBoostStage102Progress = api;
  // Stage119 registry invokes init exactly once after lazy dependency loading.
})(window, document);
