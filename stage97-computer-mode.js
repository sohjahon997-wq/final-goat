/* IELTS Boost · Stage 97 · IELTS on Computer practice interface
 * Local-first simulation shell. It deliberately contains no publisher test questions.
 */
(function (global, document) {
  'use strict';
  const VERSION = '97.0.0-computer-mode';
  const STORAGE_KEY = 'stage97Computer';
  const QUESTION_COUNT = 40;
  const TOTAL_READING_MS = 60 * 60 * 1000;
  const DEFAULT_WRITING_MS = { task1: 20 * 60 * 1000, task2: 40 * 60 * 1000, full: 60 * 60 * 1000 };
  const HIGHLIGHT_TYPES = [
    { id: 'idea', label: 'Main idea', color: 'yellow', title: 'Asosiy g‘oya' },
    { id: 'example', label: 'Example', color: 'blue', title: 'Misol' },
    { id: 'evidence', label: 'Evidence', color: 'green', title: 'Dalil' },
    { id: 'contrast', label: 'Contrast', color: 'pink', title: 'Qarama-qarshilik' }
  ];
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
  const clone = value => JSON.parse(JSON.stringify(value));

  function countWords(text) {
    const matches = String(text || '').match(/[\p{L}\p{N}]+(?:['’‘\-][\p{L}\p{N}]+)*/gu);
    return matches ? matches.length : 0;
  }
  function formatTime(milliseconds) {
    const seconds = Math.max(0, Math.ceil(Number(milliseconds || 0) / 1000));
    const totalMinutes = Math.floor(seconds / 60);
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;
    const remainder = seconds % 60;
    return totalMinutes < 100 ? `${String(totalMinutes).padStart(2, '0')}:${String(remainder).padStart(2, '0')}` : `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(remainder).padStart(2, '0')}`;
  }
  function emptyQuestion() { return { prompt: '', answer: '', flagged: false, passage: 1, type: 'short-answer' }; }
  function emptyTimer() { return { status: 'idle', startedAt: null, endsAt: null, pausedMs: 0, elapsedBeforeMs: 0, alerted: [] }; }
  function freshState() {
    return {
      version: 1,
      reading: {
        activePassage: 1,
        activeQuestion: 1,
        passages: ['', '', ''],
        questions: Array.from({ length: QUESTION_COUNT }, emptyQuestion),
        highlights: [[], [], []],
        notes: ['', '', ''],
        textSize: 1,
        timer: emptyTimer(),
        submittedAt: null
      },
      writing: {
        activeTask: 'task1',
        prompts: { task1: '', task2: '' },
        drafts: { task1: '', task2: '' },
        timer: emptyTimer(),
        timerMode: 'full',
        submittedAt: null
      },
      lastOpened: null
    };
  }
  function normaliseQuestion(value) {
    const q = value && typeof value === 'object' ? value : {};
    return {
      prompt: String(q.prompt || ''),
      answer: String(q.answer || ''),
      flagged: !!q.flagged,
      passage: Math.min(3, Math.max(1, Number(q.passage) || 1)),
      type: ['short-answer', 'multiple-choice', 'true-false-ng', 'matching', 'completion', 'other'].includes(q.type) ? q.type : 'short-answer'
    };
  }
  function normaliseTimer(value) {
    const t = value && typeof value === 'object' ? value : {};
    return {
      status: ['idle', 'running', 'paused', 'finished'].includes(t.status) ? t.status : 'idle',
      startedAt: Number.isFinite(Number(t.startedAt)) && t.startedAt ? Number(t.startedAt) : null,
      endsAt: Number.isFinite(Number(t.endsAt)) && t.endsAt ? Number(t.endsAt) : null,
      pausedMs: Math.max(0, Number(t.pausedMs) || 0),
      elapsedBeforeMs: Math.max(0, Number(t.elapsedBeforeMs) || 0),
      alerted: Array.isArray(t.alerted) ? t.alerted.map(Number).filter(x => [20, 40].includes(x)) : []
    };
  }
  function normaliseHighlights(value, textLength) {
    if (!Array.isArray(value)) return [];
    return value.map(h => ({ start: Math.max(0, Math.floor(Number(h.start) || 0)), end: Math.min(textLength, Math.floor(Number(h.end) || 0)), type: HIGHLIGHT_TYPES.some(t => t.id === h.type) ? h.type : 'idea' }))
      .filter(h => h.end > h.start && h.start < textLength)
      .sort((a, b) => a.start - b.start || a.end - b.end);
  }
  function normaliseState(value) {
    const base = freshState();
    if (!value || typeof value !== 'object') return base;
    const r = value.reading && typeof value.reading === 'object' ? value.reading : {};
    const w = value.writing && typeof value.writing === 'object' ? value.writing : {};
    base.reading.activePassage = Math.min(3, Math.max(1, Number(r.activePassage) || 1));
    base.reading.activeQuestion = Math.min(QUESTION_COUNT, Math.max(1, Number(r.activeQuestion) || 1));
    base.reading.passages = Array.isArray(r.passages) ? [0, 1, 2].map(i => String(r.passages[i] || '')) : base.reading.passages;
    base.reading.questions = Array.from({ length: QUESTION_COUNT }, (_, i) => normaliseQuestion(Array.isArray(r.questions) ? r.questions[i] : null));
    base.reading.highlights = [0, 1, 2].map(i => normaliseHighlights(Array.isArray(r.highlights) ? r.highlights[i] : [], base.reading.passages[i].length));
    base.reading.notes = Array.isArray(r.notes) ? [0, 1, 2].map(i => String(r.notes[i] || '')) : base.reading.notes;
    base.reading.textSize = Math.min(1.35, Math.max(0.85, Number(r.textSize) || 1));
    base.reading.timer = normaliseTimer(r.timer);
    base.reading.submittedAt = Number(r.submittedAt) || null;
    base.writing.activeTask = w.activeTask === 'task2' ? 'task2' : 'task1';
    base.writing.prompts = { task1: String(w.prompts?.task1 || ''), task2: String(w.prompts?.task2 || '') };
    base.writing.drafts = { task1: String(w.drafts?.task1 || ''), task2: String(w.drafts?.task2 || '') };
    base.writing.timer = normaliseTimer(w.timer);
    base.writing.timerMode = ['task1', 'task2', 'full'].includes(w.timerMode) ? w.timerMode : 'full';
    base.writing.submittedAt = Number(w.submittedAt) || null;
    base.lastOpened = ['reading', 'writing'].includes(value.lastOpened) ? value.lastOpened : null;
    return base;
  }
  function questionStatus(question) {
    return question.answer.trim() ? 'answered' : 'unanswered';
  }
  function renderHighlightedText(text, highlights) {
    const raw = String(text || '');
    const sorted = normaliseHighlights(highlights, raw.length);
    const pieces = [];
    let cursor = 0;
    for (const mark of sorted) {
      if (mark.start < cursor) continue;
      pieces.push(esc(raw.slice(cursor, mark.start)));
      pieces.push(`<mark class="s97-mark s97-mark-${mark.type}" data-s97-mark="${mark.type}">${esc(raw.slice(mark.start, mark.end))}</mark>`);
      cursor = mark.end;
    }
    pieces.push(esc(raw.slice(cursor)));
    return pieces.join('');
  }

  const api = {
    version: VERSION,
    countWords,
    formatTime,
    normaliseState,
    questionStatus,
    renderHighlightedText,
    highlightTypes: HIGHLIGHT_TYPES.map(item => ({ ...item })),
    getState: () => clone(appState || freshState()),
    open: mode => openMode(mode),
    close: () => closeMode()
  };
  global.IELTSBoostStage97ComputerMode = api;

  let core = null;
  let appState = null;
  let activeMode = 'reading';
  let view = 'exam';
  let mobilePane = 'text';
  let selectedHighlight = 'idea';
  let activeInterval = null;
  let persistTimeout = null;
  let observer = null;
  let focusBeforeOpen = null;
  let writingVisualUrl = null;
  let ambientContext = null;
  let ambientTimer = null;
  let ambientOn = false;
  let toastTimer = null;

  function getCore() { return global.__IELTS_BOOST_CORE__ || null; }
  function readState() {
    core = getCore();
    if (!core) return freshState();
    const snapshot = core.getStateSnapshot?.() || {};
    return normaliseState(snapshot[STORAGE_KEY]);
  }
  function persistNow() {
    if (persistTimeout) { clearTimeout(persistTimeout); persistTimeout = null; }
    if (!core) core = getCore();
    if (!core || !appState) return false;
    try {
      core.updateState(state => { state[STORAGE_KEY] = clone(appState); }, false);
      const saved = $('[data-s97-save-state]'); if (saved) saved.textContent = 'Saved on this device';
      return true;
    } catch (error) {
      console.warn('[Stage 97] Progress save failed:', error);
      showToast('Saqlash vaqtincha bajarilmadi. Backup/export’dan foydalaning.');
      return false;
    }
  }
  function schedulePersist() {
    if (persistTimeout) clearTimeout(persistTimeout);
    persistTimeout = setTimeout(persistNow, 300);
  }
  function ensureModal() { return $('#s97-computer-modal'); }
  function showToast(message) {
    const host = $('#s97-toast');
    if (!host) return;
    host.textContent = message;
    host.hidden = false;
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { host.hidden = true; }, 4200);
  }
  function launcherMarkup() {
    const state = readState();
    const readCount = state.reading.questions.filter(q => q.answer.trim()).length;
    const writingCount = countWords(state.writing.drafts.task1) + countWords(state.writing.drafts.task2);
    return `<section class="card s97-launch-card" aria-labelledby="s97-launch-title">
      <div class="s97-launch-copy"><div class="eyebrow">STAGE 97 · IELTS ON COMPUTER</div><h2 id="s97-launch-title">Computer Exam Simulator</h2>
      <p>Reading’ni split-screen rejimida va Writing’ni imtihon muharririda mashq qiling. Javoblar, belgilar va insholar qurilmangizda saqlanadi.</p>
      <div class="s97-launch-stats"><span><b>${readCount}/40</b> Reading javoblari</span><span><b>${writingCount}</b> Writing so‘zlari</span></div></div>
      <div class="s97-launch-actions"><button type="button" class="btn primary" data-s97-open="reading">Open Reading Computer Mode →</button><button type="button" class="btn outline" data-s97-open="writing">Open Writing Computer Mode →</button></div>
      <p class="s97-disclaimer">Interface practice only · Official IELTS question papers are not bundled. Use your own permitted source material.</p>
    </section>`;
  }
  function mountLauncher() {
    const host = $('#app');
    if (!host || !core) core = getCore();
    if (!host || !core || core.getPage?.() !== 'mock' || $('#s97-launch-card', host)) return;
    const template = document.createElement('template');
    template.innerHTML = launcherMarkup().trim();
    const section = template.content.firstElementChild;
    section.id = 's97-launch-card';
    const miniCheckpoint = $('.grid.two', host);
    if (miniCheckpoint) miniCheckpoint.insertAdjacentElement('beforebegin', section);
    else host.insertAdjacentElement('afterbegin', section);
  }

  function timerRemaining(timer) {
    if (timer.status === 'running' && timer.endsAt) return Math.max(0, timer.endsAt - Date.now());
    if (timer.status === 'paused') return Math.max(0, timer.pausedMs);
    return 0;
  }
  function timerElapsed(timer) {
    if (!timer.startedAt) return Math.max(0, timer.elapsedBeforeMs);
    if (timer.status === 'running') return Math.max(0, timer.elapsedBeforeMs + Date.now() - timer.startedAt);
    if (timer.status === 'paused' || timer.status === 'finished') return Math.max(0, timer.elapsedBeforeMs);
    return 0;
  }
  function timerMarkup(timer, kind) {
    const status = timer.status;
    const label = status === 'running' ? 'RUNNING' : status === 'paused' ? 'PAUSED' : status === 'finished' ? 'TIME COMPLETE' : 'READY';
    const initialMs = kind === 'reading' ? TOTAL_READING_MS : DEFAULT_WRITING_MS[appState?.writing?.timerMode || 'full'];
    const displayMs = status === 'idle' ? initialMs : timerRemaining(timer);
    return `<div class="s97-timer ${status === 'running' ? 'is-running' : ''}" data-s97-timer="${kind}">
      <span class="s97-timer-label">${label}</span><strong data-s97-time>${formatTime(displayMs)}</strong>
      <span class="s97-timer-help">${kind === 'reading' ? '60:00 · 3 passages' : '20 / 40 / 60 min'}</span>
      <div class="s97-timer-controls">${status === 'running' ? `<button type="button" data-s97-action="pause-${kind}">Pause</button>` : status === 'paused' ? `<button type="button" data-s97-action="resume-${kind}">Resume</button>` : `<button type="button" data-s97-action="start-${kind}">${status === 'finished' ? 'Restart' : 'Start timer'}</button>`}<button type="button" data-s97-action="reset-${kind}">Reset</button></div>
    </div>`;
  }
  function questionNavigatorMarkup() {
    return `<div class="s97-question-nav-wrap"><div class="s97-question-nav-head"><div><b>Question navigator</b><small>40 questions · click a number to move</small></div><div class="s97-question-legend"><span class="answered-dot"></span>Answered <span class="flagged-dot"></span>Flagged</div></div><div class="s97-question-nav" role="group" aria-label="Reading question navigator">${appState.reading.questions.map((q, i) => {
      const status = questionStatus(q);
      return `<button type="button" class="s97-qnav ${status} ${q.flagged ? 'flagged' : ''} ${appState.reading.activeQuestion === i + 1 ? 'active' : ''}" data-s97-question="${i + 1}" data-flagged="${q.flagged ? 'true' : 'false'}" aria-label="Question ${i + 1}, ${status}${q.flagged ? ', flagged for review' : ''}" aria-current="${appState.reading.activeQuestion === i + 1 ? 'true' : 'false'}">${i + 1}${q.flagged ? '<span class="s97-qflag">⚑</span>' : ''}</button>`;
    }).join('')}</div><div class="s97-nav-progress"><span>${appState.reading.questions.filter(q => q.answer.trim()).length} answered</span><span>${appState.reading.questions.filter(q => q.flagged).length} flagged</span><span>${appState.reading.questions.filter(q => !q.answer.trim()).length} unanswered</span></div></div>`;
  }
  function readingQuestionMarkup() {
    const reading = appState.reading;
    const index = reading.activeQuestion - 1;
    const question = reading.questions[index];
    return `<div class="s97-question-card">
      <div class="s97-question-kicker"><span>QUESTION ${reading.activeQuestion} / 40</span><span>Passage ${question.passage}</span></div>
      <label class="s97-field-label" for="s97-question-prompt">Question text</label>
      <textarea id="s97-question-prompt" class="s97-question-prompt" rows="4" data-s97-question-field="prompt" placeholder="Paste or type this question from your own source copy…">${esc(question.prompt)}</textarea>
      <div class="s97-question-answer"><label class="s97-field-label" for="s97-question-answer">Your answer</label><textarea id="s97-question-answer" rows="2" data-s97-question-field="answer" placeholder="Enter your answer…">${esc(question.answer)}</textarea></div>
      <div class="s97-question-meta"><label>Question type <select data-s97-question-field="type"><option value="short-answer" ${question.type === 'short-answer' ? 'selected' : ''}>Short answer / completion</option><option value="multiple-choice" ${question.type === 'multiple-choice' ? 'selected' : ''}>Multiple choice</option><option value="true-false-ng" ${question.type === 'true-false-ng' ? 'selected' : ''}>True / False / Not Given</option><option value="matching" ${question.type === 'matching' ? 'selected' : ''}>Matching</option><option value="completion" ${question.type === 'completion' ? 'selected' : ''}>Sentence / note completion</option><option value="other" ${question.type === 'other' ? 'selected' : ''}>Other</option></select></label>
      <label>Passage <select data-s97-question-field="passage"><option value="1" ${question.passage === 1 ? 'selected' : ''}>Passage 1</option><option value="2" ${question.passage === 2 ? 'selected' : ''}>Passage 2</option><option value="3" ${question.passage === 3 ? 'selected' : ''}>Passage 3</option></select></label></div>
      <div class="s97-question-actions"><button type="button" class="btn outline" data-s97-action="toggle-flag">${question.flagged ? '⚑ Remove flag' : '⚐ Flag for review'}</button><div class="s97-question-step"><button type="button" data-s97-action="prev-question" ${reading.activeQuestion === 1 ? 'disabled' : ''}>← Previous</button><button type="button" data-s97-action="next-question" ${reading.activeQuestion === QUESTION_COUNT ? 'disabled' : ''}>Next →</button></div></div>
    </div>`;
  }
  function passageMarkup() {
    const r = appState.reading;
    const index = r.activePassage - 1;
    const text = r.passages[index];
    const marks = r.highlights[index];
    return `<section class="s97-pane s97-passage-pane ${mobilePane === 'text' ? 'mobile-active' : ''}" aria-label="Reading passage ${r.activePassage}">
      <div class="s97-pane-head"><div><span class="s97-eyebrow">READING PASSAGE ${r.activePassage}</span><h2>Passage ${r.activePassage}</h2></div><div class="s97-pane-tools"><button type="button" data-s97-action="text-smaller" aria-label="Decrease passage text size">A−</button><button type="button" data-s97-action="text-larger" aria-label="Increase passage text size">A+</button><button type="button" data-s97-action="setup-reading">Edit content</button></div></div>
      <div class="s97-highlight-toolbar" aria-label="Highlight tools">${HIGHLIGHT_TYPES.map(t => `<button type="button" class="s97-highlight-btn ${selectedHighlight === t.id ? 'active' : ''} s97-highlight-${t.id}" data-s97-highlight="${t.id}" title="${t.title}">${t.title}</button>`).join('')}<button type="button" class="s97-highlight-apply" data-s97-action="apply-highlight">Highlight selection</button></div>
      <div class="s97-passage-scroll"><div id="s97-passage-text" class="s97-passage-text" style="font-size:${r.textSize}em">${text ? renderHighlightedText(text, marks) : '<span class="s97-empty-text">No passage added yet. Open <b>Edit content</b> and paste a passage from your own permitted material.</span>'}</div></div>
      <div class="s97-notes-wrap"><label class="s97-field-label" for="s97-passage-notes">Notes for Passage ${r.activePassage}</label><textarea id="s97-passage-notes" rows="3" data-s97-notes placeholder="Write keywords, paragraph map or evidence notes…">${esc(r.notes[index])}</textarea></div>
    </section>`;
  }
  function readingMarkup() {
    const r = appState.reading;
    const timer = normaliseTimer(r.timer);
    if (timer.status === 'running' && timer.endsAt && timer.endsAt <= Date.now()) {
      timer.status = 'finished'; timer.endsAt = null; timer.pausedMs = 0; r.timer = timer; schedulePersist();
    }
    const ready = r.passages.some(x => x.trim()) || r.questions.some(q => q.prompt.trim());
    return `<div class="s97-exam-shell s97-reading-shell">
      <header class="s97-exam-header"><div class="s97-exam-brand"><span class="s97-brand-mark">IB</span><div><b>IELTS BOOST</b><small>COMPUTER MODE · READING</small></div></div><div class="s97-header-center"><span class="s97-live-chip"><i></i> PRACTICE SIMULATION</span>${timerMarkup(timer, 'reading')}</div><div class="s97-header-actions"><button type="button" class="btn outline" data-s97-action="setup-reading">Setup / content</button><button type="button" class="btn outline" data-s97-action="export-reading">Export answers</button><button type="button" class="btn primary" data-s97-action="finish-reading">Finish</button><button type="button" class="s97-close" data-s97-action="close" aria-label="Close Computer Mode">×</button></div></header>
      <div class="s97-reading-meta"><div class="s97-passage-tabs" role="tablist" aria-label="Reading passage">${[1, 2, 3].map(n => `<button type="button" role="tab" aria-selected="${r.activePassage === n}" class="${r.activePassage === n ? 'active' : ''}" data-s97-passage="${n}">Passage ${n}<small>${r.passages[n - 1].trim() ? 'Content added' : 'Not added'}</small></button>`).join('')}</div><div class="s97-timing-guide"><b>60 minutes total</b><span>20 min · Passage 1</span><span>20 min · Passage 2</span><span>20 min · Passage 3</span></div></div>
      <div class="s97-mobile-pane-tabs"><button type="button" class="${mobilePane === 'text' ? 'active' : ''}" data-s97-mobile-pane="text">Passage</button><button type="button" class="${mobilePane === 'questions' ? 'active' : ''}" data-s97-mobile-pane="questions">Questions</button></div>
      <div class="s97-reading-workspace">${passageMarkup()}<section class="s97-pane s97-questions-pane ${mobilePane === 'questions' ? 'mobile-active' : ''}" aria-label="Reading questions"><div class="s97-pane-head"><div><span class="s97-eyebrow">ANSWER SHEET</span><h2>Questions 1–40</h2></div><button type="button" class="s97-edit-question" data-s97-action="setup-reading">Edit question text</button></div>${readingQuestionMarkup()}<div class="s97-next-hint">Your answer is saved locally as you work. Use <b>Flag for review</b> to return to uncertain questions.</div></section></div>
      ${questionNavigatorMarkup()}
      <footer class="s97-exam-footer"><span>${ready ? 'Use your own source paper; no publisher test content is embedded.' : 'Start by adding your passage and question text.'}</span><span>Stage 97 · Internal practice interface · not an official IELTS exam</span></footer>
    </div>`;
  }
  function writingMarkup() {
    const w = appState.writing;
    const task = w.activeTask;
    const timer = normaliseTimer(w.timer);
    if (timer.status === 'running' && timer.endsAt && timer.endsAt <= Date.now()) {
      timer.status = 'finished'; timer.endsAt = null; timer.pausedMs = 0; w.timer = timer; schedulePersist();
    }
    const target = task === 'task1' ? 150 : 250;
    const wordCount = countWords(w.drafts[task]);
    const percent = Math.min(100, Math.round(wordCount / target * 100));
    const status = wordCount >= target ? 'Minimum reached' : `${target - wordCount} words to minimum`;
    return `<div class="s97-exam-shell s97-writing-shell">
      <header class="s97-exam-header"><div class="s97-exam-brand"><span class="s97-brand-mark">IB</span><div><b>IELTS BOOST</b><small>COMPUTER MODE · WRITING</small></div></div><div class="s97-header-center">${timerMarkup(timer, 'writing')}</div><div class="s97-header-actions"><button type="button" class="btn outline" data-s97-action="setup-writing">Add prompt</button><button type="button" class="btn outline" data-s97-action="export-writing">Export writing</button><button type="button" class="btn primary" data-s97-action="finish-writing">Finish</button><button type="button" class="s97-close" data-s97-action="close" aria-label="Close Computer Mode">×</button></div></header>
      <div class="s97-writing-toolbar"><div class="s97-task-tabs" role="tablist" aria-label="Writing task"><button type="button" role="tab" aria-selected="${task === 'task1'}" class="${task === 'task1' ? 'active' : ''}" data-s97-task="task1">Task 1 <small>150+ words · 20 min</small></button><button type="button" role="tab" aria-selected="${task === 'task2'}" class="${task === 'task2' ? 'active' : ''}" data-s97-task="task2">Task 2 <small>250+ words · 40 min</small></button></div>
        <div class="s97-writing-timer-presets"><span>Timer preset:</span><button type="button" data-s97-writing-preset="task1">20 min</button><button type="button" data-s97-writing-preset="task2">40 min</button><button type="button" data-s97-writing-preset="full">60 min</button></div></div>
      <div class="s97-writing-workspace"><section class="s97-writing-source"><div class="s97-pane-head"><div><span class="s97-eyebrow">TASK INSTRUCTIONS</span><h2>${task === 'task1' ? 'Academic Writing Task 1' : 'Academic Writing Task 2'}</h2></div><button type="button" data-s97-action="setup-writing">Edit prompt</button></div>
        <div class="s97-prompt-box">${w.prompts[task].trim() ? `<div class="s97-user-prompt">${esc(w.prompts[task]).replace(/\n/g, '<br>')}</div>` : `<div class="s97-empty-text">No prompt added. Click <b>Add prompt</b> and paste the question from your own permitted source.</div>`}</div>
        ${task === 'task1' ? `<div class="s97-visual-upload"><label for="s97-task1-visual">Attach your own chart / map image (local preview only)</label><input type="file" id="s97-task1-visual" accept="image/*"><div id="s97-visual-preview">${writingVisualUrl ? `<img src="${writingVisualUrl}" alt="User-provided Task 1 visual">` : '<span>No visual attached</span>'}</div></div>` : '<div class="s97-task2-guide"><b>Remember</b><ul><li>Address every part of the question.</li><li>State and maintain a clear position.</li><li>Develop ideas with relevant explanation and examples.</li></ul></div>'}
      </section><section class="s97-writing-editor"><div class="s97-editor-head"><div><span class="s97-eyebrow">YOUR RESPONSE</span><h2>${task === 'task1' ? 'Write your report' : 'Write your essay'}</h2></div><div class="s97-word-count ${wordCount >= target ? 'met' : ''}"><strong data-s97-word-count>${wordCount}</strong><span>/ ${target} words minimum</span></div></div>
        <div class="s97-word-progress"><i style="width:${percent}%"></i></div><div class="s97-word-status" data-s97-word-status>${status} · word count is a guide, not a band score</div>
        <textarea id="s97-writing-draft" class="s97-writing-draft" data-s97-writing-draft="${task}" spellcheck="false" autocorrect="off" autocomplete="off" autocapitalize="off" data-gramm="false" data-enable-grammarly="false" placeholder="Start writing your complete ${task === 'task1' ? 'report' : 'essay'} here…">${esc(w.drafts[task])}</textarea>
        <div class="s97-editor-footer"><span>Auto-save enabled · spellcheck OFF · Ctrl/Cmd+C, V and Z work normally</span><span data-s97-save-state>Saved on this device</span></div>
        <div class="s97-editor-actions"><button type="button" class="btn primary" data-s97-action="save-writing-draft">Save draft</button><button type="button" class="btn outline" data-s97-action="export-writing">Export response</button><label class="s97-ambient-toggle"><input type="checkbox" data-s97-ambient ${ambientOn ? 'checked' : ''}> Synthetic keyboard ambience <small>optional · OFF by default</small></label></div>
      </section></div>
      <footer class="s97-exam-footer"><span>Task 1 minimum: 150 words · Task 2 minimum: 250 words · Task 2 carries greater weight.</span><span>Writing is saved locally; this interface does not assign an official IELTS band.</span></footer>
    </div>`;
  }
  function setupReadingMarkup() {
    const r = appState.reading;
    return `<div class="s97-setup-shell"><header class="s97-exam-header"><div class="s97-exam-brand"><span class="s97-brand-mark">IB</span><div><b>READING SETUP</b><small>YOUR OWN SOURCE MATERIAL</small></div></div><button type="button" class="s97-close" data-s97-action="back-reading" aria-label="Back to Reading">×</button></header><div class="s97-setup-content"><div class="s97-setup-intro"><span class="s97-eyebrow">PERSONAL CONTENT IMPORT</span><h1>Prepare your Reading screen</h1><p>Passage va savol matnlarini o‘zingizdagi qonuniy manbadan kiriting. Platforma publisher testlari yoki audio matnlarini bu ZIP’ga qo‘shmaydi. Har bir savol va javob alohida saqlanadi.</p></div>
      <div class="s97-setup-grid">${[1, 2, 3].map(n => `<label class="s97-setup-card"><b>Passage ${n}</b><textarea rows="10" data-s97-setup-passage="${n}" placeholder="Paste Passage ${n} text…">${esc(r.passages[n - 1])}</textarea><small>${r.passages[n - 1].length.toLocaleString()} characters saved</small></label>`).join('')}</div>
      <section class="s97-setup-questions"><div class="s97-between"><div><h2>Questions 1–40</h2><p>Each question can have its own prompt, passage link and answer type.</p></div><span class="s97-count-badge">40 slots</span></div>
      <div class="s97-question-setup-grid">${r.questions.map((q, i) => `<details class="s97-question-setup" ${i < 2 ? 'open' : ''}><summary><b>Question ${i + 1}</b><span>${q.prompt.trim() ? 'Prompt added' : 'Empty prompt'}</span></summary><label>Prompt<textarea rows="3" data-s97-setup-question="${i + 1}" placeholder="Question text and options…">${esc(q.prompt)}</textarea></label><div class="s97-setup-question-meta"><label>Passage<select data-s97-setup-passage-link="${i + 1}"><option value="1" ${q.passage === 1 ? 'selected' : ''}>1</option><option value="2" ${q.passage === 2 ? 'selected' : ''}>2</option><option value="3" ${q.passage === 3 ? 'selected' : ''}>3</option></select></label><label>Question type<select data-s97-setup-type="${i + 1}"><option value="short-answer" ${q.type === 'short-answer' ? 'selected' : ''}>Short answer</option><option value="multiple-choice" ${q.type === 'multiple-choice' ? 'selected' : ''}>Multiple choice</option><option value="true-false-ng" ${q.type === 'true-false-ng' ? 'selected' : ''}>True / False / Not Given</option><option value="matching" ${q.type === 'matching' ? 'selected' : ''}>Matching</option><option value="completion" ${q.type === 'completion' ? 'selected' : ''}>Completion</option><option value="other" ${q.type === 'other' ? 'selected' : ''}>Other</option></select></label></div></details>`).join('')}</div></section>
      <div class="s97-setup-actions"><button type="button" class="btn primary" data-s97-action="save-reading-setup">Save setup & open exam</button><button type="button" class="btn outline" data-s97-action="back-reading">Cancel</button></div></div></div>`;
  }
  function setupWritingMarkup() {
    const w = appState.writing;
    return `<div class="s97-setup-shell"><header class="s97-exam-header"><div class="s97-exam-brand"><span class="s97-brand-mark">IB</span><div><b>WRITING SETUP</b><small>YOUR OWN SOURCE PROMPTS</small></div></div><button type="button" class="s97-close" data-s97-action="back-writing" aria-label="Back to Writing">×</button></header><div class="s97-setup-content"><div class="s97-setup-intro"><span class="s97-eyebrow">PERSONAL CONTENT IMPORT</span><h1>Add Writing prompts</h1><p>O‘zingizdagi manbadan savol matnini kiriting. Task 1 diagrammasi yoki jadvalini imtihon oynasida alohida rasm sifatida biriktirishingiz mumkin.</p></div>
      <div class="s97-writing-prompts"><label class="s97-setup-card"><b>Academic Task 1 prompt</b><textarea rows="7" data-s97-writing-prompt="task1" placeholder="Paste the Task 1 instruction from your own source…">${esc(w.prompts.task1)}</textarea><small>Minimum response: 150 words · recommended time: 20 minutes</small></label><label class="s97-setup-card"><b>Academic Task 2 prompt</b><textarea rows="7" data-s97-writing-prompt="task2" placeholder="Paste the Task 2 question from your own source…">${esc(w.prompts.task2)}</textarea><small>Minimum response: 250 words · recommended time: 40 minutes</small></label></div>
      <div class="s97-setup-actions"><button type="button" class="btn primary" data-s97-action="save-writing-setup">Save prompts & open editor</button><button type="button" class="btn outline" data-s97-action="back-writing">Cancel</button></div></div></div>`;
  }
  function modalMarkup() {
    return `<div id="s97-computer-modal" class="s97-modal" role="dialog" aria-modal="true" aria-label="IELTS on Computer practice simulator" tabindex="-1"><div class="s97-modal-inner" id="s97-modal-inner">${view === 'setup' ? (activeMode === 'reading' ? setupReadingMarkup() : setupWritingMarkup()) : (activeMode === 'reading' ? readingMarkup() : writingMarkup())}</div></div><div id="s97-toast" class="s97-toast" role="status" aria-live="polite" hidden></div>`;
  }
  function openMode(mode) {
    core = getCore();
    if (!core) { showToast('Asosiy ilova hali yuklanmoqda.'); return false; }
    if (!$('#s97-computer-modal')) {
      appState = readState();
      focusBeforeOpen = document.activeElement;
      activeMode = mode === 'writing' ? 'writing' : 'reading';
      view = 'exam';
      appState.lastOpened = activeMode;
      persistNow();
      document.body.insertAdjacentHTML('beforeend', modalMarkup());
      document.body.classList.add('s97-modal-open');
      renderIntervalStart();
      ($('#s97-computer-modal .s97-close') || $('#s97-computer-modal button'))?.focus();
    } else {
      activeMode = mode === 'writing' ? 'writing' : 'reading'; view = 'exam'; renderModal();
    }
    return true;
  }
  function closeMode() {
    persistNow();
    stopAmbient();
    if (activeInterval) { clearInterval(activeInterval); activeInterval = null; }
    if (writingVisualUrl) { URL.revokeObjectURL(writingVisualUrl); writingVisualUrl = null; }
    $('#s97-computer-modal')?.remove();
    $('#s97-toast')?.remove();
    document.body.classList.remove('s97-modal-open');
    appState = null;
    if (focusBeforeOpen && typeof focusBeforeOpen.focus === 'function') focusBeforeOpen.focus();
  }
  function renderModal() {
    const modal = ensureModal();
    if (!modal) return;
    const oldScroll = modal.querySelector('.s97-reading-workspace, .s97-writing-workspace')?.scrollTop || 0;
    modal.innerHTML = `<div class="s97-modal-inner">${view === 'setup' ? (activeMode === 'reading' ? setupReadingMarkup() : setupWritingMarkup()) : (activeMode === 'reading' ? readingMarkup() : writingMarkup())}</div>`;
    const area = modal.querySelector('.s97-reading-workspace, .s97-writing-workspace');
    if (area) area.scrollTop = oldScroll;
    if (activeInterval) { clearInterval(activeInterval); activeInterval = null; }
    if (view === 'exam') renderIntervalStart();
  }
  function renderIntervalStart() {
    if (activeInterval) clearInterval(activeInterval);
    activeInterval = setInterval(tick, 1000);
    tick();
  }
  function tick() {
    if (!appState || view !== 'exam') return;
    const target = activeMode === 'reading' ? appState.reading.timer : appState.writing.timer;
    if (target.status === 'running' && target.endsAt) {
      const remaining = Math.max(0, target.endsAt - Date.now());
      const output = $(`[data-s97-timer="${activeMode}"] [data-s97-time]`);
      if (output) output.textContent = formatTime(remaining);
      if (remaining <= 0) {
        target.status = 'finished'; target.pausedMs = 0; target.endsAt = null; persistNow();
        showToast(activeMode === 'reading' ? '60-minute Reading timer finished.' : 'Writing timer finished. Save or export your response.');
        renderModal(); return;
      }
      if (activeMode === 'reading') {
        const elapsed = timerElapsed(target);
        for (const milestone of [20, 40]) {
          if (elapsed >= milestone * 60 * 1000 && !target.alerted.includes(milestone)) {
            target.alerted.push(milestone); schedulePersist();
            showToast(milestone === 20 ? '20 minutes passed. Consider moving to Passage 2.' : '40 minutes passed. Consider moving to Passage 3.');
          }
        }
      }
    }
  }
  function startTimer(timer, duration) {
    const now = Date.now();
    timer.status = 'running'; timer.startedAt = now; timer.endsAt = now + duration; timer.pausedMs = 0; timer.elapsedBeforeMs = 0;
    timer.alerted = [];
    schedulePersist(); renderModal();
  }
  function pauseTimer(timer) {
    if (timer.status !== 'running' || !timer.endsAt) return;
    timer.pausedMs = Math.max(0, timer.endsAt - Date.now());
    timer.elapsedBeforeMs = timerElapsed(timer);
    timer.status = 'paused'; timer.endsAt = null; timer.startedAt = null;
    schedulePersist(); renderModal();
  }
  function resumeTimer(timer) {
    if (timer.status !== 'paused') return;
    timer.startedAt = Date.now(); timer.endsAt = Date.now() + Math.max(0, timer.pausedMs); timer.pausedMs = 0; timer.status = 'running';
    schedulePersist(); renderModal();
  }
  function resetTimer(timer) { Object.assign(timer, emptyTimer()); schedulePersist(); renderModal(); }

  function characterOffset(root, node, offset) {
    const range = document.createRange();
    range.selectNodeContents(root);
    try { range.setEnd(node, offset); return range.toString().length; }
    catch (_) { return 0; }
  }
  function applyHighlight() {
    const root = $('#s97-passage-text');
    const selection = global.getSelection?.();
    if (!root || !selection || selection.isCollapsed || !selection.rangeCount) { showToast('Avval passage ichidan matnni belgilang.'); return; }
    const range = selection.getRangeAt(0);
    if (!root.contains(range.startContainer) || !root.contains(range.endContainer)) { showToast('Faqat passage matnini belgilash mumkin.'); return; }
    const start = characterOffset(root, range.startContainer, range.startOffset);
    const end = characterOffset(root, range.endContainer, range.endOffset);
    if (end <= start) { showToast('Tanlangan matnni aniqlab bo‘lmadi.'); return; }
    const list = appState.reading.highlights[appState.reading.activePassage - 1];
    list.push({ start, end, type: selectedHighlight });
    list.sort((a, b) => a.start - b.start);
    const merged = [];
    for (const item of list) {
      const last = merged[merged.length - 1];
      if (last && item.start < last.end) {
        if (item.end > last.end) last.end = item.end;
      } else merged.push({ ...item });
    }
    appState.reading.highlights[appState.reading.activePassage - 1] = merged;
    schedulePersist(); selection.removeAllRanges(); renderModal();
  }
  function removeLastHighlight() {
    const marks = appState.reading.highlights[appState.reading.activePassage - 1];
    if (marks.length) { marks.pop(); schedulePersist(); renderModal(); }
    else showToast('Bu passage’da highlight yo‘q.');
  }
  function downloadJson(filename, data) {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a'); link.href = url; link.download = filename; link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  }
  function exportReading() {
    persistNow();
    const r = appState.reading;
    downloadJson('ielts-boost-reading-answer-sheet.json', {
      stage: VERSION, exportedAt: new Date().toISOString(), format: 'personal-reading-practice-answer-sheet',
      notice: 'This file contains learner-provided content and answers. It is not an official IELTS result.',
      passages: r.passages, questions: r.questions, notes: r.notes, highlights: r.highlights,
      timer: r.timer, submittedAt: r.submittedAt
    });
    showToast('Reading answer sheet exported.');
  }
  function exportWriting() {
    persistNow();
    downloadJson('ielts-boost-writing-responses.json', {
      stage: VERSION, exportedAt: new Date().toISOString(), format: 'personal-writing-response-pack',
      notice: 'Drafts and word counts are practice records, not official IELTS band scores.',
      prompts: appState.writing.prompts,
      responses: Object.fromEntries(['task1', 'task2'].map(task => [task, { text: appState.writing.drafts[task], words: countWords(appState.writing.drafts[task]) }])),
      timer: appState.writing.timer, submittedAt: appState.writing.submittedAt
    });
    showToast('Writing response pack exported.');
  }
  function finishReading() {
    const unanswered = appState.reading.questions.filter(q => !q.answer.trim()).length;
    const flagged = appState.reading.questions.filter(q => q.flagged).length;
    if (!global.confirm(`Finish Reading practice?\nUnanswered: ${unanswered}\nFlagged: ${flagged}\nYour answers will remain saved for review.`)) return;
    appState.reading.submittedAt = Date.now();
    appState.reading.timer.status = 'finished'; appState.reading.timer.endsAt = null; appState.reading.timer.pausedMs = 0;
    persistNow(); renderModal(); showToast('Reading practice submitted. Your answer sheet is saved; no automatic band score is assigned.');
  }
  function finishWriting() {
    if (!global.confirm('Finish Writing practice? Your drafts will be saved and remain available for review.')) return;
    appState.writing.submittedAt = Date.now();
    if (appState.writing.timer.status === 'running') {
      appState.writing.timer.elapsedBeforeMs = timerElapsed(appState.writing.timer);
    }
    appState.writing.timer.status = 'finished'; appState.writing.timer.endsAt = null; appState.writing.timer.pausedMs = 0;
    persistNow(); renderModal(); showToast('Writing drafts saved. Word counts are not a band score.');
  }
  function startAmbient() {
    const AudioContext = global.AudioContext || global.webkitAudioContext;
    if (!AudioContext) { showToast('Bu brauzer Web Audio’ni qo‘llab-quvvatlamaydi.'); return false; }
    try {
      if (!ambientContext) ambientContext = new AudioContext();
      ambientContext.resume();
      ambientOn = true;
      const tap = () => {
        if (!ambientOn || !ambientContext) return;
        const sampleRate = ambientContext.sampleRate;
        const frameCount = Math.floor(sampleRate * 0.022);
        const buffer = ambientContext.createBuffer(1, frameCount, sampleRate);
        const channel = buffer.getChannelData(0);
        for (let i = 0; i < frameCount; i++) channel[i] = (Math.random() * 2 - 1) * (1 - i / frameCount) ** 5;
        const source = ambientContext.createBufferSource(); source.buffer = buffer;
        const filter = ambientContext.createBiquadFilter(); filter.type = 'highpass'; filter.frequency.value = 1500;
        const gain = ambientContext.createGain(); gain.gain.value = 0.018;
        source.connect(filter); filter.connect(gain); gain.connect(ambientContext.destination); source.start();
      };
      const loop = () => { if (!ambientOn) return; tap(); ambientTimer = setTimeout(loop, 180 + Math.random() * 420); };
      loop(); return true;
    } catch (error) { ambientOn = false; showToast('Keyboard ambience ishga tushmadi.'); return false; }
  }
  function stopAmbient() {
    ambientOn = false;
    if (ambientTimer) clearTimeout(ambientTimer);
    ambientTimer = null;
    if (ambientContext && ambientContext.state !== 'closed') ambientContext.suspend().catch(() => {});
  }
  function onClick(event) {
    const opener = event.target.closest('[data-s97-open]');
    if (opener) { event.preventDefault(); openMode(opener.dataset.s97Open); return; }
    if (!ensureModal()) return;
    const action = event.target.closest('[data-s97-action]')?.dataset.s97Action;
    const passage = event.target.closest('[data-s97-passage]')?.dataset.s97Passage;
    const question = event.target.closest('[data-s97-question]')?.dataset.s97Question;
    const task = event.target.closest('[data-s97-task]')?.dataset.s97Task;
    const highlight = event.target.closest('[data-s97-highlight]')?.dataset.s97Highlight;
    const pane = event.target.closest('[data-s97-mobile-pane]')?.dataset.s97MobilePane;
    const preset = event.target.closest('[data-s97-writing-preset]')?.dataset.s97WritingPreset;
    if (passage) { appState.reading.activePassage = Number(passage); mobilePane = 'text'; schedulePersist(); renderModal(); return; }
    if (question) { appState.reading.activeQuestion = Number(question); mobilePane = 'questions'; schedulePersist(); renderModal(); $('#s97-question-prompt')?.focus(); return; }
    if (task) { appState.writing.activeTask = task; schedulePersist(); renderModal(); return; }
    if (highlight) { selectedHighlight = highlight; $$('.s97-highlight-btn').forEach(button => button.classList.toggle('active', button.dataset.s97Highlight === highlight)); return; }
    if (pane) { mobilePane = pane; $$('.s97-mobile-pane-tabs button').forEach(button => button.classList.toggle('active', button.dataset.s97MobilePane === pane)); $$('.s97-pane').forEach(panel => panel.classList.toggle('mobile-active', panel.classList.contains(pane === 'text' ? 's97-passage-pane' : 's97-questions-pane'))); return; }
    if (preset) {
      const duration = DEFAULT_WRITING_MS[preset];
      appState.writing.timerMode = preset;
      if (preset === 'task1' || preset === 'task2') appState.writing.activeTask = preset;
      startTimer(appState.writing.timer, duration); return;
    }
    if (!action) return;
    event.preventDefault();
    if (action === 'close') { closeMode(); return; }
    if (action === 'setup-reading') { view = 'setup'; activeMode = 'reading'; renderModal(); return; }
    if (action === 'setup-writing') { view = 'setup'; activeMode = 'writing'; renderModal(); return; }
    if (action === 'back-reading' || action === 'back-writing') { view = 'exam'; activeMode = action === 'back-writing' ? 'writing' : 'reading'; renderModal(); return; }
    if (action === 'save-reading-setup') { persistNow(); view = 'exam'; activeMode = 'reading'; renderModal(); showToast('Reading content and question setup saved.'); return; }
    if (action === 'save-writing-setup') { persistNow(); view = 'exam'; activeMode = 'writing'; renderModal(); showToast('Writing prompts saved.'); return; }
    if (action === 'apply-highlight') { applyHighlight(); return; }
    if (action === 'remove-highlight') { removeLastHighlight(); return; }
    if (action === 'text-smaller' || action === 'text-larger') { appState.reading.textSize = Math.min(1.35, Math.max(0.85, appState.reading.textSize + (action === 'text-larger' ? 0.1 : -0.1))); schedulePersist(); renderModal(); return; }
    if (action === 'prev-question' || action === 'next-question') { appState.reading.activeQuestion = Math.min(40, Math.max(1, appState.reading.activeQuestion + (action === 'next-question' ? 1 : -1))); schedulePersist(); renderModal(); return; }
    if (action === 'toggle-flag') { const q = appState.reading.questions[appState.reading.activeQuestion - 1]; q.flagged = !q.flagged; schedulePersist(); renderModal(); return; }
    if (action === 'start-reading') { startTimer(appState.reading.timer, TOTAL_READING_MS); return; }
    if (action === 'pause-reading') { pauseTimer(appState.reading.timer); return; }
    if (action === 'resume-reading') { resumeTimer(appState.reading.timer); return; }
    if (action === 'reset-reading') { resetTimer(appState.reading.timer); return; }
    if (action === 'start-writing') { startTimer(appState.writing.timer, DEFAULT_WRITING_MS[appState.writing.timerMode] || DEFAULT_WRITING_MS.full); return; }
    if (action === 'pause-writing') { pauseTimer(appState.writing.timer); return; }
    if (action === 'resume-writing') { resumeTimer(appState.writing.timer); return; }
    if (action === 'reset-writing') { resetTimer(appState.writing.timer); return; }
    if (action === 'save-writing-draft') { persistNow(); showToast('Writing draft saved on this device.'); return; }
    if (action === 'finish-reading') { finishReading(); return; }
    if (action === 'finish-writing') { finishWriting(); return; }
    if (action === 'export-reading') { exportReading(); return; }
    if (action === 'export-writing') { exportWriting(); return; }
  }
  function onInput(event) {
    if (!ensureModal() || !appState) return;
    const target = event.target;
    if (target.matches('[data-s97-setup-passage]')) {
      appState.reading.passages[Number(target.dataset.s97SetupPassage) - 1] = target.value;
      appState.reading.highlights[Number(target.dataset.s97SetupPassage) - 1] = [];
      schedulePersist();
      const note = target.parentElement.querySelector('small'); if (note) note.textContent = `${target.value.length.toLocaleString()} characters · saved`; return;
    }
    if (target.matches('[data-s97-setup-question]')) { appState.reading.questions[Number(target.dataset.s97SetupQuestion) - 1].prompt = target.value; schedulePersist(); return; }
    if (target.matches('[data-s97-setup-passage-link]')) { appState.reading.questions[Number(target.dataset.s97SetupPassageLink) - 1].passage = Number(target.value); schedulePersist(); return; }
    if (target.matches('[data-s97-setup-type]')) { appState.reading.questions[Number(target.dataset.s97SetupType) - 1].type = target.value; schedulePersist(); return; }
    if (target.matches('[data-s97-writing-prompt]')) { appState.writing.prompts[target.dataset.s97WritingPrompt] = target.value; schedulePersist(); return; }
    if (target.matches('[data-s97-question-field]')) {
      const q = appState.reading.questions[appState.reading.activeQuestion - 1];
      q[target.dataset.s97QuestionField] = target.dataset.s97QuestionField === 'passage' ? Number(target.value) : target.value;
      schedulePersist();
      if (target.dataset.s97QuestionField === 'answer') updateNavState();
      return;
    }
    if (target.matches('[data-s97-notes]')) { appState.reading.notes[appState.reading.activePassage - 1] = target.value; schedulePersist(); return; }
    if (target.matches('[data-s97-writing-draft]')) {
      const key = target.dataset.s97WritingDraft;
      appState.writing.drafts[key] = target.value;
      schedulePersist();
      const words = countWords(target.value), minimum = key === 'task1' ? 150 : 250;
      const count = $('[data-s97-word-count]'), status = $('[data-s97-word-status]'), bar = $('.s97-word-progress i');
      if (count) count.textContent = words;
      if (status) status.textContent = words >= minimum ? `Minimum reached · ${words} words` : `${minimum - words} words to minimum · not a band score`;
      if (bar) bar.style.width = `${Math.min(100, Math.round(words / minimum * 100))}%`;
      const box = $('.s97-word-count'); if (box) box.classList.toggle('met', words >= minimum);
      const saved = $('[data-s97-save-state]'); if (saved) saved.textContent = 'Saving…';
      return;
    }
  }
  function onChange(event) {
    if (event.target.matches('[data-s97-question-field], [data-s97-setup-passage-link], [data-s97-setup-type]')) { onInput(event); return; }
    if (event.target.matches('[data-s97-ambient]')) {
      if (event.target.checked) startAmbient(); else stopAmbient();
      return;
    }
    if (event.target.matches('#s97-task1-visual')) {
      const file = event.target.files?.[0];
      if (!file) return;
      if (!file.type.startsWith('image/')) { showToast('Faqat image fayl tanlang.'); return; }
      if (file.size > 8 * 1024 * 1024) { showToast('Rasm 8 MB dan kichik bo‘lishi kerak.'); return; }
      if (writingVisualUrl) URL.revokeObjectURL(writingVisualUrl);
      writingVisualUrl = URL.createObjectURL(file);
      const preview = $('#s97-visual-preview'); if (preview) preview.innerHTML = `<img src="${writingVisualUrl}" alt="Your local Task 1 visual preview">`;
      return;
    }
  }
  function updateNavState() {
    $$('.s97-qnav').forEach(button => {
      const q = appState.reading.questions[Number(button.dataset.s97Question) - 1];
      const status = questionStatus(q);
      button.classList.remove('answered', 'flagged', 'unanswered'); button.classList.add(status);
      const flagged = !!q.flagged; button.classList.toggle('flagged', flagged);
      button.setAttribute('aria-label', `Question ${button.dataset.s97Question}, ${status}${flagged ? ', flagged for review' : ''}`);
    });
    const answered = appState.reading.questions.filter(q => q.answer.trim()).length;
    const flagged = appState.reading.questions.filter(q => q.flagged).length;
    const unanswered = QUESTION_COUNT - answered;
    const status = $('.s97-nav-progress');
    if (status) status.innerHTML = `<span>${answered} answered</span><span>${flagged} flagged</span><span>${unanswered} unanswered</span>`;
  }
  function onKeydown(event) {
    const modal = ensureModal();
    if (!modal) return;
    if (event.key === 'Escape') { event.preventDefault(); closeMode(); return; }
    if (event.key === 'Tab') {
      const focusable = $$('button:not([disabled]), a[href], input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])', modal)
        .filter(node => !node.hidden && node.getAttribute('aria-hidden') !== 'true' && node.getClientRects().length > 0);
      if (!focusable.length) { event.preventDefault(); modal.focus(); return; }
      const first = focusable[0], last = focusable[focusable.length - 1];
      if (event.shiftKey && (document.activeElement === first || document.activeElement === modal)) {
        event.preventDefault(); last.focus(); return;
      }
      if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault(); first.focus(); return;
      }
    }
    if (activeMode === 'reading' && !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) {
      if (event.key === 'ArrowRight' && appState.reading.activeQuestion < QUESTION_COUNT) { appState.reading.activeQuestion++; schedulePersist(); renderModal(); }
      if (event.key === 'ArrowLeft' && appState.reading.activeQuestion > 1) { appState.reading.activeQuestion--; schedulePersist(); renderModal(); }
    }
  }
  function onSubmit(event) { if (event.target?.id === 's97-reading-setup-form' || event.target?.id === 's97-writing-setup-form') event.preventDefault(); }

  document.addEventListener('click', onClick);
  document.addEventListener('input', onInput);
  document.addEventListener('change', onChange);
  document.addEventListener('keydown', onKeydown, true);
  document.addEventListener('submit', onSubmit);
  document.addEventListener('visibilitychange', () => { if (document.hidden) persistNow(); });
  global.addEventListener('pagehide', persistNow);

  function bootObserver() {
    core = getCore();
    const host = $('#app');
    if (host && global.MutationObserver) {
      observer = new MutationObserver(() => mountLauncher());
      observer.observe(host, { childList: true, subtree: true });
    }
    mountLauncher();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bootObserver, { once: true }); else bootObserver();
})(window, document);
