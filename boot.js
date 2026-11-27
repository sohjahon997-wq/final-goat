/* IELTS Boost Final GOAT · Stage 92 production release bootstrap */
(function (global, document) {
  'use strict';
  const ARCH = global.IELTSBoostArchitecture;
  const CONTRACT = global.IELTSBoostContract;
  if (!ARCH || !CONTRACT || CONTRACT.appId !== 'IELTS-BOOST-84D-V1') throw new Error('IELTS Boost architecture contract missing.');
  const APP_DATA_URL = './data/app-data.json';
  const APP_DATA_SHA256 = CONTRACT.dataSha256;
  const MODULES = [
    {id:'app-data', version:'65.0.0', description:'84 kunlik source-led curriculum va 672 daily core vocabulary', dependencies:[]},
    {id:'stage95-storage', version:'95.0.0-indexeddb-storage', description:'IndexedDB-first progress storage, verified legacy migration, quota/persistence diagnostics and safe compatibility adapter', dependencies:['app-data']},
    {id:'stage96-data-loader', version:'96.0.0-lazy-data', description:'Integrity-checked day-by-day data shards, one-day idle prefetch and on-demand patterns bank', dependencies:['app-data','stage95-storage']},
    {id:'vocabulary-shard-loader', version:'118.0.0-vocabulary-shards', description:'19,000 canonical vocabulary records in SHA-256-verified 1,000-word shards with bounded concurrency and shared lazy loading', dependencies:['app-data','stage96-data-loader']},
    {id:'learning-intelligence-contract', version:'118.0.0-learning-intelligence-contract', description:'Validated learner-performance signals, conservative daily-new-word policy and evidence-grounded Smart Fix response contract; local-first', dependencies:['app-data','stage95-storage']},
    {id:'legacy-core', version:'52.0.0-compat', description:'Stage 52 verified compatibility runtime with Stage 96 lazy day-data adapter', dependencies:['app-data','stage95-storage','stage96-data-loader']},
    {id:'backup-manager', version:'55.0.0', description:'Unified progress + dual IndexedDB backup, restore and reset', dependencies:['legacy-core']},
    {id:'stage59-scoring', version:'59.0.0', description:'Precision answer-key scoring, criterion evidence, source provenance and confidence safeguards', dependencies:['legacy-core','backup-manager']},
    {id:'advanced-studio', version:'74.0.0', description:'Task 1 and Task 2 Ultimate Masterclasses, 14 verified Task 2 sources, exact local PDF checks, 84-day schedule and evidence reviews', dependencies:['legacy-core','backup-manager','stage59-scoring']},
    {id:'vocabulary-index', version:'118.0.0-sharded-index', description:'19K canonical vocabulary loaded only through integrity-checked shared JSON shards on Vocabulary Lab entry', dependencies:['vocabulary-shard-loader']},
    {id:'stage58-adaptive', version:'58.0.0', description:'Four-skill diagnostics, adaptive practice routes, 50 contextual vocabulary concepts and cross-skill transfer loop', dependencies:['legacy-core','backup-manager','advanced-studio']},
    {id:'stage60-listening', version:'60.0.0', description:'84 bundled daily listening tracks, natural-audio import, timed transcripts, one-play exam mode, dictation, shadowing and local error intelligence', dependencies:['legacy-core','backup-manager','advanced-studio','stage58-adaptive','stage59-scoring']},
    {id:'stage65-reading', version:'65.2.0-source-sha-verified', description:'Source-led Reading Studio with interactive original article exercises, retrieval review, source-verified NG vocabulary, evidence notes and Error Lab', dependencies:['legacy-core','backup-manager','stage59-scoring','stage58-adaptive','stage60-listening']},
    {id:'stage66-speaking', version:'66.0.0', description:'Source-led Speaking studio with Cambridge/IELTS page locators, 100-slot phrase source notebook, timed rehearsal, second Part 2 attempt, ASR bridge, criterion-specific descriptor review and recording evidence guards', dependencies:['legacy-core','backup-manager','stage59-scoring','stage65-reading']},
    {id:'stage69-resource-intelligence', version:'69.0.0', description:'Verified bibliographic source catalogue, 84-day reading map, supplementary challenge locators, publisher test page maps and local-only PDF navigator', dependencies:['legacy-core','stage66-speaking']},
    {id:'stage70-reading-intelligence', version:'70.0.0', description:'Adaptive Reading weakness map, 11 official question-type strategy playbooks, learner evidence ledger and 60-minute practice clock', dependencies:['legacy-core','backup-manager','stage65-reading','stage69-resource-intelligence']},
    {id:'stage71-listening-intelligence', version:'71.0.0', description:'Official Listening blueprint, 10 question-type strategies, adaptive review log, 84-day original audio index and natural-accent source guidance', dependencies:['legacy-core','backup-manager','stage60-listening','stage70-reading-intelligence']},
    {id:'stage72-speaking-intelligence', version:'72.0.0', description:'Verified user-PDF Speaking source rotation, interactive 65-minute workflow, transcript metrics, four-criterion learner self-review, error repair, phrase and contextual synonym integration', dependencies:['legacy-core','backup-manager','stage66-speaking','stage69-resource-intelligence','stage71-listening-intelligence']},
    {id:'stage73-writing-task1-ultimate', version:'73.0.0', description:'14 visually verified Task 1 PDF locators, 84-day source-led schedule, 70-minute learning workflow and 9/10 internal readiness gate', dependencies:['legacy-core','backup-manager','stage59-scoring','advanced-studio','stage72-speaking-intelligence']},
    {id:'stage74-writing-task2-ultimate', version:'74.0.0', description:'14 publisher Task 2 source locators, 84-day / 60-session map, 70-minute weekly workflow, evidence-backed 0–9 rubric, 9/10 internal readiness gate, grammar transformation and exact local-PDF validation', dependencies:['legacy-core','backup-manager','stage59-scoring','advanced-studio','stage73-writing-task1-ultimate']},
    {id:'stage75-unified-focus', version:'75.0.0', description:'Unified cross-skill Error Lab, transparent deterministic adaptive focus, learner-evidence repair arena, quiet accessible navigation and backup-compatible progress', dependencies:['legacy-core','backup-manager','advanced-studio','stage58-adaptive','stage65-reading','stage70-reading-intelligence','stage71-listening-intelligence','stage72-speaking-intelligence','stage73-writing-task1-ultimate','stage74-writing-task2-ultimate']},
    {id:'stage77-integrity-guard', version:'77.0.0-integrity-guard', description:'Read-only release integrity checks for protected 84-day curriculum, 61+23 source map, 672 core vocabulary records and unchanged progress/backup storage', dependencies:['legacy-core','backup-manager','stage75-unified-focus']},
    {id:'stage78-curriculum-route', version:'78.0.0-curriculum-route', description:'84-day curriculum progression overlay, phase goals and evidence-based checkpoints; canonical source map remains read-only', dependencies:['stage77-integrity-guard']},
    {id:'stage79-reading-source-bridge', version:'79.0.0-reading-source-bridge', description:'84-day verified Reading source locator bridge for 61 Articles and 23 National Geographic sessions; personal PDF stays local', dependencies:['stage65-reading','stage69-resource-intelligence','stage70-reading-intelligence','stage78-curriculum-route']},
    {id:'stage80-reading-studio', version:'80.0.0-reading-studio', description:'Evidence-led 5-step Reading Studio with explicit 0–10 internal rubric, weekly rotation, Stage70 adaptive links and source-only data policy', dependencies:['stage79-reading-source-bridge','stage70-reading-intelligence','stage75-unified-focus']},
    {id:'stage81-listening-source-bridge', version:'81.0.0-listening-source-bridge', description:'84-day Listening source locators, official resource links, personal-PDF page navigator and explicit audio provenance; no publisher media bundled', dependencies:['stage71-listening-intelligence','stage78-curriculum-route','stage80-reading-studio']},
    {id:'stage82-listening-studio', version:'82.0.0-listening-studio', description:'Six-step evidence-led Listening Studio, weekly 7-day focus, five-criterion 0–10 internal review, local progress and Stage60/71 integrations', dependencies:['stage81-listening-source-bridge','stage60-listening','stage71-listening-intelligence','stage75-unified-focus']},
    {id:'stage112-source-audio-import', version:'112.0.0-source-audio-import', description:'Metadata-verified local import of learner-owned Kaplan/Collins/Trainer2 Listening and Collins Speaking audio into the existing Stage60 IndexedDB library; no publisher media bundled', dependencies:['stage82-listening-studio','stage60-listening','stage81-listening-source-bridge']},
    {id:'stage83-speaking-source-bridge', version:'83.0.0-speaking-source-bridge', description:'Verified source-only Speaking map for 84 days, 17 active user-PDF locators (including four Collins Practice Tests 2 additions), three official sample parts and weekly source rotation', dependencies:['stage72-speaking-intelligence','stage78-curriculum-route']},
    {id:'stage84-speaking-studio', version:'84.0.0-speaking-studio', description:'Local-only microphone recording, manual transcript lab, four official-criterion reflections, evidence-linked repair and 84-day Speaking practice', dependencies:['stage83-speaking-source-bridge','stage66-speaking','stage72-speaking-intelligence','stage75-unified-focus']},
    {id:'stage85-writing-source-bridge', version:'85.0.0-writing-source-bridge', description:'Merged 84-day Academic Writing source map with 14 Task 1 and 14 Task 2 publisher locators, official sample-task and examiner calibration references; no prompt payloads bundled', dependencies:['stage73-writing-task1-ultimate','stage74-writing-task2-ultimate','stage78-curriculum-route']},
    {id:'stage86-writing-studio', version:'86.0.0-writing-studio', description:'Unified but separate Task 1/Task 2 composer, optional exam timers, local draft history, four-criterion formative self-review, 9/10 readiness checklist and Stage75 Error Lab integration', dependencies:['stage85-writing-source-bridge','stage73-writing-task1-ultimate','stage74-writing-task2-ultimate','stage75-unified-focus']},
    {id:'stage87-writing-assessment', version:'87.0.0-writing-ai-assessment-bridge', description:'Manual AI examiner-style assessment bridge, public descriptor calibration, criterion-level exact draft evidence validation, local persistence and official 60-minute exam format', dependencies:['stage86-writing-studio','stage85-writing-source-bridge','stage59-scoring']},
    {id:'stage105-writing-guardrails', version:'105.0.0-writing-programmatic-guardrails', description:'Deterministic Academic Writing programmatic checks for word minimums, connected prose, Academic Task 1 overview/key features, visual-data grounding, possible speculation and mechanical number listing; advisory only', dependencies:['stage87-writing-assessment','stage86-writing-studio']},
    {id:'stage106-writing-ai-scoring', version:'106.0.0-calibrated-writing-ai-scoring', description:'Consent-gated serverless AI Writing criterion assessment, exact evidence verification, uncertainty calibration, uploaded examiner-sample anchors and local human-vs-AI comparison; no client-side API key', dependencies:['stage87-writing-assessment','stage105-writing-guardrails']},
    {id:'stage88-vocabulary-master', version:'88.0.0-vocabulary-master', description:'9,000 curated ID references over canonical 19K integrity-checked vocabulary shards, 84-day core, article-source audit, Collins topic map, AWL coverage audit, learner-local wordbook and spaced review', dependencies:['vocabulary-index','stage87-writing-assessment','advanced-studio','stage79-reading-source-bridge','stage80-reading-studio']},
    {id:'stage89-fsrs-scheduler', version:'89.0.0-fsrs6', description:'Single FSRS-6 runtime scheduler with non-destructive history schema, configurable desired retention, relearning steps and append-only review history', dependencies:['stage88-vocabulary-master','backup-manager']},
    {id:'stage104-fsrs-study-plan', version:'104.0.0-fsrs6-study-plan', description:'Non-destructive FSRS-6 migration policy, separate recognition/application dimensions, 90% initial retention and 84-day exam-date scheduling over the single Stage89 scheduler', dependencies:['stage89-fsrs-scheduler']},
    {id:'stage90-learning-loop', version:'90.0.0-learning-loop', description:'Unified Error Lab, transparent evidence-prioritized adaptive route, review queue and repair-transfer Practice Arena built on Stage75 records; local-first and no leaderboard', dependencies:['stage89-fsrs-scheduler','stage104-fsrs-study-plan','stage75-unified-focus','stage88-vocabulary-master']},
    {id:'stage103-acl-collocation', version:'103.0.0-academic-collocation-lab', description:'Pearson ACL local import and integrity validation, eight POS-pattern families, separate recognition/application learning evidence and shared single FSRS-6 progress', dependencies:['stage88-vocabulary-master','stage89-fsrs-scheduler','stage104-fsrs-study-plan','stage90-learning-loop']},
    {id:'stage107-writing-revision', version:'107.0.0-writing-revision-lexical-intelligence', description:'Local-first weakest-paragraph revision triage, prompt echo analysis, nuanced contextual paraphrase, personal ACL/AWL evidence matching, cautious grammar patterns and revision history', dependencies:['stage86-writing-studio','stage87-writing-assessment','stage88-vocabulary-master','stage103-acl-collocation','stage105-writing-guardrails','stage106-writing-ai-scoring']},
    {id:'stage108-speaking-exam-mode', version:'108.0.0-speaking-exam-recording-mode', description:'Timed Speaking Part 1/3 question pacing, exact 60-second Part 2 preparation and 120-second speaking turn, Stage99 local recording/IndexedDB reuse', dependencies:['stage84-speaking-studio','stage99-speaking-mock']},
    {id:'stage99-speaking-mock', version:'99.0.0-speaking-mock-engine', description:'Local-only three-part Speaking mock, timed response practice and IndexedDB recording bridge reused by Stage108/109/110', dependencies:['legacy-core','backup-manager']},
    {id:'stage97-computer-mode', version:'97.0.0-computer-mode', description:'On-demand Reading/Writing computer-mode exam workspace, loaded only on Mock route', dependencies:['legacy-core','backup-manager']},
    {id:'stage98-listening-mock', version:'98.0.0-listening-mock-voice', description:'On-demand Listening mock and local voice selection, loaded only on Mock route', dependencies:['legacy-core','backup-manager']},
    {id:'stage100-full-mock', version:'100.1.0-full-mock-timed-sequence', description:'On-demand four-skill timed full mock conductor', dependencies:['stage97-computer-mode','stage98-listening-mock','stage99-speaking-mock']},
    {id:'stage101-mock-diagnostic', version:'101.0.0-mock-diagnostic-action-plan', description:'On-demand full mock diagnostic and seven-day action plan', dependencies:['stage100-full-mock']},
    {id:'stage102-mock-progress', version:'102.0.0-mock-progress-timeline', description:'On-demand longitudinal mock progress timeline', dependencies:['stage100-full-mock','stage101-mock-diagnostic']},
    {id:'stage109-speaking-intelligence', version:'109.0.0-speaking-performance-intelligence', description:'Local RMS pause estimates, transcript-derived pace, learner-local AWL/ACL evidence, consent-gated Azure en-GB/en-US pronunciation assistance, server-side guardian approval and short-lived token gateway; never IELTS band scoring', dependencies:['stage108-speaking-exam-mode','stage103-acl-collocation','stage107-writing-revision']},
    {id:'stage110-weekly-mentor-review-export', version:'110.0.0-weekly-mentor-review-export', description:'Local-only weekly packet with exactly two saved Writing drafts, one existing Speaking audio clip, linked rubric/transcript analysis, teacher comments and PDF/JSON/audio/ZIP exports; no automatic upload', dependencies:['stage86-writing-studio','stage87-writing-assessment','stage99-speaking-mock','stage106-writing-ai-scoring','stage109-speaking-intelligence']},
    {id:'stage113-writing-calibration', version:'113.0.0-writing-evidence-calibration', description:'Local-only Simon Task 2 section index, Task 1 visual exemplar locators, official candidate benchmark transparency and non-statistical calibration safeguards; no publisher content copied', dependencies:['stage85-writing-source-bridge','stage86-writing-studio','stage87-writing-assessment','stage106-writing-ai-scoring','stage107-writing-revision','stage110-weekly-mentor-review-export']},
    {id:'stage115-vocabulary-intelligence', version:'115.0.0-vocabulary-intelligence', description:'Learner-local AWL family recognition and sentence application, ACL evidence aggregation, source integrity reporting and separate AWL recognition/application cards on the single Stage89 FSRS-6 scheduler', dependencies:['stage88-vocabulary-master','stage89-fsrs-scheduler','stage103-acl-collocation','stage104-fsrs-study-plan','stage107-writing-revision','stage109-speaking-intelligence']},
    {id:'stage116-platform-optimization', version:'116.0.0-platform-optimization', description:'Student-first responsive UX, accessible navigation, bounded PWA shell caching, measured audio metadata and visible storage degradation safeguards', dependencies:['stage115-vocabulary-intelligence','stage95-storage','stage96-data-loader']},
    {id:'stage91-production-hardening', version:'91.0.0-production-hardening', description:'Final GOAT PWA/cache/storage diagnostics, non-destructive upgrade safeguards and offline-shell verification', dependencies:['stage90-learning-loop','backup-manager']},
    {id:'stage92-final-release', version:'92.0.0-final-goat', description:'Final GOAT release gate: validates all registered modules, canonical curriculum and production release identity', dependencies:['stage91-production-hardening','stage90-learning-loop']},
  ];
  MODULES.forEach(spec => ARCH.registerModule(spec));
  let bootPromise = null;
  function statusNode() { return document.getElementById('app'); }
  function showError(error) {
    const host = statusNode();
    if (!host) return;
    const msg = String(error && (error.message || error) || 'Unknown startup error');
    host.innerHTML = `<section class="boot-error" role="alert" aria-live="assertive"><h1>IELTS Boost yuklanmadi</h1><p>Ma’lumot yoki modul yuklashda xatolik yuz berdi.</p><pre></pre><button type="button" data-boot-retry>Qayta urinib ko‘rish</button><p class="boot-error-help">Internet yoki offline cache holatini tekshir. Progress ma’lumotlari o‘chirilmagan.</p></section>`;
    const pre = host.querySelector('pre'); if (pre) pre.textContent = msg;
  }
  function loadScript(src) {
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = src;
      script.async = false;
      script.onload = () => resolve(script);
      script.onerror = () => reject(new Error('JavaScript modul yuklanmadi: ' + src));
      document.body.appendChild(script);
    });
  }
  async function verifyDigest(buffer) {
    if (!global.crypto || !global.crypto.subtle || !global.isSecureContext) return 'unavailable';
    const digest = await global.crypto.subtle.digest('SHA-256', buffer);
    const hex = Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2, '0')).join('');
    if (hex !== APP_DATA_SHA256) throw new Error('app-data.json SHA-256 mos emas. Fayl to‘liq yoki buzilmaganligini tekshir.');
    return 'verified';
  }
  async function loadAppData() {
    ARCH.setModuleStatus('app-data', 'loading');
    const response = await fetch(APP_DATA_URL, {cache:'no-cache', credentials:'same-origin'});
    if (!response.ok) throw new Error('app-data.json: HTTP ' + response.status);
    const buffer = await response.arrayBuffer();
    const digestState = await verifyDigest(buffer);
    const raw = new TextDecoder('utf-8', {fatal:true}).decode(buffer);
    const app = JSON.parse(raw);
    const valid = app && app.plan && Array.isArray(app.plan.days) && app.plan.days.length === CONTRACT.requiredCurriculum.days &&
      app.core && Array.isArray(app.core.days) && app.core.days.length === 84 &&
      app.resources && Array.isArray(app.resources.days) && app.resources.days.length === 84 &&
      Array.isArray(app.words) && app.words.length === CONTRACT.requiredCurriculum.dailyCoreWords &&
      Array.isArray(app.vocabularyExpert?.daily_sets) && app.vocabularyExpert.daily_sets.length === CONTRACT.requiredCurriculum.days &&
      app.stage96Index && app.stage96Index.days === 84 && Array.isArray(app.stage96Index.daySummaries) && app.stage96Index.daySummaries.length === 84 &&
      app.stage96Index.patternCount === CONTRACT.requiredCurriculum.patterns &&
      app.library && Array.isArray(app.library.articles) && app.library.articles.length === CONTRACT.requiredCurriculum.articles &&
      buffer.byteLength <= CONTRACT.stage96.baseDataMaxBytes;
    if (!valid) throw new Error('Stage 96 app-data bootstrap schema tekshiruvidan o‘tmadi (84 kunlik index / 672 core words / 864 lazy patterns / 61 articles).');
    const prior = document.getElementById('appData');
    if (prior) prior.remove();
    const node = document.createElement('script');
    node.id = 'appData';
    node.type = 'application/json';
    node.textContent = raw;
    document.head.appendChild(node);
    ARCH.setModuleStatus('app-data', 'ready');
    return {digestState, bytes:buffer.byteLength};
  }
  async function start() {
    if (bootPromise) return bootPromise;
    bootPromise = (async () => {
      try {
        const dataInfo = await loadAppData();
        ARCH.assertDependencies('stage95-storage');
        ARCH.setModuleStatus('stage95-storage', 'loading');
        await loadScript('./assets/js/stages/stage95-storage.js');
        if (!global.IELTSBoostStage95Storage || global.IELTSBoostStage95Storage.version !== '95.0.0-indexeddb-storage') throw new Error('Stage 95 IndexedDB storage API topilmadi.');
        const stage95Info = await global.IELTSBoostStage95Storage.init();
        if (!stage95Info || !stage95Info.ready) throw new Error('Stage 95 storage initialization failed.');
        ARCH.setModuleStatus('stage95-storage', 'ready');
        ARCH.assertDependencies('stage96-data-loader');
        ARCH.setModuleStatus('stage96-data-loader', 'loading');
        await loadScript('./assets/js/core/stage96-data-loader.js');
        if (!global.IELTSBoostStage96Data || global.IELTSBoostStage96Data.version !== '96.0.0-lazy-data') throw new Error('Stage 96 data loader API topilmadi.');
        const stage96Info = await global.IELTSBoostStage96Data.init();
        if (!stage96Info || !stage96Info.ready || stage96Info.days !== 84 || stage96Info.patterns !== 864 || !global.IELTSBoostStage96Data.isDayLoaded(stage96Info.selectedDay)) throw new Error('Stage 96 selected-day data initialization failed.');
        ARCH.setModuleStatus('stage96-data-loader', 'ready');

        ARCH.assertDependencies('vocabulary-shard-loader');
        ARCH.setModuleStatus('vocabulary-shard-loader', 'loading');
        await loadScript('./assets/js/core/vocabulary-shard-loader.js');
        if (!global.IELTSBoostVocabularyShardLoader || global.IELTSBoostVocabularyShardLoader.version !== '118.0.0-vocabulary-shards') throw new Error('Stage118 vocabulary shard loader API topilmadi.');
        const vocabularyLoaderInfo = global.IELTSBoostVocabularyShardLoader.init();
        if (!vocabularyLoaderInfo || !vocabularyLoaderInfo.ready || vocabularyLoaderInfo.wordCount !== 19000 || vocabularyLoaderInfo.manifestLoaded) throw new Error('Stage118 vocabulary loader must initialize without eager data fetch.');
        ARCH.setModuleStatus('vocabulary-shard-loader', 'ready');
        ARCH.assertDependencies('vocabulary-index');
        ARCH.setModuleStatus('vocabulary-index', 'ready');

        ARCH.assertDependencies('learning-intelligence-contract');
        ARCH.setModuleStatus('learning-intelligence-contract', 'loading');
        await loadScript('./assets/js/core/learning-intelligence-contract.js');
        if (!global.IELTSBoostLearningIntelligenceContract || global.IELTSBoostLearningIntelligenceContract.version !== '118.0.0-learning-intelligence-contract') throw new Error('Stage118 learning intelligence contract API topilmadi.');
        const learningContractInfo = global.IELTSBoostLearningIntelligenceContract.init();
        if (!learningContractInfo || !learningContractInfo.ready || learningContractInfo.maxNewWordsPerDay !== 20 || learningContractInfo.smartFixRequiresExactEvidence !== true) throw new Error('Stage118 learning intelligence contract initialization failed.');
        ARCH.setModuleStatus('learning-intelligence-contract', 'ready');

        ARCH.assertDependencies('legacy-core');
        ARCH.setModuleStatus('legacy-core', 'loading');
        await loadScript('./assets/js/compat/legacy-core.js');
        if (!global.__IELTS_BOOST_CORE__ || global.__IELTS_BOOST_CORE__.contractVersion !== '1.0.0') {
          throw new Error('Legacy core public API contract topilmadi.');
        }
        await loadScript('./assets/js/compat/stage119-vocabulary-search-compat.js');
        if (!global.IELTSBoostStage119VocabularyCompat?.ready || global.IELTSBoostStage119VocabularyCompat.version !== '119.0.0-vocabulary-search-compat') throw new Error('Stage119 Vocabulary compatibility adapter could not be installed.');
        await loadScript('./assets/js/compat/stage119-pwa-tools.js');
        const pwaToolsInfo = global.IELTSBoostStage119PwaTools?.install(global.IELTSBoostCoreInternals?.getPwaToolsScope?.());
        if (!pwaToolsInfo?.ready || pwaToolsInfo.version !== '119.0.0-pwa-tools') throw new Error('Stage119 PWA tools could not be installed.');
        ARCH.setModuleStatus('legacy-core', 'ready');
        ARCH.assertDependencies('backup-manager');
        ARCH.setModuleStatus('backup-manager', 'loading');
        await loadScript('./assets/js/modules/backup-manager.js');
        if (!global.IELTSBoostBackup || global.IELTSBoostBackup.schemaVersion !== 3) throw new Error('Stage 95-compatible Full-device Backup Manager schema 3 API topilmadi.');
        ARCH.setModuleStatus('backup-manager', 'ready');
        ARCH.assertDependencies('stage59-scoring');
        ARCH.setModuleStatus('stage59-scoring', 'loading');
        await loadScript('./assets/js/stages/stage59-scoring-engine.js');
        if (!global.IELTSBoostStage59Scoring || global.IELTSBoostStage59Scoring.version !== '59.0.0') throw new Error('Stage 59 Precision Scoring Engine API topilmadi.');
        ARCH.setModuleStatus('stage59-scoring', 'ready');
        ARCH.assertDependencies('advanced-studio');
        ARCH.setModuleStatus('advanced-studio', 'loading');
        await loadScript('./assets/js/modules/advanced-studio.js');
        ARCH.setModuleStatus('advanced-studio', 'ready');
        ARCH.assertDependencies('stage58-adaptive');
        ARCH.setModuleStatus('stage58-adaptive', 'loading');
        await loadScript('./assets/js/stages/stage58-adaptive.js');
        if (!global.IELTSBoostStage58 || global.IELTSBoostStage58.version !== '58.0.0') throw new Error('Stage 58 Adaptive Learning API topilmadi.');
        global.IELTSBoostStage58.init();
        ARCH.setModuleStatus('stage58-adaptive', 'ready');
        ARCH.assertDependencies('stage60-listening');
        ARCH.setModuleStatus('stage60-listening', 'loading');
        await loadScript('./assets/js/stages/stage60-listening-hub.js');
        if (!global.IELTSBoostStage60 || global.IELTSBoostStage60.version !== '60.0.0' || !global.__IELTS_BOOST_STAGE60_READY__) throw new Error('Stage 60 Real Listening & Resource Hub API topilmadi.');
        ARCH.setModuleStatus('stage60-listening', 'ready');
        ARCH.assertDependencies('stage65-reading');
        ARCH.setModuleStatus('stage65-reading', 'loading');
        await loadScript('./assets/js/stages/stage65-reading-studio.js');
        if (!global.IELTSBoostStage65Reading || global.IELTSBoostStage65Reading.version !== '65.2.0-source-sha-verified') throw new Error('Stage 65 Reading Intelligence Studio API topilmadi.');
        global.IELTSBoostStage65Reading.init();
        ARCH.setModuleStatus('stage65-reading', 'ready');
        ARCH.assertDependencies('stage66-speaking');
        ARCH.setModuleStatus('stage66-speaking', 'loading');
        await loadScript('./assets/js/stages/stage66-speaking-studio.js');
        if (!global.IELTSBoostStage66Speaking || global.IELTSBoostStage66Speaking.version !== '66.0.0') throw new Error('Stage 66 Speaking Intelligence Studio API topilmadi.');
        const stage66Info = await global.IELTSBoostStage66Speaking.init();
        if (!stage66Info || !stage66Info.ready || stage66Info.phraseCount !== 100) throw new Error('Stage 66 Speaking Studio initialization failed.');
        ARCH.setModuleStatus('stage66-speaking', 'ready');
        ARCH.assertDependencies('stage69-resource-intelligence');
        ARCH.setModuleStatus('stage69-resource-intelligence', 'loading');
        await loadScript('./assets/js/stages/stage69-resource-intelligence.js');
        if (!global.IELTSBoostStage69ResourceIntelligence || global.IELTSBoostStage69ResourceIntelligence.version !== '69.0.0') throw new Error('Stage 69 Resource Intelligence API topilmadi.');
        const stage69Info = await global.IELTSBoostStage69ResourceIntelligence.init();
        if (!stage69Info || !stage69Info.ready || stage69Info.readingDays !== 84 || stage69Info.articles !== 61 || stage69Info.challenge !== 30 || stage69Info.barronsTests !== 6) throw new Error('Stage 69 Resource Intelligence initialization failed.');
        ARCH.setModuleStatus('stage69-resource-intelligence', 'ready');
        ARCH.assertDependencies('stage70-reading-intelligence');
        ARCH.setModuleStatus('stage70-reading-intelligence', 'loading');
        await loadScript('./assets/js/stages/stage70-reading-intelligence.js');
        if (!global.IELTSBoostStage70Reading || global.IELTSBoostStage70Reading.version !== '70.0.0-reading-intelligence') throw new Error('Stage 70 Reading Intelligence API topilmadi.');
        const stage70Info = await global.IELTSBoostStage70Reading.init();
        if (!stage70Info || !stage70Info.ready || stage70Info.questionTypes !== 11 || !stage70Info.evidenceLedger || stage70Info.practiceClockMinutes !== 60) throw new Error('Stage 70 Reading Intelligence initialization failed.');
        ARCH.setModuleStatus('stage70-reading-intelligence', 'ready');
        ARCH.assertDependencies('stage71-listening-intelligence');
        ARCH.setModuleStatus('stage71-listening-intelligence', 'loading');
        await loadScript('./assets/js/stages/stage71-listening-intelligence.js');
        if (!global.IELTSBoostStage71Listening || global.IELTSBoostStage71Listening.version !== '71.0.0-listening-intelligence') throw new Error('Stage 71 Listening Intelligence API topilmadi.');
        const stage71Info = await global.IELTSBoostStage71Listening.init();
        if (!stage71Info || !stage71Info.ready || stage71Info.questionTypes !== 10 || stage71Info.tracks !== 84 || stage71Info.questionCount !== 420) throw new Error('Stage 71 Listening Intelligence initialization failed.');
        ARCH.setModuleStatus('stage71-listening-intelligence', 'ready');
        ARCH.assertDependencies('stage72-speaking-intelligence');
        ARCH.setModuleStatus('stage72-speaking-intelligence', 'loading');
        await loadScript('./assets/js/stages/stage72-speaking-intelligence.js');
        if (!global.IELTSBoostStage72Speaking || global.IELTSBoostStage72Speaking.version !== '72.0.0-speaking-intelligence') throw new Error('Stage 72 Speaking Intelligence API topilmadi.');
        const stage72Info = await global.IELTSBoostStage72Speaking.init();
        if (!stage72Info || !stage72Info.ready || stage72Info.sourceCount !== 13 || stage72Info.weeklySources !== 12 || stage72Info.phraseCategories !== 10 || stage72Info.synonymCount !== 50 || stage72Info.practiceMinutes !== 65) throw new Error('Stage 72 Speaking Intelligence initialization failed.');
        ARCH.setModuleStatus('stage72-speaking-intelligence', 'ready');
        ARCH.assertDependencies('stage73-writing-task1-ultimate');
        ARCH.setModuleStatus('stage73-writing-task1-ultimate', 'loading');
        await loadScript('./assets/js/stages/stage73-writing-task1.js');
        if (!global.IELTSBoostStage73Task1 || global.IELTSBoostStage73Task1.version !== '73.0.0-writing-task1-ultimate') throw new Error('Stage 73 Writing Task 1 API topilmadi.');
        const stage73Info = await global.IELTSBoostStage73Task1.init();
        if (!stage73Info || !stage73Info.ready || stage73Info.sources !== 14 || stage73Info.days !== 84 || stage73Info.weeks !== 12 || stage73Info.workflowMinutes !== 70 || stage73Info.coreFirstAttempts !== 12) throw new Error('Stage 73 Writing Task 1 Ultimate initialization failed.');
        ARCH.setModuleStatus('stage73-writing-task1-ultimate', 'ready');
        ARCH.assertDependencies('stage74-writing-task2-ultimate');
        ARCH.setModuleStatus('stage74-writing-task2-ultimate', 'loading');
        await loadScript('./assets/js/stages/stage74-writing-task2.js');
        if (!global.IELTSBoostStage74Task2 || global.IELTSBoostStage74Task2.version !== '74.0.0-writing-task2-ultimate') throw new Error('Stage 74 Writing Task 2 API topilmadi.');
        const stage74Info = await global.IELTSBoostStage74Task2.init();
        if (!stage74Info || !stage74Info.ready || stage74Info.sources !== 14 || stage74Info.days !== 84 || stage74Info.scheduledDays !== 60 || stage74Info.weeks !== 12 || stage74Info.workflowMinutes !== 70 || stage74Info.fridayFirstAttempts !== 10) throw new Error('Stage 74 Writing Task 2 Ultimate initialization failed.');
        ARCH.setModuleStatus('stage74-writing-task2-ultimate', 'ready');
        ARCH.assertDependencies('stage75-unified-focus');
        ARCH.setModuleStatus('stage75-unified-focus', 'loading');
        await loadScript('./assets/js/stages/stage75-unified-focus.js');
        if (!global.IELTSBoostStage75Focus || global.IELTSBoostStage75Focus.version !== '75.0.0-unified-focus') throw new Error('Stage 75 Unified Focus API topilmadi.');
        const stage75Info = await global.IELTSBoostStage75Focus.init();
        if (!stage75Info || !stage75Info.ready || stage75Info.subviews !== 4 || stage75Info.skills !== 5 || stage75Info.saveTarget !== 'core-backup-state' || stage75Info.distractionPolicy !== 'quiet-mode') throw new Error('Stage 75 Unified Focus initialization failed.');
        ARCH.setModuleStatus('stage75-unified-focus', 'ready');
        ARCH.assertDependencies('stage77-integrity-guard');
        ARCH.setModuleStatus('stage77-integrity-guard', 'loading');
        await loadScript('./assets/js/stages/stage77-integrity-guard.js');
        if (!global.IELTSBoostStage77Integrity || global.IELTSBoostStage77Integrity.version !== '77.0.0-integrity-guard') throw new Error('Stage 77 Integrity Guard API topilmadi.');
        const stage77Info = global.IELTSBoostStage77Integrity.init();
        if (!stage77Info || !stage77Info.ready || stage77Info.failed !== 0 || stage77Info.mode !== 'read-only') throw new Error('Stage 77 platform integrity checks failed.');
        ARCH.setModuleStatus('stage77-integrity-guard', 'ready');
        ARCH.assertDependencies('stage78-curriculum-route');
        ARCH.setModuleStatus('stage78-curriculum-route', 'loading');
        await loadScript('./assets/js/stages/stage78-curriculum-route.js');
        if (!global.IELTSBoostStage78Curriculum || global.IELTSBoostStage78Curriculum.version !== '78.0.0-curriculum-route') throw new Error('Stage 78 Curriculum Route API topilmadi.');
        const stage78Info = await global.IELTSBoostStage78Curriculum.init();
        if (!stage78Info || !stage78Info.ready || stage78Info.days !== 84 || stage78Info.articleDays !== 61 || stage78Info.nationalGeographicDays !== 23) throw new Error('Stage 78 Curriculum Route initialization failed.');
        ARCH.setModuleStatus('stage78-curriculum-route', 'ready');
        ARCH.assertDependencies('stage79-reading-source-bridge');
        ARCH.setModuleStatus('stage79-reading-source-bridge', 'loading');
        await loadScript('./assets/js/stages/stage79-reading-source-bridge.js');
        if (!global.IELTSBoostStage79ReadingSource || global.IELTSBoostStage79ReadingSource.version !== '79.0.0-reading-source-bridge') throw new Error('Stage 79 Reading Source Bridge API topilmadi.');
        const stage79Info = await global.IELTSBoostStage79ReadingSource.init();
        if (!stage79Info || !stage79Info.ready || stage79Info.days !== 84 || stage79Info.articles !== 61 || stage79Info.nationalGeographic !== 23 || stage79Info.articleVocabularyReferences !== 732 || stage79Info.nationalGeographicVocabulary !== 115) throw new Error('Stage 79 verified Reading source map initialization failed.');
        ARCH.setModuleStatus('stage79-reading-source-bridge', 'ready');
        ARCH.assertDependencies('stage80-reading-studio');
        ARCH.setModuleStatus('stage80-reading-studio', 'loading');
        await loadScript('./assets/js/stages/stage80-reading-studio.js');
        if (!global.IELTSBoostStage80ReadingStudio || global.IELTSBoostStage80ReadingStudio.version !== '80.0.0-reading-studio') throw new Error('Stage 80 Reading Studio API topilmadi.');
        const stage80Info = await global.IELTSBoostStage80ReadingStudio.init();
        if (!stage80Info || !stage80Info.ready || stage80Info.days !== 84 || stage80Info.weeklyPattern !== 7 || stage80Info.rubric !== 5 || stage80Info.scoreScale !== '0-10-internal') throw new Error('Stage 80 Reading Studio initialization failed.');
        ARCH.assertDependencies('stage81-listening-source-bridge');
        ARCH.setModuleStatus('stage81-listening-source-bridge', 'loading');
        await loadScript('./assets/js/stages/stage81-listening-source-bridge.js');
        if (!global.IELTSBoostStage81ListeningSource || global.IELTSBoostStage81ListeningSource.version !== '81.0.0-listening-source-bridge') throw new Error('Stage 81 Listening Source Bridge API not found.');
        const stage81Info = await global.IELTSBoostStage81ListeningSource.init();
        if (!stage81Info || !stage81Info.ready || stage81Info.days !== 84 || stage81Info.checkpoints !== 12 || stage81Info.sources < 8 || !stage81Info.allBundledTracksClearlySynthetic) throw new Error('Stage 81 Listening Source Bridge initialization failed.');
        ARCH.setModuleStatus('stage81-listening-source-bridge', 'ready');
        ARCH.assertDependencies('stage82-listening-studio');
        ARCH.setModuleStatus('stage82-listening-studio', 'loading');
        await loadScript('./assets/js/stages/stage82-listening-studio.js');
        if (!global.IELTSBoostStage82ListeningStudio || global.IELTSBoostStage82ListeningStudio.version !== '82.0.0-listening-studio') throw new Error('Stage 82 Listening Studio API not found.');
        const stage82Info = await global.IELTSBoostStage82ListeningStudio.init();
        if (!stage82Info || !stage82Info.ready || stage82Info.days !== 84 || stage82Info.weeklyPattern !== 7 || stage82Info.workflow !== 6 || stage82Info.rubric !== 5 || stage82Info.scoreScale !== '0-10-internal') throw new Error('Stage 82 Listening Studio initialization failed.');
        ARCH.setModuleStatus('stage82-listening-studio', 'ready');
        ARCH.assertDependencies('stage112-source-audio-import');
        ARCH.setModuleStatus('stage112-source-audio-import', 'loading');
        await loadScript('./assets/js/stages/stage112-source-audio-import.js');
        if (!global.IELTSBoostStage112SourceAudio || global.IELTSBoostStage112SourceAudio.version !== '112.0.0-source-audio-import') throw new Error('Stage 112 source audio importer API not found.');
        const stage112Info = await global.IELTSBoostStage112SourceAudio.init();
        if (!stage112Info || !stage112Info.ready || stage112Info.listeningPacks !== 16 || stage112Info.listeningSections !== 64 || stage112Info.speakingPacks !== 8 || stage112Info.speakingPromptCount !== 12 || stage112Info.speakingModelAnswers !== 4 || !stage112Info.localOnly) throw new Error('Stage 112 source audio manifest initialization failed.');
        ARCH.setModuleStatus('stage112-source-audio-import', 'ready');
        ARCH.assertDependencies('stage83-speaking-source-bridge');
        ARCH.setModuleStatus('stage83-speaking-source-bridge', 'loading');
        await loadScript('./assets/js/stages/stage83-speaking-source-bridge.js');
        if (!global.IELTSBoostStage83SpeakingSource || global.IELTSBoostStage83SpeakingSource.version !== '83.0.0-speaking-source-bridge') throw new Error('Stage 83 Speaking Source Bridge API not found.');
        const stage83Info = await global.IELTSBoostStage83SpeakingSource.init();
        if (!stage83Info || !stage83Info.ready || stage83Info.days !== 84 || stage83Info.activeSources !== 13 || stage83Info.weeklyRotation !== 12 || stage83Info.officialSampleParts !== 3 || !stage83Info.unverifiedExcluded) throw new Error('Stage 83 Speaking Source Bridge initialization failed.');
        ARCH.setModuleStatus('stage83-speaking-source-bridge', 'ready');
        ARCH.assertDependencies('stage84-speaking-studio');
        ARCH.setModuleStatus('stage84-speaking-studio', 'loading');
        await loadScript('./assets/js/stages/stage84-speaking-studio.js');
        if (!global.IELTSBoostStage84SpeakingStudio || global.IELTSBoostStage84SpeakingStudio.version !== '84.0.0-speaking-studio') throw new Error('Stage 84 Speaking Studio API not found.');
        const stage84Info = await global.IELTSBoostStage84SpeakingStudio.init();
        if (!stage84Info || !stage84Info.ready || stage84Info.days !== 84 || stage84Info.weeklyPattern !== 7 || stage84Info.workflow !== 6 || stage84Info.rubric !== 4 || stage84Info.scoreScale !== '0-10-internal' || stage84Info.audioStorage !== 'indexeddb-local-only') throw new Error('Stage 84 Speaking Studio initialization failed.');
        ARCH.setModuleStatus('stage84-speaking-studio', 'ready');
        ARCH.assertDependencies('stage99-speaking-mock');
        if (!global.IELTSBoostStage99SpeakingMock) await loadScript('./assets/js/stages/stage99-speaking-mock.js');
        if (!global.IELTSBoostStage99SpeakingMock || global.IELTSBoostStage99SpeakingMock.version !== '99.0.0-speaking-mock-engine') throw new Error('Stage 99 Speaking Mock API not found.');
        ARCH.setModuleStatus('stage99-speaking-mock', 'ready');
        ARCH.assertDependencies('stage108-speaking-exam-mode');
        ARCH.setModuleStatus('stage108-speaking-exam-mode', 'loading');
        if (!global.IELTSBoostStage108SpeakingExamMode) await loadScript('./assets/js/stages/stage108-speaking-exam-mode.js');
        const stage108Info = global.IELTSBoostStage108SpeakingExamMode?.init?.();
        if (!stage108Info || !stage108Info.ready || stage108Info.timings?.part1QuestionSeconds !== 30 || stage108Info.timings?.part3QuestionSeconds !== 45 || stage108Info.timings?.part2PreparationSeconds !== 60 || stage108Info.timings?.part2SpeakingSeconds !== 120 || !stage108Info.noSecondRecorder || !stage108Info.noAudioUpload || stage108Info.database !== 'ielts-boost-stage99-speaking-mock-audio-v1') throw new Error('Stage 108 Speaking Exam Mode initialization failed.');
        ARCH.setModuleStatus('stage108-speaking-exam-mode', 'ready');
        ARCH.assertDependencies('stage85-writing-source-bridge');
        ARCH.setModuleStatus('stage85-writing-source-bridge', 'loading');
        await loadScript('./assets/js/stages/stage85-writing-source-bridge.js');
        if (!global.IELTSBoostStage85WritingSource || global.IELTSBoostStage85WritingSource.version !== '85.0.0-writing-source-bridge') throw new Error('Stage 85 Writing Source Bridge API not found.');
        const stage85Info = await global.IELTSBoostStage85WritingSource.init();
        if (!stage85Info || !stage85Info.ready || stage85Info.task1Sources !== 14 || stage85Info.task2Sources !== 14 || stage85Info.days !== 84 || stage85Info.task1Scheduled !== 48 || stage85Info.task2Scheduled !== 60 || stage85Info.officialTask1 !== 3 || stage85Info.officialTask2 !== 2) throw new Error('Stage 85 Writing Source Bridge initialization failed.');
        ARCH.setModuleStatus('stage85-writing-source-bridge', 'ready');
        ARCH.assertDependencies('stage86-writing-studio');
        ARCH.setModuleStatus('stage86-writing-studio', 'loading');
        await loadScript('./assets/js/stages/stage86-writing-studio.js');
        if (!global.IELTSBoostStage86WritingStudio || global.IELTSBoostStage86WritingStudio.version !== '86.0.0-writing-studio') throw new Error('Stage 86 Writing Studio API not found.');
        const stage86Info = await global.IELTSBoostStage86WritingStudio.init();
        if (!stage86Info || !stage86Info.ready || stage86Info.days !== 84 || stage86Info.weeklyPattern !== 7 || stage86Info.task1Workflow !== 6 || stage86Info.task2Workflow !== 6 || stage86Info.rubricTask1 !== 4 || stage86Info.rubricTask2 !== 4 || stage86Info.checklistTask1 !== 10 || stage86Info.checklistTask2 !== 10 || stage86Info.scoreScale !== '0-9-formative' || stage86Info.task2Weight !== 2) throw new Error('Stage 86 Writing Studio initialization failed.');
        ARCH.setModuleStatus('stage86-writing-studio', 'ready');
        ARCH.assertDependencies('stage87-writing-assessment');
        ARCH.setModuleStatus('stage87-writing-assessment', 'loading');
        await loadScript('./assets/js/stages/stage87-writing-assessment.js');
        if (!global.IELTSBoostStage87WritingAssessment || global.IELTSBoostStage87WritingAssessment.version !== '87.0.0-writing-ai-assessment-bridge') throw new Error('Stage 87 Writing Assessment API not found.');
        const stage87Info = await global.IELTSBoostStage87WritingAssessment.init();
        if (!stage87Info || !stage87Info.ready || stage87Info.task1Criteria !== 4 || stage87Info.task2Criteria !== 4 || stage87Info.examMinutes !== 60 || stage87Info.task1MinWords !== 150 || stage87Info.task2MinWords !== 250 || stage87Info.task2Weight !== 2 || !stage87Info.evidenceQuoteValidation || !stage87Info.manualAiBridge || stage87Info.autoUpload) throw new Error('Stage 87 Writing Assessment initialization failed.');
        ARCH.setModuleStatus('stage87-writing-assessment', 'ready');
        ARCH.assertDependencies('stage105-writing-guardrails');
        ARCH.setModuleStatus('stage105-writing-guardrails', 'loading');
        await loadScript('./assets/js/stages/stage105-writing-guardrails.js');
        if (!global.IELTSBoostStage105WritingGuardrails || global.IELTSBoostStage105WritingGuardrails.version !== '105.0.0-writing-programmatic-guardrails') throw new Error('Stage 105 Writing Guardrails API not found.');
        const stage105Info = await global.IELTSBoostStage105WritingGuardrails.init();
        if (!stage105Info || !stage105Info.ready || stage105Info.task1MinimumWords !== 150 || stage105Info.task2MinimumWords !== 250 || stage105Info.task1Weight !== 1/3 || stage105Info.task2Weight !== 2/3 || !stage105Info.heuristicOnly || stage105Info.officialBandScore) throw new Error('Stage 105 Writing Guardrails initialization failed.');
        ARCH.setModuleStatus('stage105-writing-guardrails', 'ready');
        ARCH.assertDependencies('stage106-writing-ai-scoring');
        ARCH.setModuleStatus('stage106-writing-ai-scoring', 'loading');
        await loadScript('./assets/js/stages/stage106-ai-writing-scoring.js');
        if (!global.IELTSBoostStage106WritingScoring || global.IELTSBoostStage106WritingScoring.version !== '106.0.0-calibrated-writing-ai-scoring') throw new Error('Stage 106 Writing AI Scoring API not found.');
        const stage106Info = await global.IELTSBoostStage106WritingScoring.init();
        if (!stage106Info || !stage106Info.ready || stage106Info.task1Criteria !== 4 || stage106Info.task2Criteria !== 4 || stage106Info.benchmarkAnchors !== 4 || stage106Info.benchmarkStatisticallyCalibrated !== false || stage106Info.descriptorUpdate !== 'May 2023' || stage106Info.rubricBandsPerCriterion !== 10 || !stage106Info.humanComparison || !stage106Info.explicitConsent || stage106Info.apiKeyClientSide !== false) throw new Error('Stage 106 Writing AI Scoring initialization failed.');
        ARCH.setModuleStatus('stage106-writing-ai-scoring', 'ready');
        ARCH.assertDependencies('stage88-vocabulary-master');
        ARCH.setModuleStatus('stage88-vocabulary-master', 'loading');
        await loadScript('./assets/js/stages/stage88-vocabulary-master.js');
        if (!global.IELTSBoostStage88VocabularyMaster || global.IELTSBoostStage88VocabularyMaster.version !== '88.0.0-vocabulary-master') throw new Error('Stage 88 Vocabulary Master API not found.');
        const stage88Info = await global.IELTSBoostStage88VocabularyMaster.init();
        if (!stage88Info || !stage88Info.ready || stage88Info.curatedCount !== 9000 || stage88Info.totalIndex !== 19000 || stage88Info.dailyCore !== 672 || stage88Info.articleReferences !== 668 || stage88Info.articleShortfall !== 64 || stage88Info.awlFamilies !== 570 || stage88Info.awlMatched !== 425 || stage88Info.ngLearnerAids !== 115 || stage88Info.contextualConcepts !== 50) throw new Error('Stage 88 Vocabulary Master initialization failed.');
        ARCH.setModuleStatus('stage88-vocabulary-master', 'ready');
        ARCH.assertDependencies('stage89-fsrs-scheduler');
        ARCH.setModuleStatus('stage89-fsrs-scheduler', 'loading');
        await loadScript('./assets/js/stages/stage89-fsrs-scheduler.js');
        if (!global.IELTSBoostStage89FSRS || global.IELTSBoostStage89FS.version !== '89.0.0-fsrs6') throw new Error('Stage 89 FSRS-6 API not found.');
        const stage89Info = await global.IELTSBoostStage89FSRS.init();
        if (!stage89Info || !stage89Info.ready || stage89Info.algorithm !== 'FSRS-6' || stage89Info.weights !== 21 || !Number.isFinite(stage89Info.desiredRetention) || stage89Info.desiredRetention < 0.8 || stage89Info.desiredRetention > 0.97) throw new Error('Stage 89 FSRS scheduler initialization failed.');
        ARCH.setModuleStatus('stage89-fsrs-scheduler', 'ready');
        ARCH.assertDependencies('stage104-fsrs-study-plan');
        ARCH.setModuleStatus('stage104-fsrs-study-plan', 'loading');
        await loadScript('./assets/js/stages/stage104-fsrs-study-plan.js');
        if (!global.IELTSBoostStage104StudyPlan || global.IELTSBoostStage104StudyPlan.version !== '104.0.0-fsrs6-study-plan') throw new Error('Stage 104 Study Plan API not found.');
        const stage104Info = await global.IELTSBoostStage104StudyPlan.init();
        if (!stage104Info || !stage104Info.ready || stage104Info.algorithm !== 'FSRS-6' || stage104Info.schedulerCount !== 1 || stage104Info.historyPolicy !== 'append-only-unbounded' || stage104Info.defaultDesiredRetention !== 0.9 || stage104Info.studyWindowDays !== 84) throw new Error('Stage 104 FSRS study plan initialization failed.');
        ARCH.setModuleStatus('stage104-fsrs-study-plan', 'ready');
        ARCH.assertDependencies('stage90-learning-loop');
        ARCH.setModuleStatus('stage90-learning-loop', 'loading');
        await loadScript('./assets/js/stages/stage90-learning-loop.js');
        if (!global.IELTSBoostStage90LearningLoop || global.IELTSBoostStage90LearningLoop.version !== '90.0.0-learning-loop') throw new Error('Stage 90 Learning Loop API not found.');
        const stage90Info = await global.IELTSBoostStage90LearningLoop.init();
        if (!stage90Info || !stage90Info.ready || stage90Info.submodules !== 3 || !stage90Info.noLeaderboard || stage90Info.persistence !== 'canonical-core-backup-state') throw new Error('Stage 90 Learning Loop initialization failed.');
        ARCH.setModuleStatus('stage90-learning-loop', 'ready');
        ARCH.assertDependencies('stage103-acl-collocation');
        ARCH.setModuleStatus('stage103-acl-collocation', 'loading');
        await loadScript('./assets/js/stages/stage103-acl-collocation.js');
        if (!global.IELTSBoostStage103ACL || global.IELTSBoostStage103ACL.version !== '103.0.0-academic-collocation-lab') throw new Error('Stage 103 ACL Collocation API not found.');
        const stage103Info = await global.IELTSBoostStage103ACL.init();
        if (!stage103Info || !stage103Info.ready || stage103Info.expectedEntries !== 2469 || stage103Info.categories !== 8 || !stage103Info.localOnly || stage103Info.scheduler !== 'single-stage89-fsrs6-stage104-policy') throw new Error('Stage 103 ACL Collocation initialization failed.');
        ARCH.setModuleStatus('stage103-acl-collocation', 'ready');
        ARCH.assertDependencies('stage107-writing-revision');
        ARCH.setModuleStatus('stage107-writing-revision', 'loading');
        await loadScript('./assets/js/stages/stage107-writing-revision.js');
        if (!global.IELTSBoostStage107WritingRevision || global.IELTSBoostStage107WritingRevision.version !== '107.0.0-writing-revision-lexical-intelligence') throw new Error('Stage 107 Writing Revision API not found.');
        const stage107Info = await global.IELTSBoostStage107WritingRevision.init();
        if (!stage107Info || !stage107Info.ready || !stage107Info.weakestParagraph || !stage107Info.promptEchoAnalysis || !stage107Info.noAutomaticSynonymReplacement || !stage107Info.localOnly || !stage107Info.noNetworkEssayUpload || stage107Info.contextualParaphrase !== 50) throw new Error('Stage 107 Writing Revision initialization failed.');
        ARCH.setModuleStatus('stage107-writing-revision', 'ready');
        ARCH.assertDependencies('stage109-speaking-intelligence');
        ARCH.setModuleStatus('stage109-speaking-intelligence', 'loading');
        await loadScript('./assets/js/stages/stage109-speaking-intelligence.js');
        const stage109Info = await global.IELTSBoostStage109SpeakingIntelligence.init();
        if (!stage109Info || !stage109Info.ready || !stage109Info.localPauseAnalysis || !stage109Info.audioStoreReused || stage109Info.audioCopied || stage109Info.automaticUpload || stage109Info.isIeltsBand || !stage109Info.noExaminerClaim || stage109Info.azureDefaultLocale !== 'en-GB' || stage109Info.enGbProsodyEnabled || !stage109Info.guardianApprovalCodeRequired) throw new Error('Stage 109 Speaking Performance Intelligence initialization failed.');
        ARCH.setModuleStatus('stage109-speaking-intelligence', 'ready');
        ARCH.assertDependencies('stage110-weekly-mentor-review-export');
        ARCH.setModuleStatus('stage110-weekly-mentor-review-export', 'loading');
        await loadScript('./assets/js/stages/stage110-weekly-mentor-review.js');
        const stage110Info = await global.IELTSBoostStage110WeeklyMentorReview?.init?.();
        if (!stage110Info || !stage110Info.ready || stage110Info.writingItems !== 2 || stage110Info.speakingAudioItems !== 1 || !stage110Info.localOnly || stage110Info.automaticUpload || !stage110Info.sourceRecordsReadOnly || !stage110Info.explicitExportConfirmation || stage110Info.officialIeltsBand) throw new Error('Stage 110 Weekly Mentor Review initialization failed.');
        ARCH.setModuleStatus('stage110-weekly-mentor-review-export', 'ready');
        ARCH.assertDependencies('stage113-writing-calibration');
        ARCH.setModuleStatus('stage113-writing-calibration', 'loading');
        await loadScript('./assets/js/stages/stage113-writing-calibration.js');
        if (!global.IELTSBoostStage113WritingCalibration || global.IELTSBoostStage113WritingCalibration.version !== '113.0.0-writing-evidence-calibration') throw new Error('Stage 113 Writing Calibration API not found.');
        const stage113Info = await global.IELTSBoostStage113WritingCalibration.init();
        if (!stage113Info || !stage113Info.ready || stage113Info.simonMethods !== 36 || stage113Info.simonTask2Ideas !== 60 || stage113Info.task1Examples !== 22 || stage113Info.officialWholeTaskAnchors !== 4 || stage113Info.criterionGoldLabels !== 0 || stage113Info.statisticalCalibration || stage113Info.sourcePayloadIncluded) throw new Error('Stage 113 Writing Calibration initialization failed.');
        ARCH.setModuleStatus('stage113-writing-calibration', 'ready');
        ARCH.assertDependencies('stage115-vocabulary-intelligence');
        ARCH.setModuleStatus('stage115-vocabulary-intelligence', 'loading');
        await loadScript('./assets/js/stages/stage115-vocabulary-intelligence.js');
        const stage115Info = await global.IELTSBoostStage115VocabularyIntelligence?.init?.();
        if (!stage115Info || !stage115Info.ready || stage115Info.awlExpectedFamilies !== 570 || stage115Info.aclExpectedEntries !== 2469 || !stage115Info.recognitionAndApplicationSeparate || stage115Info.scheduler !== 'single-stage89-fsrs6' || !stage115Info.localOnly || !stage115Info.noPublisherListsBundled || stage115Info.sourceAuthenticationClaimed) throw new Error('Stage 115 Vocabulary Intelligence initialization failed.');
        ARCH.setModuleStatus('stage115-vocabulary-intelligence', 'ready');
        ARCH.assertDependencies('stage116-platform-optimization');
        ARCH.setModuleStatus('stage116-platform-optimization', 'loading');
        await loadScript('./assets/js/stages/stage116-platform-optimization.js');
        const stage116Info = await global.IELTSBoostStage116PlatformOptimization?.init?.();
        if (!stage116Info?.ready || stage116Info.version !== '116.0.0-platform-optimization' || stage116Info.checks.audioTracks !== 84 || stage116Info.checks.audioBytes !== 75563778 || stage116Info.checks.serviceWorkerShellConcurrency !== 6) throw new Error('Stage 116 Platform Optimization initialization failed.');
        ARCH.setModuleStatus('stage116-platform-optimization', 'ready');
        ARCH.assertDependencies('stage91-production-hardening');
        ARCH.setModuleStatus('stage91-production-hardening', 'loading');
        await loadScript('./assets/js/stages/stage91-production-hardening.js');
        if (!global.IELTSBoostStage91ProductionHardening || global.IELTSBoostStage91ProductionHardening.version !== '91.0.0-production-hardening') throw new Error('Stage 91 Production Hardening API not found.');
        const stage91Info = await global.IELTSBoostStage91ProductionHardening.init();
        if (!stage91Info || !stage91Info.ready || stage91Info.release !== '92.0.0-final-goat' || stage91Info.repository !== 'final-goat') throw new Error('Stage 91 Production Hardening initialization failed.');
        ARCH.setModuleStatus('stage91-production-hardening', 'ready');
        ARCH.assertDependencies('stage92-final-release');
        ARCH.setModuleStatus('stage92-final-release', 'loading');
        await loadScript('./assets/js/stages/stage92-final-release.js');
        if (!global.IELTSBoostStage92FinalRelease || global.IELTSBoostStage92FinalRelease.version !== '92.0.0-final-goat') throw new Error('Stage 92 Final Release API not found.');
        const stage92Info = await global.IELTSBoostStage92FinalRelease.init();
        if (!stage92Info || !stage92Info.ready || !stage92Info.allRequiredModulesReady || stage92Info.repository !== 'final-goat' || stage92Info.release !== '92.0.0-final-goat') throw new Error('Stage 92 Final Release initialization failed.');
        ARCH.setModuleStatus('stage92-final-release', 'ready');
        global.__IELTS_BOOST_BOOT__ = Object.freeze({release:'96.0.0-lazy-data', compatibilityRelease:'92.0.0-final-goat', ready:true, dataDigest:dataInfo.digestState, dataBytes:dataInfo.bytes, vocabularyIndex:'lazy-sharded', vocabularyExpected:CONTRACT.requiredCurriculum.vocabularyIndex, vocabularyShardLoader:vocabularyLoaderInfo, learningIntelligenceContract:learningContractInfo, stage58:'ready', stage59Scoring:'ready', stage60Listening:'ready', stage65Reading:'ready', stage66Speaking:'ready', stage66Sources:stage66Info.sourceCount, stage66Phrases:stage66Info.phraseCount, stage68Task2Sources:4, stage68Task2ScheduledDays:60, stage69ResourceCount:stage69Info.resourceCount, stage69ReadingDays:stage69Info.readingDays, stage69BarronsTests:stage69Info.barronsTests, stage70QuestionTypes:stage70Info.questionTypes, stage70EvidenceLedger:stage70Info.evidenceLedger, stage70AdaptiveMetrics:stage70Info.adaptiveMetrics, stage71QuestionTypes:stage71Info.questionTypes, stage71Tracks:stage71Info.tracks, stage71Questions:stage71Info.questionCount, stage72SpeakingSources:stage72Info.sourceCount, stage72WeeklySources:stage72Info.weeklySources, stage72PhraseCategories:stage72Info.phraseCategories, stage72Synonyms:stage72Info.synonymCount, stage72PracticeMinutes:stage72Info.practiceMinutes, stage73Task1Sources:stage73Info.sources, stage73Task1Days:stage73Info.days, stage73Task1FirstAttempts:stage73Info.coreFirstAttempts, stage73WorkflowMinutes:stage73Info.workflowMinutes, stage73QualityGate:'9/10', stage74Task2Sources:stage74Info.sources, stage74Task2Days:stage74Info.days, stage74Task2ScheduledDays:stage74Info.scheduledDays, stage74Task2FirstAttempts:stage74Info.fridayFirstAttempts, stage74WorkflowMinutes:stage74Info.workflowMinutes, stage74QualityGate:'9/10-internal', stage75Subviews:stage75Info.subviews, stage75Skills:stage75Info.skills, stage75UnifiedSources:stage75Info.unifiedSources, stage75Persistence:stage75Info.saveTarget, stage75Ux:stage75Info.distractionPolicy, stage77IntegrityChecks:stage77Info.passed, stage78Days:stage78Info.days, stage78Phases:stage78Info.phases, stage78Checkpoints:stage78Info.checkpoints, stage79SourceDays:stage79Info.days, stage79Articles:stage79Info.articles, stage79NationalGeographic:stage79Info.nationalGeographic, stage79VocabularyReferences:stage79Info.articleVocabularyReferences+stage79Info.nationalGeographicVocabulary, stage80ReadingDays:stage80Info.days, stage80Rubric:'0–10-internal', stage80StateKey:stage80Info.stateKey, stage81SourceDays:stage81Info.days, stage81SourceCheckpoints:stage81Info.checkpoints, stage81SourceResources:stage81Info.sources, stage82ListeningDays:stage82Info.days, stage82ListeningRubric:'0–10-internal', stage82ListeningStateKey:stage82Info.stateKey, stage83SpeakingSources:stage83Info.activeSources, stage83SpeakingRotation:stage83Info.weeklyRotation, stage83SpeakingDays:stage83Info.days, stage84SpeakingDays:stage84Info.days, stage84SpeakingRubric:stage84Info.rubric, stage84SpeakingAudioStorage:stage84Info.audioStorage, stage85Task1Sources:stage85Info.task1Sources, stage85Task2Sources:stage85Info.task2Sources, stage85WritingDays:stage85Info.days, stage86WritingDays:stage86Info.days, stage86Task1Criteria:stage86Info.rubricTask1, stage86Task2Criteria:stage86Info.rubricTask2, stage86Task2Weight:stage86Info.task2Weight, stage87Assessment:'manual-ai-evidence-bridge', stage87EvidenceValidation:stage87Info.evidenceQuoteValidation, stage105WritingGuardrails:stage105Info.version, stage105HeuristicOnly:stage105Info.heuristicOnly, stage105Task1Share:stage105Info.task1Weight, stage105Task2Share:stage105Info.task2Weight, stage106WritingAiScoring:stage106Info.version, stage106RubricUpdate:stage106Info.descriptorUpdate, stage106RubricBandsPerCriterion:stage106Info.rubricBandsPerCriterion, stage108SpeakingExamMode:stage108Info.version, stage108Timings:stage108Info.timings, stage108AudioStorage:'existing-stage99-indexeddb', stage109SpeakingIntelligence:stage109Info.version, stage109LocalPauseAnalysis:stage109Info.localPauseAnalysis, stage109AzureEnabled:stage109Info.azureEnabledByOwner, stage109AudioStoreReused:stage109Info.audioStoreReused, stage109PronunciationLocale:stage109Info.azureDefaultLocale, stage88CuratedVocabulary:stage88Info.curatedCount, stage88CompleteGlossary:stage88Info.completeGlossary, stage88AWLMatches:stage88Info.awlMatched, stage89FSRS:'FSRS-6', stage89Retention:stage89Info.desiredRetention, stage89Cards:stage89Info.cardCount, stage104FSRS6:stage104Info.version, stage104ReviewHistory:stage104Info.reviewHistory, stage104ExamDate:stage104Info.examDate, stage90LearningLoop:'ready', stage90OpenErrors:stage90Info.openErrors, stage103ACL:'ready', stage103ACLExpected:stage103Info.expectedEntries, stage103ACLImported:stage103Info.sourceImported, stage103ACLFullImport:stage103Info.fullImport, stage115VocabularyIntelligence:stage115Info.version, stage115AwlImported:stage115Info.awlImportedFamilies, stage115AclFullImport:stage115Info.aclFullImport, stage115Scheduler:stage115Info.scheduler, stage116PlatformOptimization:stage116Info.version, stage116Warnings:stage116Info.warnings, stage116Checks:stage116Info.checks, stage91ProductionHardening:stage91Info.version, stage91Diagnostics:stage91Info.runtimeWarnings, stage95Storage:global.IELTSBoostStage95Storage.getStatus(), stage96Data:stage96Info, stage92FinalRelease:stage92Info.version, finalGoatReady:stage92Info.ready, stage113WritingCalibration:stage113Info.version, stage113SimonMethods:stage113Info.simonMethods, stage113SimonTask2Ideas:stage113Info.simonTask2Ideas, stage113Task1Examples:stage113Info.task1Examples, stage113OfficialWholeTaskAnchors:stage113Info.officialWholeTaskAnchors, stage113CriterionGoldLabels:stage113Info.criterionGoldLabels, stage113StatisticalCalibration:stage113Info.statisticalCalibration, registeredModules:stage92Info.moduleCount});
        global.dispatchEvent(new CustomEvent('ielts-boost:ready', {detail:global.__IELTS_BOOST_BOOT__}));
        return global.__IELTS_BOOST_BOOT__;
      } catch (error) {
        for (const spec of MODULES) {
          const row = ARCH.getModule(spec.id);
          if (row && !['ready','failed','skipped'].includes(row.status)) ARCH.setModuleStatus(spec.id, 'failed', error);
        }
        global.__IELTS_BOOST_BOOT__ = Object.freeze({release:'96.0.0-lazy-data', compatibilityRelease:'92.0.0-final-goat', ready:false, error:String(error && (error.message || error) || error)});
        showError(error);
        bootPromise = null;
        throw error;
      }
    })();
    return bootPromise;
  }
  document.addEventListener('click', event => {
    if (event.target && event.target.closest && event.target.closest('[data-boot-retry]')) start().catch(() => {});
  });
  global.__IELTS_BOOST_BOOT_START__ = () => start();
  start().catch(error => console.error('IELTS Boost boot failed:', error));
})(window, document);
