/* IELTS Boost · Stage 98 · Listening Mock Engine + dual native-voice profiles.
 * Browser-native speech is selected locally from installed device voices. Bundled
 * two-speaker MP3s remain the offline fallback. No publisher or official IELTS media.
 */
(function (global, document) {
  'use strict';
  const VERSION = '98.0.0-listening-mock-voice';
  const STORAGE_KEY = 'stage98Listening';
  const MANIFEST_URL = './data/stage98-listening-mocks.json';
  const EXAM_MINUTES = 30;
  const QUESTION_COUNT = 40;
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const esc = value => String(value == null ? '' : value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const clone = value => JSON.parse(JSON.stringify(value));
  const now = () => Date.now();

  function freshState() {
    return {
      schemaVersion: 1,
      preferences: { engine: 'auto', femaleVoiceURI: '', maleVoiceURI: '' },
      activeAttempt: null,
      history: [],
      lastTestId: 'mock-01'
    };
  }
  function normaliseAttempt(value) {
    if (!value || typeof value !== 'object') return null;
    const days = Array.isArray(value.days) ? value.days.map(Number).filter(n => Number.isInteger(n) && n >= 1 && n <= 84).slice(0, 8) : [];
    if (days.length !== 8 || new Set(days).size !== 8) return null;
    const answers = {};
    if (value.answers && typeof value.answers === 'object') {
      for (const [key, answer] of Object.entries(value.answers)) {
        const q = Number(key), a = Number(answer);
        if (Number.isInteger(q) && q >= 1 && q <= QUESTION_COUNT && Number.isInteger(a) && a >= 0 && a <= 3) answers[q] = a;
      }
    }
    const flags = Array.isArray(value.flags) ? [...new Set(value.flags.map(Number).filter(n => Number.isInteger(n) && n >= 1 && n <= 40))] : [];
    const playedSections = Array.isArray(value.playedSections) ? [0, 1, 2, 3].map(i => !!value.playedSections[i]) : [false, false, false, false];
    const completedSections = Array.isArray(value.completedSections) ? [0, 1, 2, 3].map(i => !!value.completedSections[i]) : [false, false, false, false];
    return {
      id: String(value.id || ''), testId: String(value.testId || 'adaptive'), title: String(value.title || 'Listening practice'), days,
      engine: value.engine === 'native' ? 'native' : 'bundled',
      voiceAssignments: value.voiceAssignments && typeof value.voiceAssignments === 'object' ? {
        femaleVoiceURI: String(value.voiceAssignments.femaleVoiceURI || ''), maleVoiceURI: String(value.voiceAssignments.maleVoiceURI || ''),
        femaleName: String(value.voiceAssignments.femaleName || ''), maleName: String(value.voiceAssignments.maleName || '')
      } : { femaleVoiceURI: '', maleVoiceURI: '', femaleName: '', maleName: '' },
      answers, flags, activeQuestion: Math.max(1, Math.min(40, Number(value.activeQuestion) || 1)),
      currentSection: Math.max(0, Math.min(3, Number(value.currentSection) || 0)),
      playedSections, completedSections,
      startedAt: Number(value.startedAt) || now(), endsAt: Number(value.endsAt) || now() + EXAM_MINUTES * 60000,
      submittedAt: Number(value.submittedAt) || null,
      score: Number.isInteger(value.score) ? Math.max(0, Math.min(40, value.score)) : null,
      sectionScores: Array.isArray(value.sectionScores) ? [0, 1, 2, 3].map(i => Math.max(0, Math.min(10, Number(value.sectionScores[i]) || 0))) : null,
      playbackError: String(value.playbackError || '')
    };
  }
  function normaliseState(value) {
    const base = freshState();
    if (!value || typeof value !== 'object') return base;
    const pref = value.preferences && typeof value.preferences === 'object' ? value.preferences : {};
    base.preferences = {
      engine: ['auto', 'native', 'bundled'].includes(pref.engine) ? pref.engine : 'auto',
      femaleVoiceURI: String(pref.femaleVoiceURI || ''), maleVoiceURI: String(pref.maleVoiceURI || '')
    };
    base.activeAttempt = normaliseAttempt(value.activeAttempt);
    base.history = Array.isArray(value.history) ? value.history.filter(x => x && typeof x === 'object' && Array.isArray(x.days) && x.days.length === 8).slice(-30).map(x => ({
      id: String(x.id || ''), testId: String(x.testId || ''), title: String(x.title || 'Listening practice'), days: x.days.map(Number),
      answers: normaliseAttempt({ ...x, days: x.days })?.answers || {}, flags: normaliseAttempt({ ...x, days: x.days })?.flags || [],
      submittedAt: Number(x.submittedAt) || null, score: Math.max(0, Math.min(40, Number(x.score) || 0)),
      sectionScores: Array.isArray(x.sectionScores) ? [0, 1, 2, 3].map(i => Math.max(0, Math.min(10, Number(x.sectionScores[i]) || 0))) : [0, 0, 0, 0],
      engine: x.engine === 'native' ? 'native' : 'bundled'
    })) : [];
    base.lastTestId = String(value.lastTestId || 'mock-01');
    return base;
  }
  function formatTime(ms) {
    const total = Math.max(0, Math.ceil(Number(ms || 0) / 1000));
    return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
  }
  function voiceKey(voice) { return voice ? String(voice.voiceURI || `${voice.name}|${voice.lang}`) : ''; }
  function sortEnglishVoices(voices) {
    return (voices || []).filter(v => v && /^en([_-]|$)/i.test(String(v.lang || ''))).slice().sort((a, b) => {
      const rank = v => /^en[-_]gb/i.test(v.lang) ? 0 : /^en[-_]au/i.test(v.lang) ? 1 : /^en[-_]nz/i.test(v.lang) ? 2 : /^en[-_]us/i.test(v.lang) ? 3 : 4;
      return rank(a) - rank(b) || String(a.name).localeCompare(String(b.name));
    });
  }
  function chooseEngine(preference, femaleURI, maleURI, voices) {
    const list = sortEnglishVoices(voices);
    const f = list.find(v => voiceKey(v) === femaleURI);
    const m = list.find(v => voiceKey(v) === maleURI);
    const canUseNative = !!(global.speechSynthesis && global.SpeechSynthesisUtterance && f && m && voiceKey(f) !== voiceKey(m));
    if (preference === 'bundled') return { engine: 'bundled', canUseNative, reason: 'Bundled MP3 tanlangan.' };
    if (preference === 'native' && canUseNative) return { engine: 'native', canUseNative, reason: 'Ikki xil qurilma ovozi tayyor.' };
    if (preference === 'auto' && canUseNative) return { engine: 'native', canUseNative, reason: 'Ikki xil qurilma ovozi avtomatik tanlandi.' };
    return { engine: 'bundled', canUseNative, reason: preference === 'native' ? 'Ikki xil inglizcha qurilma ovozi topilmadi; offline MP3 ishlatiladi.' : 'Qurilmada ikkita alohida inglizcha ovoz topilmadi; offline MP3 ishlatiladi.' };
  }
  function parseSpeakerSegments(script, genderProfiles) {
    const blocks = String(script || '').split(/\n\s*\n/).map(x => x.trim()).filter(Boolean);
    const rows = []; let current = 'Host'; let host = 0, guest = 0;
    for (const block of blocks) {
      const match = block.match(/^(Host|Guest):\s*/);
      let text = block;
      if (match) { current = match[1]; text = block.slice(match[0].length).trim(); if (current === 'Host') host++; else guest++; }
      text = text.replace(/\s+/g, ' ').trim();
      if (text) rows.push({ role: current, gender: genderProfiles?.[current] === 'female' ? 'female' : 'male', text });
    }
    return { rows, hostLabels: host, guestLabels: guest };
  }
  function scoreAnswers(questions, answers) {
    const perSection = [0, 0, 0, 0]; let correct = 0;
    questions.forEach((q, i) => {
      if (Number(answers[String(i + 1)]) === q.answer) { correct++; perSection[Math.floor(i / 10)]++; }
    });
    return { correct, total: questions.length, sectionScores: perSection, unanswered: questions.length - Object.keys(answers || {}).length };
  }

  let core = null, appState = null, manifest = null, manifestPromise = null;
  let voices = [], loadedDays = new Map(), loadedExam = null, reviewRecord = null;
  let overlay = null, modalView = 'library', lastFocus = null, timerInterval = null, playback = null, playbackToken = 0;
  let observer = null, toastTimer = null, voicesReady = false;

  const api = {
    version: VERSION, formatTime, normaliseState, normaliseAttempt, voiceKey, sortEnglishVoices, chooseEngine, parseSpeakerSegments, scoreAnswers,
    getState: () => clone(appState || freshState()), open, close, getManifest: () => manifest
  };
  global.IELTSBoostStage98Listening = Object.freeze(api);

  function getCore() { return global.__IELTS_BOOST_CORE__ || null; }
  function readState() {
    core = getCore();
    if (!core) return freshState();
    try { return normaliseState(core.getStateSnapshot?.()?.[STORAGE_KEY]); } catch (_) { return freshState(); }
  }
  function persist() {
    if (!appState) return false;
    if (!core) core = getCore();
    if (!core?.updateState) return false;
    try { core.updateState(state => { state[STORAGE_KEY] = clone(appState); }, false); return true; }
    catch (error) { console.warn('[Stage98] save failed:', error); toast('Progress saqlanmadi. Qurilma xotirasi yoki backup holatini tekshir.'); return false; }
  }
  function toast(message) {
    const node = $('#s98-toast'); if (!node) return;
    node.textContent = message; node.hidden = false;
    if (toastTimer) global.clearTimeout(toastTimer);
    toastTimer = global.setTimeout(() => { node.hidden = true; }, 4500);
  }
  async function loadManifest() {
    if (manifest) return manifest;
    if (manifestPromise) return manifestPromise;
    manifestPromise = (async () => {
      const response = await fetch(MANIFEST_URL, { cache: 'default', credentials: 'same-origin' });
      if (!response.ok) throw new Error(`Stage98 manifest HTTP ${response.status}`);
      const parsed = await response.json();
      if (parsed.schema_version !== 1 || parsed.stage !== 98 || parsed.release !== VERSION || parsed.tests?.length !== 10 || parsed.day_catalog?.length !== 84) throw new Error('Stage98 manifest schema yoki release mos emas.');
      const ids = new Set();
      for (let i = 0; i < parsed.tests.length; i++) {
        const test = parsed.tests[i];
        if (test.id !== `mock-${String(i + 1).padStart(2, '0')}` || test.days?.length !== 8 || test.question_count !== 40 || test.sections?.length !== 4) throw new Error('Stage98 mock manifest tartibi yaroqsiz.');
        for (const day of test.days) { if (!Number.isInteger(day) || day < 1 || day > 84 || ids.has(day)) throw new Error('Stage98 manifest’da takrorlangan yoki yaroqsiz audio kuni.'); ids.add(day); }
      }
      manifest = parsed; return parsed;
    })().catch(error => { manifestPromise = null; throw error; });
    return manifestPromise;
  }
  async function getDay(dayNo) {
    if (loadedDays.has(dayNo)) return loadedDays.get(dayNo);
    let payload;
    const loader = global.IELTSBoostStage96Data;
    if (loader?.ensureDay && loader?.getDayPayload) {
      await loader.ensureDay(dayNo);
      payload = loader.getDayPayload(dayNo);
    } else {
      const response = await fetch(`./data/days/day-${String(dayNo).padStart(2, '0')}.json`, { cache: 'default', credentials: 'same-origin' });
      if (!response.ok) throw new Error(`Listening day ${dayNo} HTTP ${response.status}`);
      payload = await response.json();
    }
    const root = payload?.core ? payload : { core: payload.core || payload };
    const listening = root.core?.listening;
    if (Number(root.day || root.core?.day) !== dayNo || !listening || !Array.isArray(listening.questions) || listening.questions.length !== 5 || typeof listening.script !== 'string') throw new Error(`Day ${dayNo}: Listening content schema xato.`);
    if (!/^\.\/audio\/listening-day-\d{2}\.mp3$/.test(String(listening.audio_asset || ''))) throw new Error(`Day ${dayNo}: audio asset path yaroqsiz.`);
    if (!listening.script.includes('Host:') || !listening.script.includes('Guest:')) throw new Error(`Day ${dayNo}: Host/Guest transcript label topilmadi.`);
    for (const [i, q] of listening.questions.entries()) {
      if (!q || typeof q.question !== 'string' || !Array.isArray(q.options) || q.options.length !== 4 || !Number.isInteger(q.answer) || q.answer < 0 || q.answer > 3) throw new Error(`Day ${dayNo}: question ${i + 1} answer key invalid.`);
    }
    const out = { day: dayNo, listening, theme: root.core?.theme || '', profile: listening.audio_gender_profiles || { Host: dayNo % 2 ? 'male' : 'female', Guest: dayNo % 2 ? 'female' : 'male' } };
    loadedDays.set(dayNo, out); return out;
  }
  async function loadAttempt(attempt) {
    const dayRows = await Promise.all(attempt.days.map(getDay));
    const sections = [];
    let no = 1;
    for (let sectionIndex = 0; sectionIndex < 4; sectionIndex++) {
      const tracks = dayRows.slice(sectionIndex * 2, sectionIndex * 2 + 2);
      const questions = tracks.flatMap(track => track.listening.questions.map((q, qIndex) => ({
        no: no++, day: track.day, dayQuestion: qIndex + 1, type: String(q.type || 'Multiple choice'), prompt: String(q.question),
        options: q.options.map(x => String(x)), answer: q.answer, explanation: String(q.explanation || ''), evidence: String(q.evidence || ''), instruction: String(q.instruction || '')
      })));
      sections.push({ index: sectionIndex, number: sectionIndex + 1, tracks, questions, title: `Section ${sectionIndex + 1}` });
    }
    const questions = sections.flatMap(x => x.questions);
    if (questions.length !== 40 || new Set(questions.map(q => q.no)).size !== 40) throw new Error('Listening test 40-question bank xato.');
    loadedExam = { sections, questions, days: dayRows };
    return loadedExam;
  }
  function englishVoices() { return sortEnglishVoices(voices); }
  function refreshVoices() {
    try { voices = global.speechSynthesis?.getVoices?.() || []; } catch (_) { voices = []; }
    const list = englishVoices();
    if (appState && list.length >= 2) {
      const f = list.find(v => voiceKey(v) === appState.preferences.femaleVoiceURI);
      const m = list.find(v => voiceKey(v) === appState.preferences.maleVoiceURI);
      if (!f && !appState.preferences.femaleVoiceURI) appState.preferences.femaleVoiceURI = voiceKey(list[0]);
      if (!m && !appState.preferences.maleVoiceURI) appState.preferences.maleVoiceURI = voiceKey(list[1]);
    }
    voicesReady = true;
    if (overlay && modalView === 'library') renderLibrary();
  }
  function assignedVoices() {
    const list = englishVoices();
    const female = list.find(v => voiceKey(v) === appState?.preferences.femaleVoiceURI) || null;
    const male = list.find(v => voiceKey(v) === appState?.preferences.maleVoiceURI) || null;
    return { female, male, distinct: !!(female && male && voiceKey(female) !== voiceKey(male)), list };
  }
  function voiceSelectMarkup(role, selected) {
    const list = englishVoices();
    const options = list.map(v => `<option value="${esc(voiceKey(v))}" ${voiceKey(v) === selected ? 'selected' : ''}>${esc(v.name)} · ${esc(v.lang)}${v.localService ? ' · local' : ' · network'}</option>`).join('');
    return `<select data-s98-voice="${role}" aria-label="${role === 'female' ? 'Female role voice' : 'Male role voice'}">${options || '<option value="">No English voices found</option>'}</select>`;
  }
  function voicePanelMarkup() {
    const prefs = appState.preferences, assigned = assignedVoices();
    const option = (value, label) => `<option value="${value}" ${prefs.engine === value ? 'selected' : ''}>${label}</option>`;
    let status = 'Ovozlar aniqlanmoqda…';
    if (voicesReady) status = assigned.distinct ? `2 ta alohida inglizcha voice tayyor: ${assigned.female.name} / ${assigned.male.name}. Preview orqali ayol/erkak rolini tekshiring.` : 'Ikki xil inglizcha voice biriktirilmagan. Auto mode hozircha dual-voice MP3’ni tanlaydi.';
    return `<section class="s98-voice-card" aria-labelledby="s98-voice-title">
      <div class="s98-card-head"><div><span class="s98-eyebrow">VOICE STUDIO · STAGE 98</span><h3 id="s98-voice-title">Female & Male speaker profiles</h3></div><span class="s98-voice-count">${voicesReady ? `${assigned.list.length} English voices` : 'Scanning device…'}</span></div>
      <p class="s98-muted">Brauzer ovozlarining jinsi har doim metadata’da ko‘rsatilmaydi. Har ikkisini Preview qiling va Female/Male role’lariga o‘zingiz moslang. Alohida voice tanlansa, dialog navbatida ovoz ham almashadi.</p>
      <div class="s98-voice-grid"><label>Female speaker role${voiceSelectMarkup('female', prefs.femaleVoiceURI)}<button type="button" class="s98-btn quiet" data-s98-preview="female" ${assigned.female ? '' : 'disabled'}>▶ Preview female</button></label>
      <label>Male speaker role${voiceSelectMarkup('male', prefs.maleVoiceURI)}<button type="button" class="s98-btn quiet" data-s98-preview="male" ${assigned.male ? '' : 'disabled'}>▶ Preview male</button></label></div>
      <label class="s98-engine-label">Playback engine<select data-s98-engine>${option('auto', 'Automatic · native when two distinct voices exist')}${option('native', 'Device-native voices · two separately assigned voices')}${option('bundled', 'Bundled offline MP3 · male/female synthetic profiles')}</select></label>
      <p class="s98-voice-status" role="status" aria-live="polite">${esc(status)}</p>
      <div class="s98-voice-actions"><button type="button" class="s98-btn outline" data-s98-action="refresh-voices">Refresh device voices</button><button type="button" class="s98-btn outline" data-s98-action="swap-voices" ${assigned.list.length < 2 ? 'disabled' : ''}>Swap roles</button></div>
    </section>`;
  }
  function launcherMarkup() {
    const state = readState(); const attempts = state.history.length; const latest = state.history[state.history.length - 1];
    return `<section class="card s98-launch-card" id="s98-launch-card" aria-labelledby="s98-launch-title">
      <div class="s98-launch-copy"><div class="s98-eyebrow">STAGE 98 · LISTENING MOCK + NATURAL VOICE ENGINE</div><h2 id="s98-launch-title">Listening Mock Lab</h2>
      <p>40 savolli, 4 audio bo‘limli Listening mock’lar. Ikki alohida qurilma voice’i bilan Host/Guest almashadi; mos voice bo‘lmasa, offline dual-voice MP3 ishlaydi.</p>
      <div class="s98-launch-stats"><span><b>10 × 40</b> full practice sets</span><span><b>420</b> original questions</span><span><b>${attempts}</b> saved attempts${latest ? ` · last ${latest.score}/40` : ''}</span></div></div>
      <div class="s98-launch-actions"><button type="button" class="btn primary" data-s98-open>Open Listening Mock Lab →</button></div>
      <p class="s98-launch-note">Original supplementary practice · one-play audio sections · raw score only · not official IELTS recordings or band scoring.</p>
    </section>`;
  }
  function mountLauncher() {
    const host = $('#app');
    if (!host) return;
    if (!core) core = getCore();
    if (!core || core.getPage?.() !== 'mock' || $('#s98-launch-card', host)) return;
    const template = document.createElement('template'); template.innerHTML = launcherMarkup().trim();
    const section = template.content.firstElementChild;
    const prior = $('#s97-launch-card', host);
    if (prior) prior.insertAdjacentElement('afterend', section);
    else { const checkpoint = $('.grid.two', host); if (checkpoint) checkpoint.insertAdjacentElement('beforebegin', section); else host.insertAdjacentElement('afterbegin', section); }
  }
  function getTest(testId) { return manifest?.tests?.find(x => x.id === testId) || null; }
  function durationLabel(seconds) { const minutes = Math.round(Number(seconds || 0) / 60); return `~${minutes} min audio`; }
  function historyMarkup() {
    if (!appState.history.length) return '<p class="s98-muted">Hali Listening attempt saqlanmagan.</p>';
    return `<div class="s98-history-list">${appState.history.slice().reverse().slice(0,5).map(row => `<div class="s98-history-row"><span><b>${esc(row.title)}</b><small>${row.submittedAt ? new Date(row.submittedAt).toLocaleString() : 'Saved attempt'}</small></span><strong>${row.score}/40</strong><button type="button" class="s98-btn quiet" data-s98-review="${esc(row.id)}">Review</button></div>`).join('')}</div>`;
  }
  function testCardMarkup(test) {
    return `<article class="s98-test-card"><div class="s98-test-index">${esc(test.id.replace('mock-', 'MOCK '))}</div><div class="s98-test-content"><h3>${esc(test.title)}</h3><p>40 questions · 4 sections · 8 original tracks · ${durationLabel(test.audio_seconds)}</p><small>${test.sections.map(s => esc(s.title.replace(/^Section \d+: /, ''))).join(' / ')}</small></div><button type="button" class="s98-btn primary" data-s98-start="${esc(test.id)}">Start test</button></article>`;
  }
  function libraryMarkup() {
    const active = appState.activeAttempt && !appState.activeAttempt.submittedAt ? appState.activeAttempt : null;
    const latest = appState.history[appState.history.length - 1];
    return `<div class="s98-library-view"><section class="s98-intro-card"><div><span class="s98-eyebrow">10 FULL-LENGTH PRACTICE SETS</span><h2>Listening Mock Engine</h2><p>Har bir test 40 ta original savoldan iborat. Har bo‘limda ikkita 5-savollik audio ketma-ket ijro etiladi. Audio bir marta boshlanadi; qayta tinglash faqat yangi urinishni boshlash orqali mumkin.</p></div><div class="s98-intro-metrics"><b>40</b><small>questions</small><b>4</b><small>sections</small><b>30:00</b><small>timer</small></div></section>
      ${voicePanelMarkup()}
      ${active ? `<section class="s98-resume-card"><div><b>Unfinished attempt saved</b><p>${esc(active.title)} · ${Object.keys(active.answers).length}/40 answered · section ${active.currentSection + 1}</p></div><button type="button" class="s98-btn primary" data-s98-resume>Resume attempt →</button></section>` : ''}
      <section class="s98-set-section"><div class="s98-card-head"><div><span class="s98-eyebrow">CURATED PRACTICE</span><h3>10 complete mock tests</h3></div><span class="s98-muted">400 questions · 80 tracks</span></div><div class="s98-test-list">${manifest.tests.map(testCardMarkup).join('')}</div></section>
      <section class="s98-adaptive-card"><div><span class="s98-eyebrow">ADAPTIVE MODE</span><h3>Build a fresh 40-question test</h3><p>84 kunlik audio bankidan takrorlanmaydigan 8 track tanlanadi. 81–84-kunlar ham ushbu pool ichida.</p></div><button type="button" class="s98-btn outline" data-s98-start="adaptive">Build adaptive test</button></section>
      <section class="s98-history-card"><div class="s98-card-head"><h3>Recent results</h3>${latest ? `<span class="s98-muted">Best practice evidence · not band score</span>` : ''}</div>${historyMarkup()}</section>
      <p class="s98-disclaimer">Content policy: original IELTS Boost supplementary scripts/questions; each item keeps its authored four-option answer key. The four-section mock shell is IELTS-style practice, not an official test. Raw score is shown without an unofficial band conversion.</p>
    </div>`;
  }
  function ensureOverlay() {
    if (overlay && overlay.isConnected) return overlay;
    const node = document.createElement('div'); node.id = 's98-overlay'; node.className = 's98-overlay'; node.hidden = true;
    node.innerHTML = `<section class="s98-modal" role="dialog" aria-modal="true" aria-labelledby="s98-modal-title"><header class="s98-modal-head"><div><span class="s98-eyebrow">IELTS BOOST · STAGE 98</span><h1 id="s98-modal-title">Listening Mock Lab</h1></div><button type="button" class="s98-close" data-s98-action="close" aria-label="Close Listening Mock Lab">×</button></header><div id="s98-body" class="s98-modal-body"></div><div id="s98-toast" class="s98-toast" role="status" aria-live="polite" hidden></div></section>`;
    document.body.appendChild(node); overlay = node; return node;
  }
  async function open() {
    lastFocus = document.activeElement; appState = readState();
    const node = ensureOverlay(); node.hidden = false; modalView = 'library';
    const body = $('#s98-body', node); body.innerHTML = '<p class="s98-loading" role="status">Listening bank yuklanmoqda…</p>';
    try {
      await loadManifest(); refreshVoices(); renderLibrary();
      $('.s98-close', node)?.focus();
    } catch (error) { body.innerHTML = `<div class="s98-error" role="alert">${esc(error.message || error)}<button type="button" class="s98-btn outline" data-s98-action="retry-library">Retry</button></div>`; }
  }
  function renderLibrary() {
    const body = $('#s98-body'); if (!body || !overlay || overlay.hidden || !manifest) return;
    modalView = 'library'; body.innerHTML = libraryMarkup();
  }
  function activeVoicesSnapshot() {
    const a = assignedVoices();
    return { femaleVoiceURI: voiceKey(a.female), maleVoiceURI: voiceKey(a.male), femaleName: a.female?.name || '', maleName: a.male?.name || '' };
  }
  function confirmDiscard() {
    if (!appState.activeAttempt || appState.activeAttempt.submittedAt) return true;
    return typeof global.confirm === 'function' ? global.confirm('Joriy tugallanmagan Listening attempt o‘rniga yangi test boshlansinmi? Javoblar shu urinishdan olib tashlanadi.') : true;
  }
  function makeAdaptiveDays() {
    const pool = Array.from({ length: 84 }, (_, i) => i + 1);
    for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
    return pool.slice(0, 8);
  }
  async function startTest(testId) {
    if (!confirmDiscard()) return;
    let days, title;
    if (testId === 'adaptive') { days = makeAdaptiveDays(); title = 'Adaptive Listening Mock'; }
    else { const test = getTest(testId); if (!test) { toast('Mock topilmadi.'); return; } days = test.days.slice(); title = test.title; }
    const prefs = appState.preferences;
    const selected = chooseEngine(prefs.engine, prefs.femaleVoiceURI, prefs.maleVoiceURI, voices);
    const voiceAssignments = activeVoicesSnapshot();
    appState.activeAttempt = normaliseAttempt({ id: `s98-${now()}-${Math.random().toString(36).slice(2,8)}`, testId, title, days,
      engine: selected.engine, voiceAssignments, answers: {}, flags: [], currentSection: 0, activeQuestion: 1,
      playedSections: [false,false,false,false], completedSections: [false,false,false,false], startedAt: now(), endsAt: now() + EXAM_MINUTES * 60000 });
    appState.lastTestId = testId; persist();
    if(prefs.engine==='native'&&selected.engine!=='native')toast(selected.reason);
    await enterExam();
  }
  async function resumeAttempt() {
    const attempt = appState.activeAttempt; if (!attempt) return;
    await enterExam();
  }
  async function enterExam() {
    const body = $('#s98-body'); if (body) body.innerHTML = '<p class="s98-loading" role="status">8 audio track va 40 savol tayyorlanmoqda…</p>';
    try {
      await loadAttempt(appState.activeAttempt);
      if (!appState.activeAttempt.submittedAt && appState.activeAttempt.endsAt <= now()) { submitAttempt(true); return; }
      modalView = appState.activeAttempt.submittedAt ? 'review' : 'exam';
      if (modalView === 'exam') renderExam(); else renderReview(appState.activeAttempt);
      startTimer();
    } catch (error) { if (body) body.innerHTML = `<div class="s98-error" role="alert">${esc(error.message || error)}<button type="button" class="s98-btn outline" data-s98-action="back-library">Back to library</button></div>`; }
  }
  function activeQuestion() { return loadedExam?.questions?.[appState.activeAttempt.activeQuestion - 1] || null; }
  function questionNavigatorMarkup(attempt) {
    return `<div class="s98-qnav" role="group" aria-label="Listening questions 1 to 40">${Array.from({length:40},(_,i)=>{
      const n=i+1, status=Object.prototype.hasOwnProperty.call(attempt.answers,String(n))?'answered':'unanswered';
      return `<button type="button" class="s98-qnav-item ${status} ${attempt.flags.includes(n)?'flagged':''} ${attempt.activeQuestion===n?'active':''}" data-s98-nav="${n}" aria-label="Question ${n}, ${status}${attempt.flags.includes(n)?', flagged':''}" aria-current="${attempt.activeQuestion===n?'true':'false'}">${n}</button>`;
    }).join('')}</div>`;
  }
  function currentQuestionMarkup() {
    const q=activeQuestion(), attempt=appState.activeAttempt; if(!q)return '<p class="s98-error">Question topilmadi.</p>';
    return `<article class="s98-question-panel"><div class="s98-question-meta"><span>QUESTION ${q.no} OF 40</span><span>${esc(q.type)}</span><button type="button" class="s98-flag-btn ${attempt.flags.includes(q.no)?'is-flagged':''}" data-s98-flag="${q.no}" aria-pressed="${attempt.flags.includes(q.no)}">${attempt.flags.includes(q.no)?'⚑ Flagged':'⚐ Flag for review'}</button></div>
      <h2>${esc(q.prompt)}</h2><p class="s98-muted">Select one answer. Your choice is saved on this device.</p>
      <div class="s98-options">${q.options.map((option,i)=>`<label class="s98-option ${attempt.answers[String(q.no)]===i?'selected':''}"><input type="radio" name="s98-answer-${q.no}" value="${i}" data-s98-answer="${q.no}" ${attempt.answers[String(q.no)]===i?'checked':''}><span class="s98-option-letter">${String.fromCharCode(65+i)}</span><span>${esc(option)}</span></label>`).join('')}</div>
      <div class="s98-question-nav-actions"><button type="button" class="s98-btn outline" data-s98-nav="${Math.max(1,q.no-1)}" ${q.no===1?'disabled':''}>← Previous</button><span>${Object.keys(attempt.answers).length}/40 answered</span><button type="button" class="s98-btn primary" data-s98-nav="${Math.min(40,q.no+1)}" ${q.no===40?'disabled':''}>Next →</button></div>
    </article>`;
  }
  function renderExam() {
    const body=$('#s98-body'), attempt=appState.activeAttempt; if(!body||!loadedExam||!attempt)return;
    const section=loadedExam.sections[attempt.currentSection], completed=attempt.completedSections.filter(Boolean).length;
    const playbackDone=attempt.completedSections[attempt.currentSection];
    const voiceText=attempt.engine==='native' ? `Device voices · ${esc(attempt.voiceAssignments.femaleName)} / ${esc(attempt.voiceAssignments.maleName)}` : 'Bundled offline · dual synthetic voices';
    body.innerHTML=`<div class="s98-exam-view"><div class="s98-exam-top"><div><span class="s98-eyebrow">${esc(attempt.title)}</span><h2>Listening examination</h2><p>${voiceText} · One-play audio sections</p></div><div class="s98-exam-clock"><small>TIME REMAINING</small><strong id="s98-time">${formatTime(attempt.endsAt-now())}</strong></div></div>
      <div class="s98-exam-progress"><span>${completed}/4 sections completed</span><span>${Object.keys(attempt.answers).length}/40 answers</span><div><i style="width:${Object.keys(attempt.answers).length/40*100}%"></i></div></div>
      <div class="s98-section-tabs" role="group" aria-label="Listening sections">${loadedExam.sections.map((s,i)=>`<button type="button" data-s98-section="${i}" class="${i===attempt.currentSection?'active':''} ${attempt.completedSections[i]?'done':''}" aria-current="${i===attempt.currentSection?'step':'false'}">Section ${i+1}<small>Q ${s.questions[0].no}–${s.questions[9].no}</small></button>`).join('')}</div>
      <section class="s98-audio-card"><div class="s98-audio-head"><div><span class="s98-eyebrow">SECTION ${section.number} AUDIO</span><h3>Listen carefully before moving on</h3></div><span class="s98-oneplay">${attempt.playedSections[section.index]?'PLAYED ONCE':'ONE PLAY ONLY'}</span></div>
        <p>${section.tracks.map(t=>esc(t.listening.title.replace(/^In-App Listening · /,''))).join(' → ')}</p>
        <p class="s98-muted">Two source tracks · 10 linked questions · transcript hidden until submission</p>
        <div class="s98-audio-controls">${playbackDone?'<span class="s98-done-pill">✓ Section audio completed</span>':attempt.playedSections[section.index]?'<span class="s98-done-pill warning">Audio already started; it cannot be replayed</span>':`<button type="button" class="s98-btn primary s98-play" data-s98-action="play-section" data-section="${section.index}">▶ Play Section ${section.number} audio once</button>`}<span id="s98-playback-status" role="status" aria-live="polite">${attempt.playedSections[section.index]?'Audio section used': 'Ready · '+(attempt.engine==='native'?'native device voices':'bundled dual voice MP3')}</span></div>
      </section>
      ${questionNavigatorMarkup(attempt)}${currentQuestionMarkup()}
      <div class="s98-exam-footer"><button type="button" class="s98-btn outline" data-s98-action="back-library">Save & close</button><button type="button" class="s98-btn danger" data-s98-action="finish">Submit answers and finish</button></div>
      <p class="s98-disclaimer">This is original IELTS-style practice. Each audio section is played once; pausing/replaying is disabled. A refresh does not restore an already-started audio section.</p>
    </div>`;
    if(playback?.sectionIndex===attempt.currentSection) updatePlaybackStatus(playback.statusText || 'Audio is playing…');
  }
  function updatePlaybackStatus(text) { const n=$('#s98-playback-status'); if(n)n.textContent=text; }
  function setActiveQuestion(number) {
    const attempt=appState.activeAttempt; const q=Math.max(1,Math.min(40,Number(number)||1)); attempt.activeQuestion=q; attempt.currentSection=Math.floor((q-1)/10); persist(); renderExam();
    $(`[data-s98-nav="${q}"]`, overlay)?.focus();
  }
  function playSection(index) {
    const attempt=appState.activeAttempt; const section=loadedExam?.sections?.[index];
    if(!attempt||!section||attempt.playedSections[index])return;
    if(index>0&&!attempt.playedSections[index-1]){toast(`Avval Section ${index} audio’sini boshlang.`);return;}
    if(index>0&&attempt.playedSections[index-1]&&!attempt.completedSections[index-1]){toast(`Oldingi audio tugallanmagan; uni qayta tinglamasdan davom etyapsiz.`);}
    attempt.playedSections[index]=true; attempt.currentSection=index; attempt.activeQuestion=index*10+1; persist();
    renderExam();
    const runId=++playbackToken;
    playback={token:runId,sectionIndex:index,statusText:'Starting audio…',audio:null};
    const engineNow=attempt.engine==='native'?chooseEngine('native',attempt.voiceAssignments.femaleVoiceURI,attempt.voiceAssignments.maleVoiceURI,voices):{engine:'bundled'};
    if(attempt.engine==='native'&&engineNow.engine==='native') playNativeSection(section,runId,attempt.voiceAssignments);
    else {
      if(attempt.engine==='native'){attempt.engine='bundled';attempt.playbackError='Device voices unavailable after resume; bundled MP3 fallback used.';persist();toast('Qurilma voice’i mavjud emas. Keyingi bo‘limlar offline MP3 bilan davom etadi.');}
      playBundledSection(section,runId);
    }
  }
  function parseSectionQueue(section) {
    const queue=[];
    for(const track of section.tracks){
      const parsed=parseSpeakerSegments(track.listening.script,track.profile);
      for(const row of parsed.rows)queue.push({gender:row.gender,text:row.text,day:track.day});
    }
    return queue;
  }
  function playNativeSection(section,runId,assignments) {
    const female=englishVoices().find(v=>voiceKey(v)===assignments.femaleVoiceURI), male=englishVoices().find(v=>voiceKey(v)===assignments.maleVoiceURI);
    if(!female||!male||voiceKey(female)===voiceKey(male)){playbackError(runId,'Ikki xil device voice topilmadi.');return;}
    const queue=parseSectionQueue(section); let cursor=0;
    playback.statusText=`Native voice playback · 0/${queue.length} dialogue segments`;
    updatePlaybackStatus(playback.statusText);
    const synth=global.speechSynthesis;
    function next(){
      if(runId!==playbackToken)return;
      if(cursor>=queue.length){finishPlayback(runId,section.index);return;}
      const row=queue[cursor++], voice=row.gender==='female'?female:male;
      let utterance;
      try { utterance=new global.SpeechSynthesisUtterance(row.text); }
      catch(error){playbackError(runId,`Speech synthesis: ${error.message||error}`);return;}
      utterance.voice=voice; utterance.lang=voice.lang||'en-GB'; utterance.rate=0.96; utterance.pitch=1; utterance.volume=1;
      utterance.onend=()=>{if(runId!==playbackToken)return;playback.statusText=`Native voice playback · ${cursor}/${queue.length} dialogue segments`;updatePlaybackStatus(playback.statusText);global.setTimeout(next,180);};
      utterance.onerror=event=>playbackError(runId,`Device voice error: ${event.error||'speech synthesis failed'}`);
      try{synth.speak(utterance);}catch(error){playbackError(runId,`Device voice error: ${error.message||error}`);}
    }
    next();
  }
  function playBundledSection(section,runId) {
    const tracks=section.tracks; let cursor=0;
    playback.statusText='Bundled MP3 playback · 0/2 tracks';updatePlaybackStatus(playback.statusText);
    function next(){
      if(runId!==playbackToken)return;
      if(cursor>=tracks.length){finishPlayback(runId,section.index);return;}
      const track=tracks[cursor++]; let audio;
      try{audio=new global.Audio(new URL(track.listening.audio_asset,document.baseURI).href);}catch(error){playbackError(runId,`MP3 player error: ${error.message||error}`);return;}
      playback.audio=audio;audio.preload='none';audio.playbackRate=1;
      audio.onended=()=>{if(runId!==playbackToken)return;playback.statusText=`Bundled MP3 playback · ${cursor}/2 tracks`;updatePlaybackStatus(playback.statusText);next();};
      audio.onerror=()=>playbackError(runId,'MP3 faylni brauzer ijro eta olmadi. Internet/cache yoki audio faylni tekshir.');
      const result=audio.play();if(result&&typeof result.catch==='function')result.catch(error=>playbackError(runId,`Audio playback blocked: ${error.message||error}`));
    }
    next();
  }
  function finishPlayback(runId,sectionIndex){
    if(runId!==playbackToken)return;
    const attempt=appState.activeAttempt;attempt.completedSections[sectionIndex]=true;persist();
    playback={token:runId,sectionIndex,statusText:'Audio section completed · one play used',audio:null};
    renderExam();updatePlaybackStatus('✓ Audio complete · answers can be reviewed until submission');
  }
  function playbackError(runId,message){
    if(runId!==playbackToken)return;
    const attempt=appState.activeAttempt;attempt.playbackError=String(message).slice(0,300);persist();
    playback={token:runId,sectionIndex:attempt.currentSection,statusText:'Playback error · this section remains used',audio:null};
    updatePlaybackStatus(message);toast('Audio playback xatoligi. Bu section bir marta boshlangan deb belgilandi; yangi attempt orqali qayta boshlash mumkin.');
  }
  function stopPlayback(){
    playbackToken++;
    try{global.speechSynthesis?.cancel?.();}catch(_){}
    if(playback?.audio){try{playback.audio.pause();playback.audio.src='';}catch(_){}}
    playback=null;
  }
  function startTimer(){
    if(timerInterval)global.clearInterval(timerInterval);
    if(modalView!=='exam')return;
    timerInterval=global.setInterval(()=>{
      const attempt=appState?.activeAttempt;if(!attempt||attempt.submittedAt)return;
      const remaining=attempt.endsAt-now();const n=$('#s98-time');if(n)n.textContent=formatTime(remaining);
      if(remaining<=0){submitAttempt(true);return;}
      if(Math.floor(remaining/1000)%10===0)persist();
    },1000);
  }
  function submitAttempt(auto=false){
    const attempt=appState?.activeAttempt;if(!attempt||attempt.submittedAt||!loadedExam)return;
    if(!auto){const unanswered=40-Object.keys(attempt.answers).length;if(unanswered&&typeof global.confirm==='function'&&!global.confirm(`${unanswered} ta savol javobsiz. Shunga qaramay submit qilinsinmi?`))return;}
    stopPlayback();if(timerInterval){global.clearInterval(timerInterval);timerInterval=null;}
    const score=scoreAnswers(loadedExam.questions,attempt.answers);attempt.submittedAt=now();attempt.score=score.correct;attempt.sectionScores=score.sectionScores;
    const snapshot={id:attempt.id,testId:attempt.testId,title:attempt.title,days:attempt.days.slice(),answers:clone(attempt.answers),flags:attempt.flags.slice(),submittedAt:attempt.submittedAt,score:score.correct,sectionScores:score.sectionScores,engine:attempt.engine};
    appState.history=appState.history.filter(x=>x.id!==snapshot.id);appState.history.push(snapshot);appState.history=appState.history.slice(-30);persist();
    modalView='review';renderReview(attempt);
  }
  function renderReview(record){
    const body=$('#s98-body');if(!body||!loadedExam||!record)return;
    const score=scoreAnswers(loadedExam.questions,record.answers||{});
    body.innerHTML=`<div class="s98-review-view"><section class="s98-result-hero"><span class="s98-eyebrow">ATTEMPT COMPLETE</span><h2>${score.correct}<span>/40</span></h2><p>${Math.round(score.correct/40*100)}% raw accuracy · This is not an IELTS band score.</p><div class="s98-section-scores">${score.sectionScores.map((x,i)=>`<div><b>Part ${i+1}</b><strong>${x}/10</strong></div>`).join('')}</div></section>
      <div class="s98-review-toolbar"><h3>Answer review · 40 questions</h3><button type="button" class="s98-btn outline" data-s98-action="back-library">Back to test library</button></div>
      <div class="s98-review-list">${loadedExam.questions.map(q=>{const chosen=record.answers?.[String(q.no)],ok=Number(chosen)===q.answer;return `<article class="s98-review-item ${ok?'correct':'incorrect'}"><div class="s98-review-qhead"><b>Q${q.no} · ${esc(q.type)}</b><span>${chosen==null?'Not answered':ok?'Correct':'Incorrect'}</span></div><h4>${esc(q.prompt)}</h4><p><b>Correct answer:</b> ${esc(q.options[q.answer])}</p>${chosen==null?'':`<p><b>Your answer:</b> ${esc(q.options[chosen])}</p>`}<p>${esc(q.explanation)}</p>${q.evidence?`<blockquote>${esc(q.evidence)}</blockquote>`:''}</article>`;}).join('')}</div>
      <div class="s98-exam-footer"><button type="button" class="s98-btn primary" data-s98-action="back-library">Return to Listening Mock Lab</button></div>
      <p class="s98-disclaimer">Correct answers and explanations are sourced from the original IELTS Boost practice bank. The score is descriptive raw accuracy only; no official band estimate is inferred.</p></div>`;
  }
  async function reviewHistory(id){
    const row=appState.history.find(x=>x.id===id);if(!row)return;
    const record={...clone(row),submittedAt:Number(row.submittedAt)||now()};
    const body=$('#s98-body');if(body)body.innerHTML='<p class="s98-loading" role="status">Review ma’lumotlari yuklanmoqda…</p>';
    try{await loadAttempt(record);modalView='review';reviewRecord=record;renderReview(record);}
    catch(error){toast(error.message||'Review load error');renderLibrary();}
  }
  function changeVoice(role,value){
    const other=role==='female'?'male':'female';
    appState.preferences[role==='female'?'femaleVoiceURI':'maleVoiceURI']=String(value||'');
    if(appState.preferences.femaleVoiceURI&&appState.preferences.femaleVoiceURI===appState.preferences.maleVoiceURI){toast('Female va Male role uchun ikkita boshqa voice tanla.');appState.preferences[role==='female'?'femaleVoiceURI':'maleVoiceURI']='';}
    persist();renderLibrary();
  }
  function previewVoice(role){
    const assigned=assignedVoices(),voice=role==='female'?assigned.female:assigned.male;
    if(!voice||!global.speechSynthesis||!global.SpeechSynthesisUtterance){toast('Native preview bu brauzerda mavjud emas.');return;}
    try{
      global.speechSynthesis.cancel();const text=role==='female'?'Hello. I will be the female speaker in this Listening practice conversation. Please listen to the voice and accent.':'Hello. I will be the male speaker in this Listening practice conversation. Please listen to the voice and accent.';
      const u=new global.SpeechSynthesisUtterance(text);u.voice=voice;u.lang=voice.lang||'en-GB';u.rate=0.95;u.pitch=1;global.speechSynthesis.speak(u);
    }catch(error){toast(`Voice preview error: ${error.message||error}`);}
  }
  function close(){
    stopPlayback();if(timerInterval){global.clearInterval(timerInterval);timerInterval=null;}
    if(overlay)overlay.hidden=true;
    if(lastFocus?.focus)lastFocus.focus();
  }
  function onClick(event){
    const target=event.target.closest?.('[data-s98-open],[data-s98-action],[data-s98-start],[data-s98-resume],[data-s98-review],[data-s98-nav],[data-s98-flag],[data-s98-section],[data-s98-preview]');if(!target)return;
    if(target.hasAttribute('data-s98-open')){event.preventDefault();open();return;}
    if(!overlay||overlay.hidden)return;
    if(target.dataset.s98Preview){previewVoice(target.dataset.s98Preview);return;}
    if(target.dataset.s98Start){startTest(target.dataset.s98Start);return;}
    if(target.hasAttribute('data-s98-resume')){resumeAttempt();return;}
    if(target.dataset.s98Review){reviewHistory(target.dataset.s98Review);return;}
    if(target.dataset.s98Nav){setActiveQuestion(Number(target.dataset.s98Nav));return;}
    if(target.dataset.s98Flag){const n=Number(target.dataset.s98Flag),attempt=appState.activeAttempt;attempt.flags=attempt.flags.includes(n)?attempt.flags.filter(x=>x!==n):attempt.flags.concat(n);persist();renderExam();$(`[data-s98-flag="${n}"]`,overlay)?.focus();return;}
    if(target.dataset.s98Section!=null){const index=Number(target.dataset.s98Section);if(index>=0&&index<4){appState.activeAttempt.currentSection=index;appState.activeAttempt.activeQuestion=index*10+1;persist();renderExam();}return;}
    const action=target.dataset.s98Action;
    if(action==='close'){close();return;}
    if(action==='play-section'){playSection(Number(target.dataset.section));return;}
    if(action==='finish'){submitAttempt(false);return;}
    if(action==='back-library'){stopPlayback();if(timerInterval){global.clearInterval(timerInterval);timerInterval=null;}renderLibrary();return;}
    if(action==='refresh-voices'){refreshVoices();renderLibrary();toast(`${englishVoices().length} ta inglizcha voice aniqlandi.`);return;}
    if(action==='swap-voices'){
      const f=appState.preferences.femaleVoiceURI;appState.preferences.femaleVoiceURI=appState.preferences.maleVoiceURI;appState.preferences.maleVoiceURI=f;persist();renderLibrary();return;
    }
    if(action==='retry-library'){manifestPromise=null;loadManifest().then(renderLibrary).catch(error=>toast(error.message));return;}
  }
  function onChange(event){
    const target=event.target;
    if(target.matches?.('[data-s98-voice]')){changeVoice(target.dataset.s98Voice,target.value);return;}
    if(target.matches?.('[data-s98-engine]')){appState.preferences.engine=['auto','native','bundled'].includes(target.value)?target.value:'auto';persist();renderLibrary();return;}
    if(target.matches?.('[data-s98-answer]')){
      const no=Number(target.dataset.s98Answer),answer=Number(target.value);if(no>=1&&no<=40&&answer>=0&&answer<=3){appState.activeAttempt.answers[String(no)]=answer;persist();const active=appState.activeAttempt.activeQuestion;renderExam();$(`[data-s98-nav="${active}"]`,overlay)?.focus();}
    }
  }
  function onKeydown(event){
    if(!overlay||overlay.hidden)return;
    if(event.key==='Escape'){event.preventDefault();close();return;}
    if(event.key==='Tab'){
      const nodes=$$('button:not([disabled]),select:not([disabled]),input:not([disabled])',overlay).filter(x=>x.offsetParent!==null);
      if(!nodes.length)return;const first=nodes[0],last=nodes[nodes.length-1];
      if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus();}
      else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}
    }
  }
  function onVisibility(){if(document.hidden){persist();if(playback){stopPlayback();toast('Sahifa yashiringani uchun audio to‘xtatildi. Boshlangan section qayta tinglanmaydi.');}}}
  function bootObserver(){core=getCore();const host=$('#app');if(host&&global.MutationObserver){observer=new global.MutationObserver(()=>mountLauncher());observer.observe(host,{childList:true,subtree:true});}mountLauncher();}
  document.addEventListener('click',onClick);
  document.addEventListener('change',onChange);
  document.addEventListener('keydown',onKeydown,true);
  document.addEventListener('visibilitychange',onVisibility);
  global.addEventListener('pagehide',()=>{persist();stopPlayback();});
  if(global.speechSynthesis){global.speechSynthesis.addEventListener?.('voiceschanged',refreshVoices);}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',bootObserver,{once:true});else bootObserver();
  if(global.setTimeout)global.setTimeout(()=>{if(global.speechSynthesis)refreshVoices();},250);
})(window, document);
