/* IELTS Boost Stage 116 · Platform Optimization runtime contract. */
(function (global, document) {
  'use strict';
  const VERSION = '116.0.0-platform-optimization';
  const CONFIG_URL = './data/stage116-platform-optimization.json';
  let state = { ready: false, version: VERSION, warnings: [], checks: {} };

  async function init() {
    const response = await fetch(CONFIG_URL, { cache: 'no-cache', credentials: 'same-origin' });
    if (!response.ok) throw new Error('Stage 116 optimization policy yuklanmadi: HTTP ' + response.status);
    const config = await response.json();
    if (config?.stage !== 116 || config?.version !== VERSION) throw new Error('Stage 116 optimization policy versiyasi mos emas.');
    if (config?.performance?.serviceWorkerShellConcurrency !== 6) throw new Error('Stage 116 service-worker concurrency policy mos emas.');
    if (config?.performance?.bundledAudio?.tracks !== 84 || config?.performance?.bundledAudio?.bytes !== 75563778) throw new Error('Stage 116 audio metadata manifest bilan mos emas.');
    if (config?.storage?.lastResort !== 'memory-only-session' || config?.storage?.memoryOnlyMustWarn !== true) throw new Error('Stage 116 storage safety policy mos emas.');

    const storage = global.IELTSBoostStage95Storage?.getStatus?.() || null;
    const reducedMotion = !!global.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
    const viewportWidth = Number(global.innerWidth || document.documentElement?.clientWidth || 0);
    const swSupported = 'serviceWorker' in global.navigator;
    const warnings = [];
    if (!storage?.ready) warnings.push('Stage 95 storage status available emas.');
    if (storage?.sessionOnly || storage?.mode === 'memory-only') warnings.push('Progress faqat joriy tab sessiyasida saqlanadi; backup uchun durable storage talab qilinadi.');
    if (!swSupported) warnings.push('Bu brauzer Service Worker/PWA offline funksiyasini qo‘llamaydi.');

    document.documentElement.dataset.stage116 = 'ready';
    document.documentElement.dataset.reducedMotion = reducedMotion ? 'true' : 'false';
    state = {
      ready: true,
      version: VERSION,
      warnings,
      checks: {
        optimizationPolicy: true,
        storageMode: storage?.mode || 'unavailable',
        storageDurable: storage?.durable === true,
        storageSessionOnly: storage?.sessionOnly === true,
        reducedMotion,
        viewportWidth,
        responsiveProfile: viewportWidth <= 760 ? 'mobile' : viewportWidth <= 1100 ? 'tablet' : 'desktop',
        serviceWorkerSupported: swSupported,
        serviceWorkerShellConcurrency: config.performance.serviceWorkerShellConcurrency,
        lazyVocabularyIndex: config.performance.largeVocabularyIndex,
        audioTracks: config.performance.bundledAudio.tracks,
        audioBytes: config.performance.bundledAudio.bytes
      }
    };
    global.IELTSBoostStage116Status = Object.freeze({
      version: VERSION,
      getStatus: () => JSON.parse(JSON.stringify(state)),
      config: () => JSON.parse(JSON.stringify(config))
    });
    return global.IELTSBoostStage116Status.getStatus();
  }

  global.IELTSBoostStage116PlatformOptimization = Object.freeze({ version: VERSION, init });
})(window, document);
