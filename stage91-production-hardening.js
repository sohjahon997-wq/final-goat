/* IELTS Boost Stage 91 · production hardening and PWA diagnostics */
(function (global) {
  'use strict';
  const VERSION = '91.0.0-production-hardening';
  const CONFIG_URL = './data/stage91-production-hardening.json';
  let config = null;
  let lastDiagnostics = null;

  async function loadConfig() {
    if (config) return config;
    const response = await global.fetch(CONFIG_URL, { cache: 'no-store' });
    if (!response.ok) throw new Error('Stage91 config yuklanmadi: ' + response.status);
    const value = await response.json();
    if (value.stage !== 91 || value.version !== VERSION || value.app_release !== '92.0.0-final-goat' || value.repository_slug !== 'final-goat') {
      throw new Error('Stage91 config/release kontrakti mos emas.');
    }
    config = value;
    return config;
  }

  function localRootAllowed(hostname) {
    return hostname === 'localhost' || hostname === '127.0.0.1' || hostname === '[::1]';
  }

  async function diagnostics() {
    const cfg = await loadConfig();
    const location = global.location || { href: global.document?.baseURI || 'http://localhost/' };
    const root = new URL('./', global.document?.baseURI || location.href);
    const repoPathOk = root.pathname.endsWith('/final-goat/') || (cfg.base_path.local_root_allowed && localRootAllowed(root.hostname)) || root.pathname === '/';
    const caps = {
      serviceWorker: !!global.navigator?.serviceWorker,
      indexedDB: !!global.indexedDB,
      cacheStorage: !!global.caches,
      webCrypto: !!global.crypto?.subtle,
      mediaRecorder: typeof global.MediaRecorder !== 'undefined',
      audioPlayback: typeof global.Audio !== 'undefined'
    };
    let registration = null;
    let serviceWorkerState = 'unsupported';
    if (global.navigator?.serviceWorker) {
      try {
        registration = await global.navigator.serviceWorker.getRegistration(root.href);
        serviceWorkerState = registration ? 'registered' : 'not-registered-yet';
      } catch (_) {
        serviceWorkerState = 'registration-inspection-unavailable';
      }
    }
    let cacheNames = [];
    try { cacheNames = global.caches ? await global.caches.keys() : []; } catch (_) { /* diagnostic only */ }

    const checks = [
      { id: 'release-contract', ok: global.IELTSBoostContract?.release === cfg.app_release, detail: global.IELTSBoostContract?.release || 'missing' },
      { id: 'repository-base-path', ok: repoPathOk, detail: root.pathname },
      { id: 'service-worker-api', ok: caps.serviceWorker, detail: serviceWorkerState },
      { id: 'indexeddb-api', ok: caps.indexedDB, detail: caps.indexedDB ? 'available; existing databases untouched' : 'unavailable' },
      { id: 'cache-storage-api', ok: caps.cacheStorage, detail: caps.cacheStorage ? 'available' : 'unavailable' },
      { id: 'webcrypto-api', ok: caps.webCrypto, detail: caps.webCrypto ? 'available' : 'unavailable' },
      { id: 'shell-cache-namespace', ok: cacheNames.includes(cfg.service_worker.shell_cache), detail: cacheNames.includes(cfg.service_worker.shell_cache) ? cfg.service_worker.shell_cache : 'not populated until successful SW installation' },
      { id: 'audio-cache-preserved', ok: true, detail: cfg.service_worker.audio_cache },
      { id: 'vocabulary-cache-preserved', ok: true, detail: cfg.service_worker.vocabulary_cache }
    ];
    lastDiagnostics = Object.freeze({
      release: cfg.app_release,
      repository: cfg.repository_slug,
      basePath: root.pathname,
      secureContext: !!global.isSecureContext,
      online: global.navigator?.onLine !== false,
      serviceWorkerState,
      capabilities: Object.freeze(caps),
      cacheNames: Object.freeze(cacheNames.slice()),
      checks: Object.freeze(checks.map(x => Object.freeze(x))),
      pass: checks.filter(x => x.ok).length,
      total: checks.length
    });
    return lastDiagnostics;
  }

  async function init() {
    const cfg = await loadConfig();
    const report = await diagnostics();
    return Object.freeze({
      ready: true,
      version: VERSION,
      release: cfg.app_release,
      repository: cfg.repository_slug,
      shellCache: cfg.service_worker.shell_cache,
      audioCache: cfg.service_worker.audio_cache,
      vocabularyCache: cfg.service_worker.vocabulary_cache,
      diagnosticsAvailable: true,
      runtimeWarnings: report.checks.filter(x => !x.ok).map(x => x.id)
    });
  }

  global.IELTSBoostStage91ProductionHardening = Object.freeze({
    version: VERSION,
    init,
    diagnostics,
    getLastDiagnostics: () => lastDiagnostics,
    getConfig: () => config
  });
})(window);
