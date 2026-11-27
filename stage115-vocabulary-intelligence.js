/* IELTS Boost Stage 115 · Vocabulary Intelligence
 * Uses learner-imported AWL/ACL source data. It does not bundle publisher lists or
 * invent source definitions/examples. Recognition and application use separate
 * cards in the existing Stage 89 FSRS-6 scheduler.
 */
(function (g, d) {
  'use strict';

  const VERSION = '115.0.0-vocabulary-intelligence';
  const CONFIG_URL = './data/stage115-vocabulary-intelligence.json';
  const CORE = g.__IELTS_BOOST_CORE__;
  const FSRS = () => g.IELTSBoostStage89FSRS;
  const $ = (selector, root = d) => root.querySelector(selector);
  const $$ = (selector, root = d) => Array.from(root.querySelectorAll(selector));
  const clone = value => JSON.parse(JSON.stringify(value));
  const esc = value => String(value ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  const norm = value => String(value ?? '').normalize('NFKC').toLocaleLowerCase('en').replace(/\s+/g, ' ').trim();
  const tidy = value => String(value ?? '').replace(/\s+/g, ' ').trim();
  const RATINGS = ['again', 'hard', 'good', 'easy'];
  const RATING_LABELS = { again: 'Again', hard: 'Hard', good: 'Good', easy: 'Easy' };

  let config = null;
  let ready = false;
  let overlay = null;
  let activeTab = 'overview';
  let currentQuestion = null;
  let questionResult = null;
  let selectedApplicationKey = '';
  let pendingApplication = null;
  let statusMessage = '';
  let returnFocus = null;

  function snapshotState() {
    return CORE?.getStateSnapshot?.() || {};
  }

  function progressRoot() {
    const raw = snapshotState().stage115VocabularyIntelligence;
    return {
      schema: 1,
      awl: raw?.awl && typeof raw.awl === 'object' ? raw.awl : {},
      recognitionPending: Array.isArray(raw?.recognitionPending) ? raw.recognitionPending : [],
      updatedAt: raw?.updatedAt || null
    };
  }

  function persist(mutator) {
    if (!CORE?.updateState) throw new Error('Stage 115: canonical local storage API mavjud emas.');
    CORE.updateState(state => {
      const raw = state.stage115VocabularyIntelligence && typeof state.stage115VocabularyIntelligence === 'object'
        ? state.stage115VocabularyIntelligence : { schema: 1, awl: {} };
      raw.schema = 1;
      raw.awl = raw.awl && typeof raw.awl === 'object' ? raw.awl : {};
      raw.recognitionPending = Array.isArray(raw.recognitionPending) ? raw.recognitionPending : [];
      mutator(raw);
      raw.updatedAt = new Date().toISOString();
      state.stage115VocabularyIntelligence = raw;
    }, false);
  }

  function awlRows() {
    const rows = snapshotState().stage107WritingRevision?.awl?.entries;
    return Array.isArray(rows) ? rows.filter(row => row && typeof row.headword === 'string') : [];
  }

  function awlImportMeta() {
    return snapshotState().stage107WritingRevision?.awl?.sourceImport || null;
  }

  function awlForms(row) {
    const values = [row?.headword, ...(Array.isArray(row?.forms) ? row.forms : [])]
      .map(tidy).filter(Boolean);
    const seen = new Set();
    return values.filter(value => {
      const key = norm(value);
      if (!key || seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }

  function familyKey(rowOrHeadword) {
    const headword = typeof rowOrHeadword === 'string' ? rowOrHeadword : rowOrHeadword?.headword;
    const value = norm(headword);
    if (!value) throw new TypeError('AWL family headword bo‘sh bo‘lishi mumkin emas.');
    return value;
  }

  function fsrsCardId(row, dimension) {
    const suffix = dimension === 'application' ? ':application' : '';
    const id = `awl:${encodeURIComponent(familyKey(row))}${suffix}`;
    if (id.length > 180) throw new RangeError('AWL FSRS card ID 180 belgidan oshdi.');
    return id;
  }

  function rowProgress(row) {
    const key = familyKey(row);
    const item = progressRoot().awl[key] || {};
    return {
      recognitionAttempts: Number(item.recognitionAttempts) || 0,
      recognitionCorrect: Number(item.recognitionCorrect) || 0,
      recognitionIncorrect: Number(item.recognitionIncorrect) || 0,
      applications: Array.isArray(item.applications) ? item.applications : [],
      applicationAttempts: Number(item.applicationAttempts) || 0,
      applicationGateFailures: Number(item.applicationGateFailures) || 0,
      lastApplicationOutcome: item.lastApplicationOutcome || null,
      lastRecognitionAt: item.lastRecognitionAt || null,
      lastApplicationAt: item.lastApplicationAt || null,
      recognitionFsrs: item.recognitionFsrs || null,
      applicationFsrs: item.applicationFsrs || null
    };
  }

  function getAclStats() {
    const api = g.IELTSBoostStage103ACL;
    if (!api?.stats || !api?.info) return { available: 0, sourceCount: 0, fullImport: false, recognised: 0, applied: 0, evidenceComplete: 0, recognitionDue: 0, applicationDue: 0 };
    return { ...api.stats(), ...{ sourceMeta: api.info() } };
  }

  function actualAwlDistribution(rows = awlRows()) {
    const counts = Array(10).fill(0);
    rows.forEach(row => {
      const sublist = Number(row.sublist);
      if (Number.isInteger(sublist) && sublist >= 1 && sublist <= 10) counts[sublist - 1]++;
    });
    return counts;
  }

  function getSnapshot() {
    const rows = awlRows();
    const meta = awlImportMeta();
    const progress = progressRoot().awl;
    const keys = Object.keys(progress);
    const activeKeys = new Set(rows.map(familyKey));
    const activeProgress = keys.filter(key => activeKeys.has(key)).map(key => progress[key] || {});
    const recognitionAttempts = activeProgress.reduce((sum, row) => sum + (Number(row.recognitionAttempts) || 0), 0);
    const recognitionCorrect = activeProgress.reduce((sum, row) => sum + (Number(row.recognitionCorrect) || 0), 0);
    const applicationRecords = activeProgress.reduce((sum, row) => sum + (Array.isArray(row.applications) ? row.applications.length : 0), 0);
    const applicationFamilies = activeProgress.filter(row => (row.applications || []).some(item => item.learnerConfirmed)).length;
    const applicationAttempts = activeProgress.reduce((sum, row) => sum + (Number(row.applicationAttempts) || 0), 0);
    const applicationGateFailures = activeProgress.reduce((sum, row) => sum + (Number(row.applicationGateFailures) || 0), 0);
    const applicationNeedsPractice = activeProgress.filter(row => {
      const attempts = Number(row.applicationAttempts) || 0;
      const failures = Number(row.applicationGateFailures) || 0;
      const evidence = Array.isArray(row.applications) ? row.applications.length : 0;
      return attempts >= 2 && failures >= 2 && (evidence === 0 || failures / attempts >= 0.4);
    }).length;
    const applicationNeedsPracticePreview = activeProgress
      .map((item, index) => ({ item, key: keys.filter(key => activeKeys.has(key))[index] }))
      .filter(({ item }) => {
        const attempts = Number(item.applicationAttempts) || 0;
        const failures = Number(item.applicationGateFailures) || 0;
        const evidence = Array.isArray(item.applications) ? item.applications.length : 0;
        return attempts >= 2 && failures >= 2 && (evidence === 0 || failures / attempts >= 0.4);
      })
      .map(({ item, key }) => ({ headword: rows.find(row => familyKey(row) === key)?.headword || key, attempts: Number(item.applicationAttempts) || 0, gateFailures: Number(item.applicationGateFailures) || 0 }))
      .sort((a, b) => (b.gateFailures / b.attempts) - (a.gateFailures / a.attempts))
      .slice(0, 5);
    const fsrs = FSRS();
    const cards = fsrs?.dueCards?.(Date.now(), 500) || [];
    const awlDue = cards.filter(card => String(card.cardId || '').startsWith('awl:'));
    const acl = getAclStats();
    const cfg = g.IELTSBoostStage88VocabularyMaster?.getConfig?.();
    const collins = cfg?.source_audit?.collins_vocabulary_for_ielts || {};
    const distribution = actualAwlDistribution(rows);
    const expectedDistribution = Array.isArray(config?.awl?.sublistDistribution) ? config.awl.sublistDistribution : [60,60,60,60,60,60,60,60,60,30];
    const shape = !!(meta?.shapeVerified && rows.length === 570 && distribution.every((count, index) => count === expectedDistribution[index]));
    const recognitionPending = progressRoot().recognitionPending.length;
    const applicationPending = activeProgress.reduce((sum, row) => sum + (Array.isArray(row.applications) ? row.applications.filter(item => !item.fsrsReviewedAt).length : 0), 0);
    return {
      ready,
      version: VERSION,
      source: {
        awl: {
          importedFamilies: rows.length,
          expectedFamilies: Number(config?.awl?.expectedFamilies) || 570,
          shapeVerified: shape,
          sourceAuthenticated: false,
          distribution,
          importedAt: meta?.importedAt || null,
          fileName: meta?.fileName || null,
          sha256: meta?.sha256 || null,
          status: rows.length === 0 ? 'not-imported' : shape ? 'shape-verified-source-not-authenticated' : 'partial-or-unverified'
        },
        acl: {
          importedEntries: Number(acl.sourceCount) || 0,
          availableEntries: Number(acl.available) || 0,
          expectedEntries: Number(config?.acl?.expectedEntries) || 2469,
          fullImport: !!acl.fullImport,
          recognisedFamilies: Number(acl.recognised) || 0,
          appliedFamilies: Number(acl.applied) || 0,
          evidenceComplete: Number(acl.evidenceComplete) || 0,
          recognitionDue: Number(acl.recognitionDue) || 0,
          applicationDue: Number(acl.applicationDue) || 0,
          status: acl.fullImport ? 'complete-structural-validation' : acl.sourceCount ? 'partial-import' : 'starter-pack-only'
        },
        collins: {
          unitCount: Number(collins.units) || 0,
          mapOnly: true,
          publisherTextBundled: false
        }
      },
      learning: {
        awlRecognitionAttempts: recognitionAttempts,
        awlRecognitionCorrect: recognitionCorrect,
        awlRecognitionAccuracy: recognitionAttempts ? Math.round(recognitionCorrect / recognitionAttempts * 100) : null,
        awlApplicationRecords: applicationRecords,
        awlApplicationFamilies: applicationFamilies,
        awlApplicationAttempts: applicationAttempts,
        awlApplicationGateFailures: applicationGateFailures,
        awlApplicationNeedsPractice: applicationNeedsPractice,
        awlApplicationNeedsPracticePreview: applicationNeedsPracticePreview,
        awlPendingRecognitionReviews: recognitionPending,
        awlPendingApplicationReviews: applicationPending,
        awlDueCards: awlDue.length,
        aclRecognitionDue: Number(acl.recognitionDue) || 0,
        aclApplicationDue: Number(acl.applicationDue) || 0
      },
      limitations: {
        pdfDirectImport: false,
        awlDefinitionsBundled: false,
        awlExamplesBundled: false,
        aclSemanticsAutomaticallyVerified: false,
        applicationIsLearnerSelfReview: true,
        sourceDataLocalOnly: true
      }
    };
  }

  function shuffle(items) {
    const rows = items.slice();
    for (let i = rows.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [rows[i], rows[j]] = [rows[j], rows[i]];
    }
    return rows;
  }

  function formOwners(rows = awlRows()) {
    const owners = new Map();
    rows.forEach(row => awlForms(row).forEach(form => {
      const key = norm(form);
      if (!owners.has(key)) owners.set(key, new Set());
      owners.get(key).add(familyKey(row));
    }));
    return owners;
  }

  function recognitionPool() {
    const rows = awlRows();
    const owners = formOwners(rows);
    return rows.filter(row => {
      const key = familyKey(row);
      const answers = awlForms(row).filter(form => norm(form) !== key && owners.get(norm(form))?.size === 1);
      const distractors = new Set(rows.filter(other => familyKey(other) !== key).flatMap(other => awlForms(other))
        .filter(form => owners.get(norm(form))?.size === 1 && !answers.some(answer => norm(answer) === norm(form)))
        .map(norm));
      return answers.length > 0 && distractors.size >= 3;
    });
  }

  function hydratePendingRecognition() {
    if (currentQuestion && questionResult) return true;
    const pending = progressRoot().recognitionPending[0];
    if (!pending) return false;
    currentQuestion = { headword: pending.headword, key: pending.key, answer: pending.answer, options: [] };
    questionResult = {
      correct: !!pending.correct,
      chosen: pending.chosen,
      answer: pending.answer,
      answeredAt: pending.answeredAt,
      pendingId: pending.id,
      rated: false
    };
    return true;
  }

  function startRecognition() {
    if (progressRoot().recognitionPending.length && hydratePendingRecognition()) return getCurrentRecognition();
    const rows = recognitionPool();
    if (!rows.length) throw new Error('Recognition mashqi uchun yetarli va bir-biriga zid bo‘lmagan AWL family forms topilmadi. Source importni tekshiring.');
    const owners = formOwners(awlRows());
    const row = rows[Math.floor(Math.random() * rows.length)];
    const key = familyKey(row);
    const forms = awlForms(row).filter(form => norm(form) !== key && owners.get(norm(form))?.size === 1);
    if (!forms.length) throw new Error('Tanlangan AWL family uchun yagona (ambiguous bo‘lmagan) form topilmadi.');
    const answer = forms[Math.floor(Math.random() * forms.length)];
    const distractorPool = [...new Set(awlRows().filter(candidate => familyKey(candidate) !== key)
      .flatMap(candidate => awlForms(candidate))
      .filter(form => owners.get(norm(form))?.size === 1 && norm(form) !== norm(answer)))];
    const distractors = shuffle(distractorPool).slice(0, 3);
    if (distractors.length !== 3) throw new Error('To‘rtta yagona javob variantini yaratish uchun turli, takrorlanmagan family forms yetarli emas.');
    const options = shuffle([answer, ...distractors]).map(value => ({ value, correct: norm(value) === norm(answer) }));
    currentQuestion = { headword: row.headword, key, answer, options };
    questionResult = null;
    return getCurrentRecognition();
  }

  function getCurrentRecognition() {
    if (!currentQuestion) return null;
    return {
      headword: currentQuestion.headword,
      options: currentQuestion.options.map(item => item.value),
      correctIndex: currentQuestion.options.findIndex(item => item.correct),
      result: questionResult ? clone(questionResult) : null
    };
  }

  function answerRecognition(optionIndex) {
    if (!currentQuestion || questionResult) throw new Error('Avval yangi recognition savolini boshlang.');
    const index = Number(optionIndex);
    if (!Number.isInteger(index) || index < 0 || index >= currentQuestion.options.length) throw new RangeError('Javob varianti noto‘g‘ri.');
    const chosen = currentQuestion.options[index];
    const correct = !!chosen.correct;
    const now = new Date().toISOString();
    const pendingId = `awl-rec-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    persist(state => {
      const current = state.awl[currentQuestion.key] || {};
      current.recognitionAttempts = (Number(current.recognitionAttempts) || 0) + 1;
      current.recognitionCorrect = (Number(current.recognitionCorrect) || 0) + (correct ? 1 : 0);
      current.recognitionIncorrect = (Number(current.recognitionIncorrect) || 0) + (correct ? 0 : 1);
      current.lastRecognitionAt = now;
      state.awl[currentQuestion.key] = current;
      state.recognitionPending.push({ id: pendingId, key: currentQuestion.key, headword: currentQuestion.headword, chosen: chosen.value, answer: currentQuestion.answer, correct, answeredAt: now });
    });
    questionResult = { correct, chosen: chosen.value, answer: currentQuestion.answer, answeredAt: now, pendingId, rated: false };
    return clone(questionResult);
  }

  function recordFsrs(row, dimension, rating) {
    if (!RATINGS.includes(String(rating).toLowerCase())) throw new TypeError('FSRS bahosi Again, Hard, Good yoki Easy bo‘lishi kerak.');
    const api = FSRS();
    if (!api?.review) throw new Error('Mavjud Stage 89 FSRS-6 scheduler topilmadi; yangi scheduler yaratilmaydi.');
    const level = String(rating).toLowerCase();
    const cardId=fsrsCardId(row, dimension),study=g.IELTSBoostStage104StudyPlan,isNew=dimension==='recognition'&&!api.getCard(cardId);
    if(isNew){const gate=study?.canIntroduceNewWord?.(cardId);if(gate&&!gate.allowed)throw new Error(`Bugungi yangi material limiti ${gate.limit} ta. Avval due review’larni bajaring.`);}
    const card = api.review({ cardId, rating: level, dimension, source: 'stage115-awl' });
    if(isNew&&study?.recordNewWordIntroduction)study.recordNewWordIntroduction(cardId,{source:'stage115-awl-recognition'});
    const key = familyKey(row);
    persist(state => {
      const current = state.awl[key] || {};
      const field = dimension === 'application' ? 'applicationFsrs' : 'recognitionFsrs';
      current[field] = {
        grade: level,
        reviewedAt: new Date().toISOString(),
        dueAt: Number(card?.dueAt) || null,
        scheduledDays: Number(card?.scheduledDays) || 0,
        scheduler: 'Stage89-FSRS-6'
      };
      state.awl[key] = current;
    });
    return card;
  }

  function rateRecognition(rating) {
    if (!currentQuestion || !questionResult || questionResult.rated) throw new Error('Avval savolga javob bering; bitta rating bir marta yoziladi.');
    const row = awlRows().find(item => familyKey(item) === currentQuestion.key);
    if (!row) throw new Error('Savolning AWL family manbasi importdan keyin topilmadi.');
    const card = recordFsrs(row, 'recognition', rating);
    const pendingId = questionResult.pendingId;
    persist(state => {
      state.recognitionPending = state.recognitionPending.filter(item => item.id !== pendingId);
    });
    questionResult.rated = true;
    questionResult.rating = String(rating).toLowerCase();
    return card;
  }

  function applicationCheck(sentence, row) {
    const text = tidy(sentence);
    if (!text) return { ready: false, error: 'Gap bo‘sh.' };
    if (text.length > 1200) return { ready: false, error: 'Gap 1,200 belgidan oshmasligi kerak.' };
    const words = text.match(/[A-Za-z0-9]+(?:['’][A-Za-z0-9]+)*/g) || [];
    if (words.length < 6) return { ready: false, error: 'Kamida 6 ta so‘zdan iborat to‘liq gap yozing.', wordCount: words.length };
    const forms = awlForms(row).sort((a, b) => b.length - a.length);
    const lower = text.toLocaleLowerCase('en');
    const matchedForm = forms.find(form => {
      const escaped = form.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '\\s+');
      const re = new RegExp(`(^|[^A-Za-z0-9'])${escaped}(?=$|[^A-Za-z0-9'])`, 'i');
      return re.test(lower);
    }) || null;
    if (!matchedForm) return { ready: false, error: 'Gapda tanlangan AWL family headword yoki family formasi topilmadi.', wordCount: words.length };
    return { ready: true, wordCount: words.length, matchedForm };
  }

  function recordApplicationAttempt(row, outcome, reasonCode, wordCount = 0) {
    const now = new Date().toISOString();
    persist(state => {
      const current = state.awl[familyKey(row)] || {};
      current.applicationAttempts = (Number(current.applicationAttempts) || 0) + 1;
      if (outcome === 'gate-failure') current.applicationGateFailures = (Number(current.applicationGateFailures) || 0) + 1;
      current.lastApplicationOutcome = { outcome, reasonCode, wordCount, attemptedAt: now };
      current.lastApplicationAt = now;
      state.awl[familyKey(row)] = current;
    });
    return { attemptedAt: now, outcome, reasonCode, wordCount };
  }

  function saveApplication(input) {
    const row = awlRows().find(item => familyKey(item) === familyKey(input?.headword || ''));
    if (!row) throw new Error('AWL family import qilingan manbada topilmadi.');
    const check = applicationCheck(input?.sentence, row);
    const attemptWords = check.wordCount || 0;
    if (!check.ready) {
      recordApplicationAttempt(row, 'gate-failure', check.error.includes('family') ? 'target-form-missing' : check.error.includes('6 ta') ? 'too-short' : check.error.includes('1,200') ? 'too-long' : 'empty-or-invalid', attemptWords);
      return { ok: false, error: check.error, check };
    }
    if (!['writing', 'speaking'].includes(input?.skill)) {
      recordApplicationAttempt(row, 'gate-failure', 'invalid-skill', attemptWords);
      return { ok: false, error: 'Skill Writing yoki Speaking bo‘lishi kerak.', check };
    }
    if (input?.meaningConfirmed !== true || input?.grammarConfirmed !== true || input?.contextConfirmed !== true) {
      recordApplicationAttempt(row, 'gate-failure', 'self-review-incomplete', attemptWords);
      return { ok: false, error: 'Ma’no, grammatik shakl va kontekst bandlarining uchalasi ham learner tomonidan tasdiqlanishi kerak.', check };
    }
    const now = new Date().toISOString();
    const evidence = {
      id: `awl-app-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      sentence: tidy(input.sentence),
      skill: input.skill,
      matchedForm: check.matchedForm,
      wordCount: check.wordCount,
      learnerConfirmed: true,
      confirmedAt: now,
      fsrsReviewedAt: null,
      fsrsRating: null,
      fsrsDueAt: null,
      verification: 'learner-self-review-not-independent-semantic-or-grammar-assessment'
    };
    persist(state => {
      const current = state.awl[familyKey(row)] || {};
      current.applications = Array.isArray(current.applications) ? current.applications : [];
      current.applications.push(evidence);
      current.applicationAttempts = (Number(current.applicationAttempts) || 0) + 1;
      current.lastApplicationOutcome = { outcome: 'learner-confirmed-submission', reasonCode: 'target-form-present-and-self-reviewed', wordCount: check.wordCount, attemptedAt: now };
      current.lastApplicationAt = now;
      state.awl[familyKey(row)] = current;
    });
    pendingApplication = { headword: row.headword, evidenceId: evidence.id, rated: false };
    return { ok: true, evidence: clone(evidence), check };
  }

  function findUnreviewedApplication(preferredKey = '') {
    const rows = awlRows();
    const ordered = preferredKey ? [...rows.filter(row => familyKey(row) === preferredKey), ...rows.filter(row => familyKey(row) !== preferredKey)] : rows;
    for (const row of ordered) {
      const evidence = rowProgress(row).applications.slice().reverse().find(item => !item.fsrsReviewedAt);
      if (evidence) return { row, evidence };
    }
    return null;
  }

  function rateApplication(rating) {
    const preferredKey = pendingApplication?.headword ? familyKey(pendingApplication.headword) : selectedApplicationKey;
    const resume = pendingApplication?.evidenceId
      ? (() => {
          const row = awlRows().find(item => familyKey(item) === preferredKey);
          const evidence = row ? rowProgress(row).applications.find(item => item.id === pendingApplication.evidenceId) : null;
          return row && evidence ? { row, evidence } : null;
        })()
      : findUnreviewedApplication(preferredKey);
    const row = resume?.row;
    const evidence = resume?.evidence;
    if (!row) throw new Error('Avval AWL application evidence yarating yoki mavjud family ni tanlang.');
    if (!evidence || evidence.fsrsReviewedAt) throw new Error('Bu family uchun baholanmagan application evidence topilmadi.');
    const targetKey = familyKey(row);
    const card = recordFsrs(row, 'application', rating);
    const reviewedAt = new Date().toISOString();
    persist(state => {
      const current = state.awl[targetKey] || {};
      current.applications = Array.isArray(current.applications) ? current.applications : [];
      const stored = current.applications.find(item => item.id === evidence.id);
      if (stored) {
        stored.fsrsReviewedAt = reviewedAt;
        stored.fsrsRating = String(rating).toLowerCase();
        stored.fsrsDueAt = Number(card?.dueAt) || null;
      }
      state.awl[targetKey] = current;
    });
    pendingApplication = { headword: row.headword, evidenceId: evidence.id, rated: true, rating: String(rating).toLowerCase() };
    return card;
  }

  async function importAWL(file) {
    if (!file) throw new TypeError('AWL import fayli tanlanmadi.');
    const extension = (file.name.split('.').pop() || '').toLowerCase();
    if (extension === 'pdf') throw new Error('PDF bevosita import qilinmaydi. Shaxsiy AWL nusxangizni Stage 107 qo‘llanmasidagi CSV, TXT yoki JSON strukturasiga tayyorlab, o‘sha faylni tanlang. Original PDF ZIP’ga ko‘chirilmaydi.');
    const importer = g.IELTSBoostStage107WritingRevision;
    if (!importer?.importAWL) throw new Error('Stage 107 AWL importer mavjud emas.');
    const result = await importer.importAWL(file);
    statusMessage = `${result.count} AWL family lokal import qilindi. ${result.shapeVerified ? '570-family sublist structure verified; source identity is not authenticated.' : 'Import qisman; barcha 570 family hali tasdiqlanmagan.'}`;
    return result;
  }

  function openAcl() {
    const api = g.IELTSBoostStage103ACL;
    if (!api?.open) throw new Error('Stage 103 Academic Collocation Lab hozir mavjud emas.');
    api.open();
  }

  function ratingButtons(dimension) {
    return `<div class="s115-rating"><span>FSRS-6 review:</span>${RATINGS.map(value => `<button type="button" data-s115-rate="${dimension}" data-rating="${value}">${RATING_LABELS[value]}</button>`).join('')}</div>`;
  }

  function overviewHTML() {
    const report = getSnapshot();
    const awl = report.source.awl;
    const acl = report.source.acl;
    return `<section class="s115-overview">
      <div class="s115-hero"><div><span>STAGE 115 · VOCABULARY INTELLIGENCE</span><h2>Recognise it. Use it. Retain it.</h2><p>AWL family imports, ACL collocation evidence and one shared FSRS-6 scheduler. Source wordlists remain learner-imported and device-local.</p></div><div class="s115-hero-mark" aria-hidden="true">Aa</div></div>
      <div class="s115-kpis">
        <article><strong>${awl.importedFamilies.toLocaleString()}</strong><span>AWL families imported / 570</span><small>${esc(awl.status)}</small></article>
        <article><strong>${acl.importedEntries.toLocaleString()}</strong><span>ACL source entries / 2,469</span><small>${esc(acl.status)}</small></article>
        <article><strong>${report.learning.awlRecognitionAccuracy == null ? '—' : `${report.learning.awlRecognitionAccuracy}%`}</strong><span>AWL recognition accuracy</span><small>${report.learning.awlRecognitionAttempts} attempts</small></article>
        <article><strong>${report.learning.awlApplicationFamilies}</strong><span>AWL families used in sentences</span><small>${report.learning.awlApplicationRecords} learner-confirmed examples</small></article>
      </div>
      <div class="s115-grid">
        <article class="s115-panel"><div class="s115-panel-head"><div><span class="s115-kicker">ACADEMIC WORD LIST</span><h3>AWL family library</h3></div><span class="s115-status ${awl.importedFamilies ? 'is-ready' : 'is-empty'}">${awl.importedFamilies ? 'Local data present' : 'Import needed'}</span></div>
          <p>${awl.importedFamilies ? `${awl.importedFamilies} family rows are available to practice.` : 'Import your own structured AWL copy to start recognition and application practice.'} Definitions and examples are not invented where the source data does not provide them.</p>
          <label class="s115-file-label">Import personal AWL CSV / TXT / JSON<input id="s115-awl-file" type="file" accept=".csv,.txt,.json,text/csv,text/plain,application/json"></label>
          <button type="button" class="s115-secondary" data-s107-action="awl-template">Download existing Stage 107 CSV template</button>
          <p class="s115-subtle">A complete structural import requires 570 families distributed as 60 in Sublists 1–9 and 30 in Sublist 10. Structural shape does not authenticate every source word. Direct PDF import is not supported.</p>
          <button type="button" class="s115-primary" data-s115-tab="recognition" ${awl.importedFamilies < 2 ? 'disabled' : ''}>Start recognition practice</button>
        </article>
        <article class="s115-panel"><div class="s115-panel-head"><div><span class="s115-kicker">ACADEMIC COLLOCATION LIST</span><h3>Pearson ACL</h3></div><span class="s115-status ${acl.fullImport ? 'is-ready' : 'is-empty'}">${acl.fullImport ? 'Full structure verified' : 'Import / review'}</span></div>
          <p>${acl.fullImport ? 'The imported list has passed the 2,469-ID, duplicate and eight-category integrity gate.' : `${acl.importedEntries} imported source rows; ${acl.availableEntries} entries currently available including original starter practice.`}</p>
          <p class="s115-subtle">Recognition and real-sentence application are separate evidence streams with separate FSRS-6 cards. ACL is academic English support, not an official IELTS list.</p>
          <button type="button" class="s115-secondary" data-s115-open-acl>Open Academic Collocation Lab</button>
        </article>
      </div>
      <div class="s115-panel s115-progress-panel"><div class="s115-panel-head"><div><span class="s115-kicker">LEARNING EVIDENCE</span><h3>Recognition ≠ application</h3></div><b>${report.learning.awlDueCards} AWL due cards</b></div>
        <div class="s115-progress-grid"><div><strong>${report.learning.awlRecognitionCorrect}/${report.learning.awlRecognitionAttempts}</strong><span>Correct recognition</span></div><div><strong>${report.learning.awlApplicationFamilies}</strong><span>Families with application evidence</span></div><div><strong>${report.learning.aclRecognitionDue}</strong><span>ACL recognition due</span></div><div><strong>${report.learning.aclApplicationDue}</strong><span>ACL application due</span></div></div>
        <div class="s115-weak-list"><b>Application practice flags</b><p>These are mechanical gate signals, not an assessment of semantic accuracy.</p>${report.learning.awlApplicationNeedsPracticePreview.length ? report.learning.awlApplicationNeedsPracticePreview.map(item => `<span><strong>${esc(item.headword)}</strong> · ${item.gateFailures}/${item.attempts} gate failure(s)</span>`).join('') : '<span>No repeated application gate difficulty recorded yet.</span>'}</div>
        <p class="s115-subtle">${report.learning.awlApplicationAttempts} application attempts · ${report.learning.awlApplicationGateFailures} mechanical gate failures · ${report.learning.awlApplicationNeedsPractice} families flagged for more practice.</p>
      </div>
      <div class="s115-notice"><b>Source boundary:</b> Collins Vocabulary for IELTS contributes a 20-unit topic / page / skill locator map only. Publisher definitions, book exercises and answer keys are not copied into the release. Your own source files stay under your control.</div>
      ${statusMessage ? `<p class="s115-message" role="status">${esc(statusMessage)}</p>` : ''}
    </section>`;
  }

  function recognitionHTML() {
    const report = getSnapshot();
    if (!currentQuestion) hydratePendingRecognition();
    if (!currentQuestion) return `<section class="s115-panel"><span class="s115-kicker">AWL · RECOGNITION</span><h3>Family-form recognition</h3><p>Choose a form that belongs to the displayed AWL family. This tests family recognition only; it does not claim that you can use the form accurately in a sentence.</p><p class="s115-subtle">Available families: ${recognitionPool().length} with at least one listed form beyond the headword.</p><button type="button" class="s115-primary" data-s115-start-recognition ${recognitionPool().length < 2 ? 'disabled' : ''}>Start / next question</button></section>`;
    const options = currentQuestion.options.map((option, index) => {
      const selected = questionResult && questionResult.chosen === option.value;
      const correct = questionResult && option.correct;
      const cls = questionResult ? (correct ? 'is-correct' : selected ? 'is-wrong' : '') : '';
      return `<button type="button" class="s115-option ${cls}" data-s115-answer="${index}" ${questionResult ? 'disabled' : ''}><span>${String.fromCharCode(65 + index)}</span>${esc(option.value)}${correct ? '<b>Correct family form</b>' : ''}</button>`;
    }).join('');
    return `<section class="s115-panel s115-question"><span class="s115-kicker">AWL · RECOGNITION</span><h3>Which form belongs to this word family?</h3><div class="s115-word-prompt">${esc(currentQuestion.headword)}</div><div class="s115-options">${options}</div>
      ${questionResult ? `<div class="s115-feedback ${questionResult.correct ? 'is-correct' : 'is-wrong'}" role="status"><b>${questionResult.correct ? 'Correct.' : 'Not quite.'}</b> The source family form is <strong>${esc(questionResult.answer)}</strong>. This result measures form recognition, not independent productive ability.</div>${questionResult.rated ? `<p class="s115-message">FSRS review saved: ${esc(questionResult.rating)}.</p><button type="button" class="s115-primary" data-s115-start-recognition>Next question</button>` : ratingButtons('recognition')}` : `<p class="s115-subtle">Choose one answer. After the answer is checked, rate recall quality for FSRS-6.</p>`}
      <p class="s115-subtle">${report.learning.awlRecognitionAttempts} total AWL recognition attempts · ${report.learning.awlRecognitionAccuracy == null ? 'accuracy not yet available' : `${report.learning.awlRecognitionAccuracy}% observed accuracy`}</p></section>`;
  }

  function applicationHTML() {
    const rows = awlRows();
    if (!rows.length) return `<section class="s115-panel"><h3>AWL application practice</h3><p>Import your personal AWL family file first.</p></section>`;
    const selected = rows.find(row => familyKey(row) === selectedApplicationKey)
      || rows.find(row => rowProgress(row).applications.some(item => !item.fsrsReviewedAt))
      || rows[0];
    selectedApplicationKey = familyKey(selected);
    const forms = awlForms(selected);
    const options = rows.slice().sort((a, b) => a.headword.localeCompare(b.headword)).map(row => `<option value="${esc(familyKey(row))}" ${familyKey(row) === selectedApplicationKey ? 'selected' : ''}>${esc(row.headword)} · Sublist ${Number(row.sublist) || '—'}</option>`).join('');
    const existing = rowProgress(selected);
    const lastUnreviewed = existing.applications.slice().reverse().find(item => !item.fsrsReviewedAt);
    const savedPending = pendingApplication && familyKey(pendingApplication.headword) === selectedApplicationKey ? pendingApplication
      : lastUnreviewed ? { headword: selected.headword, evidenceId: lastUnreviewed.id, rated: false, sentence: lastUnreviewed.sentence } : null;
    const pending = !!savedPending;
    const latestApplication = existing.applications[existing.applications.length - 1] || null;
    const latestEvidence = savedPending?.sentence || latestApplication?.sentence || '';
    return `<section class="s115-panel s115-application"><span class="s115-kicker">AWL · APPLICATION</span><h3>Use a family form in your own context</h3><p>This is a learner-created sentence task. It does not copy a textbook example or automatically judge semantic correctness.</p>
      <label class="s115-field">Choose an AWL family<select id="s115-app-family">${options}</select></label>
      <div class="s115-family-box"><b>${esc(selected.headword)}</b><span>Sublist ${Number(selected.sublist) || '—'}</span><p>Forms recorded in your imported source: ${forms.map(esc).join(' · ') || 'No forms recorded'}</p></div>
      <label class="s115-field">Target skill<select id="s115-app-skill"><option value="writing">Writing</option><option value="speaking">Speaking</option></select></label>
      <label class="s115-field">Write one original sentence (at least 6 words)<textarea id="s115-app-sentence" rows="4" maxlength="1200" placeholder="Write your own sentence using the headword or one of its family forms."></textarea></label>
      <div class="s115-confirmations"><label><input type="checkbox" id="s115-confirm-meaning"> The word fits the meaning I intend.</label><label><input type="checkbox" id="s115-confirm-grammar"> The word form and grammar fit my sentence.</label><label><input type="checkbox" id="s115-confirm-context"> The sentence is my own and the context is appropriate.</label></div>
      <button type="button" class="s115-primary" data-s115-save-application>Check and save application evidence</button>
      ${pending ? `<div class="s115-feedback is-correct"><b>${savedPending.rated ? 'Application evidence reviewed.' : 'Unreviewed application evidence is saved locally.'}</b><p>The target form was found in a 6+ word sentence. Meaning and grammar are learner self-review, not independent verification.</p>${latestEvidence ? `<blockquote class="s115-evidence-quote">${esc(latestEvidence)}</blockquote>` : ''}${savedPending.rated ? `<p>Application FSRS review: ${esc(savedPending.rating)}.</p>` : ratingButtons('application')}</div>` : latestApplication?.fsrsReviewedAt ? `<p class="s115-subtle">Most recent application review: ${esc(latestApplication.fsrsRating || 'rated')} · ${esc(latestApplication.fsrsReviewedAt)}</p>` : ''}
      <p class="s115-subtle">Application attempts: ${existing.applicationAttempts} · mechanical gate failures: ${existing.applicationGateFailures} · submitted self-reviewed records: ${existing.applications.length}</p>
      <p id="s115-app-message" class="s115-message" role="status" ${statusMessage ? '' : 'hidden'}>${esc(statusMessage)}</p>
      <div class="s115-history"><b>Existing evidence for this family:</b> ${existing.applications.length} sentence record(s). <span>${existing.recognitionAttempts} recognition attempts.</span></div>
    </section>`;
  }

  function sourcesHTML() {
    const report = getSnapshot();
    const cfg = g.IELTSBoostStage88VocabularyMaster?.getConfig?.();
    const units = cfg?.source_audit?.collins_vocabulary_for_ielts?.unit_map || [];
    return `<section class="s115-panel"><span class="s115-kicker">SOURCE REGISTER</span><h3>What is really integrated?</h3>
      <div class="s115-source-row"><div><b>Academic Word List</b><span>${report.source.awl.importedFamilies}/570 family rows in local Stage 107 storage${report.source.awl.fileName ? ` · ${esc(report.source.awl.fileName)}` : ''}</span></div><b>${esc(report.source.awl.status)}</b></div>
      <p class="s115-subtle">AWL structural check: ${report.source.awl.distribution.map((count, index) => `S${index + 1}: ${count}`).join(' · ')}. Canonical word-by-word source authentication is not claimed.</p>
      <div class="s115-source-row"><div><b>Pearson Academic Collocation List</b><span>${report.source.acl.importedEntries}/2,469 source rows imported${report.source.acl.fullImport ? ' · complete structural gate passed' : ''}</span></div><b>${esc(report.source.acl.status)}</b></div>
      <p class="s115-subtle">A complete ACL import must have IDs 1–2,469 without gaps/duplicates and the eight published category totals. The list is an academic-English resource, not an official IELTS list.</p>
      <div class="s115-source-row"><div><b>Collins Vocabulary for IELTS</b><span>${report.source.collins.unitCount} unit locator records</span></div><b>Metadata map only</b></div>
      <div class="s115-unit-map">${units.map(unit => `<article><b>Unit ${unit.unit} · ${esc(unit.topic)}</b><span>${esc(unit.skill)} · p.${unit.page}</span></article>`).join('')}</div>
      <div class="s115-notice">PDF import is not enabled in this release. AWL accepts the structured CSV / TXT / JSON formats described in Stage 107. ACL accepts layout-preserved TXT, CSV or JSON from the learner's own source copy. The original PDFs are not added to the application package.</div>
    </section>`;
  }

  function render() {
    const host = $('#s115-body', overlay);
    if (!host) return;
    const content = activeTab === 'recognition' ? recognitionHTML()
      : activeTab === 'application' ? applicationHTML()
        : activeTab === 'sources' ? sourcesHTML() : overviewHTML();
    host.innerHTML = `<nav class="s115-tabs" aria-label="Vocabulary intelligence sections">${[['overview', 'Overview'], ['recognition', 'Recognition'], ['application', 'Application'], ['sources', 'Sources']].map(([id, label]) => `<button type="button" data-s115-tab="${id}" aria-current="${activeTab === id ? 'page' : 'false'}">${label}</button>`).join('')}</nav>${content}`;
  }

  async function open() {
    if (!ready) throw new Error('Stage 115 hali tayyor emas.');
    returnFocus = d.activeElement;
    if (!overlay) {
      overlay = d.createElement('div');
      overlay.id = 's115-overlay';
      overlay.className = 's115-overlay';
      overlay.innerHTML = `<section class="s115-dialog" role="dialog" aria-modal="true" aria-labelledby="s115-title"><header class="s115-header"><div><span>IELTS BOOST · STAGE 115</span><h1 id="s115-title">Vocabulary Intelligence</h1><p>Imported word families · collocation use · shared FSRS-6</p></div><button type="button" data-s115-close aria-label="Close Vocabulary Intelligence">×</button></header><div id="s115-body"></div></section>`;
      d.body.appendChild(overlay);
    }
    overlay.hidden = false;
    activeTab = 'overview';
    statusMessage = '';
    render();
    $('[data-s115-close]', overlay)?.focus();
  }

  function close() {
    if (overlay) overlay.hidden = true;
    currentQuestion = null;
    questionResult = null;
    pendingApplication = null;
    if (returnFocus?.focus) returnFocus.focus();
  }

  function action(event) {
    const target = event.target;
    if (target.closest?.('[data-s115-close]')) { close(); return; }
    const tab = target.closest?.('[data-s115-tab]');
    if (tab) { activeTab = tab.dataset.s115Tab; statusMessage = ''; render(); return; }
    if (target.closest?.('[data-s115-open]')) { open().catch(error => { statusMessage = error.message; }); return; }
    if (target.closest?.('[data-s115-open-acl]')) { try { openAcl(); } catch (error) { statusMessage = error.message; render(); } return; }
    if (target.closest?.('[data-s115-start-recognition]')) {
      try { startRecognition(); activeTab = 'recognition'; statusMessage = ''; render(); }
      catch (error) { statusMessage = error.message; render(); }
      return;
    }
    const answer = target.closest?.('[data-s115-answer]');
    if (answer) {
      try { answerRecognition(answer.dataset.s115Answer); render(); }
      catch (error) { statusMessage = error.message; render(); }
      return;
    }
    const grade = target.closest?.('[data-s115-rate]');
    if (grade) {
      try {
        if (grade.dataset.s115Rate === 'recognition') rateRecognition(grade.dataset.rating);
        else rateApplication(grade.dataset.rating);
        if (questionResult && grade.dataset.s115Rate === 'recognition') questionResult.rated = true;
        if (pendingApplication && grade.dataset.s115Rate === 'application') { pendingApplication.rated = true; pendingApplication.rating = grade.dataset.rating; }
        statusMessage = `${grade.dataset.s115Rate} FSRS-6 review saqlandi.`;
        render();
      } catch (error) { statusMessage = error.message; render(); }
      return;
    }
    if (target.closest?.('[data-s115-save-application]')) {
      try {
        const result = saveApplication({
          headword: selectedApplicationKey,
          sentence: $('#s115-app-sentence', overlay)?.value || '',
          skill: $('#s115-app-skill', overlay)?.value || 'writing',
          meaningConfirmed: !!$('#s115-confirm-meaning', overlay)?.checked,
          grammarConfirmed: !!$('#s115-confirm-grammar', overlay)?.checked,
          contextConfirmed: !!$('#s115-confirm-context', overlay)?.checked
        });
        statusMessage = result.ok ? 'Application evidence qurilmada saqlandi. Endi Application uchun alohida FSRS rating bering.' : result.error;
        if (result.ok) render();
        else {
          const message = $('#s115-app-message', overlay);
          if (message) { message.hidden = false; message.textContent = statusMessage; }
        }
      } catch (error) {
        statusMessage = error.message || 'Application saqlanmadi.';
        const message = $('#s115-app-message', overlay);
        if (message) { message.hidden = false; message.textContent = statusMessage; }
      }
      return;
    }
  }

  function change(event) {
    const target = event.target;
    if (target?.id === 's115-awl-file') {
      const file = target.files?.[0];
      if (!file) return;
      importAWL(file).then(result => {
        statusMessage = `${result.count} family import qilindi. Oldingi Stage 115 progress saqlandi; yangi import bilan mos kelmagan tarix o‘chirilmaydi.`;
        activeTab = 'overview'; render();
      }).catch(error => {
        statusMessage = `AWL import xatosi: ${error.message}`;
        render();
      });
      return;
    }
    if (target?.id === 's115-app-family') {
      selectedApplicationKey = target.value;
      pendingApplication = null;
      render();
    }
  }

  function init() {
    if (ready) return info();
    const required = [
      [CORE?.getStateSnapshot && CORE?.updateState, 'Core local state'],
      [FSRS()?.review && FSRS()?.dueCards, 'Stage 89 FSRS-6'],
      [g.IELTSBoostStage88VocabularyMaster?.getConfig, 'Stage 88 Vocabulary Master'],
      [g.IELTSBoostStage103ACL?.stats, 'Stage 103 ACL'],
      [g.IELTSBoostStage107WritingRevision?.importAWL, 'Stage 107 AWL importer'],
      [g.IELTSBoostStage104StudyPlan?.getHistory, 'Stage 104 study plan']
    ];
    const missing = required.filter(([ok]) => !ok).map(([, name]) => name);
    if (missing.length) throw new Error('Stage 115 dependencies missing: ' + missing.join(', '));
    return fetch(CONFIG_URL, { cache: 'no-cache', credentials: 'same-origin' }).then(response => {
      if (!response.ok) throw new Error('Stage 115 manifest HTTP ' + response.status);
      return response.json();
    }).then(data => {
      if (data.stage !== 115 || data.release !== VERSION || data.awl?.expectedFamilies !== 570 || data.acl?.expectedEntries !== 2469 || data.acl?.categories?.length !== 8 || data.scheduler?.runtime !== 'stage89-fsrs6') {
        throw new Error('Stage 115 configuration integrity mismatch.');
      }
      config = data;
      d.addEventListener('click', action, true);
      d.addEventListener('change', change);
      d.addEventListener('keydown', event => {
        if (event.key === 'Escape' && overlay && !overlay.hidden) close();
        if (event.key === 'Tab' && overlay && !overlay.hidden) {
          const items = $$('button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])', overlay).filter(node => node.offsetParent !== null);
          if (!items.length) return;
          const first = items[0], last = items[items.length - 1];
          if (event.shiftKey && d.activeElement === first) { event.preventDefault(); last.focus(); }
          else if (!event.shiftKey && d.activeElement === last) { event.preventDefault(); first.focus(); }
        }
      });
      ready = true;
      return info();
    });
  }

  function info() {
    const report = getSnapshot();
    return {
      ready,
      version: VERSION,
      awlExpectedFamilies: report.source.awl.expectedFamilies,
      awlImportedFamilies: report.source.awl.importedFamilies,
      aclExpectedEntries: report.source.acl.expectedEntries,
      aclFullImport: report.source.acl.fullImport,
      recognitionAndApplicationSeparate: true,
      scheduler: 'single-stage89-fsrs6',
      localOnly: true,
      noPublisherListsBundled: true,
      pdfDirectImport: false,
      sourceAuthenticationClaimed: false
    };
  }

  g.IELTSBoostStage115VocabularyIntelligence = Object.freeze({
    version: VERSION, init, info, getSnapshot, startRecognition, getCurrentRecognition,
    answerRecognition, rateRecognition, applicationCheck, saveApplication, rateApplication,
    importAWL, open, close, openAcl
  });
})(window, document);
