/* Stage 105 · Deterministic IELTS Academic Writing guardrails. Heuristic flags are advisory, never an automatic band score. */
(function (g) {
  'use strict';
  const VERSION = '105.0.0-writing-programmatic-guardrails';
  const URL = './data/stage105-writing-guardrails.json';
  const WORD_RE = /[A-Za-z0-9]+(?:['’][A-Za-z0-9]+)*(?:-[A-Za-z0-9]+)*/g;
  const NUMBER_RE = /(?<![A-Za-z])\d[\d,]*(?:\.\d+)?\s?%?/g;
  const causalPatterns = [
    /\bbecause\b/i, /\bdue to\b/i, /\bowing to\b/i, /\bas a result of\b/i,
    /\bcaused by\b/i, /\bthe reason (?:for|is)\b/i, /\bthis (?:led|leads) to\b/i,
    /\bresulted in\b/i, /\btherefore\b/i, /\bconsequently\b/i
  ];
  const trendPatterns = [
    /\bincreas(?:e|es|ed|ing)\b/i, /\bris(?:e|es|en|ing)\b/i, /\bgrow(?:s|th|ing|n)?\b/i,
    /\bclimb(?:s|ed|ing)?\b/i, /\bfall(?:s|en|ing)?\b/i, /\bfell\b/i, /\bdeclin(?:e|es|ed|ing)\b/i,
    /\bdropp?(?:s|ed|ing)?\b/i, /\bdecreas(?:e|es|ed|ing)\b/i, /\bfluctuat(?:e|es|ed|ing)\b/i,
    /\bremain(?:s|ed|ing)?\b/i, /\bstay(?:s|ed|ing)?\b/i, /\bstable\b/i, /\bpeak(?:s|ed|ing)?\b/i,
    /\breach(?:es|ed|ing)?\b/i, /\bovertook\b/i, /\bhighest\b/i, /\blowest\b/i,
    /\blargest\b/i, /\bsmallest\b/i, /\bmore than\b/i, /\bless than\b/i, /\bwhereas\b/i,
    /\bwhile\b/i, /\bcompared with\b/i, /\bin contrast\b/i, /\brespectively\b/i
  ];
  const processPatterns = [
    /\bfirst(?:ly)?\b/i, /\binitially\b/i, /\bthen\b/i, /\bnext\b/i, /\bsubsequently\b/i,
    /\bafter(?:wards)?\b/i, /\bbefore\b/i, /\bfinally\b/i, /\bstage\b/i, /\bstep\b/i,
    /\bbegins?\b/i, /\bstarts?\b/i, /\bends?\b/i, /\bis followed by\b/i
  ];
  const mapPatterns = [
    /\bnorth(?:ern)?\b/i, /\bsouth(?:ern)?\b/i, /\beast(?:ern)?\b/i, /\bwest(?:ern)?\b/i,
    /\breplac(?:e|ed|ing)\b/i, /\bconvert(?:ed|s|ing)?\b/i, /\bexpand(?:ed|s|ing)?\b/i,
    /\bconstruct(?:ed|s|ing)?\b/i, /\bdemolish(?:ed|es|ing)?\b/i, /\brelocat(?:e|ed|es|ing)\b/i,
    /\bremain(?:s|ed|ing)?\b/i, /\btransform(?:ed|s|ing)?\b/i, /\bdevelop(?:ed|s|ing)?\b/i,
    /\bwas built\b/i, /\bwas removed\b/i
  ];
  const overviewPatterns = [
    /\boverall\b/i, /\bon the whole\b/i, /\bin general\b/i, /\bgenerally speaking\b/i,
    /\bit is (?:clear|apparent|evident) that\b/i, /\bthe (?:most )?striking feature\b/i,
    /\bthe main (?:feature|trend|pattern)\b/i, /\btaken together\b/i,
    /\bthe process (?:consists|comprises|involves)\b/i, /\bthere are \w+ stages\b/i
  ];
  const comparisonPatterns = [
    /\bwhereas\b/i, /\bwhile\b/i, /\bcompared (?:with|to)\b/i, /\bin contrast\b/i,
    /\bby comparison\b/i, /\bmore than\b/i, /\bless than\b/i, /\bthe highest\b/i,
    /\bthe lowest\b/i, /\brespectively\b/i, /\bdouble(?:d)?\b/i, /\btwice\b/i
  ];
  const bulletLine = /^\s*(?:[•●▪◦‣*]\s+|[-–—]\s+|\(?\d{1,2}[.)]\s+)/;
  const shortName = {
    chart: 'Chart / graph', graph: 'Chart / graph', table: 'Table', process: 'Process', map: 'Map', other: 'Other visual'
  };
  let cfg = null, ready = false;
  const countWords = (text) => (String(text || '').match(WORD_RE) || []).length;
  const words = (text) => countWords(text);
  const numbers = (text) => (String(text || '').match(NUMBER_RE) || []).map((v) => {
    const raw = v.replace(/\s/g, '').replace(/%$/, '').replace(/,/g, '');
    const n = Number(raw);
    return Number.isFinite(n) ? String(n) : raw;
  });
  const occurrences = (text, patterns) => patterns.reduce((n, re) => n + (re.test(text) ? 1 : 0), 0);
  const splitSentences = (text) => String(text || '').replace(/\b(?:e\.g|i\.e|etc)\./gi, (m) => m.replace('.', '¤')).split(/[.!?]+(?:[”’"')\]]*)?(?:\s+|$)/).map((s) => s.replace(/¤/g, '.').trim()).filter(Boolean);
  const splitParagraphs = (text) => String(text || '').trim().split(/\n\s*\n/).map((s) => s.trim()).filter(Boolean);
  function finding(code, severity, title, detail, action) {
    return { code, severity, title, detail, action };
  }
  function analyse(input = {}) {
    const task = input.task === 'task2' ? 'task2' : 'task1';
    const draft = String(input.draft || '');
    const prompt = String(input.prompt || '');
    const visualBrief = String(input.visualBrief || '');
    const visualType = ['chart', 'graph', 'table', 'process', 'map', 'other'].includes(input.visualType) ? input.visualType : 'chart';
    const count = countWords(draft);
    const minimum = task === 'task1' ? cfg?.writing?.task1MinimumWords || 150 : cfg?.writing?.task2MinimumWords || 250;
    const lines = draft.split(/\r?\n/).map((line, index) => ({ line: line.trim(), number: index + 1 })).filter((x) => x.line);
    const paragraphs = splitParagraphs(draft);
    const sentences = splitSentences(draft);
    const findings = [];
    const stats = {
      wordCount: count, minimumWords: minimum, minimumMet: count >= minimum,
      paragraphCount: paragraphs.length, sentenceCount: sentences.length,
      bulletLineCount: 0, noteLikeLineCount: 0, numberCount: 0,
      unsupportedNumberCount: 0, causalClaimSignals: 0, overviewSignals: 0, mainFeatureSignals: 0,
      visualType: task === 'task1' ? visualType : null
    };
    if (!draft.trim()) {
      findings.push(finding('empty-draft', 'blocker', 'Draft kiritilmagan', 'Tekshiruv uchun Writing Studio matni kerak.', 'Draft yozing yoki Writing Studio’dan mavjud matnni oching.'));
    } else if (!stats.minimumMet) {
      findings.push(finding('under-minimum', 'warning', `So‘zlar minimumdan kam: ${count}/${minimum}`, `${task === 'task1' ? 'Academic Task 1' : 'Academic Task 2'} uchun minimal so‘z soni bajarilmagan. Bu avtomatik band chegirmasi emas; javob hajmi va task coverage’ni qayta ko‘rib chiqing.`, `Asosiy fikrlarni tegishli dalil bilan rivojlantiring; takror yoki sun’iy filler qo‘shmang.`));
    }
    const bulletRows = lines.filter((x) => bulletLine.test(x.line));
    stats.bulletLineCount = bulletRows.length;
    if (bulletRows.length) {
      findings.push(finding('bullet-or-numbered-list', 'warning', 'Bullet / numbered-list format topildi', `${bulletRows.length} qator ro‘yxat belgisi bilan boshlangan (qatorlar: ${bulletRows.map((x) => x.number).slice(0, 8).join(', ')}). IELTS Writing javobi to‘liq, bog‘langan matn shaklida bo‘lishi kerak.`, 'Ro‘yxat qatorlarini mazmunini yo‘qotmasdan to‘liq gap va paragrafga aylantiring.'));
    }
    const noteLike = lines.filter((x) => {
      if (bulletLine.test(x.line)) return false;
      const wc = countWords(x.line);
      const hasSentenceEnd = /[.!?][”’"')\]]*\s*$/.test(x.line);
      const looksLikeHeading = /^([A-Z][A-Za-z /&-]{1,34}:\s*)/.test(x.line) && wc <= 8;
      return wc > 0 && wc <= 5 && !hasSentenceEnd && !looksLikeHeading;
    });
    stats.noteLikeLineCount = noteLike.length;
    const noteRatio = lines.length ? noteLike.length / lines.length : 0;
    if (noteLike.length >= 2 && (noteRatio >= 0.25 || noteLike.length >= 4)) {
      findings.push(finding('note-form', 'warning', 'Note-form yoki fragment qatorlari ehtimoli', `${noteLike.length} qisqa, tugallanmagan qator topildi. Bu heuristic signal; sarlavha yoki qisqa, grammatik jihatdan to‘liq gaplar xato deb avtomatik belgilanmaydi.`, 'Har bir fikr grammatik jihatdan to‘liq gap bo‘lib, oldingi/keyingi fikr bilan mantiqan bog‘langanini tekshiring.'));
    }
    if (paragraphs.length === 1 && count >= 100) {
      findings.push(finding('paragraphing-review', 'info', 'Paragraf tuzilishini ko‘rib chiqing', 'Uzun javob bitta paragrafda. Bu o‘z-o‘zidan noto‘g‘ri emas, lekin fikrlarni mantiqiy paragrafga ajratish coherence’ni aniqroq qilishi mumkin.', 'Yangi paragrafni faqat yangi vazifa yoki fikr boshlangan joyda oching.'));
    }

    if (task === 'task1') {
      stats.overviewSignals = occurrences(draft, overviewPatterns);
      let featurePatterns = trendPatterns;
      if (visualType === 'process') featurePatterns = processPatterns;
      else if (visualType === 'map') featurePatterns = mapPatterns;
      else if (visualType === 'other') featurePatterns = [...trendPatterns, ...processPatterns, ...mapPatterns];
      stats.mainFeatureSignals = occurrences(draft, featurePatterns);
      if (!stats.overviewSignals) {
        findings.push(finding('overview-not-detected', 'warning', 'Overview signali aniqlanmadi', 'Dastur aniq overview iborasini topmadi. Bu semantik baho emas: overview boshqa shaklda yozilgan bo‘lishi mumkin, shuning uchun matnni o‘zingiz tekshiring.', 'Academic Task 1’da asosiy umumiy xulosa yoki eng muhim naqsh/o‘zgarishlarni alohida, qisqa overviewda ifodalang.'));
      }
      if (!stats.mainFeatureSignals) {
        findings.push(finding('main-features-not-detected', 'warning', 'Asosiy xususiyat / trend signali kam', `${shortName[visualType]} turi uchun kutiladigan o‘zgarish, taqqoslash yoki bosqich signalini dastur topmadi. Bu topilma mazmunni to‘liq tushunmaydi va inson ko‘rigini almashtirmaydi.`, 'Eng muhim 2–3 xususiyatni tanlab, tegishli taqqoslash yoki jarayon bosqichlari bilan ko‘rsating.'));
      }
      stats.numberCount = numbers(draft).length;
      const sourceNumbers = numbers([visualBrief, prompt].filter(Boolean).join('\n'));
      const draftNumbers = numbers(draft);
      if (visualBrief.trim()) {
        const sourceSet = new Set(sourceNumbers);
        const unmatched = [...new Set(draftNumbers.filter((n) => !sourceSet.has(n)))];
        stats.unsupportedNumberCount = unmatched.length;
        if (unmatched.length) {
          findings.push(finding('unmatched-visual-values', 'warning', 'Visual brief’da aynan topilmagan sonlar', `${unmatched.slice(0, 8).join(', ')} qiymat(lar)i kiritilgan visual brief/prompt’da aynan topilmadi. Bu sonlar grafikdan noto‘g‘ri olingan degani emas: hosila hisob yoki boshqa format ham bo‘lishi mumkin; manba bilan qo‘lda solishtiring.`, 'Har bir qiymat, birlik, yil va foizni grafik bilan tekshiring; hisoblangan qiymat bo‘lsa, hisoblash asosini tekshiring.'));
        }
      } else if (draftNumbers.length) {
        findings.push(finding('visual-data-brief-missing', 'info', 'Raqamlarni tekshirish uchun visual data brief kiritilmagan', 'Dastur essay’dagi raqamlarni manba bilan taqqoslay olmaydi. Task promptning o‘zi grafikdagi qiymatlarni bermasligi mumkin.', 'Grafikdagi asosiy yorliq, qiymat, birlik va vaqt oralig‘ini alohida visual data brief maydoniga yozing.'));
      }
      stats.causalClaimSignals = occurrences(draft, causalPatterns);
      const briefExplainsCause = causalPatterns.some((re) => re.test(visualBrief || prompt));
      if (stats.causalClaimSignals && !briefExplainsCause) {
        findings.push(finding('possible-outside-speculation', 'warning', 'Grafikdan tashqari sababiy izoh ehtimoli', `${stats.causalClaimSignals} ta sabab/oqibat iborasi topildi. Agar sabab grafik yoki task’da bevosita berilmagan bo‘lsa, uni fakt sifatida yozish speculation bo‘lishi mumkin. Dastur mazmunni semantik tasdiqlamaydi.`, 'Faqat grafik ko‘rsatgan ma’lumotni tasvirlang; berilmagan sabablarni fakt sifatida kiritmang.'));
      }
      const numberSentences = sentences.filter((s) => new RegExp(NUMBER_RE.source).test(s));
      const comparisonSignals = occurrences(draft, comparisonPatterns);
      if (stats.numberCount >= 5 && sentences.length >= 3 && numberSentences.length / sentences.length >= 0.6 && comparisonSignals < 2) {
        findings.push(finding('mechanical-number-listing', 'warning', 'Raqamlarni mexanik sanash ehtimoli', `${stats.numberCount} ta son ${sentences.length} gapning ${numberSentences.length} tasida uchraydi, lekin aniq taqqoslash signallari kam. Bu avtomatik xato hukmi emas; raqamlar muhim xususiyatlarni ko‘rsatishi ham mumkin.`, 'Barcha raqamlarni ketma-ket sanash o‘rniga asosiy trendlarni guruhlang, taqqoslang va tanlangan qiymatlar bilan dalillang.'));
      }
      if (visualType === 'chart' || visualType === 'graph' || visualType === 'table') {
        // Chart-type visual summaries are expected to make a general pattern visible, but numeric claims still need human source checking.
        if (stats.overviewSignals && stats.mainFeatureSignals) {
          findings.push(finding('task1-summary-signals-found', 'success', 'Overview va asosiy trend signallari topildi', 'Matnda umumiy xulosa hamda trend/taqqoslashni ifodalovchi til signallari mavjud. Bu overview mazmunan to‘g‘ri yoki barcha key features qamrab olinganini isbotlamaydi.', 'Overview va tanlangan key features grafik bilan mazmunan mosligini tekshiring.'));
        }
      }
    }
    const blocking = findings.filter((x) => x.severity === 'blocker').length;
    const warnings = findings.filter((x) => x.severity === 'warning').length;
    const success = findings.filter((x) => x.severity === 'success').length;
    return {
      release: VERSION, task, visualType: task === 'task1' ? visualType : null,
      reviewAllowed: true, isBandScore: false, canClaimOfficialScore: false,
      status: blocking ? 'needs-draft' : warnings ? 'review-flags' : 'checks-clear',
      statistics: stats, paragraphs: paragraphs.length, sentences: sentences.length,
      counts: { blockers: blocking, warnings, success, total: findings.length },
      findings
    };
  }
  function escapeHtml(value) {
    return String(value ?? '').replace(/[&<>"']/g, (c) => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]));
  }
  function renderReport(report) {
    if (!report) return '<p class="s105-empty">Matnni tekshirish uchun tugmani bosing.</p>';
    const s = report.statistics;
    const label = report.status === 'checks-clear' ? 'Heuristic tekshiruvlarda flag topilmadi' : report.status === 'needs-draft' ? 'Draft kerak' : 'Qo‘lda ko‘rib chiqish kerak';
    return `<div class="s105-report-head"><strong>${escapeHtml(label)}</strong><span>${s.wordCount}/${s.minimumWords} words · ${report.counts.warnings} warning · ${report.counts.blockers} blocker</span></div>
      <div class="s105-report-stats"><span>Paragraphs <b>${s.paragraphCount}</b></span><span>Bullet lines <b>${s.bulletLineCount}</b></span><span>Note-like lines <b>${s.noteLikeLineCount}</b></span>${report.task === 'task1' ? `<span>Overview signals <b>${s.overviewSignals}</b></span><span>Main feature signals <b>${s.mainFeatureSignals}</b></span><span>Unmatched values <b>${s.unsupportedNumberCount}</b></span>` : ''}</div>
      ${report.findings.length ? `<ul class="s105-findings">${report.findings.map((f) => `<li class="s105-${escapeHtml(f.severity)}"><div><b>${escapeHtml(f.title)}</b><span>${escapeHtml(f.severity.toUpperCase())}</span></div><p>${escapeHtml(f.detail)}</p><small>${escapeHtml(f.action)}</small></li>`).join('')}</ul>` : '<p class="s105-empty">Heuristic flag topilmadi. Bu grammatika, mazmun yoki band avtomatik tasdiqlandi degani emas.</p>'}
      <p class="s105-disclaimer">Bu dasturiy ogohlantirishlar — IELTS band score emas, official examiner bahosi emas va AI/teacher review o‘rnini bosmaydi. “Flag yo‘q” natijasi essay mukammal degani emas.</p>`;
  }
  function weighting(task1, task2) {
    const a = Number(task1), b = Number(task2);
    if (!Number.isFinite(a) || !Number.isFinite(b)) return null;
    return Number(((a + 2 * b) / 3).toFixed(2));
  }
  function promptAddendum(report, visualBrief) {
    if (!report) return 'No programmatic report available; review the full response manually.';
    return [
      `PROGRAMMATIC GUARDRAIL SUMMARY (${report.task}):`,
      `Word count: ${report.statistics.wordCount}; required minimum: ${report.statistics.minimumWords}; minimum met: ${report.statistics.minimumMet}.`,
      `Findings are heuristic, advisory signals only; they are not band deductions and do not prove that a feature is correct or incorrect.`,
      `Visual type: ${report.visualType || 'not applicable'}.`,
      `Visual data brief supplied by learner: ${visualBrief ? 'yes; treat as an unverified learner transcription and compare each claim with it' : 'no; state that numeric/source verification is incomplete'}.`,
      `Findings: ${report.findings.map((f) => `- ${f.severity.toUpperCase()} ${f.title}: ${f.detail}`).join('\n') || '- No deterministic flags; still assess the full content manually.'}`,
      `Task 1 only: assess whether the overview accurately summarises the visual's main pattern and whether selected key features are supported by the provided visual brief. Do not reward an overview phrase by itself. Do not invent or infer causes beyond visual data.`,
      `Connected writing: identify any bullet / note-form material and recommend conversion to full connected prose; do not apply an invented automatic numerical deduction.`,
      `Final Writing task weighting (only when both task scores are available): Task 1 contributes one-third; Task 2 contributes two-thirds. Each of the four criteria remains equally weighted within its task. Do not calculate a final Writing projection from a single task.`
    ].join('\n');
  }
  async function init() {
    if (ready) return info();
    if (!g.IELTSBoostStage87WritingAssessment || !g.IELTSBoostStage86WritingStudio) throw new Error('Stage105 requires Stage86 Writing Studio and Stage87 Assessment.');
    const response = await g.fetch(URL, { cache: 'no-cache', credentials: 'same-origin' });
    if (!response.ok) throw new Error('Stage105 config HTTP ' + response.status);
    cfg = await response.json();
    if (cfg.stage !== 105 || cfg.release !== VERSION || cfg.writing?.task1MinimumWords !== 150 || cfg.writing?.task2MinimumWords !== 250 || cfg.writing?.task1Share !== 1 / 3 || cfg.writing?.task2Share !== 2 / 3 || cfg.checks?.connectedTextRequired !== true) throw new Error('Stage105 Writing Guardrails configuration invalid.');
    ready = true;
    return info();
  }
  function info() {
    return {
      ready, version: VERSION, task1MinimumWords: cfg?.writing?.task1MinimumWords || 150,
      task2MinimumWords: cfg?.writing?.task2MinimumWords || 250,
      task1Weight: cfg?.writing?.task1Share || 1 / 3, task2Weight: cfg?.writing?.task2Share || 2 / 3,
      task1Checks: ['minimum-words','connected-text','overview','main-features','visual-grounding','non-speculation','non-mechanical-reporting'],
      task2Checks: ['minimum-words','connected-text'], heuristicOnly: true, officialBandScore: false
    };
  }
  g.IELTSBoostStage105WritingGuardrails = Object.freeze({ version: VERSION, init, info, analyse, countWords, weighting, promptAddendum, renderReport });
})(window);
