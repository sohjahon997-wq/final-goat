/* IELTS Boost Stage 92 · Final GOAT release gate */
(function (global) {
  'use strict';
  const VERSION = '92.0.0-final-goat';
  const CONFIG_URL = './data/stage92-final-release.json';
  let config = null;
  let result = null;

  async function loadConfig() {
    if (config) return config;
    const response = await global.fetch(CONFIG_URL, { cache: 'no-store' });
    if (!response.ok) throw new Error('Stage92 config yuklanmadi: ' + response.status);
    const value = await response.json();
    if (value.stage !== 92 || value.version !== VERSION || value.release !== VERSION || value.repository_slug !== 'final-goat') {
      throw new Error('Final GOAT release config mos emas.');
    }
    config = value;
    return config;
  }

  async function init() {
    const cfg = await loadConfig();
    const contract = global.IELTSBoostContract;
    const architecture = global.IELTSBoostArchitecture;
    if (!contract || contract.release !== VERSION || contract.version !== VERSION) throw new Error('Stage92 contract identity mismatch.');
    if (!architecture || architecture.release !== VERSION) throw new Error('Stage92 architecture registry identity mismatch.');
    const rows = architecture.report();
    const byId = new Map(rows.map(row => [row.id, row]));
    const missing = cfg.required_modules.filter(id => !byId.has(id));
    const notReady = cfg.required_modules.filter(id => byId.has(id) && byId.get(id).status !== 'ready');
    const failed = rows.filter(row => row.status === 'failed');
    if (missing.length || notReady.length || failed.length) {
      throw new Error('Final GOAT module gate failed: missing=' + missing.join(',') + '; notReady=' + notReady.map(x => x + ':' + byId.get(x).status).join(',') + '; failed=' + failed.map(x => x.id).join(','));
    }
    if (rows.length !== byId.size) throw new Error('Module registry contains duplicate IDs.');
    if (!contract.requiredCurriculum || contract.requiredCurriculum.days !== 84 || contract.requiredCurriculum.mp3 !== 84 || contract.requiredCurriculum.vocabularyIndex !== 19000) {
      throw new Error('Canonical curriculum contract is incomplete.');
    }
    result = Object.freeze({
      ready: true,
      version: VERSION,
      release: VERSION,
      repository: cfg.repository_slug,
      moduleCount: rows.length,
      requiredModuleCount: cfg.required_modules.length,
      allRequiredModulesReady: true,
      failedModules: 0,
      rootLayout: true,
      preservesProgress: cfg.release_policy.old_progress_migration === 'non-destructive',
      publisherPdfsBundled: cfg.release_policy.publisher_pdfs_bundled,
      internalScoresAreIeltsBands: cfg.release_policy.internal_scores_are_ielts_bands
    });
    global.__IELTS_BOOST_FINAL_RELEASE__ = result;
    return result;
  }

  global.IELTSBoostStage92FinalRelease = Object.freeze({ version: VERSION, init, getResult: () => result, getConfig: () => config });
})(window);
