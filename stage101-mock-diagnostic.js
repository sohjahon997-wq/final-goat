/* IELTS Boost · Stage 101 · Full Mock Diagnostic & 7-day Action Plan.
 * Uses only completed Stage100 section evidence. It never predicts an IELTS band.
 * Stores concise diagnostic metadata and learner notes; never copies essays or audio clips.
 */
(function (global, document) {
  'use strict';
  const VERSION = '101.0.0-mock-diagnostic-action-plan';
  const STORAGE_KEY = 'stage101Diagnostic';
  const CONFIG_URL = './data/stage101-mock-diagnostic.json';
  const SECTION_KEYS = ['listening', 'reading', 'writing', 'speaking'];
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
  const iso = v => v ? new Date(v).toISOString() : null;
  const dateLabel = v => { const n = finite(v); return n ? new Date(n).toLocaleString(undefined, { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : 'Sana mavjud emas'; };
  const criterionLabel = key => CRITERIA.find(x => x[0] === key)?.[1] || key;

  function emptyState() { return { schemaVersion: 1, activePlanId: '', plans: [] }; }
  function normaliseAction(value, index) {
    const v = value && typeof value === 'object' ? value : {};
    return {
      id: String(v.id || `d${index + 1}`).slice(0, 80),
      day: clamp(v.day || index + 1, 1, 7),
      skill: SECTION_KEYS.includes(v.skill) ? v.skill : 'reading',
      title: String(v.title || `Day ${index + 1} practice`).slice(0, 140),
      instruction: String(v.instruction || '').slice(0, 1200),
      rationale: String(v.rationale || '').slice(0, 600),
      evidence: String(v.evidence || '').slice(0, 320),
      status: v.status === 'done' ? 'done' : 'pending',
      note: String(v.note || '').slice(0, 600),
      completedAt: finite(v.completedAt)
    };
  }
  function normalisePlan(value) {
    if (!value || typeof value !== 'object') return null;
    const actions = Array.isArray(value.actions) ? value.actions.slice(0, 7).map(normaliseAction) : [];
    if (actions.length !== 7) return null;
    return {
      id: String(value.id || '').slice(0, 100),
      sourceSessionId: String(value.sourceSessionId || '').slice(0, 100),
      sourceStartedAt: finite(value.sourceStartedAt),
      sourceCompletedAt: finite(value.sourceCompletedAt),
      createdAt: finite(value.createdAt, Date.now()),
      status: actions.every(x => x.status === 'done') ? 'completed' : 'active',
      diagnostic: value.diagnostic && typeof value.diagnostic === 'object' ? clone(value.diagnostic) : {},
      actions
    };
  }
  function normaliseState(value) {
    const base = emptyState();
    if (!value || typeof value !== 'object') return base;
    base.plans = Array.isArray(value.plans) ? value.plans.slice(-20).map(normalisePlan).filter(Boolean) : [];
    base.activePlanId = base.plans.some(x => x.id === value.activePlanId) ? String(value.activePlanId) : (base.plans.at(-1)?.id || '');
    return base;
  }
  function validateConfig(config) {
    return !!(config && config.stage === 101 && config.schema_version === 1 && config.release === VERSION &&
      config.source_stage === 100 && config.completed_sessions_only === true && config.official_band_prediction === false &&
      config.plan_days === 7 && Array.isArray(config.evidence_rules) && config.evidence_rules.length >= 4);
  }
  function isCompletedMock(session) {
    return !!(session && session.status === 'completed' && SECTION_KEYS.every(key => session.sections?.[key]?.status === 'completed'));
  }
  function extractEvidence(session) {
    if (!isCompletedMock(session)) return null;
    const sections = session.sections || {};
    const l = sections.listening?.result || {};
    const r = sections.reading?.result || {};
    const w = sections.writing?.result || {};
    const s = sections.speaking?.result || {};
    const sectionScores = Array.isArray(l.sectionScores) && l.sectionScores.length === 4 && l.sectionScores.every(x => Number.isFinite(Number(x)))
      ? l.sectionScores.map(x => clamp(x, 0, 10)) : null;
    const ratings = {};
    for (const [key] of CRITERIA) {
      const n = finite(s.selfRatings?.[key]);
      ratings[key] = n !== null && n >= 1 && n <= 9 ? n : null;
    }
    const hasAnyRating = Object.values(ratings).some(x => x !== null);
    return {
      sessionId: String(session.id || ''), startedAt: finite(session.startedAt), completedAt: finite(session.completedAt),
      timerMode: session.timerMode === 'timed' ? 'timed' : 'untimed',
      listening: {
        score: finite(l.score) === null ? null : clamp(l.score, 0, 40), total: 40,
        sectionScores,
        testTitle: String(l.testTitle || 'Listening mock').slice(0, 100)
      },
      reading: {
        answered: finite(r.answered) === null ? null : clamp(r.answered, 0, 40),
        unanswered: finite(r.unanswered) === null ? null : clamp(r.unanswered, 0, 40),
        passages: finite(r.passageCount) === null ? null : clamp(r.passageCount, 0, 3)
      },
      writing: {
        task1Words: finite(w.task1Words) === null ? null : clamp(w.task1Words, 0, 10000),
        task2Words: finite(w.task2Words) === null ? null : clamp(w.task2Words, 0, 10000),
        task1MinimumMet: typeof w.task1ReferenceMinimumMet === 'boolean' ? w.task1ReferenceMinimumMet : null,
        task2MinimumMet: typeof w.task2ReferenceMinimumMet === 'boolean' ? w.task2ReferenceMinimumMet : null
      },
      speaking: {
        ratings,
        ratedCriteria: Object.values(ratings).filter(x => x !== null).length,
        audioParts: finite(s.audioParts) === null ? null : clamp(s.audioParts, 0, 3)
      }
    };
  }
  function analyseEvidence(evidence) {
    if (!evidence) return null;
    const findings = [];
    const l = evidence.listening;
    let lowestListeningPart = null;
    if (l.score !== null) {
      if (l.sectionScores) {
        const min = Math.min(...l.sectionScores), max = Math.max(...l.sectionScores);
        const idx = l.sectionScores.indexOf(min);
        lowestListeningPart = { part: idx + 1, score: min, maximum: max, spread: max - min };
        if (max - min >= 2) findings.push({ skill: 'listening', level: 'relative', label: `Part ${idx + 1} ushbu testdagi boshqa Listening qismlaridan pastroq`, evidence: `Part ${idx + 1}: ${min}/10; eng yuqori qism: ${max}/10`, explanation: 'Bu faqat shu mock ichidagi nisbiy farq; band darajasi yoki umumiy benchmark emas.' });
      }
    }
    const r = evidence.reading;
    if (r.unanswered !== null && r.unanswered > 0) findings.push({ skill: 'reading', level: 'coverage', label: `${r.unanswered} ta Reading savoliga javob kiritilmagan`, evidence: `${r.answered}/40 answered`, explanation: 'Bu javob qamrovi, to‘g‘rilik ko‘rsatkichi emas.' });
    else if (r.answered === 40) findings.push({ skill: 'reading', level: 'coverage', label: '40 ta Reading savolining barchasiga javob kiritilgan', evidence: '40/40 answered', explanation: 'Answer key yo‘qligi sabab javoblarning to‘g‘riligi bu hisobotda tekshirilmaydi.' });
    if (evidence.writing.task1MinimumMet === false) findings.push({ skill: 'writing', level: 'task-requirement', label: 'Writing Task 1 reference minimum yetmagan', evidence: `${evidence.writing.task1Words ?? '—'} / 150 words`, explanation: '150 so‘z — topshiriq bo‘yicha reference minimum; bu band score emas.' });
    if (evidence.writing.task2MinimumMet === false) findings.push({ skill: 'writing', level: 'task-requirement', label: 'Writing Task 2 reference minimum yetmagan', evidence: `${evidence.writing.task2Words ?? '—'} / 250 words`, explanation: '250 so‘z — topshiriq bo‘yicha reference minimum; bu band score emas.' });
    const rated = CRITERIA.filter(([key]) => evidence.speaking.ratings[key] !== null);
    let lowestSpeaking = null;
    if (rated.length) {
      const min = Math.min(...rated.map(([key]) => evidence.speaking.ratings[key]));
      const keys = rated.filter(([key]) => evidence.speaking.ratings[key] === min).map(([key]) => key);
      lowestSpeaking = { criteria: keys, score: min, ratedCount: rated.length };
      if (rated.length === 4) findings.push({ skill: 'speaking', level: 'self-report', label: `Speaking self-review’da eng past mezon: ${keys.map(criterionLabel).join(', ')}`, evidence: `${min}/9 (learner self-rating)`, explanation: 'Bu o‘quvchining o‘z bahosi; examiner bahosi yoki avtomatik pronunciation tahlili emas.' });
      else findings.push({ skill: 'speaking', level: 'incomplete-self-report', label: `Speaking self-review to‘liq emas: ${rated.length}/4 mezon baholangan`, evidence: `${rated.length}/4 rated criteria`, explanation: 'Speaking bo‘yicha ustuvor mezon chiqarishdan oldin qolgan mezonlarni ham o‘zingiz baholang.' });
    } else findings.push({ skill: 'speaking', level: 'missing-self-report', label: 'Speaking self-review ma’lumoti yo‘q', evidence: '0/4 rated criteria', explanation: 'Yangi speaking mock’ni tinglab, to‘rtta mezon bo‘yicha o‘zingiz baho kiriting.' });
    return { findings, lowestListeningPart, lowestSpeaking, evidenceTypes: { listening: l.sectionScores ? 'raw-and-relative-section' : 'raw-only', reading: 'answer-coverage-only', writing: 'word-count-process-only', speaking: 'learner-self-report-only' } };
  }
  function selectPlanFocus(evidence, analysis) {
    if (evidence.writing.task1MinimumMet === false || evidence.writing.task2MinimumMet === false) return 'writing';
    if (evidence.reading.unanswered !== null && evidence.reading.unanswered > 0) return 'reading';
    if (analysis.lowestListeningPart && analysis.lowestListeningPart.spread >= 2) return 'listening';
    if (evidence.speaking.ratedCriteria === 4 && analysis.lowestSpeaking) return 'speaking';
    return 'mixed';
  }
  function buildActions(evidence, analysis) {
    const listenPart = analysis.lowestListeningPart?.part;
    const speakCriterion = analysis.lowestSpeaking?.criteria?.[0];
    const focus = selectPlanFocus(evidence, analysis);
    const readingTask = evidence.reading.unanswered > 0
      ? `Oldingi mock’da javobsiz qolgan ${evidence.reading.unanswered} savolga e’tibor bering. Yangi Reading practice’da 60 daqiqani uch passage orasida rejalashtiring; har bir tanlov uchun matndan dalil satrini yozib qo‘ying.`
      : 'Yangi Reading practice bajaring: 60 daqiqani uch passage bo‘yicha taqsimlang, javob tanloviga asos bo‘lgan matn satrlarini belgilang va yakunda barcha 40 savolga javob borligini tekshiring.';
    const speakingTask = speakCriterion
      ? `${criterionLabel(speakCriterion)} mezoniga e’tibor qarating. Saqlangan javoblaringizni qayta tinglang, shu mezonda kuchli va yaxshilanishi kerak bo‘lgan 2 ta aniq joyni yozing; keyin bitta javobni qayta yozib, farqni solishtiring.`
      : 'Speaking yozuvlaringizni qayta tinglang. Fluency, Lexical Resource, Grammar va Pronunciation bo‘yicha alohida self-review kiriting; avtomatik band deb qabul qilmang.';
    const focusTask = focus === 'writing'
      ? { skill: 'writing', title: 'Writing — asosiy bo‘shliqni qayta ishlash', instruction: 'Eng kam reference minimumga yetmagan writing taskni qayta yozing. Avval promptga javob beradigan reja tuzing, asosiy g‘oyalarni dalil va misollar bilan rivojlantiring, so‘ng task talabini va so‘z sonini tekshiring.', evidence: `Task 1: ${evidence.writing.task1Words ?? '—'}/150; Task 2: ${evidence.writing.task2Words ?? '—'}/250` }
      : focus === 'reading'
        ? { skill: 'reading', title: 'Reading — javob qamrovini yaxshilash', instruction: readingTask, evidence: `${evidence.reading.answered ?? '—'}/40 answered; ${evidence.reading.unanswered ?? '—'} unanswered` }
        : focus === 'listening'
          ? { skill: 'listening', title: 'Listening — pastroq chiqqan qismga e’tibor', instruction: `Part ${listenPart} uchun alohida mashq bajaring. Audio’ni birinchi tinglashda umumiy ma’noni, ikkinchi tahlilda kalit so‘zlar va distractorlarni qayd eting. Xatoni transcript va savol dalili bilan izohlang.`, evidence: `Part ${listenPart}: ${analysis.lowestListeningPart.score}/10; relative within this mock` }
          : focus === 'speaking'
            ? { skill: 'speaking', title: 'Speaking — o‘z self-review’ingizga qaytish', instruction: speakingTask, evidence: `${criterionLabel(speakCriterion)}: ${analysis.lowestSpeaking.score}/9, self-rating` }
            : { skill: 'mixed', title: 'Eng foydali ko‘ringan skill’ni mustahkamlash', instruction: 'Oxirgi mock’ni qayta ko‘rib chiqing va Listening, Reading, Writing yoki Speaking’dan birini o‘zingiz tanlang. Bitta aniq maqsad belgilang, 30 daqiqa mashq bajaring va ishlatgan dalilingizni yozing.', evidence: 'Aniq bitta zaiflikni dalil bilan ajratish uchun yetarli signal yo‘q.' };
    const tasks = [
      { skill: 'listening', title: 'Listening — natijani dalil bilan tahlil qilish', instruction: listenPart ? `Part ${listenPart} savollari va transcript’ni ko‘rib chiqing. Javobdagi xatolarni “eshitmadim / distractor / spelling / savolni noto‘g‘ri tushundim” kabi o‘zingiz aniqlagan sabab bilan belgilang.` : 'Listening mock’dagi javoblaringizni va transcript’ni ko‘rib chiqing. O‘zingiz aniqlagan xatolarni sabab bo‘yicha guruhlang; savol javoblari bo‘lmasa, taxminiy xato sonini yozmang.', rationale: 'Raw score va mavjud section breakdown faqat mashq signali; to‘g‘ri javoblar bo‘yicha xato diagnostikasi transcript/answer key tekshirilgandagina aniq bo‘ladi.', evidence: evidence.listening.score === null ? 'Listening raw score unavailable' : `${evidence.listening.score}/40 raw${listenPart ? `; Part ${listenPart}=${analysis.lowestListeningPart.score}/10` : ''}` },
      { skill: 'reading', title: 'Reading — pacing va javob qamrovi', instruction: readingTask, rationale: 'Full Mock hisobotida faqat javob kiritilganlari sanaladi; correctness hisoblanmaydi.', evidence: `${evidence.reading.answered ?? '—'}/40 answered; ${evidence.reading.unanswered ?? '—'} unanswered` },
      { skill: 'writing', title: 'Writing Task 1 — aniq overview va tanlangan dalillar', instruction: 'Task 1 promptni qayta o‘qing. 3–4 daqiqada asosiy trend/overview yoki asosiy taqqoslashlarni rejalang, keyin javobni yozing. Matnni taskga moslik, aniq dalil va mantiqiy guruhlash bo‘yicha tekshiring; 150 so‘z reference minimumini alohida nazorat qiling.', rationale: 'Task 1 so‘z soni jarayon signali xolos; javob sifati bu hisobotda baholanmaydi.', evidence: `${evidence.writing.task1Words ?? '—'} words; reference minimum ${evidence.writing.task1MinimumMet === true ? 'met' : evidence.writing.task1MinimumMet === false ? 'not met' : 'unknown'}` },
      { skill: 'writing', title: 'Writing Task 2 — pozitsiya va argumentlar', instruction: 'Task 2 savoliga aniq pozitsiya tanlang. Ikki asosiy argumentni sabab va misol bilan rejalang, har body paragraph bitta asosiy g‘oyani rivojlantirsin. Yakunda taskga javob berganingizni, mantiqiy bog‘lanishni va 250 so‘z reference minimumini tekshiring.', rationale: 'Task 2 so‘z soni jarayon signali xolos; band score chiqarilmaydi.', evidence: `${evidence.writing.task2Words ?? '—'} words; reference minimum ${evidence.writing.task2MinimumMet === true ? 'met' : evidence.writing.task2MinimumMet === false ? 'not met' : 'unknown'}` },
      { skill: 'speaking', title: 'Speaking — audio asosida self-review', instruction: speakingTask, rationale: 'To‘rtta mezon bo‘yicha baho faqat o‘quvchining o‘z refleksiyasi sifatida ishlatiladi.', evidence: evidence.speaking.ratedCriteria === 4 ? `4/4 criteria rated; lowest self-rating ${analysis.lowestSpeaking.score}/9` : `${evidence.speaking.ratedCriteria}/4 criteria rated` },
      { skill: focusTask.skill, title: focusTask.title, instruction: focusTask.instruction, rationale: 'Bu kun uchun yo‘nalish mavjud dalildagi eng yaqqol amaliy signalga qarab tanlandi; turli skill shkalalari bir-biriga qo‘shilmadi.', evidence: focusTask.evidence },
      { skill: 'mixed', title: 'Yangi Full Mock bilan qayta tekshirish', instruction: 'Stage 100’da yangi timed Full Mock topshiring. Avvalgi sessiya bilan bir xil turdagi dalillarni solishtiring: Listening raw/40 va section breakdown, Reading answered count, Writing task word counts, Speaking self-ratings. Faqat mavjud o‘lchovlarni qiyoslang; umumiy IELTS band hisoblamang.', rationale: 'Qayta o‘lchash reja natijasini kuzatadi, ammo bitta mashq rasmiy IELTS natijasini kafolatlamaydi.', evidence: 'New Stage100 completed session required.' }
    ];
    return tasks.map((task, index) => ({ id: `day-${index + 1}`, day: index + 1, ...task }));
  }
  function buildDiagnostic(session) {
    const evidence = extractEvidence(session);
    if (!evidence) return null;
    return { evidence, analysis: analyseEvidence(evidence) };
  }
  function createPlan(session, timestamp = Date.now()) {
    const diagnostic = buildDiagnostic(session);
    if (!diagnostic) throw new Error('Faqat to‘liq yakunlangan Stage100 Full Mock’dan diagnostika tuzish mumkin.');
    const id = `s101-${timestamp}-${Math.random().toString(36).slice(2, 8)}`;
    const actions = buildActions(diagnostic.evidence, diagnostic.analysis).map(normaliseAction);
    return normalisePlan({ id, sourceSessionId: String(session.id || ''), sourceStartedAt: session.startedAt, sourceCompletedAt: session.completedAt, createdAt: timestamp, diagnostic, actions });
  }
  function progress(plan) {
    const done = plan.actions.filter(x => x.status === 'done').length;
    return { done, total: 7, percent: Math.round(done / 7 * 100) };
  }

  let core = null, config = null, overlay = null, observer = null, launcherObserver = null, focusBeforeOpen = null;
  let selectedSessionId = '', selectedPlanId = '';
  function snapshot() { core = global.__IELTS_BOOST_CORE__ || core; try { return core?.getStateSnapshot?.() || {}; } catch (_) { return {}; } }
  function readState() { return normaliseState(snapshot()[STORAGE_KEY]); }
  function saveState(value) {
    core = global.__IELTS_BOOST_CORE__ || core;
    if (!core?.updateState) throw new Error('Stage101 requires the local core updateState adapter.');
    core.updateState(root => { root[STORAGE_KEY] = clone(normaliseState(value)); }, false);
  }
  function fullMockHistory() {
    const api = global.IELTSBoostStage100FullMock;
    const state = api?.getState?.();
    return (Array.isArray(state?.history) ? state.history : []).filter(isCompletedMock).sort((a, b) => finite(b.completedAt, 0) - finite(a.completedAt, 0)).slice(0, 10);
  }
  function currentPlan() { const state = readState(); return state.plans.find(x => x.id === selectedPlanId) || state.plans.find(x => x.id === state.activePlanId) || null; }
  function currentSession() { return fullMockHistory().find(x => x.id === selectedSessionId) || fullMockHistory()[0] || null; }
  function notify(message) {
    const node = $('#s101-toast', overlay || document);
    if (node) { node.textContent = message; node.hidden = false; }
    const appToast = $('#toast'); if (appToast) { appToast.textContent = message; appToast.classList.add('show'); global.setTimeout(() => appToast.classList.remove('show'), 2400); }
  }
  function findingMarkup(row) {
    const klass = row.level === 'coverage' || row.level === 'task-requirement' ? 'signal' : row.level === 'relative' ? 'relative' : 'reflect';
    return `<article class="s101-finding ${klass}"><span class="s101-evidence-tag">${esc(row.level)}</span><h4>${esc(row.label)}</h4><p class="s101-finding-evidence">${esc(row.evidence)}</p><p>${esc(row.explanation)}</p></article>`;
  }
  function evidenceMarkup(diagnostic) {
    const e = diagnostic.evidence, a = diagnostic.analysis;
    const ratings = CRITERIA.map(([key, label]) => `${label}: ${e.speaking.ratings[key] === null ? 'not rated' : `${e.speaking.ratings[key]}/9 (self)`}`).join(' · ');
    return `<div class="s101-evidence-grid">
      <article><span>LISTENING</span><strong>${e.listening.score === null ? '—' : `${e.listening.score}/40`}</strong><small>${e.listening.sectionScores ? e.listening.sectionScores.map((v, i) => `P${i + 1} ${v}/10`).join(' · ') : 'Section breakdown unavailable'}</small></article>
      <article><span>READING</span><strong>${e.reading.answered === null ? '—' : `${e.reading.answered}/40`}</strong><small>${e.reading.unanswered === null ? 'Coverage unavailable' : `${e.reading.unanswered} unanswered · correctness not checked`}</small></article>
      <article><span>WRITING</span><strong>${e.writing.task1Words ?? '—'} / ${e.writing.task2Words ?? '—'}</strong><small>Task 1 / Task 2 words · reference minima 150 / 250</small></article>
      <article><span>SPEAKING</span><strong>${e.speaking.ratedCriteria}/4</strong><small>${esc(ratings)}</small></article>
    </div>
    <div class="s101-findings"><h3>Dalilga asoslangan kuzatuvlar</h3>${a.findings.length ? a.findings.map(findingMarkup).join('') : '<p class="s101-empty-inline">Ushbu mock’dan aniqlangan alohida qamrov/so‘z soni/self-review signali yo‘q. Quyidagi reja umumiy mustahkamlash va qayta tekshirishga yo‘naltirilgan.</p>'}</div>
    <p class="s101-limits">Talqin chegarasi: Listening — raw natija va mavjud qism taqqoslanishi; Reading — javob qamrovi, to‘g‘rilik emas; Writing — so‘z soni, band bahosi emas; Speaking — o‘quvchi self-review’i. Umumiy band yoki skill’lararo o‘rtacha hisoblanmaydi.</p>`;
  }
  function diagnosticView(session) {
    const diagnostic = buildDiagnostic(session);
    const history = fullMockHistory();
    const state = readState();
    const related = state.plans.filter(p => p.sourceSessionId === session.id).sort((a, b) => b.createdAt - a.createdAt);
    return `<section class="s101-session-select"><label for="s101-session">Yakunlangan Full Mock</label><select id="s101-session" data-s101-session>${history.map(row => `<option value="${esc(row.id)}" ${row.id === session.id ? 'selected' : ''}>${esc(dateLabel(row.completedAt))} · ${esc(row.timerMode === 'timed' ? 'Timed' : 'Untimed')} · ${esc(row.id.slice(-8))}</option>`).join('')}</select></section>
      <section class="s101-diagnostic-head"><div><span class="s101-eyebrow">SOURCE SESSION</span><h2>Mock natijasi va diagnostika</h2><p>${esc(dateLabel(session.completedAt))} · Session ${esc(session.id)}</p></div><span class="s101-status">4/4 yakunlangan</span></section>
      ${evidenceMarkup(diagnostic)}
      <section class="s101-plan-cta">${related.length ? `<p>${related.length} ta saqlangan reja mavjud.</p><button class="s101-btn primary" data-s101-action="open-plan" data-s101-plan="${esc(related[0].id)}">Oxirgi rejani ochish</button><button class="s101-btn quiet" data-s101-action="create-plan">Yangi 7 kunlik reja yaratish</button>` : '<button class="s101-btn primary" data-s101-action="create-plan">Dalillarga asoslangan 7 kunlik reja yaratish</button>'}</section>`;
  }
  function planView(plan) {
    const p = progress(plan);
    const diagnostic = plan.diagnostic && plan.diagnostic.evidence ? plan.diagnostic : null;
    return `<section class="s101-plan-head"><div><span class="s101-eyebrow">7-DAY ACTION PLAN</span><h2>Shaxsiy mashg‘ulot rejasi</h2><p>Manba: ${esc(dateLabel(plan.sourceCompletedAt))} · ${esc(plan.sourceSessionId)}</p></div><div class="s101-progress"><strong>${p.done}/7</strong><span>vazifa bajarildi</span><div class="s101-progress-track"><i style="width:${p.percent}%"></i></div></div></section>
      ${diagnostic ? `<div class="s101-mini-evidence">${evidenceMarkup(diagnostic)}</div>` : ''}
      <div class="s101-day-list">${plan.actions.map(task => `<article class="s101-day ${task.status === 'done' ? 'done' : ''}"><div class="s101-day-number">DAY ${task.day}</div><div class="s101-day-body"><span class="s101-skill-tag ${esc(task.skill)}">${esc(LABELS[task.skill] || 'Review')}</span><h3>${esc(task.title)}</h3><p>${esc(task.instruction)}</p><p class="s101-rationale"><b>Nega:</b> ${esc(task.rationale)}</p><p class="s101-proof"><b>Dalil:</b> ${esc(task.evidence)}</p><label for="s101-note-${task.day}">Shaxsiy qayd</label><textarea id="s101-note-${task.day}" data-s101-note="${esc(task.id)}" maxlength="600" rows="2" placeholder="Nimani bajardingiz yoki nimani o‘zgartirish kerak?">${esc(task.note)}</textarea></div><button type="button" class="s101-btn ${task.status === 'done' ? 'quiet' : 'primary'} s101-done-btn" data-s101-action="toggle-task" data-s101-task="${esc(task.id)}">${task.status === 'done' ? 'Bajarildi ✓' : 'Bajarildi deb belgilash'}</button></article>`).join('')}</div>
      <div class="s101-plan-actions"><button class="s101-btn quiet" data-s101-action="back">← Diagnostikaga qaytish</button><button class="s101-btn quiet" data-s101-action="export">Rejani JSON eksport qilish</button></div>`;
  }
  function dialogMarkup() {
    const sessions = fullMockHistory();
    if (!selectedPlanId && !selectedSessionId && sessions.length) selectedSessionId = sessions[0].id;
    const plan = selectedPlanId ? currentPlan() : null;
    const selected = currentSession();
    return `<div class="s101-intro"><span class="s101-eyebrow">STAGE 101 · EVIDENCE FIRST</span><h2>Mock Diagnostic & 7-Day Action Plan</h2><p>Yakunlangan Stage 100 imtihoningizdan aniq dalillarni ajratadi va keyingi 7 kun uchun bajariladigan reja tuzadi.</p><div class="s101-rule-row"><span>Local-first</span><span>No band prediction</span><span>Editable plan</span></div></div>
      <div class="s101-content">${plan ? planView(plan) : selected ? diagnosticView(selected) : `<section class="s101-empty"><div class="s101-empty-icon">◎</div><h2>Yakunlangan Full Mock topilmadi</h2><p>Diagnostika faqat Stage 100’da to‘rtta bo‘limi ham Finish/Submit dalili bilan yakunlangan sessiyadan tuziladi.</p><p>Avval Full Academic Mock Centre’da bitta to‘liq sessiyani yakunlang. Tugallanmagan yoki timed-out urinishlardan kuchli va zaif tomonlar taxmin qilinmaydi.</p></section>`}</div><div id="s101-toast" class="s101-toast" role="status" aria-live="polite" hidden></div>`;
  }
  function ensureOverlay() {
    if (overlay && overlay.isConnected) return overlay;
    const node = document.createElement('div'); node.id = 's101-overlay'; node.className = 's101-overlay'; node.hidden = true;
    node.innerHTML = `<section class="s101-dialog" role="dialog" aria-modal="true" aria-labelledby="s101-dialog-title" tabindex="-1"><header class="s101-header"><div><span class="s101-eyebrow">IELTS BOOST · STAGE 101</span><h1 id="s101-dialog-title">Diagnostic Lab</h1></div><button type="button" class="s101-close" data-s101-action="close" aria-label="Close Diagnostic Lab">×</button></header><main id="s101-main" class="s101-main"></main></section>`;
    document.body.appendChild(node); overlay = node; return node;
  }
  function render() { const node = ensureOverlay(); const main = $('#s101-main', node); if (main) main.innerHTML = dialogMarkup(); }
  function open() { focusBeforeOpen = document.activeElement; selectedPlanId = ''; selectedSessionId = fullMockHistory()[0]?.id || ''; const node = ensureOverlay(); node.hidden = false; render(); $('.s101-close', node)?.focus(); }
  function close() { if (!overlay) return; overlay.hidden = true; if (focusBeforeOpen?.focus) focusBeforeOpen.focus(); }
  function mountLauncher() {
    const host = $('#app');
    if (!host || !core || core.getPage?.() !== 'dashboard') return;
    const existing = $('#s101-launch-card', host);
    const s100 = $('#s100-launch-card', host);
    // Stage100 and Stage101 load asynchronously; always restore the intended
    // dashboard order once the Stage100 launcher appears, even after first mount.
    if (existing) {
      if (s100 && existing.previousElementSibling !== s100) s100.insertAdjacentElement('afterend', existing);
      return;
    }
    const history = fullMockHistory();
    const state = readState();
    const activePlan = state.plans.find(p => p.id === state.activePlanId);
    const done = activePlan ? progress(activePlan).done : 0;
    const card = document.createElement('section'); card.id = 's101-launch-card'; card.className = 's101-launch-card card';
    card.innerHTML = `<div class="s101-launch-copy"><span class="s101-eyebrow">STAGE 101 · MOCK DIAGNOSTICS</span><h2>Mock Diagnostic Lab</h2><p>Yakunlangan Full Mock dalillarini tahlil qil va keyingi 7 kunlik rejangni boshqar.</p><div class="s101-launch-stats"><span><b>${history.length}</b> completed mocks</span><span><b>${state.plans.length}</b> saved plans</span><span><b>${activePlan ? `${done}/7` : '—'}</b> plan tasks</span></div></div><button type="button" class="s101-btn primary" data-s101-action="open">${activePlan ? 'Rejani davom ettirish →' : 'Diagnostikani ochish →'}</button>`;
    if (s100) s100.insertAdjacentElement('afterend', card); else host.insertAdjacentElement('afterbegin', card);
  }
  function updatePlan(mutator) {
    const state = readState();
    const index = state.plans.findIndex(x => x.id === selectedPlanId);
    if (index < 0) return;
    const plan = state.plans[index]; mutator(plan);
    plan.status = plan.actions.every(x => x.status === 'done') ? 'completed' : 'active';
    state.plans[index] = normalisePlan(plan); state.activePlanId = state.plans[index].id; saveState(state);
  }
  function exportPlan(plan) {
    const report = { release: VERSION, exportedAt: new Date().toISOString(), plan: clone(plan), interpretation: 'Study plan generated from section-specific Stage100 evidence; not an IELTS band estimate.' };
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = `ielts-boost-stage101-${plan.sourceSessionId}.json`; a.click();
    global.setTimeout(() => URL.revokeObjectURL(url), 1500);
  }
  function handleClick(event) {
    const button = event.target.closest?.('[data-s101-action]'); if (!button) return;
    const action = button.dataset.s101Action;
    try {
      if (action === 'open') { open(); return; }
      if (action === 'close') { close(); return; }
      if (action === 'back') { selectedPlanId = ''; render(); return; }
      if (action === 'create-plan') {
        const session = currentSession(); if (!session) return;
        const state = readState();
        const existing = state.plans.find(p => p.sourceSessionId === session.id);
        if (existing && !global.confirm('Bu Full Mock uchun avval reja yaratilgan. Yangi nusxa yaratilsinmi?')) { selectedPlanId = existing.id; render(); return; }
        const plan = createPlan(session); state.plans.push(plan); state.plans = state.plans.slice(-20); state.activePlanId = plan.id; saveState(state); selectedPlanId = plan.id; render(); return;
      }
      if (action === 'open-plan') { selectedPlanId = button.dataset.s101Plan; render(); return; }
      if (action === 'toggle-task') {
        const id = button.dataset.s101Task;
        updatePlan(plan => { const task = plan.actions.find(x => x.id === id); if (!task) return; task.status = task.status === 'done' ? 'pending' : 'done'; task.completedAt = task.status === 'done' ? Date.now() : null; });
        render(); return;
      }
      if (action === 'export') { const plan = currentPlan(); if (plan) exportPlan(plan); return; }
    } catch (error) { notify(error.message || String(error)); }
  }
  function handleChange(event) {
    const select = event.target.closest?.('[data-s101-session]');
    if (select) { selectedSessionId = select.value; selectedPlanId = ''; render(); return; }
    const note = event.target.closest?.('[data-s101-note]');
    if (note) { const id = note.dataset.s101Note; const value = note.value; updatePlan(plan => { const task = plan.actions.find(x => x.id === id); if (task) task.note = value.slice(0, 600); }); notify('Shaxsiy qayd saqlandi.'); }
  }
  function handleKeydown(event) {
    if (!overlay || overlay.hidden || event.defaultPrevented) return;
    if (event.key === 'Escape') { event.preventDefault(); close(); return; }
    if (event.key !== 'Tab') return;
    const nodes = $$('button:not([disabled]),a[href],input:not([disabled]),textarea:not([disabled]),select:not([disabled]),[tabindex]:not([tabindex="-1"])', overlay).filter(x => x.offsetParent !== null);
    if (!nodes.length) { event.preventDefault(); $('.s101-dialog', overlay)?.focus(); return; }
    if (event.shiftKey && (document.activeElement === nodes[0] || document.activeElement === $('.s101-dialog', overlay))) { event.preventDefault(); nodes.at(-1).focus(); }
    else if (!event.shiftKey && document.activeElement === nodes.at(-1)) { event.preventDefault(); nodes[0].focus(); }
  }
  async function init() {
    core = global.__IELTS_BOOST_CORE__ || null;
    if (!core?.getStateSnapshot || !core?.updateState) throw new Error('Stage101 requires Stage95 core storage.');
    if (!global.IELTSBoostStage100FullMock?.getState) throw new Error('Stage101 requires Stage100 Full Mock API.');
    const response = await fetch(CONFIG_URL, { cache: 'no-cache', credentials: 'same-origin' });
    if (!response.ok) throw new Error(`Stage101 config HTTP ${response.status}`);
    config = await response.json();
    if (!validateConfig(config)) throw new Error('Stage101 diagnostic config contract invalid.');
    document.addEventListener('click', handleClick);
    document.addEventListener('change', handleChange);
    document.addEventListener('keydown', handleKeydown, true);
    const host = $('#app');
    if (host && global.MutationObserver) { observer = new global.MutationObserver(() => mountLauncher()); observer.observe(host, { childList: true, subtree: true }); }
    mountLauncher();
    return { ready: true, release: VERSION, sourceStage: 100, planDays: 7, completedSessions: fullMockHistory().length, localState: STORAGE_KEY };
  }
  const api = Object.freeze({
    version: VERSION, validateConfig, isCompletedMock, normaliseState, extractEvidence, analyseEvidence,
    buildDiagnostic, buildActions, createPlan, progress, getState: readState, getCompletedMocks: fullMockHistory, open, close, init
  });
  global.IELTSBoostStage101Diagnostic = api;
  // Stage119 registry invokes init exactly once after lazy dependency loading.
})(window, document);
