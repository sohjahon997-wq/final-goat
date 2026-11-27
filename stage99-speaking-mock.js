/* IELTS Boost · Stage 99 · Speaking Mock Engine.
 * Three-part, timed IELTS-style speaking rehearsal with optional local recording,
 * device-native examiner voice, manual transcript and criterion-led self-reflection.
 * No cloud audio upload, automatic transcript, AI examiner or unofficial band prediction.
 */
(function (global, document) {
  'use strict';

  const VERSION = '99.0.0-speaking-mock-engine';
  const STAGE108_VERSION = '108.0.0-speaking-exam-recording-mode';
  const STORAGE_KEY = 'stage99SpeakingMock';
  const BANK_URL = './data/stage99-speaking-mocks.json';
  const DB_NAME = 'ielts-boost-stage99-speaking-mock-audio-v1';
  const DB_VERSION = 1;
  const STORE_NAME = 'clips';
  const MAX_CLIP_BYTES = 20 * 1024 * 1024;
  const MAX_HISTORY = 12;
  const PART1_COUNT = 8;
  const PART3_COUNT = 6;
  const PART1_QUESTION_SECONDS = 30;
  const PART3_QUESTION_SECONDS = 45;
  const PART2_PREP_SECONDS = 60;
  const PART2_SPEAK_SECONDS = 120;
  const CRITERIA = ['fluency', 'lexical', 'grammar', 'pronunciation'];
  const CRITERION_LABELS = {
    fluency: 'Fluency & Coherence', lexical: 'Lexical Resource',
    grammar: 'Grammatical Range & Accuracy', pronunciation: 'Pronunciation'
  };
  const RUBRIC = {
    fluency: 'Fikrlar izchil rivojlandimi? Pauzalar tabiiy bo‘ldimi? Javoblar faqat yodlangan bog‘lovchilardan iborat bo‘lib qolmadimi?',
    lexical: 'So‘zlar ma’noga mos, aniq va xilma-xil ishlatildimi? Paraphrase va collocation tabiiy eshitildimi?',
    grammar: 'Sodda va murakkab tuzilmalar aralash ishlatildimi? Xatolar tushunishga xalaqit berdimi?',
    pronunciation: 'So‘z urg‘usi, gap ritmi, chunking va intonatsiya tushunarlilikni qo‘llab-quvvatladimi? Aksentning o‘zi kamchilik sifatida baholanmaydi.'
  };
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const esc = value => String(value == null ? '' : value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const clone = value => JSON.parse(JSON.stringify(value));
  const now = () => Date.now();
  const clamp = (n, min, max) => Math.max(min, Math.min(max, Number(n) || min));

  function freshState() {
    return {
      schemaVersion: 2,
      preferences: { voiceURI: '', voiceProfile: 'female', speechRate: 0.96 },
      activeAttempt: null,
      history: [],
      lastTestId: 'mock-01'
    };
  }

  function safeText(value, max = 12000) { return String(value == null ? '' : value).slice(0, max); }
  function normaliseClip(value) {
    if (!value || typeof value !== 'object' || !value.id) return null;
    const bytes = Number(value.bytes) || 0;
    if (bytes < 0 || bytes > MAX_CLIP_BYTES) return null;
    return {
      id: safeText(value.id, 120), part: ['part1', 'part2', 'part3'].includes(value.part) ? value.part : 'part1',
      mimeType: safeText(value.mimeType || 'audio/webm', 100), bytes,
      durationMs: clamp(value.durationMs, 0, 8 * 60 * 1000), createdAt: safeText(value.createdAt, 50),
      storage: value.storage === 'indexeddb' ? 'indexeddb' : 'memory'
    };
  }
  function normaliseQuestionTimers(value) {
    const source = value && typeof value === 'object' ? value : {};
    const normalizePart = (items, count) => Array.from({ length: count }, (_, index) => {
      const item = Array.isArray(items) ? items[index] : null;
      if (!item || typeof item !== 'object') return null;
      const startedAt = Number(item.startedAt) || null;
      const endsAt = Number(item.endsAt) || null;
      if (!startedAt || !endsAt || endsAt < startedAt) return null;
      return {
        startedAt, endsAt, completedAt: Number(item.completedAt) || null,
        elapsedMs: item.elapsedMs == null ? null : clamp(item.elapsedMs, 0, 10 * 60 * 1000),
        timedOut: !!item.timedOut, runs: clamp(item.runs, 1, 99)
      };
    });
    return { part1: normalizePart(source.part1, PART1_COUNT), part3: normalizePart(source.part3, PART3_COUNT) };
  }
  function questionTimeSeconds(part) {
    return part === 'part1' ? PART1_QUESTION_SECONDS : part === 'part3' ? PART3_QUESTION_SECONDS : 0;
  }

  function normaliseAttempt(value) {
    if (!value || typeof value !== 'object') return null;
    const transcripts = value.transcripts && typeof value.transcripts === 'object' ? value.transcripts : {};
    const notes = value.notes && typeof value.notes === 'object' ? value.notes : {};
    const clips = value.clips && typeof value.clips === 'object' ? value.clips : {};
    const rawRatings = value.review?.ratings && typeof value.review.ratings === 'object' ? value.review.ratings : {};
    const ratings = {};
    CRITERIA.forEach(key => { const n = Number(rawRatings[key]); ratings[key] = Number.isInteger(n) && n >= 1 && n <= 9 ? n : null; });
    const phase = ['part1', 'part2', 'part3', 'review'].includes(value.phase) ? value.phase : 'part1';
    const status = ['active', 'complete'].includes(value.status) ? value.status : 'active';
    return {
      id: safeText(value.id, 120), testId: safeText(value.testId || 'mock-01', 40),
      title: safeText(value.title || 'Speaking Mock', 140), status, phase,
      part1Index: clamp(value.part1Index, 0, PART1_COUNT - 1), part3Index: clamp(value.part3Index, 0, PART3_COUNT - 1),
      part2PrepEndsAt: Number(value.part2PrepEndsAt) || null, part2PrepComplete: !!value.part2PrepComplete,
      part2SpeechStartedAt: Number(value.part2SpeechStartedAt) || null,
      part2SpeechEndsAt: Number(value.part2SpeechEndsAt) || null,
      part2SpeechCompletedAt: Number(value.part2SpeechCompletedAt) || null,
      part2SpeechElapsedMs: clamp(value.part2SpeechElapsedMs, 0, PART2_SPEAK_SECONDS * 1000),
      questionTimers: normaliseQuestionTimers(value.questionTimers),
      notes: { part2: safeText(notes.part2, 5000) },
      transcripts: { part1: safeText(transcripts.part1), part2: safeText(transcripts.part2), part3: safeText(transcripts.part3) },
      clips: { part1: normaliseClip(clips.part1), part2: normaliseClip(clips.part2), part3: normaliseClip(clips.part3) },
      review: { ratings, strengths: safeText(value.review?.strengths, 3000), targets: safeText(value.review?.targets, 3000) },
      startedAt: Number(value.startedAt) || now(), completedAt: Number(value.completedAt) || null,
      updatedAt: Number(value.updatedAt) || now()
    };
  }
  function normaliseState(value) {
    const base = freshState();
    if (!value || typeof value !== 'object') return base;
    const pref = value.preferences && typeof value.preferences === 'object' ? value.preferences : {};
    base.preferences = {
      voiceURI: safeText(pref.voiceURI, 240),
      voiceProfile: pref.voiceProfile === 'male' ? 'male' : 'female',
      speechRate: clamp(pref.speechRate, 0.82, 1.12)
    };
    base.activeAttempt = normaliseAttempt(value.activeAttempt);
    base.history = Array.isArray(value.history)
      ? value.history.slice(-MAX_HISTORY).map(normaliseAttempt).filter(x => x && x.status === 'complete') : [];
    base.lastTestId = safeText(value.lastTestId || 'mock-01', 40);
    return base;
  }

  function validateBank(bank) {
    if (!bank || bank.schema_version !== 1 || bank.stage !== 99 || bank.release !== VERSION || !Array.isArray(bank.tests) || bank.tests.length !== 8) return false;
    const seen = new Set();
    for (const [index, test] of bank.tests.entries()) {
      if (test.id !== `mock-${String(index + 1).padStart(2, '0')}` || seen.has(test.id)) return false;
      seen.add(test.id);
      if (!Array.isArray(test.part1) || test.part1.length !== 2 || test.part1.some(topic => !Array.isArray(topic.questions) || topic.questions.length !== 4)) return false;
      if (!test.part2 || !String(test.part2.title || '').trim() || !Array.isArray(test.part2.bullets) || test.part2.bullets.length !== 4) return false;
      if (!Array.isArray(test.part3) || test.part3.length !== PART3_COUNT || test.part3.some(q => typeof q !== 'string' || !q.trim())) return false;
    }
    return true;
  }

  function wordStats(text) {
    const words = String(text || '').match(/[A-Za-z]+(?:['’][A-Za-z]+)?/g) || [];
    const lower = words.map(x => x.toLowerCase());
    const fillers = (String(text || '').toLowerCase().match(/\b(um|uh|erm|you know|i mean|like)\b/g) || []).length;
    const repetitions = [];
    for (let i = 1; i < lower.length; i++) if (lower[i] === lower[i - 1]) repetitions.push(lower[i]);
    return { wordCount: words.length, fillerCount: fillers, repeatedWordCount: repetitions.length };
  }

  let core = null, appState = null, bank = null, bankPromise = null;
  let overlay = null, modalView = 'library', lastFocus = null, reviewRecord = null;
  let voiceList = [], observer = null, prepInterval = null, recordTimer = null;
  let mediaRecorder = null, mediaStream = null, recordChunks = [], recordingPart = null, recordingStartedAt = 0;
  let dbPromise = null, memoryClips = new Map(), previewUrl = null, persistTimer = null, toastTimer = null;

  function getCore() { return global.__IELTS_BOOST_CORE__ || null; }
  function readState() {
    core = getCore();
    if (!core) return freshState();
    try { return normaliseState(core.getStateSnapshot?.()?.[STORAGE_KEY]); }
    catch (_) { return freshState(); }
  }
  function persist() {
    if (!appState) return false;
    appState.activeAttempt && (appState.activeAttempt.updatedAt = now());
    if (!core) core = getCore();
    if (!core?.updateState) return false;
    try { core.updateState(state => { state[STORAGE_KEY] = clone(appState); }, false); return true; }
    catch (error) { console.warn('[Stage99] state save failed:', error); notify('Progress saqlanmadi. Brauzer xotirasini va backup holatini tekshir.'); return false; }
  }
  function schedulePersist() {
    if (persistTimer) global.clearTimeout(persistTimer);
    persistTimer = global.setTimeout(() => { persistTimer = null; persist(); }, 350);
  }
  function notify(message) {
    const node = $('#s99-toast');
    if (node) { node.textContent = message; node.hidden = false; if (toastTimer) global.clearTimeout(toastTimer); toastTimer = global.setTimeout(() => { node.hidden = true; }, 4200); }
    else { const n = document.createElement('div'); n.className = 's99-toast-fallback'; n.setAttribute('role', 'status'); n.textContent = message; document.body.appendChild(n); global.setTimeout(() => n.remove(), 4200); }
  }

  async function loadBank() {
    if (bank) return bank;
    if (bankPromise) return bankPromise;
    bankPromise = (async () => {
      const response = await fetch(BANK_URL, { cache: 'default', credentials: 'same-origin' });
      if (!response.ok) throw new Error(`Stage 99 prompt bank HTTP ${response.status}`);
      const data = await response.json();
      if (!validateBank(data)) throw new Error('Stage 99 prompt bank schema yoki release mos emas.');
      bank = data;
      return bank;
    })();
    try { return await bankPromise; } catch (error) { bankPromise = null; throw error; }
  }

  function voiceKey(voice) { return voice ? String(voice.voiceURI || `${voice.name}|${voice.lang}`) : ''; }
  function getEnglishVoices() {
    if (!global.speechSynthesis?.getVoices) return [];
    return (global.speechSynthesis.getVoices() || []).filter(v => v && /^en([_-]|$)/i.test(String(v.lang || ''))).slice().sort((a, b) => {
      const rank = v => /^en[-_]gb/i.test(v.lang) ? 0 : /^en[-_]au/i.test(v.lang) ? 1 : /^en[-_]nz/i.test(v.lang) ? 2 : /^en[-_]us/i.test(v.lang) ? 3 : 4;
      return rank(a) - rank(b) || String(a.name).localeCompare(String(b.name));
    });
  }
  function stage98Preference(profile) {
    try {
      const pref = global.IELTSBoostStage98Listening?.getState?.()?.preferences || {};
      return profile === 'male' ? String(pref.maleVoiceURI || '') : String(pref.femaleVoiceURI || '');
    } catch (_) { return ''; }
  }
  function refreshVoices() {
    voiceList = getEnglishVoices();
    if (appState) {
      if (!voiceList.some(v => voiceKey(v) === appState.preferences.voiceURI)) {
        const stage98Uri = stage98Preference(appState.preferences.voiceProfile);
        appState.preferences.voiceURI = voiceList.some(v => voiceKey(v) === stage98Uri) ? stage98Uri : (voiceList[0] ? voiceKey(voiceList[0]) : '');
      }
    }
    return voiceList;
  }
  function selectedVoice() { return voiceList.find(v => voiceKey(v) === appState?.preferences?.voiceURI) || voiceList[0] || null; }
  function setProfile(profile) {
    if (!appState) return;
    appState.preferences.voiceProfile = profile === 'male' ? 'male' : 'female';
    const preferred = stage98Preference(appState.preferences.voiceProfile);
    if (voiceList.some(v => voiceKey(v) === preferred)) appState.preferences.voiceURI = preferred;
    else if (!voiceList.some(v => voiceKey(v) === appState.preferences.voiceURI)) appState.preferences.voiceURI = voiceKey(voiceList[0]);
    persist();
  }
  function speak(text) {
    const clean = String(text || '').trim();
    const voice = selectedVoice();
    if (!clean) return false;
    if (!global.speechSynthesis || !global.SpeechSynthesisUtterance || !voice) {
      notify('Qurilmada inglizcha TTS ovozi topilmadi. Savol matni ekranda qoladi; uni o‘zing o‘qib davom etishing mumkin.');
      return false;
    }
    try {
      global.speechSynthesis.cancel();
      const utterance = new global.SpeechSynthesisUtterance(clean);
      utterance.voice = voice; utterance.lang = voice.lang || 'en-GB';
      utterance.rate = clamp(appState?.preferences?.speechRate, 0.82, 1.12); utterance.pitch = 1; utterance.volume = 1;
      utterance.onerror = event => notify(`Examiner voice xatoligi: ${event.error || 'speech failed'}`);
      global.speechSynthesis.speak(utterance);
      return true;
    } catch (error) { notify(`Examiner voice ishga tushmadi: ${error.message || error}`); return false; }
  }

  function makeAttempt(test) {
    return {
      id: `s99-${now()}-${Math.random().toString(36).slice(2, 7)}`,
      testId: test.id, title: test.title, status: 'active', phase: 'part1', part1Index: 0, part3Index: 0,
      part2PrepEndsAt: null, part2PrepComplete: false,
      part2SpeechStartedAt: null, part2SpeechEndsAt: null, part2SpeechCompletedAt: null, part2SpeechElapsedMs: 0,
      questionTimers: { part1: Array(PART1_COUNT).fill(null), part3: Array(PART3_COUNT).fill(null) },
      notes: { part2: '' }, transcripts: { part1: '', part2: '', part3: '' },
      clips: { part1: null, part2: null, part3: null },
      review: { ratings: { fluency: null, lexical: null, grammar: null, pronunciation: null }, strengths: '', targets: '' },
      startedAt: now(), completedAt: null, updatedAt: now()
    };
  }
  function currentTest(attempt = appState?.activeAttempt) { return bank?.tests?.find(x => x.id === attempt?.testId) || null; }
  function flatPart1(test) { return (test?.part1 || []).flatMap(topic => topic.questions.map(question => ({ topic: topic.topic, question }))); }
  function formatDuration(ms) { const seconds = Math.max(0, Math.round(Number(ms || 0) / 1000)); return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`; }
  function safeDate(ts) { try { return new Date(ts).toLocaleString(); } catch (_) { return 'Saved locally'; } }

  function launcherMarkup() {
    const state = readState();
    const active = state.activeAttempt && state.activeAttempt.status === 'active' ? state.activeAttempt : null;
    const latest = state.history[state.history.length - 1];
    return `<section class="card s99-launch-card" id="s99-launch-card" aria-labelledby="s99-launch-title">
      <div class="s99-launch-copy"><div class="s99-eyebrow">STAGE 99 · THREE-PART SPEAKING MOCK</div><h2 id="s99-launch-title">Speaking Mock Lab</h2>
      <p>Part 1 interview, Part 2 cue card va Part 3 discussion — bitta imtihon oqimida. Examiner voice, mahalliy audio yozuvi va to‘rtta mezon bo‘yicha self-review.</p>
      <div class="s99-launch-stats"><span><b>8</b> original mock sets</span><span><b>120</b> original prompts</span><span><b>${state.history.length}</b> saved attempts${latest ? ` · last ${esc(latest.title)}` : ''}</span></div></div>
      <div class="s99-launch-actions"><button type="button" class="btn primary" data-s99-open>Open Speaking Mock Lab →</button></div>
      ${active ? `<p class="s99-launch-resume">Unfinished attempt: <b>${esc(active.title)}</b> · ${esc(active.phase.toUpperCase())} · ${Object.values(active.clips || {}).filter(Boolean).length}/3 audio parts saved.</p>` : ''}
      <p class="s99-launch-note">Original supplementary speaking practice · device-native examiner voice · local-only microphone recordings · no automatic band score.</p>
    </section>`;
  }
  function mountLauncher() {
    const host = $('#app'); if (!host) return;
    if (!core) core = getCore();
    if (!core || core.getPage?.() !== 'mock') return;
    let card = $('#s99-launch-card', host);
    const s98 = $('#s98-launch-card', host), s97 = $('#s97-launch-card', host);
    if (card) {
      if (s98 && card.previousElementSibling !== s98) s98.insertAdjacentElement('afterend', card);
      return;
    }
    const template = document.createElement('template'); template.innerHTML = launcherMarkup().trim();
    card = template.content.firstElementChild;
    if (s98) s98.insertAdjacentElement('afterend', card);
    else if (s97) s97.insertAdjacentElement('afterend', card);
    else { const checkpoint = $('.grid.two', host); if (checkpoint) checkpoint.insertAdjacentElement('beforebegin', card); else host.insertAdjacentElement('afterbegin', card); }
  }

  function ensureOverlay() {
    if (overlay && overlay.isConnected) return overlay;
    const node = document.createElement('div'); node.id = 's99-overlay'; node.className = 's99-overlay'; node.hidden = true;
    node.innerHTML = `<section class="s99-modal" role="dialog" aria-modal="true" aria-labelledby="s99-modal-title"><header class="s99-modal-head"><div><span class="s99-eyebrow">IELTS BOOST · STAGE 99</span><h1 id="s99-modal-title">Speaking Mock Lab</h1></div><button type="button" class="s99-close" data-s99-action="close" aria-label="Close Speaking Mock Lab">×</button></header><div id="s99-body" class="s99-modal-body"></div><div id="s99-toast" class="s99-toast" role="status" aria-live="polite" hidden></div></section>`;
    document.body.appendChild(node); overlay = node; return node;
  }
  async function open() {
    lastFocus = document.activeElement; appState = readState();
    const node = ensureOverlay(); node.hidden = false;
    const body = $('#s99-body', node); body.innerHTML = '<p class="s99-loading" role="status">Speaking prompt bank yuklanmoqda…</p>';
    try { await loadBank(); refreshVoices(); renderLibrary(); $('.s99-close', node)?.focus(); }
    catch (error) { body.innerHTML = `<div class="s99-error" role="alert">${esc(error.message || error)}<button type="button" class="s99-btn outline" data-s99-action="retry">Retry</button></div>`; }
  }
  function voiceSettingsMarkup() {
    const voice = selectedVoice();
    const profile = appState.preferences.voiceProfile;
    const available = voiceList.length > 0;
    return `<section class="s99-card s99-voice-card"><div class="s99-card-head"><div><span class="s99-eyebrow">EXAMINER VOICE</span><h3>Qurilma ovozini tanla</h3><p>Stage 98 dagi Female/Male voice tanlovlari qayta ishlatilishi mumkin. Ovozning tabiiyligi qurilmaga bog‘liq.</p></div><span class="s99-status-pill ${available ? 'good' : 'warn'}">${available ? `${voiceList.length} English voice` : 'Text mode'}</span></div>
      <div class="s99-profile-row"><button type="button" class="s99-profile ${profile === 'female' ? 'active' : ''}" data-s99-profile="female">Female profile</button><button type="button" class="s99-profile ${profile === 'male' ? 'active' : ''}" data-s99-profile="male">Male profile</button></div>
      <label class="s99-field"><span>Available English voice</span><select data-s99-voice ${available ? '' : 'disabled'}>${voiceList.map(v => `<option value="${esc(voiceKey(v))}" ${voiceKey(v) === voiceKey(voice) ? 'selected' : ''}>${esc(v.name)} · ${esc(v.lang)}</option>`).join('') || '<option value="">No English device voice found</option>'}</select></label>
      <div class="s99-voice-actions"><button type="button" class="s99-btn outline" data-s99-action="preview-voice" ${available ? '' : 'disabled'}>▶ Preview examiner voice</button><label class="s99-field s99-rate-field"><span>Speaking rate</span><select data-s99-rate><option value="0.88" ${appState.preferences.speechRate < 0.92 ? 'selected' : ''}>Slow</option><option value="0.96" ${appState.preferences.speechRate >= 0.92 && appState.preferences.speechRate <= 1.02 ? 'selected' : ''}>Natural</option><option value="1.08" ${appState.preferences.speechRate > 1.02 ? 'selected' : ''}>Fast</option></select></label></div>
      <p class="s99-voice-note" role="status">${available ? `Selected: ${esc(voice?.name || 'English voice')} · ${esc(voice?.lang || '')}` : 'Text-only mode is available; prompts stay visible and can be read manually.'}</p></section>`;
  }
  function historyMarkup() {
    if (!appState.history.length) return '<p class="s99-muted">Hali yakunlangan Speaking mock yo‘q.</p>';
    return `<div class="s99-history-list">${appState.history.slice().reverse().slice(0, 6).map(row => `<article class="s99-history-row"><div><b>${esc(row.title)}</b><small>${esc(safeDate(row.completedAt || row.startedAt))} · ${Object.values(row.clips || {}).filter(Boolean).length}/3 audio parts</small></div><button type="button" class="s99-btn quiet" data-s99-review-history="${esc(row.id)}">Review</button></article>`).join('')}</div>`;
  }
  function libraryMarkup() {
    const active = appState.activeAttempt && appState.activeAttempt.status === 'active' ? appState.activeAttempt : null;
    return `<div class="s99-library-view"><section class="s99-intro-card"><div><span class="s99-eyebrow">REALISTIC THREE-PART FLOW</span><h2>Speaking Mock Engine</h2><p>Avval savolni eshit, javobni erkin ayt, keyin o‘z yozuvingni qayta tingla. Part 2 uchun aynan 1 daqiqa tayyorgarlik va 2 daqiqagacha long turn mavjud.</p></div><div class="s99-intro-metrics"><b>11–14</b><small>min target</small><b>3</b><small>parts</small><b>4</b><small>criteria</small></div></section>
      ${active ? `<section class="s99-resume-card"><div><span class="s99-eyebrow">LOCAL PROGRESS SAVED</span><b>${esc(active.title)}</b><p>${esc(active.phase.toUpperCase())} · ${Object.values(active.clips || {}).filter(Boolean).length}/3 audio recordings</p></div><button type="button" class="s99-btn primary" data-s99-resume>Resume attempt →</button></section>` : ''}
      ${voiceSettingsMarkup()}
      <section class="s99-set-section"><div class="s99-card-head"><div><span class="s99-eyebrow">ORIGINAL IELTS-STYLE PRACTICE</span><h3>Choose a mock set</h3></div><span class="s99-muted">8 sets · 120 prompts</span></div><div class="s99-test-list">${bank.tests.map((test, i) => `<article class="s99-test-card"><div class="s99-test-index">${String(i + 1).padStart(2, '0')}</div><div class="s99-test-copy"><h4>${esc(test.title)}</h4><p>${esc(test.focus)}</p><small>8 Part 1 questions · 1 cue card · 6 Part 3 questions</small></div><button type="button" class="s99-btn primary" data-s99-start="${esc(test.id)}">Start mock</button></article>`).join('')}</div></section>
      <section class="s99-history-card"><div class="s99-card-head"><h3>Recent attempts</h3><span class="s99-muted">Saved on this browser</span></div>${historyMarkup()}</section>
      <p class="s99-disclaimer">Bu IELTS Boost tomonidan yozilgan original supplementary practice. Rasmiy IELTS savollari yoki imtihon platformasi emas. Audio brauzer xotirasida saqlanadi; serverga yuborilmaydi. To‘rtta mezon bo‘yicha baho — o‘quvchining reflection’i, rasmiy band prediction emas.</p>
    </div>`;
  }

  function saveClip(item) {
    if (!global.indexedDB) { memoryClips.set(item.id, item); return Promise.resolve('memory'); }
    return openDb().then(db => new Promise((resolve, reject) => {
      let tx;
      try { tx = db.transaction(STORE_NAME, 'readwrite'); tx.objectStore(STORE_NAME).put(item); }
      catch (error) { reject(error); return; }
      tx.oncomplete = () => resolve('indexeddb'); tx.onerror = () => reject(tx.error || new Error('IndexedDB write failed'));
      tx.onabort = () => reject(tx.error || new Error('IndexedDB write aborted'));
    })).catch(error => { console.warn('[Stage99] IndexedDB write failed:', error); memoryClips.set(item.id, item); return 'memory'; });
  }
  function openDb() {
    if (dbPromise) return dbPromise;
    if (!global.indexedDB) return Promise.reject(new Error('IndexedDB unavailable'));
    dbPromise = new Promise((resolve, reject) => {
      const request = global.indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = () => { const db = request.result; if (!db.objectStoreNames.contains(STORE_NAME)) db.createObjectStore(STORE_NAME, { keyPath: 'id' }); };
      request.onsuccess = () => { const db = request.result; db.onversionchange = () => { try { db.close(); } catch (_) {} dbPromise = null; }; resolve(db); };
      request.onerror = () => reject(request.error || new Error('IndexedDB open failed'));
      request.onblocked = () => reject(new Error('IndexedDB boshqa tabda band.'));
    }).catch(error => { dbPromise = null; throw error; });
    return dbPromise;
  }
  async function getClip(id) {
    if (!id) return null;
    try { const db = await openDb(); return await new Promise((resolve, reject) => { const request = db.transaction(STORE_NAME, 'readonly').objectStore(STORE_NAME).get(id); request.onsuccess = () => resolve(request.result || null); request.onerror = () => reject(request.error); }); }
    catch (_) { return memoryClips.get(id) || null; }
  }
  async function deleteClip(id) {
    if (!id) return false;
    memoryClips.delete(id);
    try { const db = await openDb(); await new Promise((resolve, reject) => { const tx = db.transaction(STORE_NAME, 'readwrite'); tx.objectStore(STORE_NAME).delete(id); tx.oncomplete = resolve; tx.onerror = () => reject(tx.error); tx.onabort = () => reject(tx.error); }); return true; }
    catch (_) { return true; }
  }
  function revokePreview() { if (previewUrl) { try { global.URL.revokeObjectURL(previewUrl); } catch (_) {} previewUrl = null; } }

  function recordingMarkup(part) {
    const attempt = appState.activeAttempt;
    const clip = attempt.clips[part];
    const recordingHere = !!mediaRecorder && recordingPart === part;
    const speechDone = part === 'part2' && !!attempt.part2SpeechCompletedAt;
    const maxLabel = part === 'part2' ? 'Max 2:00 · timer enforced' : 'Max 8:00';
    const startLabel = part === 'part2' ? (attempt.part2SpeechStartedAt ? (clip ? 'Record again · within remaining time' : 'Start recording') : 'Start recording + 2-minute turn') : (clip ? 'Record again' : 'Start recording');
    return `<section class="s99-record-card"><div class="s99-record-head"><div><span class="s99-eyebrow">AUDIO EVIDENCE · LOCAL ONLY</span><h3>${part === 'part1' ? 'Part 1 recording' : part === 'part2' ? 'Part 2 long-turn recording' : 'Part 3 recording'}</h3><p>${clip ? `Saved · ${formatDuration(clip.durationMs)} · ${Math.round(clip.bytes / 1024)} KB · ${esc(clip.storage)}` : `Microphone is optional · ${maxLabel}`}</p></div><span class="s99-record-dot ${recordingHere ? 'is-live' : ''}">${recordingHere ? '● RECORDING' : clip ? 'SAVED' : 'READY'}</span></div>
      <div class="s99-record-actions">${recordingHere ? `<button type="button" class="s99-btn danger" data-s99-action="stop-record">■ Stop & save${part === 'part2' ? ' · finish turn' : ''}</button>` : `<button type="button" class="s99-btn primary" data-s99-action="start-record" data-part="${part}" ${speechDone ? 'disabled' : ''}>● ${startLabel}</button>`}
      ${clip ? `<button type="button" class="s99-btn outline" data-s99-action="play-clip" data-part="${part}">▶ Listen</button><button type="button" class="s99-btn quiet" data-s99-action="download-clip" data-part="${part}">Download audio</button><button type="button" class="s99-btn quiet" data-s99-action="delete-clip" data-part="${part}">Delete</button>` : ''}</div>
      <p class="s99-record-status" data-s99-record-status aria-live="polite">${recordingHere ? 'Recording in progress. Your microphone is active.' : clip ? 'Audio saved in this browser only.' : speechDone ? 'Part 2 speaking timer is complete. Restart the turn to record again.' : 'Recording begins only after you press Start recording and grant microphone permission. Audio stays in this browser; this module does not upload it.'}</p><audio class="s99-audio-player" id="s99-audio-player" controls ${clip ? '' : 'hidden'}></audio></section>`;
  }

  function ensureQuestionTimer(part, index) {
    const attempt = appState?.activeAttempt;
    if (!attempt || !['part1', 'part3'].includes(part)) return null;
    let timer = attempt.questionTimers[part][index];
    if (!timer) {
      const startedAt = now();
      timer = { startedAt, endsAt: startedAt + questionTimeSeconds(part) * 1000, completedAt: null, elapsedMs: null, timedOut: false, runs: 1 };
      attempt.questionTimers[part][index] = timer; persist();
    }
    if (!timer.completedAt && timer.endsAt <= now() && !timer.timedOut) { timer.timedOut = true; persist(); }
    return timer;
  }
  function questionTimerMarkup(part, index) {
    const timer = ensureQuestionTimer(part, index);
    const seconds = questionTimeSeconds(part);
    if (!timer) return '';
    const remaining = Math.max(0, timer.endsAt - now());
    const complete = !!timer.completedAt;
    const expired = timer.timedOut || (!complete && remaining <= 0);
    const label = complete ? `Completed in ${formatDuration(timer.elapsedMs || 0)}` : expired ? 'Suggested time ended · continue when ready' : `${seconds}-second target · does not auto-skip`;
    return `<section class="s99-question-timer ${expired ? 'is-expired' : ''} ${complete ? 'is-complete' : ''}" data-s99-question-timer="${part}" data-index="${index}"><div><span class="s99-eyebrow">QUESTION PACING</span><b>${part === 'part1' ? 'Part 1 response timer' : 'Part 3 discussion timer'}</b><small id="s99-question-status">${label}</small></div><strong class="s99-timer-clock" id="s99-question-clock">${complete ? formatDuration(timer.elapsedMs || 0) : formatDuration(remaining)}</strong>${complete || expired ? `<button type="button" class="s99-btn quiet" data-s99-action="restart-question-timer" data-part="${part}" data-index="${index}">Restart ${seconds}s</button>` : ''}</section>`;
  }
  function completeQuestionTimer(part, index) {
    const timer = appState?.activeAttempt?.questionTimers?.[part]?.[index];
    if (!timer || timer.completedAt) return;
    const at = now(); timer.elapsedMs = clamp(at - timer.startedAt, 0, 10 * 60 * 1000);
    timer.timedOut = timer.timedOut || at >= timer.endsAt; timer.completedAt = at; persist();
  }
  function restartQuestionTimer(part, index) {
    const attempt = appState?.activeAttempt;
    if (!attempt || !['part1', 'part3'].includes(part)) return;
    const prior = attempt.questionTimers[part][index];
    const startedAt = now();
    attempt.questionTimers[part][index] = { startedAt, endsAt: startedAt + questionTimeSeconds(part) * 1000, completedAt: null, elapsedMs: null, timedOut: false, runs: Math.min(99, (prior?.runs || 0) + 1) };
    persist(); renderSession();
  }
  function part2SpeechMarkup(attempt) {
    const started = Number(attempt.part2SpeechStartedAt) || 0;
    const ended = Number(attempt.part2SpeechCompletedAt) || 0;
    const remaining = started && !ended ? Math.max(0, attempt.part2SpeechEndsAt - now()) : 0;
    if (!started || ended) return `<div class="s99-speech-timer ${ended ? 'is-complete' : ''}"><div><span class="s99-eyebrow">PART 2 · SPEAKING TURN</span><b>${ended ? 'Speaking turn finished' : 'Ready for your long turn'}</b><small>${ended ? `Speaking time: ${formatDuration(attempt.part2SpeechElapsedMs || 0)}` : 'Start a timed turn with or without a microphone.'}</small></div><strong id="s99-speech-clock">${ended ? formatDuration(attempt.part2SpeechElapsedMs || 0) : '2:00'}</strong><button type="button" class="s99-btn ${ended ? 'quiet' : 'primary'}" data-s99-action="${ended ? 'restart-speech' : 'start-speech'}">${ended ? 'Restart 2-minute turn' : 'Start 2-minute timer'}</button></div>`;
    return `<div class="s99-speech-timer is-live"><div><span class="s99-eyebrow">PART 2 · SPEAKING TURN</span><b>Speak continuously for up to 2 minutes</b><small id="s99-speech-status">Timer runs independently of microphone recording.</small></div><strong id="s99-speech-clock">${formatDuration(remaining)}</strong><button type="button" class="s99-btn danger" data-s99-action="finish-speech">${mediaRecorder && recordingPart === 'part2' ? 'Finish turn & save audio' : 'Finish speaking turn'}</button></div>`;
  }

  function progressSteps(active) {
    return `<div class="s99-progress-steps"><span class="${active === 'part1' ? 'active' : 'done'}">1 · Interview</span><i></i><span class="${active === 'part2' ? 'active' : (active === 'part3' || active === 'review' ? 'done' : '')}">2 · Long turn</span><i></i><span class="${active === 'part3' ? 'active' : (active === 'review' ? 'done' : '')}">3 · Discussion</span><i></i><span class="${active === 'review' ? 'active' : ''}">Review</span></div>`;
  }
  function attemptHeader(attempt, partTitle, indexLabel) {
    return `<div class="s99-session-head"><div><span class="s99-eyebrow">${esc(attempt.title)}</span><h2>${esc(partTitle)}</h2><p>${esc(indexLabel)}</p></div><button type="button" class="s99-btn quiet" data-s99-action="back-library">Exit to library</button></div>${progressSteps(attempt.phase)}`;
  }
  function renderPart1() {
    const attempt = appState.activeAttempt, test = currentTest(), all = flatPart1(test), index = attempt.part1Index, item = all[index];
    const voice = selectedVoice();
    return `<div class="s99-session-view">${attemptHeader(attempt, 'Part 1 · Interview', `Question ${index + 1} of ${all.length} · approximately 4–5 minutes`)}
      <section class="s99-question-card"><div class="s99-question-meta"><span>TOPIC · ${esc(item.topic)}</span><span>QUESTION ${index + 1}/${all.length}</span></div><h3>${esc(item.question)}</h3><div class="s99-prompt-actions"><button type="button" class="s99-btn outline" data-s99-action="read-current" ${voice ? '' : 'disabled'}>🔊 Hear examiner question</button><span>${voice ? esc(voice.name) + ' · ' + esc(voice.lang) : 'Text-only prompt'}</span></div><div class="s99-question-nav"><button type="button" class="s99-btn quiet" data-s99-action="prev-p1" ${index === 0 ? 'disabled' : ''}>← Previous</button><span>${index + 1} / ${all.length}</span><button type="button" class="s99-btn primary" data-s99-action="next-p1">${index === all.length - 1 ? 'Finish Part 1 →' : 'Next question →'}</button></div></section>
      ${questionTimerMarkup('part1', index)}
      ${recordingMarkup('part1')}
      <label class="s99-field s99-transcript"><span>Optional manual transcript / notes (not automatic speech recognition)</span><textarea rows="4" data-s99-transcript="part1" placeholder="After recording, type a few key phrases or a transcript for review…">${esc(attempt.transcripts.part1)}</textarea></label>
    </div>`;
  }
  function renderPart2() {
    const attempt = appState.activeAttempt, test = currentTest(), card = test.part2;
    const prepRemaining = attempt.part2PrepEndsAt ? Math.max(0, attempt.part2PrepEndsAt - now()) : 0;
    const prepDone = attempt.part2PrepComplete || (attempt.part2PrepEndsAt && prepRemaining <= 0);
    return `<div class="s99-session-view">${attemptHeader(attempt, 'Part 2 · Individual long turn', '60 seconds to prepare · 120 seconds to speak')}
      <section class="s99-cue-card"><div class="s99-question-meta"><span>CUE CARD</span><span>60 SECOND PREPARATION</span></div><h3>${esc(card.title)}</h3><p>You should say:</p><ul>${card.bullets.map(x => `<li>${esc(x)}</li>`).join('')}</ul><p class="s99-cue-followup">${esc(card.followup)}</p>
      <div class="s99-prep-panel">${prepDone ? `<span class="s99-prep-complete">✓ Preparation complete</span><span class="s99-prep-clock" id="s99-prep-clock">01:00</span>` : attempt.part2PrepEndsAt ? `<span class="s99-prep-label">Preparation time remaining</span><strong class="s99-prep-clock" id="s99-prep-clock">${formatDuration(prepRemaining)}</strong>` : `<span class="s99-prep-label">Prepare your ideas and brief notes</span><strong class="s99-prep-clock" id="s99-prep-clock">01:00</strong>`}
      ${!attempt.part2PrepEndsAt && !attempt.part2PrepComplete ? `<button type="button" class="s99-btn primary" data-s99-action="start-prep">Start 60-second preparation</button>` : ''}</div>
      ${prepDone ? part2SpeechMarkup(attempt) : ''}
      <label class="s99-field"><span>Preparation notes · keywords only</span><textarea rows="3" maxlength="5000" data-s99-notes placeholder="Write a short plan, not a memorised script…">${esc(attempt.notes.part2)}</textarea></label>
      <label class="s99-field s99-transcript"><span>Optional manual transcript / notes (not automatic speech recognition)</span><textarea rows="4" data-s99-transcript="part2" placeholder="After speaking, type key phrases or a transcript for review…">${esc(attempt.transcripts.part2)}</textarea></label>
      <p class="s99-cue-hint">The 120-second clock can run with or without microphone access. If you record, the audio automatically stops and saves when the turn ends.</p>
      </section>
      ${prepDone ? recordingMarkup('part2') : `<section class="s99-record-card s99-record-locked"><b>Recording unlocks after the 60-second preparation.</b><p>Use your preparation time to plan a clear beginning, two or three developed points, and a natural ending.</p></section>`}
      <div class="s99-bottom-actions"><button type="button" class="s99-btn quiet" data-s99-action="back-part1">← Back to Part 1</button><button type="button" class="s99-btn primary" data-s99-action="next-part3" ${!prepDone || !attempt.part2SpeechCompletedAt || (mediaRecorder && recordingPart === 'part2') ? 'disabled' : ''}>Continue to Part 3 →</button></div>
    </div>`;
  }

  function renderPart3() {
    const attempt = appState.activeAttempt, test = currentTest(), index = attempt.part3Index, question = test.part3[index], voice = selectedVoice();
    return `<div class="s99-session-view">${attemptHeader(attempt, 'Part 3 · Discussion', `Question ${index + 1} of ${PART3_COUNT} · approximately 4–5 minutes`)}
      <section class="s99-question-card s99-discussion-card"><div class="s99-question-meta"><span>ABSTRACT DISCUSSION</span><span>QUESTION ${index + 1}/${PART3_COUNT}</span></div><h3>${esc(question)}</h3><div class="s99-prompt-actions"><button type="button" class="s99-btn outline" data-s99-action="read-current" ${voice ? '' : 'disabled'}>🔊 Hear examiner question</button><span>${voice ? esc(voice.name) + ' · ' + esc(voice.lang) : 'Text-only prompt'}</span></div><div class="s99-question-nav"><button type="button" class="s99-btn quiet" data-s99-action="prev-p3" ${index === 0 ? 'disabled' : ''}>← Previous</button><span>${index + 1} / ${PART3_COUNT}</span><button type="button" class="s99-btn primary" data-s99-action="next-p3">${index === PART3_COUNT - 1 ? 'Finish Speaking →' : 'Next question →'}</button></div></section>
      ${questionTimerMarkup('part3', index)}
      ${recordingMarkup('part3')}
      <label class="s99-field s99-transcript"><span>Optional manual transcript / notes (not automatic speech recognition)</span><textarea rows="4" data-s99-transcript="part3" placeholder="Note your examples, arguments and language for review…">${esc(attempt.transcripts.part3)}</textarea></label>
    </div>`;
  }
  function criterionMarkup(key, value, readOnly = false) {
    return `<div class="s99-criterion"><div><b>${esc(CRITERION_LABELS[key])}</b><p>${esc(RUBRIC[key])}</p></div><label class="s99-field"><span>Self-reflection · 1–9</span><select data-s99-rating="${key}" ${readOnly ? 'disabled' : ''}><option value="">Choose…</option>${Array.from({ length: 9 }, (_, i) => i + 1).map(n => `<option value="${n}" ${Number(value) === n ? 'selected' : ''}>${n}</option>`).join('')}</select></label></div>`;
  }
  function reviewMarkup(attempt, readOnly = false) {
    const stats = ['part1', 'part2', 'part3'].map(part => ({ part, words: wordStats(attempt.transcripts[part]).wordCount, duration: attempt.clips[part]?.durationMs || 0 }));
    const ratings = attempt.review.ratings || {};
    const scored = CRITERIA.map(k => Number(ratings[k])).filter(n => Number.isInteger(n) && n >= 1 && n <= 9);
    const mean = scored.length === 4 ? (scored.reduce((a, b) => a + b, 0) / 4).toFixed(1) : '—';
    return `<div class="s99-review-view"><div class="s99-review-hero"><span class="s99-eyebrow">EVIDENCE-LED SELF-REFLECTION</span><h2>${esc(attempt.title)}</h2><p>Finished ${esc(safeDate(attempt.completedAt || attempt.startedAt))} · ${Object.values(attempt.clips || {}).filter(Boolean).length}/3 local audio parts saved · Part 2 speaking ${formatDuration(attempt.part2SpeechElapsedMs || 0)}</p><div class="s99-reflection-score"><strong>${mean}</strong><span>reflection average / 9<br/>not an IELTS band score</span></div></div>
      <section class="s99-card s99-review-card"><div class="s99-card-head"><div><span class="s99-eyebrow">FOUR PUBLIC IELTS CRITERIA</span><h3>Review your speaking evidence</h3></div></div><p class="s99-muted">Har bir mezonni tinglagan daliling asosida bahola. Raqamlar faqat shaxsiy kuzatuv uchun; rasmiy examiner natijasi emas.</p>
      ${CRITERIA.map(k => criterionMarkup(k, ratings[k], readOnly)).join('')}
      <label class="s99-field"><span>What went well? · specific evidence</span><textarea rows="3" maxlength="3000" data-s99-strengths ${readOnly ? 'readonly' : ''} placeholder="For example: I gave a clear reason and a relevant example…">${esc(attempt.review.strengths)}</textarea></label>
      <label class="s99-field"><span>Top priorities for the next attempt</span><textarea rows="3" maxlength="3000" data-s99-targets ${readOnly ? 'readonly' : ''} placeholder="For example: develop Part 3 answers further; check subject–verb agreement…">${esc(attempt.review.targets)}</textarea></label>
      ${!readOnly ? `<div class="s99-review-actions"><button type="button" class="s99-btn primary" data-s99-action="save-review">Save review & finish attempt</button><button type="button" class="s99-btn quiet" data-s99-action="back-part3">← Back to Part 3</button></div>` : `<div class="s99-review-actions"><button type="button" class="s99-btn outline" data-s99-action="export-attempt">Export session report</button><button type="button" class="s99-btn quiet" data-s99-action="back-library">Back to library</button></div>`}
      </section><section class="s99-card s99-evidence-card"><div class="s99-card-head"><h3>Speaking evidence</h3><span class="s99-muted">Local browser storage</span></div><audio class="s99-audio-player" id="s99-audio-player" controls hidden preload="metadata"></audio>${stats.map(s => `<div class="s99-evidence-row" data-s99-evidence-part="${s.part}" data-s99-evidence-attempt="${esc(attempt.id)}"><b>${s.part.toUpperCase()}</b><span>${s.words} transcript words</span><span>${s.duration ? formatDuration(s.duration) : 'No audio saved'}</span>${attempt.clips[s.part] ? `<button type="button" class="s99-btn quiet" data-s99-action="play-clip" data-part="${s.part}">▶ Play</button><button type="button" class="s99-btn quiet" data-s99-action="download-clip" data-part="${s.part}">Download</button><button type="button" class="s99-btn quiet" data-s99-action="delete-review-clip" data-part="${s.part}" data-attempt="${esc(attempt.id)}">Delete</button>` : ''}</div>`).join('')}</section>
      <p class="s99-disclaimer">Transcript counts are calculated from text you typed yourself. The platform does not infer spoken words, accent quality or IELTS band. Accent variety is not a weakness when speech is clear.</p>
    </div>`;
  }
  function renderSession() {
    const body = $('#s99-body', overlay); if (!body || !overlay || overlay.hidden) return;
    const attempt = appState.activeAttempt;
    if (!attempt) { renderLibrary(); return; }
    modalView = 'session';
    if (attempt.phase === 'part1') body.innerHTML = renderPart1();
    else if (attempt.phase === 'part2') body.innerHTML = renderPart2();
    else if (attempt.phase === 'part3') body.innerHTML = renderPart3();
    else body.innerHTML = reviewMarkup(attempt, false);
    if (['part1', 'part2', 'part3'].includes(attempt.phase)) startPrepTicker(); else clearPrepTicker();
  }
  function renderLibrary() { const body = $('#s99-body'); if (!body || !overlay || overlay.hidden || !bank) return; clearPrepTicker(); modalView = 'library'; body.innerHTML = libraryMarkup(); }
  function renderHistoryReview(attempt) { if (!attempt) return; reviewRecord = attempt; modalView = 'history-review'; $('#s99-body', overlay).innerHTML = reviewMarkup(attempt, true); }

  function startAttempt(testId) {
    const test = bank.tests.find(x => x.id === testId); if (!test) return;
    if (mediaRecorder) { notify('Avval joriy recording’ni to‘xtat.'); return; }
    if (appState.activeAttempt && appState.activeAttempt.status === 'active') {
      if (typeof global.confirm === 'function' && !global.confirm('Tugallanmagan Speaking attempt o‘rniga yangi mock boshlansinmi? Avvalgi urinish history’ga kirmaydi.')) return;
      const discarded = appState.activeAttempt;
      pruneOldAttempts([discarded]);
    }
    clearPrepTicker(); global.speechSynthesis?.cancel?.();
    appState.activeAttempt = makeAttempt(test); appState.lastTestId = test.id; persist(); renderSession();
  }
  function resumeAttempt() {
    if (!appState.activeAttempt || !currentTest()) { notify('Davom ettiriladigan attempt topilmadi.'); return; }
    if (appState.activeAttempt.phase === 'part2' && appState.activeAttempt.part2PrepEndsAt && appState.activeAttempt.part2PrepEndsAt <= now()) {
      appState.activeAttempt.part2PrepEndsAt = null; appState.activeAttempt.part2PrepComplete = true; persist();
    }
    if (appState.activeAttempt.phase === 'part2' && appState.activeAttempt.part2SpeechStartedAt && !appState.activeAttempt.part2SpeechCompletedAt && appState.activeAttempt.part2SpeechEndsAt <= now()) completePart2Turn(true);
    renderSession();
  }
  function beginPrep() {
    const attempt = appState.activeAttempt; if (!attempt || attempt.phase !== 'part2' || attempt.part2PrepComplete) return;
    attempt.part2PrepEndsAt = now() + PART2_PREP_SECONDS * 1000; persist(); renderSession();
  }
  function clearPrepTicker() { if (prepInterval) global.clearInterval(prepInterval); prepInterval = null; }
  function startPrepTicker() {
    clearPrepTicker(); tickSessionTimers();
    if (!appState?.activeAttempt || !['part1', 'part2', 'part3'].includes(appState.activeAttempt.phase)) return;
    prepInterval = global.setInterval(tickSessionTimers, 200);
  }
  function tickSessionTimers() {
    const attempt = appState?.activeAttempt;
    if (!attempt) { clearPrepTicker(); return; }
    let needsRender = false;
    if (attempt.phase === 'part2' && attempt.part2PrepEndsAt) {
      const prepRemaining = attempt.part2PrepEndsAt - now();
      const prepClock = $('#s99-prep-clock'); if (prepClock) prepClock.textContent = formatDuration(prepRemaining);
      if (prepRemaining <= 0) {
        attempt.part2PrepEndsAt = null; attempt.part2PrepComplete = true; persist();
        needsRender = true; notify('60 soniyalik tayyorgarlik tugadi. Endi 120 soniyalik long turn boshlashing mumkin.');
      }
    }
    if (attempt.phase === 'part1' || attempt.phase === 'part3') {
      const part = attempt.phase, index = part === 'part1' ? attempt.part1Index : attempt.part3Index;
      const timer = attempt.questionTimers[part][index];
      if (timer && !timer.completedAt) {
        const remaining = timer.endsAt - now();
        const clock = $('#s99-question-clock'); if (clock) clock.textContent = formatDuration(remaining);
        if (remaining <= 0 && !timer.timedOut) {
          timer.timedOut = true; persist();
          const status = $('#s99-question-status'); if (status) status.textContent = 'Suggested time ended · continue when ready';
          const card = $('[data-s99-question-timer]'); if (card) card.classList.add('is-expired');
          // Re-render once so the explicit Restart action becomes available immediately.
          needsRender = true;
        }
      }
    }
    if (attempt.phase === 'part2' && attempt.part2SpeechStartedAt && !attempt.part2SpeechCompletedAt) {
      const remaining = attempt.part2SpeechEndsAt - now();
      const clock = $('#s99-speech-clock'); if (clock) clock.textContent = formatDuration(remaining);
      if (remaining <= 0) completePart2Turn(true);
    }
    if (needsRender && modalView === 'session' && overlay && !overlay.hidden) renderSession();
  }
  function startPart2SpeechTimer() {
    const attempt = appState?.activeAttempt;
    if (!attempt || attempt.phase !== 'part2' || !attempt.part2PrepComplete || attempt.part2SpeechCompletedAt) return false;
    if (!attempt.part2SpeechStartedAt) {
      attempt.part2SpeechStartedAt = now();
      attempt.part2SpeechEndsAt = attempt.part2SpeechStartedAt + PART2_SPEAK_SECONDS * 1000;
      attempt.part2SpeechElapsedMs = 0; persist();
    }
    if (!prepInterval) startPrepTicker();
    return true;
  }
  function completePart2Turn(byTimeout = false) {
    const attempt = appState?.activeAttempt;
    if (!attempt || attempt.phase !== 'part2' || !attempt.part2SpeechStartedAt || attempt.part2SpeechCompletedAt) return false;
    const recordingWasActive = !!mediaRecorder && recordingPart === 'part2';
    markPart2TurnCompleted();
    if (recordingWasActive) stopRecording({ completePart2: false });
    else if (modalView === 'session' && overlay && !overlay.hidden) renderSession();
    if (byTimeout && recordingWasActive) notify('Part 2 uchun 2 daqiqalik speaking vaqti tugadi. Recording to‘xtatildi; audio lokal saqlanadi.');
    else if (byTimeout) notify('Part 2 uchun 2 daqiqalik vaqt tugadi. Audio yozuvi faol emas edi; timing va notes saqlandi.');
    else notify(recordingWasActive ? 'Part 2 turn yakunlandi. Audio lokal saqlanadi; endi Part 3 ga o‘tishing mumkin.' : 'Part 2 speaking turn yakunlandi. Endi Part 3 ga o‘tishing mumkin.');
    return true;
  }

  function currentPrompt() {
    const attempt = appState?.activeAttempt, test = currentTest(attempt); if (!attempt || !test) return '';
    if (attempt.phase === 'part1') return flatPart1(test)[attempt.part1Index]?.question || '';
    if (attempt.phase === 'part2') return `${test.part2.title}. ${test.part2.bullets.join('. ')}`;
    if (attempt.phase === 'part3') return test.part3[attempt.part3Index] || '';
    return '';
  }

  async function startRecording(part) {
    const attempt = appState?.activeAttempt;
    if (!attempt || !['part1', 'part2', 'part3'].includes(part) || mediaRecorder) return false;
    if (part === 'part2' && !attempt.part2PrepComplete) { notify('Avval 60 soniyalik tayyorgarlikni tugat.'); return false; }
    if (part === 'part2' && attempt.part2SpeechCompletedAt) { notify('Part 2 turn yakunlangan. Yangi turn boshlash uchun timer’ni qayta ishga tushir.'); return false; }
    if (part === 'part2' && attempt.part2SpeechStartedAt && attempt.part2SpeechEndsAt <= now()) { completePart2Turn(true); return false; }
    if (!global.isSecureContext || !global.navigator?.mediaDevices?.getUserMedia || !global.MediaRecorder) {
      notify('Mikrofon yozuvi uchun HTTPS/localhost va MediaRecorder kerak. Matnli practice baribir ishlaydi.'); return false;
    }
    try {
      // Microphone permission is requested only after an explicit user click.
      mediaStream = await global.navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
      if (appState?.activeAttempt?.id !== attempt.id || attempt.phase !== part) {
        mediaStream.getTracks().forEach(track => track.stop()); mediaStream = null;
        notify('Speaking attempt o‘zgardi. Mikrofon oqimi xavfsizlik uchun yopildi.'); return false;
      }
      if (part === 'part2' && attempt.part2SpeechStartedAt && attempt.part2SpeechEndsAt <= now()) { mediaStream.getTracks().forEach(track => track.stop()); mediaStream = null; completePart2Turn(true); return false; }
      const candidates = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4'];
      const mime = candidates.find(type => global.MediaRecorder.isTypeSupported?.(type));
      mediaRecorder = mime ? new global.MediaRecorder(mediaStream, { mimeType: mime }) : new global.MediaRecorder(mediaStream);
      recordingPart = part; recordingStartedAt = now(); recordChunks = [];
      mediaRecorder.ondataavailable = event => { if (event.data?.size) recordChunks.push(event.data); };
      mediaRecorder.onerror = event => { notify(`Recording error: ${event.error?.message || 'unknown'}`); stopRecording({ completePart2: true }); };
      mediaRecorder.onstop = async () => {
        const recorder = mediaRecorder;
        const type = recorder?.mimeType || recordChunks[0]?.type || 'audio/webm';
        const blob = new Blob(recordChunks, { type });
        const rawDuration = Math.max(0, now() - recordingStartedAt);
        const durationMs = part === 'part2' ? Math.min(PART2_SPEAK_SECONDS * 1000, rawDuration) : rawDuration;
        const id = `s99-clip-${attempt.id}-${part}`;
        if (blob.size > MAX_CLIP_BYTES) {
          notify('Audio 20 MB limitdan oshdi. Qisqaroq yozuv qil yoki qurilma xotirasini tekshir.');
        } else if (blob.size > 0) {
          const item = { id, attemptId: attempt.id, part, mimeType: type, durationMs, createdAt: new Date().toISOString(), blob };
          const storage = await saveClip(item);
          attempt.clips[part] = { id, part, mimeType: type, bytes: blob.size, durationMs, createdAt: item.createdAt, storage };
          persist();
          notify(storage === 'indexeddb' ? `${part.toUpperCase()} audio IndexedDB’da lokal saqlandi.` : `${part.toUpperCase()} audio faqat shu tab sessiyasida saqlandi. IndexedDB mavjud emas.`);
        } else notify('Audio bo‘sh chiqdi. Mikrofon ruxsati va qurilmani tekshir.');
        if (mediaStream) mediaStream.getTracks().forEach(track => track.stop());
        mediaStream = null; mediaRecorder = null; recordingPart = null; recordChunks = [];
        if (overlay && !overlay.hidden && appState?.activeAttempt?.id === attempt.id && modalView === 'session') renderSession();
      };
      mediaRecorder.start(250);
      if (part === 'part2' && !attempt.part2SpeechStartedAt && !startPart2SpeechTimer()) {
        try { mediaRecorder.stop(); } catch (_) {}
        notify('Part 2 speaking timer ishga tushmadi.'); return false;
      }
      const maxMs = part === 'part2' ? Math.max(0, attempt.part2SpeechEndsAt - now()) : 8 * 60 * 1000;
      recordTimer = global.setTimeout(() => part === 'part2' ? completePart2Turn(true) : stopRecording(), maxMs);
      if (overlay && !overlay.hidden) renderSession();
      notify(`${part.toUpperCase()} recording boshlandi. Mikrofon faol.`);
      return true;
    } catch (error) {
      if (mediaStream) mediaStream.getTracks().forEach(track => track.stop());
      mediaStream = null; mediaRecorder = null; recordingPart = null;
      notify(`Mikrofon ishga tushmadi: ${error.message || error}. Browser permission va HTTPS holatini tekshir.`);
      return false;
    }
  }

  function stopRecording(options = {}) {
    const stoppedPart = recordingPart;
    if (stoppedPart === 'part2' && options.completePart2 !== false) markPart2TurnCompleted();
    if (recordTimer) global.clearTimeout(recordTimer); recordTimer = null;
    if (mediaRecorder && mediaRecorder.state !== 'inactive') { try { mediaRecorder.stop(); } catch (error) { console.warn('[Stage99] recorder stop failed:', error); } }
    else if (mediaStream) { mediaStream.getTracks().forEach(track => track.stop()); mediaStream = null; }
    return true;
  }
  function markPart2TurnCompleted() {
    const attempt = appState?.activeAttempt;
    if (!attempt || attempt.phase !== 'part2' || !attempt.part2SpeechStartedAt || attempt.part2SpeechCompletedAt) return false;
    const finishedAt = now();
    attempt.part2SpeechElapsedMs = clamp(finishedAt - attempt.part2SpeechStartedAt, 0, PART2_SPEAK_SECONDS * 1000);
    attempt.part2SpeechCompletedAt = finishedAt; persist();
    return true;
  }
  async function playClip(part) {
    const clip = modalView === 'history-review' ? reviewRecord?.clips?.[part] : appState?.activeAttempt?.clips?.[part];
    if (!clip) { notify('Bu part uchun audio topilmadi.'); return false; }
    const item = await getClip(clip.id);
    if (!item?.blob) { notify('Audio fayli topilmadi. Brauzer ma’lumotlari tozalangan yoki bu boshqa qurilmada yaratilgan bo‘lishi mumkin.'); return false; }
    revokePreview(); previewUrl = global.URL.createObjectURL(item.blob);
    const player = $('#s99-audio-player');
    if (player) { player.src = previewUrl; player.hidden = false; player.load?.(); const result = player.play?.(); if (result?.catch) result.catch(() => notify('Audio ijrosini brauzer blokladi. Play tugmasini bosing.')); }
    return true;
  }
  async function downloadClip(part) {
    const clip = modalView === 'history-review' ? reviewRecord?.clips?.[part] : appState?.activeAttempt?.clips?.[part];
    if (!clip) { notify('Yuklab olinadigan audio topilmadi.'); return false; }
    const item = await getClip(clip.id); if (!item?.blob) { notify('Audio boshqa qurilmada yoki brauzer xotirasi tozalangan.'); return false; }
    const url = global.URL.createObjectURL(item.blob), a = document.createElement('a');
    a.href = url; a.download = `ielts-boost-${clip.id}.${clip.mimeType.includes('mp4') ? 'mp4' : 'webm'}`;
    document.body.appendChild(a); a.click(); a.remove(); global.setTimeout(() => global.URL.revokeObjectURL(url), 1500); return true;
  }
  async function deleteAttemptClip(part) {
    const attempt = appState?.activeAttempt; const clip = attempt?.clips?.[part]; if (!clip) return;
    await deleteClip(clip.id); attempt.clips[part] = null; persist(); renderSession(); notify(`${part.toUpperCase()} audio o‘chirildi.`);
  }

  async function deleteReviewClip(attemptId, part) {
    const attempt = appState?.history?.find(x => x.id === attemptId) || (appState?.activeAttempt?.id === attemptId ? appState.activeAttempt : null);
    if (!attempt || !['part1', 'part2', 'part3'].includes(part) || !attempt.clips?.[part]) return false;
    const clip = attempt.clips[part];
    if (typeof global.confirm === 'function' && !global.confirm(`${part.toUpperCase()} audio yozuvini butunlay o‘chirasanmi?`)) return false;
    await deleteClip(clip.id); attempt.clips[part] = null;
    if (reviewRecord?.id === attemptId) reviewRecord.clips[part] = null;
    persist();
    if (modalView === 'history-review' && reviewRecord?.id === attemptId) renderHistoryReview(reviewRecord);
    else if (modalView === 'session') renderSession();
    notify(`${part.toUpperCase()} audio lokal ombordan o‘chirildi.`);
    return true;
  }

  function finishSpeaking() { if (mediaRecorder) { notify('Avval recording’ni to‘xtatib saqla.'); return; } const attempt = appState.activeAttempt; if (!attempt) return; completeQuestionTimer('part3', attempt.part3Index); attempt.phase = 'review'; persist(); renderSession(); }
  async function pruneOldAttempts(removed) {
    for (const attempt of removed) for (const clip of Object.values(attempt.clips || {})) if (clip?.id) await deleteClip(clip.id);
  }
  async function saveReview() {
    const attempt = appState?.activeAttempt; if (!attempt) return;
    const missing = CRITERIA.filter(key => !Number.isInteger(Number(attempt.review.ratings[key])) || Number(attempt.review.ratings[key]) < 1 || Number(attempt.review.ratings[key]) > 9);
    if (missing.length) { notify(`To‘rtta mezonning barchasiga 1–9 self-reflection qiymatini tanla: ${missing.map(k => CRITERION_LABELS[k]).join(', ')}.`); return; }
    attempt.status = 'complete'; attempt.completedAt = now(); attempt.phase = 'review';
    const completed = clone(attempt); const nextHistory = [...appState.history, completed];
    const removed = nextHistory.length > MAX_HISTORY ? nextHistory.splice(0, nextHistory.length - MAX_HISTORY) : [];
    appState.history = nextHistory; appState.activeAttempt = null; persist();
    reviewRecord = completed; await pruneOldAttempts(removed); renderHistoryReview(completed);
    notify('Speaking mock va self-review saqlandi. Audio fayllar bu brauzerda qoladi.');
  }
  function exportAttempt(attempt) {
    const test = bank.tests.find(x => x.id === attempt.testId);
    const payload = { app: 'IELTS Boost', stage: 99, release: VERSION, exportedAt: new Date().toISOString(), note: 'Original supplementary mock. Self-reflection is not an IELTS band score. Audio blobs are stored separately and are not embedded in this JSON.', attempt, promptSet: test || null };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = global.URL.createObjectURL(blob), a = document.createElement('a');
    a.href = url; a.download = `ielts-boost-speaking-${attempt.id}.json`; document.body.appendChild(a); a.click(); a.remove(); global.setTimeout(() => global.URL.revokeObjectURL(url), 1500);
  }

  function onClick(event) {
    const target = event.target.closest?.('[data-s99-open],[data-s99-action],[data-s99-start],[data-s99-resume],[data-s99-profile],[data-s99-review-history]'); if (!target) return;
    if (target.hasAttribute('data-s99-open')) { event.preventDefault(); open(); return; }
    if (!overlay || overlay.hidden) return;
    if (target.dataset.s99Start) { startAttempt(target.dataset.s99Start); return; }
    if (target.hasAttribute('data-s99-resume')) { resumeAttempt(); return; }
    if (target.dataset.s99Profile) { setProfile(target.dataset.s99Profile); renderLibrary(); return; }
    if (target.dataset.s99ReviewHistory) { const row = appState.history.find(x => x.id === target.dataset.s99ReviewHistory); if (row) renderHistoryReview(row); return; }
    const action = target.dataset.s99Action;
    if (action === 'close') { close(); return; }
    if (action === 'retry') { bankPromise = null; loadBank().then(renderLibrary).catch(error => notify(error.message)); return; }
    if (action === 'preview-voice') { speak('Good morning. I will ask you a few questions about familiar topics, then invite you to speak about a topic for up to two minutes.'); return; }
    if (action === 'read-current') { speak(currentPrompt()); return; }
    if (action === 'start-record') { startRecording(target.dataset.part); return; }
    if (action === 'stop-record') { stopRecording(); return; }
    if (action === 'play-clip') { playClip(target.dataset.part); return; }
    if (action === 'download-clip') { downloadClip(target.dataset.part); return; }
    if (action === 'delete-clip') { deleteAttemptClip(target.dataset.part); return; }
    if (action === 'delete-review-clip') { deleteReviewClip(target.dataset.attempt, target.dataset.part); return; }
    if (action === 'restart-question-timer') { restartQuestionTimer(target.dataset.part, clamp(target.dataset.index, 0, 7)); return; }
    if (action === 'start-speech') { startPart2SpeechTimer(); renderSession(); return; }
    if (action === 'restart-speech') {
      const current = appState?.activeAttempt;
      if (!current || current.phase !== 'part2' || mediaRecorder) { notify('Avval joriy recording’ni to‘xtat.'); return; }
      current.part2SpeechStartedAt = null; current.part2SpeechEndsAt = null; current.part2SpeechCompletedAt = null; current.part2SpeechElapsedMs = 0;
      startPart2SpeechTimer(); persist(); renderSession(); return;
    }
    if (action === 'finish-speech') { completePart2Turn(false); return; }
    if (action === 'start-prep') { beginPrep(); return; }
    if (action === 'back-library') { if (mediaRecorder) { notify('Recording to‘xtatilmoqda va saqlanmoqda.'); stopRecording(); } global.speechSynthesis?.cancel?.(); renderLibrary(); return; }
    const attempt = appState?.activeAttempt; if (!attempt) return;
    if (action === 'next-p1') {
      completeQuestionTimer('part1', attempt.part1Index);
      if (mediaRecorder && recordingPart === 'part1') { if (attempt.part1Index === PART1_COUNT - 1) { notify('Part 1 recording’ni avval to‘xtat.'); return; } }
      if (attempt.part1Index < PART1_COUNT - 1) attempt.part1Index++;
      else attempt.phase = 'part2';
      global.speechSynthesis?.cancel?.(); persist(); renderSession(); return;
    }
    if (action === 'prev-p1') { completeQuestionTimer('part1', attempt.part1Index); attempt.part1Index = Math.max(0, attempt.part1Index - 1); persist(); renderSession(); return; }
    if (action === 'back-part1') { if (mediaRecorder) { notify('Avval recording’ni to‘xtat.'); return; } attempt.phase = 'part1'; persist(); renderSession(); return; }
    if (action === 'next-part3') {
      if (mediaRecorder) { notify('Avval Part 2 recording’ni to‘xtat.'); return; }
      if (!attempt.part2SpeechCompletedAt) { notify('Avval Part 2 uchun 2 daqiqalik turnni yakunla.'); return; }
      attempt.phase = 'part3'; persist(); renderSession(); return;
    }
    if (action === 'next-p3') {
      completeQuestionTimer('part3', attempt.part3Index);
      if (mediaRecorder && recordingPart === 'part3') { if (attempt.part3Index === PART3_COUNT - 1) { notify('Part 3 recording’ni avval to‘xtat.'); return; } }
      if (attempt.part3Index < PART3_COUNT - 1) attempt.part3Index++;
      else { finishSpeaking(); return; }
      global.speechSynthesis?.cancel?.(); persist(); renderSession(); return;
    }
    if (action === 'prev-p3') { completeQuestionTimer('part3', attempt.part3Index); attempt.part3Index = Math.max(0, attempt.part3Index - 1); persist(); renderSession(); return; }
    if (action === 'back-part3') { attempt.phase = 'part3'; persist(); renderSession(); return; }
    if (action === 'save-review') { saveReview(); return; }
    if (action === 'export-attempt') { if (reviewRecord) exportAttempt(reviewRecord); return; }
  }
  function onInput(event) {
    const target = event.target; const attempt = appState?.activeAttempt; if (!attempt) return;
    if (target.matches?.('[data-s99-transcript]')) { attempt.transcripts[target.dataset.s99Transcript] = safeText(target.value); schedulePersist(); return; }
    if (target.matches?.('[data-s99-notes]')) { attempt.notes.part2 = safeText(target.value, 5000); schedulePersist(); return; }
    if (target.matches?.('[data-s99-strengths]')) { attempt.review.strengths = safeText(target.value, 3000); schedulePersist(); return; }
    if (target.matches?.('[data-s99-targets]')) { attempt.review.targets = safeText(target.value, 3000); schedulePersist(); }
  }
  function onChange(event) {
    const target = event.target;
    if (target.matches?.('[data-s99-voice]')) { if (appState) { appState.preferences.voiceURI = target.value; persist(); renderLibrary(); } return; }
    if (target.matches?.('[data-s99-rate]')) { if (appState) { appState.preferences.speechRate = clamp(target.value, 0.82, 1.12); persist(); } return; }
    if (target.matches?.('[data-s99-rating]')) { const attempt = appState?.activeAttempt; if (attempt) { attempt.review.ratings[target.dataset.s99Rating] = target.value === '' ? null : clamp(target.value, 1, 9); persist(); } return; }
    if (target.matches?.('[data-s99-strengths]')) { if (appState?.activeAttempt) { appState.activeAttempt.review.strengths = safeText(target.value, 3000); persist(); } return; }
    if (target.matches?.('[data-s99-targets]')) { if (appState?.activeAttempt) { appState.activeAttempt.review.targets = safeText(target.value, 3000); persist(); } }
  }
  function onKeydown(event) {
    if (!overlay || overlay.hidden) return;
    if (event.key === 'Escape') { event.preventDefault(); close(); return; }
    if (event.key === 'Tab') {
      const nodes = $$('button:not([disabled]),a[href],input:not([disabled]),select:not([disabled]),textarea:not([disabled]),audio[controls]', overlay).filter(x => x.offsetParent !== null);
      if (!nodes.length) return; const first = nodes[0], last = nodes[nodes.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    }
  }
  function close() {
    if (mediaRecorder) { stopRecording(); notify('Modal yopilyapti; joriy recording saqlash uchun to‘xtatildi.'); }
    global.speechSynthesis?.cancel?.(); clearPrepTicker(); if (persistTimer) { global.clearTimeout(persistTimer); persistTimer = null; persist(); }
    if (overlay) overlay.hidden = true; revokePreview(); if (lastFocus?.focus) lastFocus.focus();
  }
  function onVisibility() { if (document.hidden) { persist(); if (global.speechSynthesis) global.speechSynthesis.cancel(); } }
  function bootObserver() {
    core = getCore(); const host = $('#app');
    if (host && global.MutationObserver) { observer = new global.MutationObserver(() => mountLauncher()); observer.observe(host, { childList: true, subtree: true }); }
    mountLauncher();
  }

  const api = Object.freeze({
    version: VERSION, examModeVersion: STAGE108_VERSION, timings: Object.freeze({ part1QuestionSeconds: PART1_QUESTION_SECONDS, part3QuestionSeconds: PART3_QUESTION_SECONDS, part2PreparationSeconds: PART2_PREP_SECONDS, part2SpeakingSeconds: PART2_SPEAK_SECONDS }), validateBank, normaliseState, normaliseAttempt, normaliseQuestionTimers, wordStats, formatDuration,
    getBank: () => bank, getState: () => clone(appState || freshState()), open, close,
    speak, startRecording, stopRecording, mountLauncher,
    // Stage 109 reads existing locally stored clips through this narrow, read-only bridge.
    // It never receives the MediaRecorder instance or any write/delete access.
    getClipBlob: async id => { const item = await getClip(id); return item?.blob instanceof Blob ? item.blob : null; }
  });
  global.IELTSBoostStage99SpeakingMock = api;
  document.addEventListener('click', onClick);
  document.addEventListener('change', onChange);
  document.addEventListener('input', onInput);
  document.addEventListener('keydown', onKeydown, true);
  document.addEventListener('visibilitychange', onVisibility);
  global.addEventListener('pagehide', () => { persist(); if (mediaRecorder) stopRecording(); global.speechSynthesis?.cancel?.(); revokePreview(); });
  if (global.speechSynthesis?.addEventListener) global.speechSynthesis.addEventListener('voiceschanged', () => { refreshVoices(); if (modalView === 'library' && overlay && !overlay.hidden) renderLibrary(); });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bootObserver, { once: true }); else bootObserver();
  if (global.setTimeout) global.setTimeout(() => { refreshVoices(); }, 250);
})(window, document);
