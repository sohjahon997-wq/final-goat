/* Stage 107 · Evidence-led Writing revision and lexical intelligence.
 * All analysis and revision history stays on-device. No essay is uploaded by this module.
 * Lexical sources are user-imported ACL/AWL or the existing IELTS Boost contextual seed bank.
 */
(function (g, d) {
  'use strict';
  const VERSION = '107.0.0-writing-revision-lexical-intelligence';
  const AWL_EXPECTED = 570;
  const MAX_IMPORT_BYTES = 2 * 1024 * 1024;
  const MAX_FAMILIES = 700;
  const CORE = g.__IELTS_BOOST_CORE__;
  const $ = (s, root = d) => root.querySelector(s);
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const WORD_RE = /[A-Za-z]+(?:['’][A-Za-z]+)*(?:-[A-Za-z]+)*/g;
  const STOP = new Set(('a an the and or but if then than so because as at by for from in into of on onto to with without about above after before between during through under over against around among is are was were be been being am do does did have has had can could may might must shall should will would i you he she it we they me him her us them my your his its our their this that these those there here who whom which what when where why how very more most less least some any many much few several each every both all another other same such own not no yes also just only still even quite rather especially generally overall firstly secondly finally moreover however therefore thus instead while whereas'.split(/\s+/)));
  const VERB_HINTS = new Set(('be am is are was were been being have has had do does did can could may might must shall should will would become becomes became make makes made take takes took give gives gave get gets got go goes went gone work works worked study studies studied learn learns learned learnt improve improves improved increase increases increased decrease decreases decreased rise rises rose fall falls fell remain remains remained affect affects affected cause causes caused lead leads led provide provides provided require requires required support supports supported show shows showed suggest suggests suggested indicate indicates indicated consider considers considered believe believes believed think thinks thought argue argues argued claim claims claimed explain explains explained demonstrate demonstrates demonstrated represent represents represented'.split(/\s+/)));
  const ACADEMIC_ACTIONS = [
    ['clarify-claim', 'Asosiy fikrni aniqroq ayt', 'Paragrafning birinchi yoki ikkinchi gapida bitta asosiy da’vo borligini tekshir.'],
    ['add-reason', 'Sababni rivojlantir', '“Why?” savoliga javob beradigan sabab yoki mexanizmni izohla.'],
    ['add-example', 'Mos dalil yoki misol qo‘sh', 'Misolni mavzuga bog‘la va u da’voni qanday qo‘llab-quvvatlashini tushuntir.'],
    ['explain-effect', 'Natija yoki ta’sirni och', 'Da’vo va uning oqibati o‘rtasidagi bog‘lanishni aniq ko‘rsat.'],
    ['tighten-link', 'Mantiqiy bog‘lanishni kuchaytir', 'Gaplar bir xil fikrni takrorlamasdan, oldingi fikrni keyingi bosqichga olib o‘tsin.'],
    ['check-scope', 'Fikr doirasini tekshir', 'Juda keng, mutlaq yoki dalilsiz umumlashtirishni aniqroq chegarala.'],
    ['verify-data', 'Ma’lumotni manba bilan tekshir', 'Task 1 bo‘lsa, har bir raqam, birlik, yil va trendni o‘quvchi kiritgan visual brief bilan solishtir.'],
    ['improve-precision', 'So‘z tanlovini aniqlashtir', 'Umumiy yoki noaniq so‘z o‘rniga aynan shu kontekstga mos ifodani tanla.']
  ];
  let cfg = null, stage58 = null, ready = false, latest = null, latestInput = null, selectedIndex = 0, message = '';

  function snapshot() { return CORE?.getStateSnapshot?.() || {}; }
  function root() {
    const raw = snapshot().stage107WritingRevision;
    if (!raw || typeof raw !== 'object') return { schema: 1, awl: { entries: [], sourceImport: null }, revisions: [] };
    return {
      schema: 1,
      awl: { entries: Array.isArray(raw.awl?.entries) ? raw.awl.entries : [], sourceImport: raw.awl?.sourceImport || null },
      revisions: Array.isArray(raw.revisions) ? raw.revisions : []
    };
  }
  function mutate(fn) {
    if (!CORE?.updateState) throw new Error('Stage 107: local state API mavjud emas.');
    CORE.updateState(state => {
      const box = state.stage107WritingRevision && typeof state.stage107WritingRevision === 'object'
        ? state.stage107WritingRevision : { schema: 1, awl: { entries: [], sourceImport: null }, revisions: [] };
      box.schema = 1;
      box.awl = box.awl && typeof box.awl === 'object' ? box.awl : { entries: [], sourceImport: null };
      box.awl.entries = Array.isArray(box.awl.entries) ? box.awl.entries : [];
      box.revisions = Array.isArray(box.revisions) ? box.revisions : [];
      fn(box);
      state.stage107WritingRevision = box;
    }, false);
  }
  function tidy(v) { return String(v ?? '').replace(/[\u00a0\t]+/g, ' ').replace(/\s+/g, ' ').trim(); }
  function norm(v) { return tidy(v).toLocaleLowerCase('en-GB').replace(/[’]/g, "'").replace(/[^a-z0-9' -]/g, ' ').replace(/\s+/g, ' ').trim(); }
  function words(v) { return String(v ?? '').match(WORD_RE) || []; }
  function countWords(v) { return words(v).length; }
  function tokens(v) { return words(v).map(x => x.toLocaleLowerCase('en-GB').replace(/[’]/g, "'")); }
  function splitParagraphs(v) { return String(v ?? '').trim().split(/\r?\n\s*\r?\n/).map(x => x.trim()).filter(Boolean); }
  function splitSentences(v) {
    return String(v ?? '').replace(/\b(?:e\.g|i\.e|etc)\./gi, x => x.replace('.', '¤'))
      .split(/[.!?]+(?:[”’"')\]]*)?(?:\s+|$)/).map(x => x.replace(/¤/g, '.').trim()).filter(Boolean);
  }
  function unique(items) { return [...new Set(items)]; }
  function frequency(list) { const out = new Map(); list.forEach(x => out.set(x, (out.get(x) || 0) + 1)); return out; }
  function currentContext() { return g.IELTSBoostStage86WritingStudio?.getContext?.() || { day: 1, task: 'task1', draft: '' }; }
  function currentDraft() {
    const ctx = currentContext();
    return $('[data-s87-draft]')?.value ?? $('[data-s86-draft]')?.value ?? ctx.draft ?? '';
  }
  function currentPrompt() { return $('[data-s87-prompt]')?.value || ''; }
  function currentVisualBrief() { return $('[data-s105-visual-brief]')?.value || ''; }
  function aclRows() {
    try { return g.IELTSBoostStage103ACL?.allEntries?.() || []; } catch (_) { return []; }
  }
  function aclPhrase(row) { return [row.prefix, row.component1, row.component2, row.suffix].filter(Boolean).join(' '); }
  function aclMatches(text) {
    const body = ` ${norm(text)} `;
    return aclRows().filter(row => {
      const phrase = norm(aclPhrase(row));
      if (!phrase) return false;
      return body.includes(` ${phrase} `);
    }).map(row => ({ id: String(row.id), phrase: aclPhrase(row), category: row.category || `${row.pos1}-${row.pos2}`, sourceKind: row.sourceKind || 'imported-acl' }));
  }
  function nearAclCandidates(text) {
    const rows = aclRows();
    if (!rows.length) return [];
    const sentences = splitSentences(text).map(tokens);
    const output = [];
    const exactIds = new Set(aclMatches(text).map(x => x.id));
    // Index sentence-local n-gram positions once. This avoids rescanning every
    // sentence for both components of all 2,469 ACL rows on each paragraph render.
    const componentTokens = rows.flatMap(row => [tokens(row.component1 || '').length, tokens(row.component2 || '').length]);
    const maxN = Math.min(8, Math.max(1, ...componentTokens));
    const indexed = sentences.map(sentence => {
      const positions = new Map();
      for (let n = 1; n <= maxN; n++) {
        for (let i = 0; i + n <= sentence.length; i++) {
          const key = sentence.slice(i, i + n).join(' ');
          if (!positions.has(key)) positions.set(key, []);
          positions.get(key).push(i);
        }
      }
      return positions;
    });
    for (const row of rows) {
      const first = tokens(row.component1 || ''), second = tokens(row.component2 || '');
      if (!first.length || !second.length) continue;
      const firstKey = first.join(' '), secondKey = second.join(' ');
      let match = null;
      for (const positions of indexed) {
        const left = positions.get(firstKey) || [], right = positions.get(secondKey) || [];
        if (!left.length || !right.length) continue;
        const rightSet = new Set(right), leftSet = new Set(left);
        for (const a of left) {
          for (let gap = 0; gap <= 3; gap++) {
            if (rightSet.has(a + first.length + gap)) { match = { phrase: aclPhrase(row), gap, order: 'expected' }; break; }
          }
          if (match) break;
        }
        if (!match) for (const b of right) {
          for (let gap = 0; gap <= 3; gap++) {
            if (leftSet.has(b + second.length + gap)) { match = { phrase: aclPhrase(row), gap, order: 'reversed' }; break; }
          }
          if (match) break;
        }
        if (match) break;
      }
      if (match && !exactIds.has(String(row.id))) output.push({ id: String(row.id), ...match, category: row.category || `${row.pos1}-${row.pos2}` });
      if (output.length >= 24) break;
    }
    return output;
  }
  function awlMatches(text) {
    const bank = root().awl.entries;
    if (!bank.length) return [];
    const body = new Set(tokens(text));
    const found = [];
    for (const row of bank) {
      const variants = [row.headword, ...(row.forms || [])].flatMap(x => tokens(x));
      const hit = unique(variants).filter(x => x && body.has(x));
      if (hit.length) found.push({ headword: row.headword, matchedForms: hit, sublist: row.sublist || null });
    }
    return found;
  }
  function contentTerms(text) {
    return tokens(text).filter(x => x.length >= 4 && !STOP.has(x) && !/^\d+$/.test(x));
  }
  function ngrams(terms, n) {
    const out = [];
    for (let i = 0; i <= terms.length - n; i++) out.push(terms.slice(i, i + n).join(' '));
    return out;
  }
  function promptEcho(prompt, draft) {
    const p = contentTerms(prompt), body = ` ${norm(draft)} `;
    const phrases = [];
    for (const n of [4, 3, 2]) {
      const counts = frequency(ngrams(p, n));
      for (const [phrase, pCount] of counts) {
        const escaped = phrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const hits = (body.match(new RegExp(` ${escaped} `, 'g')) || []).length;
        if (pCount === 1 && hits > 0) phrases.push({ phrase, n, occurrences: hits });
      }
    }
    return phrases.sort((a, b) => b.n - a.n || b.occurrences - a.occurrences).slice(0, 16);
  }
  function repeatedTerms(text, prompt) {
    const counts = frequency(contentTerms(text));
    const promptSet = new Set(contentTerms(prompt));
    return [...counts.entries()].filter(([term, count]) => count >= 3)
      .map(([term, count]) => ({ term, count, alsoInPrompt: promptSet.has(term) }))
      .sort((a, b) => b.count - a.count || a.term.localeCompare(b.term)).slice(0, 20);
  }
  function grammarChecks(text) {
    const findings = [];
    const source = String(text || '');
    const add = (code, severity, title, example, guidance, scope = 'sentence') => findings.push({ code, severity, title, example: String(example || '').slice(0, 150), guidance, scope });
    const duplicate = source.match(/\b([A-Za-z]{2,})\s+\1\b/ig);
    if (duplicate?.length) add('repeated-adjacent-word', 'medium', 'Yonma-yon takrorlangan so‘z', duplicate.slice(0, 3).join('; '), 'Takror tasodifiymi yoki ataylab urg‘u berilganmi, tekshir; tasodifiy bo‘lsa bittasini olib tashla.');
    const badArticles = [...source.matchAll(/\b(an)\s+([bcdfghjklmnpqrstvwxyz][a-z-]{2,})\b|\b(a)\s+([aeiou][a-z-]{2,})\b/ig)];
    if (badArticles.length) add('article-sound-check', 'low', 'A/an artiklini talaffuz bo‘yicha tekshir', badArticles.slice(0, 4).map(m => m[0]).join('; '), 'A/an tanlovi harfga emas, keyingi so‘zning boshlang‘ich tovushiga bog‘liq. Qisqartmalar va istisnolarni qo‘lda tekshir.');
    const thirdPerson = [...source.matchAll(/\b(he|she|it|this|that|the government|the company|the system|each person|every student)\s+(go|do|have|make|take|give|get|work|study|learn|increase|decrease|rise|fall|remain|affect|cause|lead|provide|require|support|show|suggest|indicate|consider|believe|think|argue|claim|explain|demonstrate)\b/ig)];
    if (thirdPerson.length) add('possible-third-person-agreement', 'medium', 'Subject–verb agreement ehtimoli', thirdPerson.slice(0, 4).map(m => m[0]).join('; '), 'Present simple’da he/she/it yoki birlik subject odatda -s/-es shaklidagi fe’lni talab qiladi. Modal fe’l yoki boshqa zamon bo‘lsa, signal mos kelmasligi mumkin.');
    const pluralIs = [...source.matchAll(/\b(people|children|students|governments|companies|individuals|students|many people|these factors|those problems)\s+is\b/ig)];
    if (pluralIs.length) add('possible-plural-copula', 'medium', 'Ko‘plik subject bilan “is” ehtimoli', pluralIs.slice(0, 4).map(m => m[0]).join('; '), 'Subject birlik yoki ko‘plik ekanini va gapdagi haqiqiy ega nimani anglatishini qayta tekshir.');
    const didPast = [...source.matchAll(/\b(did|does|do)\s+([a-z]{3,}ed)\b/ig)];
    if (didPast.length) add('possible-auxiliary-base-form', 'medium', 'Yordamchi fe’ldan keyingi fe’l shaklini tekshir', didPast.slice(0, 3).map(m => m[0]).join('; '), 'Do/does/did’dan keyin odatda base form ishlatiladi; bu signal sifatdosh yoki boshqa konstruksiyani noto‘g‘ri belgilashi mumkin.');
    const doubleComparatives = [...source.matchAll(/\bmore\s+(easier|better|faster|slower|cheaper|bigger|smaller|higher|lower|stronger|weaker|worse|larger|shorter|longer)\b/ig)];
    if (doubleComparatives.length) add('double-comparative-check', 'medium', 'Ikki karra comparative shakl ehtimoli', doubleComparatives.slice(0, 4).map(m => m[0]).join('; '), 'More + -er comparative ko‘pincha ikki karra darajalanish bo‘ladi. Istisno kontekst va so‘z turkumini tekshir.');
    const discussAbout = [...source.matchAll(/\bdiscuss\s+about\b/ig)];
    if (discussAbout.length) add('discuss-about', 'medium', '“Discuss about” birikmasini tekshir', discussAbout.slice(0, 3).map(m => m[0]).join('; '), 'Discuss fe’li odatda bevosita object oladi; “discuss the issue” shaklini tekshir.');
    const despiteOf = [...source.matchAll(/\bdespite\s+of\b/ig)];
    if (despiteOf.length) add('despite-of', 'medium', '“Despite of” birikmasini tekshir', despiteOf.slice(0, 3).map(m => m[0]).join('; '), 'Despite’dan keyin ot/gerund to‘g‘ridan-to‘g‘ri keladi; “in spite of” esa of bilan ishlatiladi.');
    const uncountables = [...source.matchAll(/\b(informations|advices|homeworks|furnitures|equipments|knowledges)\b/ig)];
    if (uncountables.length) add('uncountable-noun-form', 'medium', 'Uncountable noun ko‘plik shaklida ishlatilgan bo‘lishi mumkin', unique(uncountables.map(m => m[0].toLowerCase())).join('; '), 'Information, advice, homework, furniture, equipment va knowledge odatda uncountable. Kerak bo‘lsa “pieces/items of …” ishlat.');
    const althoughBut = [...source.matchAll(/\balthough\b[^.!?]{0,220}\bbut\b/ig)];
    if (althoughBut.length) add('although-but-check', 'low', 'Although + but konstruktsiyasini tekshir', althoughBut.slice(0, 2).map(m => m[0].slice(0, 100)).join(' / '), 'Although bilan boshlangan concessive clause’da but’ni qo‘shish ko‘pincha ortiqcha; gap tuzilishini tekshir.');
    const longSentences = splitSentences(source).filter(s => countWords(s) > 35);
    if (longSentences.length) add('long-sentence-review', 'low', 'Juda uzun gaplar', `${longSentences.length} ta gapda 35+ so‘z bor.`, 'Gapni avtomatik bo‘lish shart emas. Har bir clause aniq, grammatik jihatdan boshqariladigan va mantiqan bog‘langanini tekshir.');
    const fragments = splitSentences(source).filter(s => {
      const ts = tokens(s);
      if (ts.length < 3 || ts.length > 5) return false;
      return !ts.some(t => VERB_HINTS.has(t));
    });
    if (fragments.length) add('possible-fragment', 'low', 'Qisqa fragment ehtimoli', fragments.slice(0, 3).join(' / '), 'Bu to‘liq gap, sarlavha yoki ataylab qisqa konstruktsiya bo‘lishi mumkin. Finite verb va gapning vazifasini qo‘lda tekshir.');
    return findings;
  }
  function paragraphAnalysis(paragraph, index, prompt, task, visualBrief) {
    const pContent = contentTerms(paragraph), sentences = splitSentences(paragraph);
    const freq = frequency(pContent), repeats = [...freq.entries()].filter(([, n]) => n >= 2).map(([term, count]) => ({ term, count }));
    const promptSet = new Set(contentTerms(prompt));
    const echo = unique(pContent.filter(term => promptSet.has(term)));
    const starts = sentences.map(s => tokens(s)[0]).filter(Boolean), starterRepeats = [...frequency(starts).entries()].filter(([, n]) => n >= 2);
    const grammar = grammarChecks(paragraph);
    const collocations = aclMatches(paragraph), nearCollocations = nearAclCandidates(paragraph), awl = awlMatches(paragraph);
    const longSentences = sentences.filter(s => countWords(s) > 35).length;
    const veryShort = sentences.filter(s => countWords(s) <= 5).length;
    const findings = [];
    if (countWords(paragraph) < 35 && task === 'task2') findings.push({ code: 'short-development', severity: 'low', title: 'Paragraf qisqa — rivojlantirishni tekshir', detail: 'Task 2 body paragraph uchun fikr, sabab va izoh yetarliligini ko‘rib chiq.' });
    if (echo.length >= 4) findings.push({ code: 'prompt-echo', severity: 'medium', title: 'Savol leksikasiga yuqori qaytish', detail: `${echo.slice(0, 8).join(', ')} kabi prompt atamalari ushbu paragrafda qayta ishlatilgan. Ba’zilari zarur termin bo‘lishi mumkin.` });
    if (repeats.length) findings.push({ code: 'lexical-repetition', severity: 'low', title: 'Mazmunli so‘z takrorlari', detail: repeats.slice(0, 6).map(x => `${x.term} ×${x.count}`).join(', ') });
    if (starterRepeats.length) findings.push({ code: 'sentence-starter-repetition', severity: 'low', title: 'Bir xil gap boshlanishi takrorlangan', detail: starterRepeats.map(x => `${x[0]} ×${x[1]}`).join(', ') });
    if (longSentences) findings.push({ code: 'long-sentence', severity: 'low', title: 'Uzun gap(lar)ni qayta ko‘rib chiq', detail: `${longSentences} ta gap 35 so‘zdan uzun.` });
    if (veryShort >= 2) findings.push({ code: 'short-sentence-cluster', severity: 'low', title: 'Ko‘p qisqa gaplar', detail: `${veryShort} ta gap 5 yoki undan kam so‘zdan iborat. Qisqa gaplarning vazifasini tekshir.` });
    if (grammar.length) findings.push({ code: 'grammar-review', severity: grammar.some(x => x.severity === 'medium') ? 'medium' : 'low', title: 'Grammatika bo‘yicha tekshiruv signallari', detail: `${grammar.length} ta heuristic signal; avtomatik hukm emas.` });
    if (task === 'task1' && visualBrief.trim()) {
      const values = [...paragraph.matchAll(/\b\d+(?:,\d{3})*(?:\.\d+)?\s?%?\b/g)].map(x => x[0]);
      const briefNorm = norm(visualBrief);
      const unmatched = values.filter(v => !briefNorm.includes(norm(v)));
      if (unmatched.length) findings.push({ code: 'visual-value-check', severity: 'medium', title: 'Visual brief bilan tekshiriladigan qiymatlar', detail: unmatched.slice(0, 5).join(', ') + ' — hosila hisob yoki format farqi bo‘lishi mumkin; qo‘lda solishtir.' });
    }
    const severityWeight = { high: 24, medium: 13, low: 6 };
    let priority = findings.reduce((sum, item) => sum + (severityWeight[item.severity] || 0), 0);
    priority += Math.min(18, repeats.reduce((sum, x) => sum + Math.max(0, x.count - 2) * 3, 0));
    priority += Math.min(12, echo.length * 2);
    priority += Math.min(10, starterRepeats.length * 3);
    // Correct lexical evidence is not a weakness; never increase priority just because ACL/AWL is used.
    priority = Math.min(100, Math.round(priority));
    return {
      index, text: paragraph, wordCount: countWords(paragraph), sentenceCount: sentences.length,
      priorityIndex: priority, findings, repeatedTerms: repeats, promptEcho: echo,
      grammar, collocations, nearCollocations, awl, sentenceStarterRepeats: starterRepeats.map(x => x[0])
    };
  }
  function phraseInText(text, phrase) {
    const target = norm(phrase);
    return !!target && (` ${norm(text)} `).includes(` ${target} `);
  }
  function contextualAlternatives(draft) {
    const bank = stage58?.items || [];
    return bank.filter(item => phraseInText(draft, item.headword.replace(/\s*\([^)]*\)\s*/g, ' ')))
      .map(item => ({ headword: item.headword, category: item.category, alternatives: (item.alternatives || []).slice(0, 4), warning: item.warning || 'Variantlar kontekstga bog‘liq; to‘g‘ridan-to‘g‘ri almashtiriladigan sinonimlar emas.' })).slice(0, 12);
  }
  function contextualReplacementReview(draft) {
    const bank = stage58?.items || [];
    const findings = [];
    // Compare inside each paragraph; using a headword in paragraph 2 must not
    // hide a context shift where a possible substitute appears in paragraph 1.
    splitParagraphs(draft).forEach((paragraph, paragraphIndex) => {
      if (findings.length >= 16) return;
      for (const item of bank) {
        const sourcePresent = phraseInText(paragraph, item.headword.replace(/\s*\([^)]*\)\s*/g, ' '));
        for (const alternative of (item.alternatives || [])) {
          if (phraseInText(paragraph, alternative.term) && !sourcePresent) {
            findings.push({ paragraphIndex, headword: item.headword, alternative: alternative.term, nuance: alternative.nuance, category: item.category, warning: item.warning || 'Mazkur ifoda faqat ma’no va sintaksis mos kelsa ishlatiladi.' });
          }
        }
        if (findings.length >= 16) break;
      }
    });
    return findings;
  }
  function coachingActions(paragraph) {
    const map = {
      'short-development': ['add-reason','add-example','explain-effect'],
      'prompt-echo': ['clarify-claim','improve-precision'],
      'lexical-repetition': ['improve-precision'],
      'sentence-starter-repetition': ['tighten-link'],
      'long-sentence': ['tighten-link'],
      'grammar-review': ['clarify-claim'],
      'visual-value-check': ['verify-data']
    };
    const ids = new Set(paragraph.findings.flatMap(f => map[f.code] || []));
    if (!ids.size) ids.add('check-scope');
    return ACADEMIC_ACTIONS.filter(x => ids.has(x[0])).map(x => ({ id: x[0], title: x[1], guidance: x[2] }));
  }
  function analyse(input = {}) {
    const task = input.task === 'task2' ? 'task2' : 'task1';
    const draft = String(input.draft || '').trim();
    const prompt = String(input.prompt || '').trim();
    const visualBrief = String(input.visualBrief || '').trim();
    const paragraphs = splitParagraphs(draft).map((p, i) => paragraphAnalysis(p, i, prompt, task, visualBrief));
    const weakest = paragraphs.slice().sort((a, b) => b.priorityIndex - a.priorityIndex || a.index - b.index)[0] || null;
    return {
      task, wordCount: countWords(draft), paragraphCount: paragraphs.length,
      weakestParagraphIndex: weakest?.index ?? -1,
      weakestPriorityIndex: weakest?.priorityIndex ?? 0,
      paragraphs,
      repeatedTerms: repeatedTerms(draft, prompt),
      promptEchoPhrases: promptEcho(prompt, draft),
      contextualAlternatives: contextualAlternatives(draft),
      contextualReplacementReview: contextualReplacementReview(draft),
      collocations: aclMatches(draft), nearCollocations: nearAclCandidates(draft), awlMatches: awlMatches(draft),
      aclSourceCount: aclRows().length,
      aclComplete: !!g.IELTSBoostStage103ACL?.info?.().fullImport,
      awlImportedCount: root().awl.entries.length,
      awlShapeVerified: root().awl.entries.length === AWL_EXPECTED && !!root().awl.sourceImport?.shapeVerified,
      awlSourceAuthenticated: false,
      grammar: grammarChecks(draft),
      disclaimers: [
        'Weakest-paragraph priority — local heuristic, not an IELTS band or semantic examiner judgement.',
        'Grammar signals — pattern-based suggestions; false positives and missed errors are possible.',
        'No synonym is automatically substituted. Every alternative requires context review.',
        'ACL matches are evidence of presence, not proof that the collocation is semantically or grammatically correct.'
      ]
    };
  }
  function getSavedRevisions(task, day) {
    return root().revisions.filter(r => r.task === task && Number(r.day) === Number(day)).sort((a, b) => String(b.savedAt).localeCompare(String(a.savedAt))).slice(0, 12);
  }
  function priorityLabel(n) { return n >= 50 ? 'Yuqori revision ustuvorligi' : n >= 25 ? 'O‘rta revision ustuvorligi' : n > 0 ? 'Past revision ustuvorligi' : 'Kuchli signal aniqlanmadi'; }
  function renderAlternatives(items) {
    if (!items.length) return '<p class="s107-muted">Kontekst bankidagi aniq headword’lar topilmadi. Bu sinonim yo‘q degani emas; o‘zboshimchalik bilan sinonim yaratilmadi.</p>';
    return items.map(item => `<article class="s107-alt"><header><b>${esc(item.headword)}</b><small>${esc(item.category)}</small></header><ul>${item.alternatives.map(a => `<li><b>${esc(a.term)}</b> — ${esc(a.nuance)}</li>`).join('')}</ul><p>${esc(item.warning || '')}</p></article>`).join('');
  }
  function renderResults(report) {
    if (!report || !report.paragraphs.length) return '<p class="s107-empty">Avval Writing Studio’da draft yozing va task promptini kiriting.</p>';
    const pCards = report.paragraphs.map(p => `<article class="s107-paragraph ${p.index === report.weakestParagraphIndex ? 'is-weakest' : ''}">
      <div class="s107-paragraph-head"><b>Paragraf ${p.index + 1}</b><span>Revision priority ${p.priorityIndex}/100</span></div>
      <p>${esc(p.text.slice(0, 290))}${p.text.length > 290 ? '…' : ''}</p>
      <small>${p.wordCount} words · ${p.sentenceCount} sentences · ${esc(priorityLabel(p.priorityIndex))}</small>
      ${p.findings.length ? `<ul>${p.findings.map(f => `<li><b>${esc(f.title)}</b> — ${esc(f.detail)}</li>`).join('')}</ul>` : '<p class="s107-ok">Heuristic signal kam; baribir mazmun va dalilni o‘zingiz tekshiring.</p>'}
      <button type="button" data-s107-select="${p.index}">${p.index === report.weakestParagraphIndex ? 'Eng zaif paragrafni qayta ishlash' : 'Ushbu paragrafni tanlash'}</button>
    </article>`).join('');
    const repeats = report.repeatedTerms.length ? report.repeatedTerms.map(x => `<span class="s107-chip">${esc(x.term)} ×${x.count}${x.alsoInPrompt ? ' · prompt' : ''}</span>`).join('') : '<p class="s107-muted">3+ marta takrorlangan mazmunli so‘z topilmadi.</p>';
    const echoes = report.promptEchoPhrases.length ? report.promptEchoPhrases.map(x => `<li><b>${esc(x.phrase)}</b> — draft’da ${x.occurrences} marta uchraydi. Faqat zarur bo‘lsa, fikrni qayta tuzing; muhim terminlarni majburan almashtirmang.</li>`).join('') : '<li>2–4 so‘zli aniq prompt iborasi takrori topilmadi.</li>';
    const grammar = report.grammar.length ? report.grammar.map(x => `<li><b>${esc(x.title)}</b> — ${esc(x.example)}<small>${esc(x.guidance)}</small></li>`).join('') : '<li>Cheklangan local pattern check’da grammatik signal topilmadi. Bu xatosiz degani emas.</li>';
    const colloc = report.collocations.length ? report.collocations.slice(0, 20).map(x => `<span class="s107-chip">${esc(x.phrase)} · ${esc(x.sourceKind)}</span>`).join('') : '<p class="s107-muted">Hozirgi ACL bankida aniq match topilmadi. Import qilinmagan iboralar tekshirilmagan hisoblanadi.</p>';
    const nearColloc = report.nearCollocations.length ? `<p class="s107-muted">Possible separated component pairs — manual check only:</p><ul>${report.nearCollocations.slice(0, 8).map(x => `<li>${esc(x.phrase)} · ${x.order === 'reversed' ? 'component order may be reversed' : `components separated by ${x.gap} word(s)`}; this is not automatically an error.</li>`).join('')}</ul>` : ''; 
    const awl = report.awlMatches.length ? report.awlMatches.slice(0, 30).map(x => `<span class="s107-chip">${esc(x.headword)}${x.matchedForms.length ? ` · ${esc(x.matchedForms.join(', '))}` : ''}</span>`).join('') : '<p class="s107-muted">AWL manbasini import qilmagansiz yoki essay’da match topilmadi.</p>';
    return `<div class="s107-summary"><div><b>${report.wordCount}</b><small>essay words</small></div><div><b>${report.paragraphCount}</b><small>paragraphs</small></div><div><b>${report.aclSourceCount}</b><small>ACL source entries</small></div><div><b>${report.awlImportedCount}</b><small>AWL families imported</small></div></div>
      ${report.weakestParagraphIndex >= 0 ? `<div class="s107-weakest"><span>ENG USTUVOR QAYTA ISHLASH</span><b>Paragraf ${report.weakestParagraphIndex + 1} · ${report.weakestPriorityIndex}/100</b><p>${esc(priorityLabel(report.weakestPriorityIndex))}. Bu IELTS band emas; faqat kuzatilgan signallar bo‘yicha ustuvorlik.</p><button type="button" data-s107-select="${report.weakestParagraphIndex}">Weakest paragraph’ni tanlash</button></div>` : ''}
      <div class="s107-grid">${pCards}</div>
      <details class="s107-detail" open><summary>Prompt repetition & lexical echo</summary><div class="s107-chip-row">${repeats}</div><ul>${echoes}</ul><p class="s107-muted">Paraphrase — ma’noni saqlab, gap tuzilishi yoki ifoda usulini o‘zgartirish; har bir keyword’ni sinonimga almashtirish emas.</p></details>
      <details class="s107-detail"><summary>Contextual paraphrase candidates</summary>${renderAlternatives(report.contextualAlternatives)}</details>
      <details class="s107-detail"><summary>Possible synonym replacement review</summary>${report.contextualReplacementReview.length ? `<ul>${report.contextualReplacementReview.map(x => `<li><b>Paragraf ${x.paragraphIndex + 1}:</b> <b>${esc(x.alternative)}</b> may be used in place of <b>${esc(x.headword)}</b> · ${esc(x.nuance)}<small>${esc(x.warning)} Context and grammar still require human review; this is not an error verdict.</small></li>`).join('')}</ul>` : '<p class="s107-muted">Existing contextual bank alternatives requiring a replacement review were not found. This does not prove that every synonym choice is correct.</p>'}</details>
      <details class="s107-detail"><summary>Grammar pattern review</summary><ul>${grammar}</ul><p class="s107-muted">Ushbu tekshiruv to‘liq grammar checker emas; o‘quvchi yoki ustoz kontekstda tasdiqlashi kerak.</p></details>
      <details class="s107-detail"><summary>ACL collocation evidence</summary><div class="s107-chip-row">${colloc}</div>${nearColloc}<p class="s107-muted">ACL imported: ${report.aclComplete ? '2,469 entries verified' : `${report.aclSourceCount} available entries (partial/source starter)`}. Exact match topilishi birikmaning aynan shu gapda to‘g‘ri ekanini isbotlamaydi; near-match esa faqat qo‘lda tekshirish signali.</p></details>
      <details class="s107-detail"><summary>Academic Word List evidence</summary><div class="s107-chip-row">${awl}</div><p class="s107-muted">AWL import: ${report.awlShapeVerified ? '570-family structure matches expected sublist counts; source authenticity not independently verified' : `${report.awlImportedCount}/570 families imported`}. AWL headword yoki family formasi uchrashi so‘zning kontekstga mosligini o‘zi tasdiqlamaydi.</p></details>`;
  }
  function renderSelected(report, index) {
    const p = report?.paragraphs?.find(x => x.index === index);
    if (!p) return '<p class="s107-muted">Qayta ishlash uchun paragrafni tanlang.</p>';
    const actions = p.findings.length ? p.findings.map(f => `<li>${esc(f.title)}: ${esc(f.detail)}</li>`).join('') : '<li>Hozircha sezilarli local heuristic flag yo‘q. Mazmun, dalil va mantiqni mustaqil ko‘rib chiqing.</li>';
    const coaching = coachingActions(p).map(x => `<li><b>${esc(x.title)}:</b> ${esc(x.guidance)}</li>`).join('');
    return `<section class="s107-editor"><header><div><span>PARAGRAF ${index + 1}</span><h4>Guided revision workspace</h4></div><b>${p.priorityIndex}/100</b></header>
      <div class="s107-before"><b>Original paragraph</b><p>${esc(p.text)}</p></div>
      <div class="s107-coaching"><b>Qayta yozish yo‘riqnomasi</b><ol>${actions}${coaching}<li>Bir paragrafda bitta aniq markaziy fikrni saqla.</li><li>Sabab, izoh yoki misolni asosiy da’voga bevosita bog‘la.</li><li>ACL/AWL birliklarini faqat ma’no, grammatik shakl va collocation mos kelsa ishlat.</li><li>Yangi raqam, fakt yoki sababni task manbasida bo‘lmasa qo‘shma.</li></ol></div>
      <label class="s107-revision-label">Your revised paragraph<textarea rows="7" data-s107-revised>${esc(p.text)}</textarea></label>
      <div class="s107-edit-meta"><span data-s107-revision-count>${countWords(p.text)} words</span><span>Original paragraph avtomatik o‘zgartirilmaydi.</span></div>
      <div class="s107-editor-actions"><button type="button" data-s107-action="save-revision" data-s107-index="${index}">Save revision history</button><button type="button" data-s107-action="apply-revision" data-s107-index="${index}">Replace in essay & save draft</button></div>
      <p class="s107-muted">“Save revision history” faqat revision pair’ni saqlaydi. “Replace” esa tanlangan paragrafni Writing draft’da almashtiradi va Stage 86 Draft History’ga yangi draft sifatida yozadi.</p></section>`;
  }
  function renderHistory(task, day) {
    const list = getSavedRevisions(task, day);
    if (!list.length) return '<p class="s107-muted">Hozircha saqlangan revision yo‘q.</p>';
    return list.map(x => `<article class="s107-history"><header><b>Paragraf ${x.paragraphIndex + 1} · ${x.applied ? 'Essay’ga qo‘llangan' : 'Revision saqlangan'}</b><small>${new Date(x.savedAt).toLocaleString()}</small></header><div><b>Before</b><p>${esc(x.before)}</p></div><div><b>After</b><p>${esc(x.after)}</p></div></article>`).join('');
  }
  function renderUI(context = {}) {
    const task = context.task === 'task2' ? 'task2' : 'task1';
    const day = Number(context.day || currentContext().day || 1);
    const aclCount = aclRows().length, awlCount = root().awl.entries.length;
    return `<section class="s107-revision" aria-labelledby="s107-title">
      <header class="s107-hero"><span>STAGE 107 · WRITING REVISION & LEXICAL INTELLIGENCE</span><h3 id="s107-title">Write, revise, verify — do not just collect a band estimate.</h3><p>Weakest-paragraph diagnosis · prompt echo · contextual paraphrase · ACL/AWL evidence · local grammar patterns · revision history.</p></header>
      <div class="s107-privacy"><b>Local-first:</b> bu modul essay yoki AWL import faylini hech qanday AI/API serveriga yubormaydi. Tahlil va revisionlar shu qurilmaning mavjud progress backup state’ida saqlanadi.</div>
      <div class="s107-source-status"><span>ACL: <b>${aclCount.toLocaleString()} entries available</b></span><span>AWL: <b>${awlCount}/570 families imported</b></span><span>Contextual alternative bank: <b>${stage58?.items?.length || 0} items</b></span></div>
      <div class="s107-actions"><button type="button" data-s107-action="analyse">Analyse current essay</button><button type="button" class="secondary" data-s107-action="refresh">Refresh from draft</button></div>
      <div class="s107-output" data-s107-output aria-live="polite"><p class="s107-empty">Draft va aniq task prompt kiritilgach, “Analyse current essay” tugmasini bosing.</p></div>
      <div class="s107-selected" data-s107-selected>${renderSelected(latest, selectedIndex)}</div>
      <details class="s107-import"><summary>Import personal Academic Word List (AWL)</summary>
        <p>O‘zingiz yuborgan AWL PDF nusxasini local formatga tayyorlab import qiling. PDF bevosita qabul qilinmaydi; CSV, TXT yoki JSON qo‘llanadi. To‘liq manba ommaviy ZIP ichiga ko‘chirilmagan. 570 soni va sublist taqsimoti tekshiriladi, lekin faylning haqiqiy AWL ro‘yxatiga aynan mosligi mustaqil tasdiqlanmaydi.</p>
        <div class="s107-import-format"><b>CSV:</b> <code>headword,forms,sublist</code><br><b>JSON:</b> <code>{"format":"IELTSBoost.AWLImport","entries":[{"headword":"analyse","forms":["analysis","analytical"],"sublist":1}]}</code><br><b>TXT:</b> <code>headword | form1; form2 | sublist</code></div>
        <label>AWL local import<input type="file" data-s107-awl-file accept=".csv,.txt,.json,text/plain,text/csv,application/json"></label>
        <div class="s107-import-actions"><button type="button" data-s107-action="awl-template">Download CSV template</button><button type="button" class="secondary" data-s107-action="clear-awl" ${awlCount ? '' : 'disabled'}>Remove imported AWL</button></div>
        <p class="s107-import-status" data-s107-import-status>${awlCount ? `${awlCount} family loaded · ${root().awl.sourceImport?.shapeVerified ? '570-family structure checked; source identity not authenticated' : 'partial import'}` : 'AWL source has not been imported.'}</p>
      </details>
      <details class="s107-history-wrap"><summary>Saved revision history · ${getSavedRevisions(task, day).length}</summary><div class="s107-history-list" data-s107-history>${renderHistory(task, day)}</div></details>
      <p class="s107-disclaimer">Priority index 0–100 is a local revision triage signal, not an IELTS band. Grammar patterns may be false positives. Contextual alternatives are not interchangeable synonyms. ACL/AWL matches do not prove correct usage. Teacher/examiner review remains valuable.</p>
    </section>`;
  }
  function updateOutput() {
    const out = $('[data-s107-output]'); if (out) out.innerHTML = renderResults(latest);
    const selected = $('[data-s107-selected]'); if (selected) selected.innerHTML = renderSelected(latest, selectedIndex);
    const ctx = currentContext();
    const task = ctx.task === 'task2' ? 'task2' : 'task1';
    const history = $('[data-s107-history]'); if (history) history.innerHTML = renderHistory(task, ctx.day || 1);
    const historySummary = $('details.s107-history-wrap summary');
    if (historySummary) historySummary.textContent = `Saved revision history · ${getSavedRevisions(task, ctx.day || 1).length}`;
    const count = $('[data-s107-revision-count]'); if (count) count.textContent = `${countWords($('[data-s107-revised]')?.value || '')} words`;
  }
  function analyseCurrent() {
    const ctx = currentContext();
    const input = { task: ctx.task, draft: currentDraft(), prompt: currentPrompt(), visualBrief: currentVisualBrief() };
    if (!String(input.draft).trim()) { latest = null; message = 'Avval Writing Studio draft’ini yozing yoki saqlangan matnni oching.'; updateOutput(); return { ok: false, error: message }; }
    latestInput = input; latest = analyse(input); selectedIndex = latest.weakestParagraphIndex >= 0 ? latest.weakestParagraphIndex : 0;
    message = latest.paragraphCount ? `Tahlil: ${latest.paragraphCount} paragraf · eng ustuvor: ${latest.weakestParagraphIndex + 1}` : 'Paragraf topilmadi.';
    updateOutput(); return { ok: true, report: latest };
  }
  async function sha256(text) {
    try { if (!g.crypto?.subtle) return null; const hash = await g.crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)); return [...new Uint8Array(hash)].map(x => x.toString(16).padStart(2, '0')).join(''); } catch (_) { return null; }
  }
  function csvParseLine(line) {
    const out = []; let value = '', quoted = false;
    for (let i = 0; i < line.length; i++) { const ch = line[i]; if (ch === '"') { if (quoted && line[i + 1] === '"') { value += '"'; i++; } else quoted = !quoted; } else if (ch === ',' && !quoted) { out.push(value.trim()); value = ''; } else value += ch; }
    out.push(value.trim()); return out;
  }
  function normaliseFamily(row) {
    const headword = tidy(row.headword || row.word || '');
    if (!headword || headword.length > 80) throw new Error('AWL headword bo‘sh yoki 80 belgidan uzun.');
    const formsRaw = Array.isArray(row.forms) ? row.forms : String(row.forms || row.word_family || '').split(/[;|]/);
    const forms = unique(formsRaw.map(tidy).filter(x => x && norm(x) !== norm(headword))).slice(0, 80);
    const sub = Number(row.sublist || row.sub_list || 0);
    if (!Number.isInteger(sub) || sub < 1 || sub > 10) throw new Error(`AWL ${headword}: sublist 1–10 bo‘lishi kerak.`);
    return { headword, forms, sublist: sub };
  }
  function parseAWL(text, ext) {
    if (ext === 'json') {
      const data = JSON.parse(text); const rows = Array.isArray(data) ? data : data?.entries;
      if (!Array.isArray(rows)) throw new Error('AWL JSON ichida entries massivi kerak.');
      return rows.map(normaliseFamily);
    }
    const lines = String(text).split(/\r?\n/).filter(x => x.trim());
    if (!lines.length) return [];
    if (ext === 'csv') {
      const first = csvParseLine(lines[0]).map(x => x.toLowerCase().replace(/[ _-]/g, ''));
      const hasHeader = first.includes('headword');
      return lines.slice(hasHeader ? 1 : 0).map(line => {
        const values = csvParseLine(line), row = {};
        (hasHeader ? first : ['headword', 'forms', 'sublist']).forEach((key, i) => row[key] = values[i] || '');
        return normaliseFamily(row);
      });
    }
    if (ext === 'txt') return lines.map(line => {
      const parts = line.split('|').map(x => x.trim());
      if (parts.length !== 3) throw new Error('TXT format: headword | form1; form2 | sublist. Har qatorda bitta family.');
      return normaliseFamily({ headword: parts[0], forms: parts[1], sublist: parts[2] });
    });
    throw new Error('AWL import uchun CSV, TXT yoki JSON format kerak.');
  }
  function validateAWL(rows) {
    const errors = [], seen = new Set(), distribution = Array(11).fill(0);
    if (!Array.isArray(rows) || !rows.length) return { valid: false, shapeVerified: false, sourceAuthenticated: false, count: 0, errors: ['AWL import bo‘sh.'] };
    for (const row of rows) {
      if (!row || typeof row.headword !== 'string' || !norm(row.headword)) { errors.push('AWL headword bo‘sh yoki noto‘g‘ri formatda.'); continue; }
      const key = norm(row.headword);
      if (seen.has(key)) errors.push(`Duplicate AWL headword: ${row.headword}`);
      seen.add(key);
      if (!Number.isInteger(row.sublist) || row.sublist < 1 || row.sublist > 10) errors.push(`AWL ${row.headword}: sublist 1–10 bo‘lishi kerak.`);
      else distribution[row.sublist]++;
    }
    if (rows.length > MAX_FAMILIES) errors.push(`AWL import ${MAX_FAMILIES} family limitdan oshdi.`);
    const expected = [0,60,60,60,60,60,60,60,60,60,30];
    const expectedShape = rows.length === AWL_EXPECTED && distribution.slice(1).every((n, i) => n === expected[i + 1]);
    return { valid: errors.length === 0, shapeVerified: errors.length === 0 && expectedShape, sourceAuthenticated: false, count: rows.length, distribution: distribution.slice(1), errors };
  }
  async function importAWL(file) {
    if (!file || file.size > MAX_IMPORT_BYTES) throw new Error('AWL fayli 2 MB limitdan oshdi.');
    const ext = (file.name.split('.').pop() || '').toLowerCase();
    const text = await file.text(); const rows = parseAWL(text, ext); const check = validateAWL(rows);
    if (!check.valid) throw new Error(check.errors.join(' '));
    const sorted = rows.slice().sort((a, b) => a.headword.localeCompare(b.headword));
    const fingerprint = await sha256(text);
    mutate(box => { box.awl.entries = sorted; box.awl.sourceImport = { fileName: file.name, count: sorted.length, shapeVerified: check.shapeVerified, sourceAuthenticated: false, verification: 'expected-570-family-sublist-distribution-only', distribution: check.distribution, importedAt: new Date().toISOString(), sha256: fingerprint, format: ext, source: 'learner-supplied AWL copy', storage: 'local-only' }; });
    return check;
  }
  function saveRevision(index, afterText, apply) {
    if (!latest || !latestInput) return { ok: false, error: 'Avval essay tahlilini ishga tushiring.' };
    const ctx = currentContext(), paragraph = latest.paragraphs.find(x => x.index === index);
    const after = String(afterText || '').trim();
    if (!paragraph) return { ok: false, error: 'Tanlangan paragraf topilmadi; qayta tahlil qiling.' };
    if (after.length < 20) return { ok: false, error: 'Qayta yozilgan paragraf kamida 20 belgi bo‘lsin.' };
    if (after.length > 5000) return { ok: false, error: 'Paragraf 5,000 belgidan oshmasin.' };
    if (norm(after) === norm(paragraph.text)) return { ok: false, error: 'Yangi versiya original paragrafdan farq qilmaydi.' };
    let updatedDraft = null;
    if (apply) {
      const current = currentDraft(); const pieces = splitParagraphs(current);
      if (norm(pieces[index]) !== norm(paragraph.text)) return { ok: false, error: 'Essay tahlildan keyin o‘zgargan. Ma’lumot yo‘qotmaslik uchun qayta tahlil qiling.' };
      pieces[index] = after; updatedDraft = pieces.join('\n\n');
      const studio = g.IELTSBoostStage86WritingStudio;
      const saved = studio?.saveDraft?.(ctx.task, Number(ctx.day || 1), { draft: updatedDraft, sourceId: ctx.sourceId || '', checklist: [] });
      if (!saved?.ok) return { ok: false, error: saved?.error || 'Stage 86 Writing Studio draft’ni saqlamadi.' };
      const s87 = $('[data-s87-draft]'); if (s87) s87.value = updatedDraft;
      const s86 = $('[data-s86-draft]'); if (s86) s86.value = updatedDraft;
    }
    const record = {
      id: `s107-rev-${ctx.task}-${ctx.day}-${Date.now()}`, task: ctx.task === 'task2' ? 'task2' : 'task1', day: Number(ctx.day || 1),
      paragraphIndex: index, before: paragraph.text, after, applied: !!apply,
      beforeDraftFingerprintHint: `length:${latestInput.draft.length};fnv-like:${latestInput.draft.split('').reduce((h, c) => ((h * 31 + c.charCodeAt(0)) >>> 0), 7).toString(16)}`,
      priorityIndex: paragraph.priorityIndex, findingCodes: paragraph.findings.map(x => x.code), savedAt: new Date().toISOString(), localOnly: true,
      provenance: 'learner-edited revision; no AI rewrite or external upload'
    };
    mutate(box => { box.revisions.push(record); if (box.revisions.length > 200) box.revisions = box.revisions.slice(-200); });
    return { ok: true, record, updatedDraft };
  }
  function download(name, content, type) {
    const blob = new Blob([content], { type }); const url = g.URL.createObjectURL(blob); const a = d.createElement('a'); a.href = url; a.download = name; d.body.appendChild(a); a.click(); a.remove(); g.setTimeout(() => g.URL.revokeObjectURL(url), 5000);
  }
  function action(event) {
    const button = event.target.closest?.('[data-s107-action], [data-s107-select]'); if (!button) return;
    if (button.hasAttribute('data-s107-select')) {
      if (!latest) return;
      selectedIndex = Number(button.dataset.s107Select); const host = $('[data-s107-selected]'); if (host) host.innerHTML = renderSelected(latest, selectedIndex); return;
    }
    const key = button.dataset.s107Action;
    if (key === 'analyse' || key === 'refresh') { analyseCurrent(); return; }
    if (key === 'save-revision' || key === 'apply-revision') {
      const index = Number(button.dataset.s107Index), text = $('[data-s107-revised]')?.value || '';
      const result = saveRevision(index, text, key === 'apply-revision');
      const status = $('[data-s107-output]');
      if (!result.ok) { if (status) status.insertAdjacentHTML('afterbegin', `<p class="s107-error">${esc(result.error)}</p>`); return; }
      message = result.record.applied ? 'Revision essay’ga qo‘llandi va Stage 86 Draft History’ga saqlandi.' : 'Revision pair lokal history’da saqlandi.';
      if (result.updatedDraft) { latest = analyse({ task: result.record.task, draft: result.updatedDraft, prompt: currentPrompt(), visualBrief: currentVisualBrief() }); latestInput = { task: result.record.task, draft: result.updatedDraft, prompt: currentPrompt(), visualBrief: currentVisualBrief() }; selectedIndex = Math.min(index, latest.paragraphs.length - 1); }
      updateOutput(); return;
    }
    if (key === 'awl-template') {
      download('stage107-awl-import-template.csv', 'headword,forms,sublist\nanalyse,analysis;analytical;analyst,1\nassume,assumption;assumed;assuming,1\n', 'text/csv;charset=utf-8'); return;
    }
    if (key === 'clear-awl') {
      const confirmed = g.confirm ? g.confirm('Import qilingan AWL family ro‘yxati o‘chiriladi. Writing revision history saqlanadi. Davom etilsinmi?') : false;
      if (!confirmed) return;
      mutate(box => { box.awl.entries = []; box.awl.sourceImport = null; });
      const s = $('[data-s107-import-status]'); if (s) s.textContent = 'AWL import olib tashlandi; revision history saqlanadi.';
    }
  }
  async function change(event) {
    if (event.target?.matches?.('[data-s107-awl-file]')) {
      const file = event.target.files?.[0]; if (!file) return;
      const status = $('[data-s107-import-status]'); if (status) status.textContent = 'AWL family ro‘yxati tekshirilmoqda…';
      try { const result = await importAWL(file); if (status) status.textContent = `${result.count} family import qilindi · ${result.shapeVerified ? '570-family structure checked; exact source content not authenticated' : 'partial import; expected full 570-family structure not met'}`; }
      catch (error) { if (status) status.textContent = 'Import xatosi: ' + String(error.message || error); }
      finally { event.target.value = ''; }
    }
  }
  function input(event) {
    if (event.target?.matches?.('[data-s107-revised]')) { const count = $('[data-s107-revision-count]'); if (count) count.textContent = `${countWords(event.target.value)} words`; }
  }
  async function init() {
    if (ready) return info();
    if (!CORE?.getStateSnapshot || !CORE?.updateState || !g.IELTSBoostStage86WritingStudio || !g.IELTSBoostStage87WritingAssessment || !g.IELTSBoostStage103ACL || !g.IELTSBoostStage105WritingGuardrails || !g.IELTSBoostStage106WritingScoring) throw new Error('Stage107 dependencies missing: Writing Studio, Assessment, ACL, Guardrails or AI scoring.');
    const response = await fetch('./data/stage58-vocabulary.json', { cache: 'no-cache', credentials: 'same-origin' });
    if (!response.ok) throw new Error('Stage107 contextual synonym bank HTTP ' + response.status);
    stage58 = await response.json();
    if (stage58.schemaVersion !== 2 || !Array.isArray(stage58.items) || stage58.items.length !== 50) throw new Error('Stage107 contextual lexical bank integrity check failed.');
    document.addEventListener('click', action, true);
    document.addEventListener('change', change, true);
    document.addEventListener('input', input, true);
    ready = true;
    return info();
  }
  function info() {
    const state = root(), acl = g.IELTSBoostStage103ACL?.info?.() || {};
    return {
      ready, version: VERSION, task1Task2Supported: true,
      weakestParagraph: true, promptEchoAnalysis: true, contextualParaphrase: stage58?.items?.length || 0,
      synonymNuanceRequired: true, noAutomaticSynonymReplacement: true,
      aclEntriesAvailable: Number(acl.sourceImported || 0) || Number(acl.starterEntries || 0),
      awlImportedFamilies: state.awl.entries.length, awlExpectedFamilies: AWL_EXPECTED,
      grammarChecks: ['adjacent-duplicate','article-a-an','third-person-agreement','plural-copula','auxiliary-base','sentence-length','fragment-signal'],
      localOnly: true, revisionHistory: state.revisions.length, noNetworkEssayUpload: true,
      readingCurriculumModified: false
    };
  }
  g.IELTSBoostStage107WritingRevision = Object.freeze({ version: VERSION, init, info, analyse, analyseCurrent, renderUI, parseAWL, validateAWL, importAWL, saveRevision, getSavedRevisions });
})(window, document);
