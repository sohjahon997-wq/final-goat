/* IELTS Boost · Stage 100 · Full Academic Mock Conductor.
 * Coordinates the existing Stage97 Reading/Writing, Stage98 Listening and Stage99 Speaking engines.
 * It records only completion evidence and transparent section-level summaries; no composite IELTS band.
 */
(function (global, document) {
  'use strict';
  const VERSION = '100.1.0-full-mock-timed-sequence';
  const STORAGE_KEY = 'stage100FullMock';
  const CONFIG_URL = './data/stage100-full-mock.json';
  const SECTION_ORDER = ['listening', 'reading', 'writing', 'speaking'];
  const DEFAULT_TOTAL_MS = 164 * 60 * 1000;
  const TICK_MS = 1000;
  const LABELS = { listening: 'Listening', reading: 'Reading', writing: 'Writing', speaking: 'Speaking' };
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const clone = value => JSON.parse(JSON.stringify(value));
  const esc = value => String(value == null ? '' : value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const asTime = value => Number.isFinite(Number(value)) ? Number(value) : 0;
  const iso = value => value ? new Date(value).toISOString() : null;

  function emptyState() { return { schemaVersion: 2, activeSession: null, history: [] }; }
  function normaliseSection(value) {
    const v = value && typeof value === 'object' ? value : {};
    return {
      status: ['pending', 'in_progress', 'completed'].includes(v.status) ? v.status : 'pending',
      launchedAt: asTime(v.launchedAt) || null,
      completedAt: asTime(v.completedAt) || null,
      launchCount: Math.max(0, Math.min(100, Math.floor(asTime(v.launchCount)))),
      firstStartedAt: asTime(v.firstStartedAt) || null,
      lastStartedAt: asTime(v.lastStartedAt) || null,
      baseline: v.baseline && typeof v.baseline === 'object' ? {
        ids: Array.isArray(v.baseline.ids) ? v.baseline.ids.map(String).slice(-40) : [],
        activeId: String(v.baseline.activeId || ''),
        submittedAt: asTime(v.baseline.submittedAt) || 0,
        fingerprint: String(v.baseline.fingerprint || '').slice(0, 80)
      } : { ids: [], activeId: '', submittedAt: 0, fingerprint: '' },
      result: v.result && typeof v.result === 'object' ? clone(v.result) : null
    };
  }
  function normaliseSession(value) {
    if (!value || typeof value !== 'object') return null;
    const sections = {};
    SECTION_ORDER.forEach(key => { sections[key] = normaliseSection(value.sections?.[key]); });
    const status = ['active', 'completed', 'partial', 'timed_out'].includes(value.status) ? value.status : 'active';
    const timerMode = value.timerMode === 'timed' ? 'timed' : 'untimed';
    const remainingMs = timerMode === 'timed' ? Math.max(0, Number.isFinite(Number(value.remainingMs)) ? Number(value.remainingMs) : DEFAULT_TOTAL_MS) : null;
    return {
      id: String(value.id || '').slice(0, 100),
      title: String(value.title || 'IELTS Academic Full Mock').slice(0, 120),
      status,
      startedAt: asTime(value.startedAt) || Date.now(),
      updatedAt: asTime(value.updatedAt) || Date.now(),
      completedAt: asTime(value.completedAt) || null,
      timerMode, remainingMs, paused: timerMode === 'timed' ? !!value.paused : false,
      lastResumedAt: timerMode === 'timed' && !value.paused ? (asTime(value.lastResumedAt) || asTime(value.startedAt) || Date.now()) : null,
      pausedAt: asTime(value.pausedAt) || null, pauseCount: Math.max(0, Math.min(500, Math.floor(asTime(value.pauseCount)))),
      pauseReason: String(value.pauseReason || '').slice(0, 80),
      timedOutAt: asTime(value.timedOutAt) || null,
      activeSection: SECTION_ORDER.includes(value.activeSection) ? value.activeSection : '',
      sections,
      completionOrder: Array.isArray(value.completionOrder) ? value.completionOrder.filter(x => SECTION_ORDER.includes(x)).slice(0, 4) : [],
      note: String(value.note || '').slice(0, 800)
    };
  }
  function normaliseState(value) {
    const base = emptyState();
    if (!value || typeof value !== 'object') return base;
    base.activeSession = normaliseSession(value.activeSession);
    base.history = Array.isArray(value.history)
      ? value.history.slice(-20).map(normaliseSession).filter(Boolean).filter(x => x.status !== 'active')
      : [];
    return base;
  }
  function validateConfig(config) {
    if (!config || config.stage !== 100 || config.schema_version !== 2 || config.release !== VERSION) return false;
    if (!Array.isArray(config.order) || config.order.join('|') !== SECTION_ORDER.join('|')) return false;
    if (!config.sections || !config.rules || config.rules.all_sections_required_for_complete !== true || config.rules.composite_band_estimate !== false || config.rules.ordered_sections_required !== true) return false;
    if (config.total_duration_minutes !== 164 || config.rules.timed_mode_enabled !== true) return false;
    return SECTION_ORDER.every(key => Number.isInteger(config.sections[key]?.duration_minutes) && config.sections[key].duration_minutes > 0 && config.sections[key].module_stage === ({ listening: 98, reading: 97, writing: 97, speaking: 99 }[key]));
  }
  function wordCount(value) {
    const matches = String(value || '').match(/[\p{L}\p{N}]+(?:['’‘\-][\p{L}\p{N}]+)*/gu);
    return matches ? matches.length : 0;
  }
  function fingerprint(value) {
    const text = JSON.stringify(value || null);
    let hash = 2166136261;
    for (let i = 0; i < text.length; i++) { hash ^= text.charCodeAt(i); hash = Math.imul(hash, 16777619); }
    return (hash >>> 0).toString(16).padStart(8, '0');
  }
  function makeBaseline(snapshot) {
    const listening = snapshot?.stage98Listening || {};
    const speaking = snapshot?.stage99SpeakingMock || {};
    const computer = snapshot?.stage97Computer || {};
    const r = computer.reading || {}, w = computer.writing || {};
    return {
      listening: { ids: (listening.history || []).map(x => x.id).filter(Boolean), activeId: String(listening.activeAttempt?.id || '') },
      reading: { submittedAt: asTime(r.submittedAt), fingerprint: fingerprint({ passages: r.passages, questions: r.questions?.map(q => [q.prompt, q.answer]), timer: r.timer }) },
      writing: { submittedAt: asTime(w.submittedAt), fingerprint: fingerprint({ prompts: w.prompts, drafts: w.drafts, timer: w.timer }) },
      speaking: { ids: (speaking.history || []).map(x => x.id).filter(Boolean), activeId: String(speaking.activeAttempt?.id || '') }
    };
  }
  function createSession(snapshot, timestamp = Date.now(), mode = 'timed', totalBudgetMs = DEFAULT_TOTAL_MS) {
    const baseline = makeBaseline(snapshot || {});
    const timerMode = mode === 'untimed' ? 'untimed' : 'timed';
    const sections = {};
    SECTION_ORDER.forEach(key => { sections[key] = normaliseSection({ status: 'pending', baseline: baseline[key] }); });
    return normaliseSession({
      id: `s100-${timestamp}-${Math.random().toString(36).slice(2, 8)}`,
      title: 'IELTS Academic Full Mock', status: 'active', startedAt: timestamp, updatedAt: timestamp,
      timerMode, remainingMs: timerMode === 'timed' ? Math.max(60000, Number(totalBudgetMs) || DEFAULT_TOTAL_MS) : null,
      paused: false, lastResumedAt: timerMode === 'timed' ? timestamp : null, pauseCount: 0, pauseReason: '',
      activeSection: '', sections, completionOrder: [], note: ''
    });
  }
  function detectSectionEvidence(key, snapshot, session) {
    const section = session.sections[key];
    const wasLaunched = !!(section.launchCount > 0 && section.firstStartedAt);
    const sectionStart = asTime(section.firstStartedAt || section.launchedAt);
    const base = section.baseline || { ids: [], activeId: '', submittedAt: 0, fingerprint: '' };
    if (key === 'listening') {
      const state = snapshot?.stage98Listening || {};
      const row = wasLaunched ? (state.history || []).filter(x => x && x.id && !base.ids.includes(String(x.id)) && String(x.id) !== base.activeId && asTime(x.submittedAt) >= sectionStart).sort((a, b) => asTime(b.submittedAt) - asTime(a.submittedAt))[0] : null;
      if (row) return { status: 'completed', completedAt: asTime(row.submittedAt), result: {
        score: Math.max(0, Math.min(40, Number(row.score) || 0)), total: 40,
        sectionScores: Array.isArray(row.sectionScores) ? row.sectionScores.slice(0, 4).map(x => Math.max(0, Math.min(10, Number(x) || 0))) : null,
        engine: row.engine === 'native' ? 'native' : 'bundled', testTitle: String(row.title || 'Listening mock'), interpretation: 'Raw score only; not an IELTS band.'
      } };
      const active = state.activeAttempt;
      if (wasLaunched && active?.id && active.id !== base.activeId && asTime(active.startedAt) >= sectionStart) return { status: 'in_progress', completedAt: null, result: { answered: Object.keys(active.answers || {}).length, total: 40, testTitle: String(active.title || 'Listening mock') } };
      return { status: section.status === 'completed' ? 'completed' : section.status, completedAt: section.completedAt, result: section.result };
    }
    if (key === 'reading') {
      const state = snapshot?.stage97Computer?.reading || {};
      const submittedAt = asTime(state.submittedAt);
      const answered = Array.isArray(state.questions) ? state.questions.filter(q => String(q?.answer || '').trim()).length : 0;
      const passageCount = Array.isArray(state.passages) ? state.passages.filter(x => String(x || '').trim()).length : 0;
      const result = { answered, unanswered: 40 - answered, passageCount, interpretation: 'Answer coverage only. No automatic correctness or band score is available without an answer key.' };
      if (wasLaunched && submittedAt >= sectionStart && submittedAt !== base.submittedAt) return { status: 'completed', completedAt: submittedAt, result };
      const currentFingerprint = fingerprint({ passages: state.passages, questions: state.questions?.map(q => [q.prompt, q.answer]), timer: state.timer });
      if (wasLaunched && currentFingerprint !== base.fingerprint) return { status: 'in_progress', completedAt: null, result };
      return { status: section.status, completedAt: section.completedAt, result: section.result };
    }
    if (key === 'writing') {
      const state = snapshot?.stage97Computer?.writing || {};
      const submittedAt = asTime(state.submittedAt);
      const task1 = wordCount(state.drafts?.task1), task2 = wordCount(state.drafts?.task2);
      const result = { task1Words: task1, task2Words: task2, task1ReferenceMinimumMet: task1 >= 150, task2ReferenceMinimumMet: task2 >= 250, interpretation: 'Word counts are process checks, not Writing band scores.' };
      if (wasLaunched && submittedAt >= sectionStart && submittedAt !== base.submittedAt) return { status: 'completed', completedAt: submittedAt, result };
      const currentFingerprint = fingerprint({ prompts: state.prompts, drafts: state.drafts, timer: state.timer });
      if (wasLaunched && currentFingerprint !== base.fingerprint) return { status: 'in_progress', completedAt: null, result };
      return { status: section.status, completedAt: section.completedAt, result: section.result };
    }
    if (key === 'speaking') {
      const state = snapshot?.stage99SpeakingMock || {};
      const row = wasLaunched ? (state.history || []).filter(x => x && x.id && !base.ids.includes(String(x.id)) && String(x.id) !== base.activeId && asTime(x.completedAt) >= sectionStart && x.status === 'complete').sort((a, b) => asTime(b.completedAt) - asTime(a.completedAt))[0] : null;
      if (row) {
        const ratings = row.review?.ratings || {};
        const keys = ['fluency', 'lexical', 'grammar', 'pronunciation'];
        const values = keys.map(k => Number(ratings[k])).filter(n => Number.isFinite(n) && n >= 1 && n <= 9);
        return { status: 'completed', completedAt: asTime(row.completedAt), result: {
          title: String(row.title || 'Speaking mock'), audioParts: Object.values(row.clips || {}).filter(Boolean).length,
          selfReflectionMean: values.length === 4 ? Number((values.reduce((a, b) => a + b, 0) / 4).toFixed(2)) : null,
          selfRatings: Object.fromEntries(keys.map(k => { const n = Number(ratings[k]); return [k, Number.isFinite(n) && n >= 1 && n <= 9 ? n : null]; })),
          ratedCriteria: values.length, interpretation: 'Learner reflection only; not an examiner-assigned band.'
        } };
      }
      const active = state.activeAttempt;
      if (wasLaunched && active?.id && active.id !== base.activeId && asTime(active.startedAt) >= sectionStart) return { status: 'in_progress', completedAt: null, result: { phase: String(active.phase || 'part1'), recordings: Object.values(active.clips || {}).filter(Boolean).length } };
      return { status: section.status, completedAt: section.completedAt, result: section.result };
    }
    return { status: 'pending', completedAt: null, result: null };
  }
  function analyseSession(snapshot, value) {
    const session = normaliseSession(value);
    if (!session) return null;
    SECTION_ORDER.forEach(key => {
      const before = session.sections[key];
      const detected = detectSectionEvidence(key, snapshot || {}, session);
      if (detected.status === 'completed') {
        if (before.status !== 'completed') session.completionOrder.push(key);
        before.status = 'completed'; before.completedAt = detected.completedAt || before.completedAt || Date.now(); before.result = detected.result;
      } else if (before.status !== 'completed' && detected.status === 'in_progress') {
        before.status = 'in_progress'; before.result = detected.result;
      }
    });
    session.updatedAt = Date.now();
    const complete = SECTION_ORDER.every(key => session.sections[key].status === 'completed');
    if (complete) { session.status = 'completed'; session.completedAt = session.completedAt || Math.max(...SECTION_ORDER.map(key => session.sections[key].completedAt || 0)); }
    return session;
  }
  function buildReport(sessionValue) {
    const session = normaliseSession(sessionValue);
    if (!session) return null;
    return {
      release: VERSION, sessionId: session.id, status: session.status,
      startedAt: iso(session.startedAt), completedAt: iso(session.completedAt),
      timerMode: session.timerMode, timedOutAt: iso(session.timedOutAt),
      timeBudgetMs: session.timerMode === 'timed' ? DEFAULT_TOTAL_MS : null,
      remainingMs: session.timerMode === 'timed' ? (session.status === 'active' ? remainingTime(session) : session.remainingMs) : null,
      pauseCount: session.pauseCount || 0,
      durationElapsedMs: session.timerMode === 'timed' ? Math.max(0, DEFAULT_TOTAL_MS - (session.remainingMs || 0)) : (session.completedAt ? Math.max(0, session.completedAt - session.startedAt) : null),
      sections: Object.fromEntries(SECTION_ORDER.map(key => [key, {
        label: LABELS[key], status: session.sections[key].status,
        completedAt: iso(session.sections[key].completedAt), result: clone(session.sections[key].result)
      }])),
      interpretation: 'This is a completion and practice-evidence report, not an official IELTS result. Section metrics retain their own scales; no overall band or cross-skill average is calculated.'
    };
  }
  function formatDuration(milliseconds) {
    const minutes = Math.max(0, Math.round(Number(milliseconds || 0) / 60000));
    return `${Math.floor(minutes / 60)}h ${String(minutes % 60).padStart(2, '0')}m`;
  }
  function formatClock(milliseconds) {
    const seconds = Math.max(0, Math.ceil(Number(milliseconds || 0) / 1000));
    const h = Math.floor(seconds / 3600), m = Math.floor(seconds % 3600 / 60), s = seconds % 60;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }
  function remainingTime(session, now = Date.now()) {
    if (!session || session.timerMode !== 'timed') return null;
    const stored = Math.max(0, Number(session.remainingMs) || 0);
    if (session.paused || !session.lastResumedAt) return stored;
    return Math.max(0, stored - Math.max(0, now - session.lastResumedAt));
  }
  function checkpointTimer(session, now = Date.now()) {
    if (!session || session.timerMode !== 'timed' || session.paused) return remainingTime(session, now);
    const remaining = remainingTime(session, now);
    session.remainingMs = remaining; session.lastResumedAt = remaining > 0 ? now : null;
    return remaining;
  }
  function nextSectionKey(session) {
    return SECTION_ORDER.find(key => session?.sections?.[key]?.status !== 'completed') || '';
  }
  function timerDeadline(session) {
    return session?.timerMode === 'timed' && !session.paused && session.lastResumedAt ? session.lastResumedAt + Math.max(0, Number(session.remainingMs) || 0) : null;
  }

  let core = null, config = null, overlay = null, observer = null, focusBeforeOpen = null, toastTimer = null, timerInterval = null;
  let selectedReport = null, viewSessionId = '';
  function snapshot() { core = global.__IELTS_BOOST_CORE__ || core; try { return core?.getStateSnapshot?.() || {}; } catch (_) { return {}; } }
  function readState() { return normaliseState(snapshot()[STORAGE_KEY]); }
  function saveState(next) {
    core = global.__IELTS_BOOST_CORE__ || core;
    if (!core?.updateState) throw new Error('Stage 100 requires the local core storage adapter.');
    core.updateState(root => { root[STORAGE_KEY] = clone(normaliseState(next)); }, false);
    return readState();
  }
  function toast(message) {
    const node = $('#s100-toast');
    if (!node) return;
    node.textContent = message; node.hidden = false;
    if (toastTimer) global.clearTimeout(toastTimer);
    toastTimer = global.setTimeout(() => { node.hidden = true; }, 4200);
  }
  function currentSession() { return readState().activeSession; }
  function refreshSession(silent = false) {
    const state = readState();
    if (!state.activeSession) return null;
    const before = state.activeSession;
    const deadline = timerDeadline(before);
    const updated = analyseSession(snapshot(), before);
    if (updated.timerMode === 'timed' && !updated.paused) checkpointTimer(updated);
    const exhausted = updated.timerMode === 'timed' && remainingTime(updated) <= 0;
    const completedBeforeDeadline = updated.status === 'completed' && (!deadline || (updated.completedAt || Date.now()) <= deadline);
    if (exhausted && !completedBeforeDeadline) return archiveAsTimedOut(updated);
    if (updated.status === 'completed') {
      state.activeSession = null;
      state.history = state.history.filter(x => x.id !== updated.id);
      state.history.push(updated); state.history = state.history.slice(-20);
      saveState(state); selectedReport = updated; viewSessionId = updated.id; updateTimerWidget();
      if (!silent) toast('To‘rtta bo‘lim yakunlandi. Full Mock report tayyor.');
      return updated;
    }
    if (updated.activeSection && updated.sections[updated.activeSection]?.status === 'completed') updated.activeSection = '';
    state.activeSession = updated; saveState(state); updateTimerWidget();
    if (!silent) toast('Progress yangilandi. Yangi Finish/Submit dalili asosida keyingi bo‘lim ochildi.');
    return updated;
  }
  function archiveAsTimedOut(session) {
    const state = readState();
    const timedOut = normaliseSession(session);
    timedOut.status = 'timed_out'; timedOut.timedOutAt = Date.now(); timedOut.updatedAt = timedOut.timedOutAt;
    timedOut.remainingMs = 0; timedOut.lastResumedAt = null; timedOut.paused = true;
    state.activeSession = null; state.history = state.history.filter(x => x.id !== timedOut.id); state.history.push(timedOut); state.history = state.history.slice(-20);
    saveState(state); selectedReport = timedOut; viewSessionId = timedOut.id; updateTimerWidget();
    try {
      if (timedOut.activeSection === 'listening') global.IELTSBoostStage98Listening?.close?.();
      else if (timedOut.activeSection === 'reading' || timedOut.activeSection === 'writing') global.IELTSBoostStage97ComputerMode?.close?.();
      else if (timedOut.activeSection === 'speaking') global.IELTSBoostStage99SpeakingMock?.close?.();
    } catch (error) { console.warn('[Stage100] Native module close after timeout failed:', error); }
    toast('Global mock vaqti tugadi. Sessiya partial report sifatida saqlandi; native modul yopildi.');
    return timedOut;
  }
  function pauseActiveSession(reason = 'manual') {
    const state = readState(), session = state.activeSession;
    if (!session || session.timerMode !== 'timed' || session.paused) return session;
    const remaining = checkpointTimer(session);
    if (remaining <= 0) return archiveAsTimedOut(session);
    session.paused = true; session.pausedAt = Date.now(); session.lastResumedAt = null;
    session.pauseCount += 1; session.pauseReason = reason === 'visibility' ? 'tab hidden / app switched' : reason === 'centre closed' ? 'mock centre closed' : 'manual pause';
    session.updatedAt = Date.now(); state.activeSession = session; saveState(state); updateTimerWidget();
    if (overlay && !overlay.hidden) renderDialog();
    return session;
  }
  function resumeActiveSession() {
    const state = readState(), session = state.activeSession;
    if (!session || session.timerMode !== 'timed' || !session.paused) return session;
    if (Number(session.remainingMs) <= 0) return archiveAsTimedOut(session);
    session.paused = false; session.lastResumedAt = Date.now(); session.pausedAt = null; session.pauseReason = '';
    session.updatedAt = Date.now(); state.activeSession = session; saveState(state); updateTimerWidget();
    if (overlay && !overlay.hidden) renderDialog();
    return session;
  }
  function timerTick() {
    const session = currentSession();
    if (!session || session.timerMode !== 'timed') { updateTimerWidget(); return; }
    const remaining = remainingTime(session);
    if (remaining <= 0) { refreshSession(); return; }
    updateTimerWidget();
  }
  function updateTimerWidget() {
    const session = currentSession();
    let widget = $('#s100-global-timer');
    if (!session || session.timerMode !== 'timed') { if (widget) widget.hidden = true; return; }
    if (!widget) {
      widget = document.createElement('aside'); widget.id = 's100-global-timer'; widget.className = 's100-global-timer'; widget.setAttribute('role', 'status'); widget.setAttribute('aria-live', 'off');
      widget.innerHTML = '<span class="s100-global-timer-label">FULL MOCK</span><strong data-s100-clock></strong><button type="button" data-s100-action="timer-toggle"></button>';
      document.body.appendChild(widget);
    }
    widget.hidden = false;
    const remain = remainingTime(session);
    const clock = $('[data-s100-clock]', widget); if (clock) clock.textContent = formatClock(remain);
    const button = $('[data-s100-action="timer-toggle"]', widget);
    if (button) { button.textContent = session.paused ? 'Resume' : 'Pause'; button.setAttribute('aria-label', session.paused ? 'Resume full mock timer' : 'Pause full mock timer'); }
    widget.classList.toggle('paused', session.paused);
    widget.classList.toggle('urgent', remain <= 5 * 60 * 1000);
  }
  function startTimerTicker() {
    if (timerInterval || !global.setInterval) return;
    timerInterval = global.setInterval(timerTick, TICK_MS);
  }
  function onVisibilityChange() {
    if (document.hidden) pauseActiveSession('visibility');
    else { updateTimerWidget(); if (overlay && !overlay.hidden) renderDialog(); }
  }

  function sectionMetric(key, section) {
    const r = section.result || {};
    if (section.status === 'pending') return 'Hali boshlanmagan';
    if (key === 'listening') return r.score != null ? `${r.score}/40 · ${r.sectionScores ? r.sectionScores.join(' / ') + ' (4×10)' : 'raw score'}` : `${r.answered || 0}/40 javob kiritilgan`;
    if (key === 'reading') return `${r.answered || 0}/40 javob · ${r.passageCount || 0}/3 passage`;
    if (key === 'writing') return `Task 1: ${r.task1Words || 0} · Task 2: ${r.task2Words || 0} words`;
    if (key === 'speaking') return `${r.audioParts || 0}/3 audio · ${r.selfReflectionMean == null ? 'self-rating yo‘q' : r.selfReflectionMean + '/9 self-reflection'}`;
    return '';
  }
  function sectionCardsMarkup(session) {
    const next = nextSectionKey(session);
    return SECTION_ORDER.map((key, index) => {
      const section = session.sections[key], cfg = config.sections[key];
      const unlocked = key === next && !session.paused && (session.timerMode !== 'timed' || remainingTime(session) > 0);
      const statusText = section.status === 'completed' ? 'Completed' : section.status === 'in_progress' ? 'In progress' : unlocked ? 'Unlocked' : 'Locked';
      const action = section.status === 'completed' ? 'Completed' : unlocked ? (section.status === 'in_progress' ? 'Continue section' : 'Open section') : session.paused ? 'Resume timer first' : 'Finish previous section';
      return `<article class="s100-section-card ${section.status} ${unlocked ? 'unlocked' : 'locked'}" data-s100-card="${key}">
        <div class="s100-section-number">0${index + 1}</div>
        <div class="s100-section-main"><div class="s100-section-head"><h3>${esc(cfg.label)}</h3><span class="s100-status ${section.status}">${statusText}</span></div>
          <p>${cfg.duration_minutes} min ${cfg.duration_note ? '· ' + esc(cfg.duration_note) : ''} · Stage ${cfg.module_stage}</p>
          <small>${esc(sectionMetric(key, section))}</small></div>
        <button type="button" class="s100-btn ${unlocked ? 'primary' : 'quiet'}" data-s100-open-section="${key}" ${unlocked ? '' : 'disabled'}>${action}${unlocked ? ' →' : ''}</button>
      </article>`;
    }).join('');
  }
  function reportMarkup(session) {
    const report = buildReport(session);
    const count = SECTION_ORDER.filter(key => session.sections[key].status === 'completed').length;
    const complete = session.status === 'completed';
    const timedOut = session.status === 'timed_out';
    return `<section class="s100-report">
      <div class="s100-report-hero ${complete ? 'complete' : ''}"><span class="s100-eyebrow">${complete ? 'FULL MOCK COMPLETED' : timedOut ? 'TIME EXPIRED · PARTIAL RESULT' : 'FULL MOCK REPORT'}</span><h2>${count}/4 <small>sections complete</small></h2><p>${complete ? 'Barcha bo‘limlar o‘z amaliy modulida yakunlangan.' : timedOut ? 'Global timer tugadi. Yakunlanmagan bo‘limlar to‘liq imtihon natijasi hisoblanmaydi.' : 'Bu sessiya to‘liq yakunlanmagan. Tugallanmagan bo‘limlar aniq ko‘rsatilgan.'}</p></div>
      <div class="s100-report-grid">${SECTION_ORDER.map(key => { const s = session.sections[key]; return `<article><b>${LABELS[key]}</b><span>${s.status === 'completed' ? 'Completed' : s.status === 'in_progress' ? 'In progress' : 'Not started'}</span><small>${esc(sectionMetric(key, s))}</small></article>`; }).join('')}</div>
      <p class="s100-policy">${esc(report.interpretation)}</p>
      <div class="s100-actions"><button type="button" class="s100-btn primary" data-s100-export="${esc(session.id)}">Export JSON report</button><button type="button" class="s100-btn quiet" data-s100-action="start-new">Start a new full mock</button></div>
    </section>`;
  }
  function latestHistory() { const s = readState(); return s.history.slice().sort((a, b) => b.startedAt - a.startedAt)[0] || null; }
  function dialogMarkup() {
    const state = readState();
    const active = state.activeSession;
    const latest = !active ? (selectedReport || latestHistory()) : null;
    if (latest && !active) return `<div class="s100-body">${reportMarkup(latest)}${state.history.length > 1 ? `<section class="s100-history"><h3>Oldingi sessiyalar</h3>${state.history.slice().reverse().slice(1, 6).map(row => `<button type="button" data-s100-history="${esc(row.id)}"><span>${esc(new Date(row.startedAt).toLocaleDateString())}</span><b>${SECTION_ORDER.filter(k => row.sections[k].status === 'completed').length}/4</b><small>${esc(row.status)}</small></button>`).join('')}</section>` : ''}</div>`;
    if (!active) return `<div class="s100-body"><section class="s100-intro"><span class="s100-eyebrow">STAGE 100 · FOUR-SKILL EXAM FLOW</span><h2>One session. Four skills. Clear evidence.</h2><p>Listening, Reading, Writing va Speaking’ni bitta tartibli, saqlanadigan practice sessiyasida bajaring. Yangi sessiya ketma-ketlikni boshqaradi va timed rejimda yagona 164 daqiqalik countdown ishlatadi.</p><div class="s100-duration"><b>30 + 60 + 60 + 14 = 164</b><span>minut · Listening → Reading → Writing → Speaking</span></div></section>
      <div class="s100-prep-grid"><article><b>Before you start</b><p>Reading uchun ruxsatli 3 passage va 40 savolingizni; Writing uchun Task 1/2 promptlarini o‘zingiz kiriting.</p></article><article><b>How progress is counted</b><p>Har bir modul o‘zidagi Finish/Submit yoki yakunlangan attempt tarixini saqlagandagina bo‘lim tugallangan hisoblanadi.</p></article></div>
      <section class="s100-order">${SECTION_ORDER.map((key, i) => `<div><span>0${i + 1}</span><b>${LABELS[key]}</b><small>${config.sections[key].duration_minutes} min</small></div>`).join('')}</section>
      <p class="s100-policy">Bu IELTS Boost practice conductor, rasmiy IELTS imtihoni yoki rasmiy baholash emas. Umumiy band, Reading accuracy yoki examiner score uydirib chiqarilmaydi.</p>
      <div class="s100-start-options"><button type="button" class="s100-btn primary s100-start" data-s100-action="start" data-s100-mode="timed">Start timed mock · 164:00 →</button><button type="button" class="s100-btn quiet s100-start" data-s100-action="start" data-s100-mode="untimed">Start untimed practice</button></div>
    </div>`;
    const completed = SECTION_ORDER.filter(key => active.sections[key].status === 'completed').length;
    const ratio = Math.round(completed / 4 * 100);
    const current = nextSectionKey(active);
    const remaining = remainingTime(active);
    const modeText = active.timerMode === 'timed' ? (active.paused ? 'PAUSED' : 'TIMED MOCK') : 'UNTIMED PRACTICE';
    return `<div class="s100-body"><section class="s100-active-hero"><div><span class="s100-eyebrow">${modeText} · ${esc(active.id)}</span><h2>${completed}/4 sections completed</h2><p>Started ${esc(new Date(active.startedAt).toLocaleString())} · ${active.timerMode === 'timed' ? `Remaining ${formatClock(remaining)} · ${active.pauseCount} pauses` : 'No global time limit'}</p></div><div class="s100-ring" style="--s100-progress:${ratio}%"><b>${ratio}%</b></div></section>
      ${active.timerMode === 'timed' ? `<section class="s100-timer-panel ${active.paused ? 'paused' : ''}"><div><span class="s100-eyebrow">GLOBAL EXAM TIMER</span><strong>${formatClock(remaining)}</strong><small>${active.paused ? `Paused${active.pauseReason ? ' · ' + esc(active.pauseReason) : ''}` : 'Counts down while this tab is active'}</small></div><button type="button" class="s100-btn ${active.paused ? 'primary' : 'quiet'}" data-s100-action="${active.paused ? 'resume' : 'pause'}">${active.paused ? 'Resume timer' : 'Pause timer'}</button></section>` : `<section class="s100-timer-panel untimed"><div><span class="s100-eyebrow">UNTIMED PRACTICE</span><strong>∞</strong><small>Section order is still enforced</small></div></section>`}
      <div class="s100-progress-track"><i style="width:${ratio}%"></i></div>
      <section class="s100-next-hint"><b>Next unlocked section:</b> ${current ? LABELS[current] : 'All sections complete'} · Finish each part in its native module to unlock the next one.</section>
      <section class="s100-section-list">${sectionCardsMarkup(active)}</section>
      <div class="s100-actions"><button type="button" class="s100-btn quiet" data-s100-action="refresh">Refresh progress</button><button type="button" class="s100-btn quiet" data-s100-action="export-active">Export current record</button><button type="button" class="s100-btn danger" data-s100-action="archive">Archive incomplete</button></div>
      <p class="s100-hint" role="status" aria-live="polite">Tartib: Listening → Reading → Writing → Speaking. Keyingi bo‘lim avvalgisi o‘z modulida Finish/Submit bo‘lgandan keyingina ochiladi. Tab yashirilganda timed mock avtomatik pauzalanadi.</p>
    </div>`;
  }
  function ensureOverlay() {
    if (overlay && overlay.isConnected) return overlay;
    const node = document.createElement('div'); node.id = 's100-overlay'; node.className = 's100-overlay'; node.hidden = true;
    node.innerHTML = `<section class="s100-dialog" role="dialog" aria-modal="true" aria-labelledby="s100-dialog-title" tabindex="-1"><header class="s100-header"><div><span class="s100-eyebrow">IELTS BOOST · STAGE 100</span><h1 id="s100-dialog-title">Full Academic Mock Centre</h1></div><button type="button" class="s100-close" data-s100-action="close" aria-label="Close Full Mock Centre">×</button></header><main id="s100-content" class="s100-content"></main><div id="s100-toast" class="s100-toast" role="status" aria-live="polite" hidden></div></section>`;
    document.body.appendChild(node); overlay = node; return node;
  }
  function renderDialog() { const node = ensureOverlay(); const content = $('#s100-content', node); if (content) content.innerHTML = dialogMarkup(); }
  function openDialog() { focusBeforeOpen = document.activeElement; const node = ensureOverlay(); node.hidden = false; renderDialog(); updateTimerWidget(); $('.s100-close', node)?.focus(); }
  function closeDialog() { if (!overlay) return; if (readState().activeSession?.timerMode === 'timed') pauseActiveSession('centre closed'); overlay.hidden = true; if (focusBeforeOpen?.focus) focusBeforeOpen.focus(); }
  function mountLauncher() {
    const host = $('#app');
    if (!host || !core || core.getPage?.() !== 'dashboard' || $('#s100-launch-card', host)) return;
    const state = readState(), active = state.activeSession, latest = state.history.slice().sort((a, b) => b.startedAt - a.startedAt)[0];
    const card = document.createElement('section'); card.id = 's100-launch-card'; card.className = 's100-launch-card card';
    card.innerHTML = `<div class="s100-launch-copy"><span class="s100-eyebrow">STAGE 100 · FULL ACADEMIC MOCK</span><h2>Full IELTS Mock Centre</h2><p>Stage 97 Reading/Writing, Stage 98 Listening va Stage 99 Speaking’ni yagona sessiyada boshqar.</p><div class="s100-launch-stats"><span><b>4</b> skills</span><span><b>4</b> independent engines</span><span><b>${active ? SECTION_ORDER.filter(k => active.sections[k].status === 'completed').length + '/4' : latest ? SECTION_ORDER.filter(k => latest.sections[k].status === 'completed').length + '/4 last' : '—'}</b> progress</span></div></div><button type="button" class="s100-btn primary" data-s100-action="open">${active ? 'Resume full mock →' : latest ? 'Open latest report →' : 'Start full mock →'}</button>`;
    const hero = $('.hero', host); if (hero) hero.insertAdjacentElement('afterend', card); else host.insertAdjacentElement('afterbegin', card);
  }
  function openSection(key) {
    const state = readState(), session = state.activeSession;
    if (!session || !SECTION_ORDER.includes(key)) return;
    if (session.timerMode === 'timed' && session.paused) { toast('Avval global taymerni davom ettir.'); return; }
    if (session.timerMode === 'timed' && remainingTime(session) <= 0) { refreshSession(); return; }
    if (key !== nextSectionKey(session)) { toast('Bo‘limlar tartibi saqlanadi. Avval oldingi bo‘limni yakunlang.'); return; }
    const sec = session.sections[key]; sec.status = 'in_progress';
    sec.launchedAt = Date.now(); sec.firstStartedAt = sec.firstStartedAt || sec.launchedAt; sec.lastStartedAt = sec.launchedAt; sec.launchCount += 1; session.activeSection = key; session.updatedAt = Date.now(); state.activeSession = session; saveState(state); renderDialog();
    try {
      if (key === 'listening') {
        if (!global.IELTSBoostStage98Listening?.open) throw new Error('Stage 98 Listening Engine topilmadi.');
        Promise.resolve(global.IELTSBoostStage98Listening.open()).catch(error => toast(error.message || String(error)));
      } else if (key === 'reading' || key === 'writing') {
        if (!global.IELTSBoostStage97ComputerMode?.open) throw new Error('Stage 97 Computer Mode topilmadi.');
        global.IELTSBoostStage97ComputerMode.open(key);
      } else if (key === 'speaking') {
        if (!global.IELTSBoostStage99SpeakingMock?.open) throw new Error('Stage 99 Speaking Engine topilmadi.');
        Promise.resolve(global.IELTSBoostStage99SpeakingMock.open()).catch(error => toast(error.message || String(error)));
      }
    } catch (error) { toast(error.message || String(error)); }
  }
  function exportJson(session) {
    const blob = new Blob([JSON.stringify(buildReport(session), null, 2)], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob); const anchor = document.createElement('a');
    anchor.href = url; anchor.download = `ielts-boost-full-mock-${session.id}.json`; anchor.click();
    global.setTimeout(() => URL.revokeObjectURL(url), 1500);
  }
  function onClick(event) {
    const button = event.target.closest?.('[data-s100-action], [data-s100-open-section], [data-s100-export], [data-s100-history]');
    if (!button) return;
    if (button.dataset.s100Action === 'open') { openDialog(); return; }
    if (button.dataset.s100Action === 'close') { closeDialog(); return; }
    if (button.dataset.s100Action === 'back-home') { selectedReport = null; renderDialog(); return; }
    if (button.dataset.s100Action === 'start' || button.dataset.s100Action === 'start-new') {
      const state = readState();
      if (state.activeSession && !global.confirm('Active session archive qilinadi va yangi Full Mock boshlanadi. Davom etilsinmi?')) return;
      if (state.activeSession) { state.activeSession.status = 'partial'; state.activeSession.updatedAt = Date.now(); state.activeSession.paused = true; state.activeSession.lastResumedAt = null; state.history.push(state.activeSession); }
      const mode = button.dataset.s100Mode === 'untimed' ? 'untimed' : 'timed';
      const session = createSession(snapshot(), Date.now(), mode, (config.total_duration_minutes || 164) * 60000); state.activeSession = session; state.history = state.history.slice(-20); saveState(state); selectedReport = null; renderDialog(); updateTimerWidget(); return;
    }
    if (button.dataset.s100Action === 'refresh') { refreshSession(); renderDialog(); mountLauncher(); return; }
    if (button.dataset.s100Action === 'pause') { pauseActiveSession('manual'); return; }
    if (button.dataset.s100Action === 'resume') { resumeActiveSession(); return; }
    if (button.dataset.s100Action === 'timer-toggle') { const active = currentSession(); if (active?.paused) resumeActiveSession(); else pauseActiveSession('manual'); return; }
    if (button.dataset.s100Action === 'archive') {
      const state = readState(); if (!state.activeSession) return;
      if (!global.confirm('Bu sessiya partial deb saqlanadi. Keyin yangi full mock boshlash mumkin.')) return;
      state.activeSession.status = 'partial'; state.activeSession.updatedAt = Date.now(); state.activeSession.paused = true; state.activeSession.lastResumedAt = null; state.history = state.history.filter(x => x.id !== state.activeSession.id); state.history.push(state.activeSession); state.history = state.history.slice(-20); state.activeSession = null; saveState(state); selectedReport = latestHistory(); renderDialog(); mountLauncher(); return;
    }
    if (button.dataset.s100OpenSection) { openSection(button.dataset.s100OpenSection); return; }
    if (button.dataset.s100Export) { const session = readState().history.find(x => x.id === button.dataset.s100Export) || selectedReport; if (session) exportJson(session); return; }
    if (button.dataset.s100Action === 'export-active') { const session = currentSession(); if (session) exportJson(session); return; }
    if (button.dataset.s100History) { const row = readState().history.find(x => x.id === button.dataset.s100History); if (row) { selectedReport = row; renderDialog(); } }
  }
  function onKeydown(event) {
    if (!overlay || overlay.hidden || event.defaultPrevented) return;
    if (event.key === 'Escape') { event.preventDefault(); closeDialog(); return; }
    if (event.key !== 'Tab') return;
    const nodes = $$('button:not([disabled]),a[href],input:not([disabled]),textarea:not([disabled]),select:not([disabled]),[tabindex]:not([tabindex="-1"])', overlay).filter(x => x.offsetParent !== null);
    if (!nodes.length) { event.preventDefault(); $('.s100-dialog', overlay)?.focus(); return; }
    const first = nodes[0], last = nodes[nodes.length - 1];
    if (event.shiftKey && (document.activeElement === first || document.activeElement === $('.s100-dialog', overlay))) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  }
  function refreshOnReturn() { if (overlay && !overlay.hidden && readState().activeSession) { refreshSession(true); renderDialog(); mountLauncher(); } }
  async function init() {
    if (!core) core = global.__IELTS_BOOST_CORE__ || null;
    if (!core?.getStateSnapshot || !core?.updateState) throw new Error('Stage100 requires core state snapshot/updateState.');
    const response = await fetch(CONFIG_URL, { cache: 'no-cache', credentials: 'same-origin' });
    if (!response.ok) throw new Error(`Stage100 config HTTP ${response.status}`);
    const parsed = await response.json();
    if (!validateConfig(parsed)) throw new Error('Stage100 full mock config contract invalid.');
    config = parsed;
    document.addEventListener('click', onClick);
    document.addEventListener('keydown', onKeydown, true);
    global.addEventListener('focus', refreshOnReturn);
    document.addEventListener('visibilitychange', onVisibilityChange);
    global.addEventListener('pagehide', () => { if (readState().activeSession?.timerMode === 'timed') pauseActiveSession('visibility'); else if (readState().activeSession) refreshSession(true); });
    const host = $('#app');
    if (host && global.MutationObserver) { observer = new global.MutationObserver(() => mountLauncher()); observer.observe(host, { childList: true, subtree: true }); }
    mountLauncher(); updateTimerWidget(); startTimerTicker();
    return { ready: true, release: VERSION, sections: SECTION_ORDER.length, localState: STORAGE_KEY, timedDurationMinutes: config.total_duration_minutes, orderedSections: true };
  }
  const api = Object.freeze({
    version: VERSION, validateConfig, normaliseState, normaliseSession, createSession,
    detectSectionEvidence, analyseSession, buildReport, formatDuration, formatClock, wordCount, makeBaseline,
    remainingTime, checkpointTimer, nextSectionKey, timerDeadline, pause: pauseActiveSession, resume: resumeActiveSession,
    getState: readState, open: openDialog, close: closeDialog, refresh: refreshSession, init
  });
  global.IELTSBoostStage100FullMock = api;
  // Stage119 registry invokes init exactly once after lazy dependency loading.
})(window, document);
