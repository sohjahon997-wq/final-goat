/* IELTS Boost Stage 77 — non-destructive platform integrity guard */
(function (global, document) {
  'use strict';
  const VERSION = '77.0.0-integrity-guard';
  const CONTRACT = global.IELTSBoostContract;
  const ARCH = global.IELTSBoostArchitecture;
  const EXPECTED_STORAGE = {
    main: 'ielts-boost-rebuilt-1.0', mainLegacy: 'ielts-boost-state-v1',
    advancedStudio: 'IELTSBoost_PlanA_Stage4050_v1', mainAudio: 'IELTSBoostMedia',
    studioAudio: 'IELTSBoostPlanA_Audio_v1', speakingAudio: 'ielts-boost-speaking-clips-v1',
    backupFormat: 'IELTSBoost.FullDeviceBackup', backupSchema: 2,
    stateDatabase: 'IELTSBoostState', stateDatabaseVersion: 1
  };
  const REQUIRED_MODULES = [
    'stage58-adaptive','stage59-scoring','stage60-listening','stage65-reading','stage66-speaking',
    'stage69-resource-intelligence','stage70-reading-intelligence','stage71-listening-intelligence',
    'stage72-speaking-intelligence','stage73-writing-task1-ultimate','stage74-writing-task2-ultimate','stage75-unified-focus'
  ];
  let report = null;
  function add(checks, id, pass, detail) { checks.push(Object.freeze({id, status: pass ? 'PASS' : 'FAIL', detail: String(detail || '')})); }
  function deepCount(ids) { return Array.isArray(ids) && new Set(ids).size === ids.length; }
  function runAudit() {
    if (!CONTRACT || CONTRACT.appId !== 'IELTS-BOOST-84D-V1') throw new Error('Stage 77: base contract missing.');
    const node = document.getElementById('appData');
    if (!node) throw new Error('Stage 77: app-data payload missing.');
    let app;
    try { app = JSON.parse(node.textContent || ''); } catch (_) { throw new Error('Stage 77: app-data payload is not valid JSON.'); }
    const checks = [], req = CONTRACT.requiredCurriculum || {};
    const curriculum = app.stage64Curriculum;
    const planDays = app.plan && app.plan.days;
    const coreDays = app.core && app.core.days;
    add(checks, '84-day plan remains intact', Array.isArray(planDays) && planDays.length === 84 && Array.isArray(coreDays) && coreDays.length === 84 && Array.isArray(curriculum && curriculum.days) && curriculum.days.length === 84, `plan=${planDays && planDays.length}; core=${coreDays && coreDays.length}; sourceMap=${curriculum && curriculum.days && curriculum.days.length}`);
    const articles = curriculum && curriculum.days ? curriculum.days.filter(x => x.reading && x.reading.type === 'user_pdf_article_reference') : [];
    const ng = curriculum && curriculum.days ? curriculum.days.filter(x => x.reading && x.reading.type === 'user_pdf_page_reference') : [];
    const articleIdsOk = articles.length === 61 && articles.every((x, i) => x.reading.source_id === 'USER_61_ARTICLES' && Number(x.reading.article_id) === i + 1 && x.reading.vocabulary_items === 12 && x.reading.source_only === true);
    add(checks, '61 article locators and 12 source vocabulary items preserved', articleIdsOk, `${articles.length} article days; sequential article IDs; 12 source items/day; source-only`);
    const ngOk = ng.length === 23 && ng.every(x => x.reading.source_id === 'USER_NATIONAL_GEOGRAPHIC_JAN_2026' && Array.isArray(x.reading.pdf_pages) && x.reading.pdf_pages.length >= 2);
    add(checks, '23 National Geographic page sessions preserved', ngOk, `${ng.length} sessions; exact source page references required`);
    const lib = app.library && app.library.articles;
    const libOk = Array.isArray(lib) && lib.length === 61 && lib.every((x, i) => Number(x.number) === i + 1 && x.source_only === true && x.vocabulary_item_count === 12 && !['passage','body','text','intro','answer_key','matching_answers'].some(k => Object.prototype.hasOwnProperty.call(x, k)));
    add(checks, 'Publisher article library remains locator-only', libOk, `${Array.isArray(lib) ? lib.length : 0} records; publisher body/exercises are not bundled`);
    const coreWords = app.words || [];
    const wordIds = coreWords.map(x => x && x.id);
    add(checks, '672 daily core vocabulary records preserved', coreWords.length === 672 && deepCount(wordIds), `${coreWords.length} records; ${new Set(wordIds).size} unique IDs`);
    add(checks, '84 daily vocabulary review sets preserved', Array.isArray(app.vocabularyExpert && app.vocabularyExpert.daily_sets) && app.vocabularyExpert.daily_sets.length === 84, `${app.vocabularyExpert && app.vocabularyExpert.daily_sets && app.vocabularyExpert.daily_sets.length}`);
    const skillMapOk = Array.isArray(planDays) && planDays.every(x => ['reading','writing','speaking','listening'].every(k => x.modules && x.modules[k]));
    add(checks, 'Four skill sessions remain scheduled every day', skillMapOk, 'Reading, Writing, Speaking and Listening keys are required for all 84 plan days');
    const expectedStorage = Object.keys(EXPECTED_STORAGE).every(k => CONTRACT.storage && CONTRACT.storage[k] === EXPECTED_STORAGE[k]);
    add(checks, 'Progress and backup storage identifiers unchanged', expectedStorage, 'Stage 95 adds a state DB and Speaking backup bucket; legacy progress keys and backup format ID stay stable');
    const countsOk = req.days === 84 && req.articles === 61 && req.dailyCoreWords === 672 && req.vocabularyIndex === 19000 && req.mp3 === 84;
    add(checks, 'Core architecture counts match release contract', countsOk, JSON.stringify({days:req.days,articles:req.articles,dailyCoreWords:req.dailyCoreWords,vocabularyIndex:req.vocabularyIndex,mp3:req.mp3}));
    const moduleChecks = REQUIRED_MODULES.map(id => {
      let row = null; try { row = ARCH && ARCH.getModule ? ARCH.getModule(id) : null; } catch (_) {}
      return {id, ready: !!(row && row.status === 'ready')};
    });
    add(checks, 'Stage 58–75 learning modules are ready', moduleChecks.every(x => x.ready), moduleChecks.filter(x => !x.ready).map(x => x.id).join(', ') || 'All preserved modules report ready');
    const failures = checks.filter(x => x.status !== 'PASS');
    report = Object.freeze({version:VERSION, ready:failures.length === 0, mode:'read-only', stateMigration:'none', checks:Object.freeze(checks), passed:checks.length-failures.length, failed:failures.length});
    if (failures.length) throw new Error('Stage 77 integrity guard failed: ' + failures.map(x => x.id).join('; '));
    return report;
  }
  global.IELTSBoostStage77Integrity = Object.freeze({version:VERSION, init:runAudit, audit:()=>report});
})(window, document);
