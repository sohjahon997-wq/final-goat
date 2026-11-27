/* IELTS Boost Final GOAT · Stage 120 Final Acceptance, Stage 115 Vocabulary Intelligence, Stage 114 Source Reading Integrity, Stage 113 Writing Evidence Calibration and Stage 112 source-audio integration. */
const SHELL_CACHE = 'ielts-boost-final-goat-120-shell-v1';
const VOCAB_CACHE = 'ielts-boost-final-stage-120-vocabulary-v1'; // On-demand verified vocabulary manifest and shards; never precached.
const RELEASE_VERSION = '120.0.0-lazy-mock-and-selective-recall';
const AUDIO_CACHE = 'ielts-boost-final-stage-audio'; // Stable shared cache; each MP3 is cached after first successful online access.
const DATA_CACHE = 'ielts-boost-final-stage-96-day-data-v1'; // Per-day shards and patterns cache only after first use.
const MODULE_CACHE = 'ielts-boost-final-stage-120-demand-modules-v1'; // Skill ES modules cache only after their route is first opened.
const SHELL = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./release-check.html",
  "./assets/js/release-check.js",
  "./assets/css/release-check.css",
  "./favicon.svg",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon-192-maskable.png",
  "./icons/icon-512-maskable.png",
  "./assets/css/app-core.css",
  "./assets/css/stage40-50.css",
  "./assets/css/stage51.css",
  "./assets/css/stage56.css",
  "./assets/css/stage58.css",
  "./assets/css/stage59-scoring.css",
  "./assets/css/stage60-listening.css",
  "./assets/css/stage64-curriculum.css",
  "./assets/css/stage65-reading.css",
  "./assets/css/stage66-speaking.css",
  "./assets/css/stage67-task1.css",
  "./assets/css/stage68-task2.css",
  "./assets/css/stage69-resource-intelligence.css",
  "./assets/css/stage70-reading-intelligence.css",
  "./assets/css/stage71-listening-intelligence.css",
  "./assets/css/stage72-speaking-intelligence.css",
  "./assets/css/stage73-task1-ultimate.css",
  "./assets/css/stage74-task2-ultimate.css",
  "./assets/css/stage75-unified-focus.css",
  "./assets/css/stage78-curriculum.css",
  "./assets/css/stage79-reading-source-bridge.css",
  "./assets/css/stage80-reading-studio.css",
  "./assets/css/stage81-listening-source-bridge.css",
  "./assets/css/stage82-listening-studio.css",
  "./assets/css/stage112-source-audio-import.css",
  "./assets/css/stage113-writing-calibration.css",
  "./assets/css/stage115-vocabulary-intelligence.css",
  "./assets/css/stage116-accessibility-ux.css",
  "./assets/css/stage84-speaking-studio.css",
  "./assets/js/core/contract.js",
  "./assets/js/core/vocabulary-shard-loader.js",
  "./assets/js/core/learning-intelligence-contract.js",
  "./assets/js/core/stage119-feature-loader.js",
  "./assets/js/core/module-registry.js",
  "./assets/js/core/boot.js",
  "./assets/js/stages/stage99-speaking-mock.js",
  "./assets/js/stages/stage108-speaking-exam-mode.js",
  "./assets/js/stages/stage109-speaking-intelligence.js",
  "./assets/js/stages/stage110-weekly-mentor-review.js",
  "./assets/css/stage110-weekly-mentor-review.css",
  "./assets/js/stages/stage103-acl-collocation.js",
  "./assets/js/stages/stage107-writing-revision.js",
  "./assets/js/stages/stage115-vocabulary-intelligence.js",
  "./assets/js/stages/stage116-platform-optimization.js",
  "./assets/js/core/stage96-data-loader.js",
  "./assets/js/stages/stage95-storage.js",
  "./assets/js/compat/legacy-core.js",
  "./assets/js/compat/stage119-vocabulary-search-compat.js",
  "./assets/js/compat/stage119-pwa-tools.js",
  "./assets/js/modules/backup-manager.js",
  "./assets/js/stages/stage59-scoring-engine.js",
  "./assets/js/modules/advanced-studio.js",
  "./assets/js/stages/stage58-adaptive.js",
  "./assets/js/stages/stage60-listening-hub.js",
  "./assets/js/stages/stage65-reading-studio.js",
  "./assets/js/stages/stage66-speaking-studio.js",
  "./assets/js/stages/stage69-resource-intelligence.js",
  "./assets/js/stages/stage70-reading-intelligence.js",
  "./assets/js/stages/stage71-listening-intelligence.js",
  "./assets/js/stages/stage72-speaking-intelligence.js",
  "./assets/js/stages/stage73-writing-task1.js",
  "./assets/js/stages/stage74-writing-task2.js",
  "./assets/js/stages/stage75-unified-focus.js",
  "./assets/js/stages/stage77-integrity-guard.js",
  "./assets/js/stages/stage78-curriculum-route.js",
  "./assets/js/stages/stage79-reading-source-bridge.js",
  "./assets/js/stages/stage80-reading-studio.js",
  "./assets/js/stages/stage81-listening-source-bridge.js",
  "./assets/js/stages/stage82-listening-studio.js",
  "./assets/js/stages/stage112-source-audio-import.js",
  "./assets/js/stages/stage113-writing-calibration.js",
  "./assets/js/stages/stage83-speaking-source-bridge.js",
  "./assets/js/stages/stage84-speaking-studio.js",
  "./assets/js/stage40-50.js",
  "./data/app-data.json",
  "./data/stage96-manifest.json",
  "./data/stage99-speaking-mocks.json",
  "./data/stage108-speaking-exam-mode.json",
  "./data/stage109-speaking-intelligence.json",
  "./data/stage110-weekly-mentor-review.json",
  "./data/stage103-acl-manifest.json",
  "./data/stage103-original-practice.json",
  "./data/stage64-curriculum.json",
  "./data/stage65-national-geographic-vocabulary.json",
  "./data/stage63-speaking-phrase-bank.json",
  "./data/stage66-speaking-source-registry.json",
  "./data/stage67-task1-source-bank.json",
  "./data/stage67-task1-day-map.json",
  "./data/stage68-task2-source-bank.json",
  "./data/stage68-task2-day-map.json",
  "./data/stage69-resource-intelligence.json",
  "./data/stage70-reading-intelligence.json",
  "./data/stage71-listening-intelligence.json",
  "./data/stage72-speaking-intelligence.json",
  "./data/stage73-task1-ultimate.json",
  "./data/stage74-task2-ultimate.json",
  "./data/stage75-focus-arena.json",
  "./data/stage78-learning-route.json",
  "./data/stage79-reading-source-bridge.json",
  "./data/stage80-reading-studio.json",
  "./data/stage81-listening-source-bridge.json",
  "./data/stage82-listening-studio.json",
  "./data/stage112-source-audio-map.json",
  "./data/stage113-writing-reference-index.json",
  "./data/stage83-speaking-source-bridge.json",
  "./data/stage84-speaking-studio.json",
  "./assets/css/stage85-writing-source-bridge.css",
  "./assets/css/stage86-writing-studio.css",
  "./assets/css/stage87-writing-assessment.css",
  "./assets/css/stage105-writing-guardrails.css",
  "./assets/css/stage106-ai-writing-scoring.css",
  "./assets/css/stage107-writing-revision.css",
  "./assets/css/stage88-vocabulary-master.css",
  "./assets/css/stage89-90-learning-loop.css",
  "./assets/js/stages/stage85-writing-source-bridge.js",
  "./assets/js/stages/stage86-writing-studio.js",
  "./assets/js/stages/stage87-writing-assessment.js",
  "./assets/js/stages/stage105-writing-guardrails.js",
  "./assets/js/stages/stage106-ai-writing-scoring.js",
  "./assets/js/stages/stage88-vocabulary-master.js",
  "./assets/js/stages/stage89-fsrs-scheduler.js",
  "./assets/js/stages/stage104-fsrs-study-plan.js",
  "./assets/js/stages/stage90-learning-loop.js",
  "./data/stage85-writing-source-bridge.json",
  "./data/stage86-writing-studio.json",
  "./data/stage87-writing-assessment.json",
  "./data/stage105-writing-guardrails.json",
  "./data/stage106-ai-writing-scoring.json",
  "./data/stage106-writing-rubric-map.json",
  "./data/stage115-vocabulary-intelligence.json",
  "./data/stage116-platform-optimization.json",
  "./data/stage88-vocabulary-master.json",
  "./data/stage89-fsrs.json",
  "./data/stage104-fsrs-study-plan.json",
  "./data/stage90-learning-loop.json",
  "./data/listening-voice-manifest.json",
  "./data/stage47-skill-resources.json",
  "./data/stage47-listening-companions.json",
  "./data/stage47-task1-datasets.json",
  "./data/stage48-vocabulary-coverage.json",
  "./data/stage58-vocabulary.json",
  "./assets/css/stage91-92-final-goat.css",
  "./assets/css/stage96-lazy-data.css",
  "./assets/css/stage99-speaking-mock.css",
  "./assets/css/stage108-speaking-exam-mode.css",
  "./assets/css/stage109-speaking-intelligence.css",
  "./assets/css/stage103-acl-collocation.css",
  "./assets/js/stages/stage91-production-hardening.js",
  "./assets/js/stages/stage92-final-release.js",
  "./data/stage91-production-hardening.json",
  "./data/stage92-final-release.json"
];
const OPTIONAL_SHELL = [
  './release-check.html', './assets/js/release-check.js', './assets/css/release-check.css', './favicon.svg',
  './icons/icon-192.png', './icons/icon-512.png', './icons/icon-192-maskable.png', './icons/icon-512-maskable.png'
];
const REQUIRED_SHELL = SHELL.filter(path => !OPTIONAL_SHELL.includes(path));
const KEEP_CACHES = [SHELL_CACHE, AUDIO_CACHE, VOCAB_CACHE, DATA_CACHE, MODULE_CACHE];

function absolute(path) { return new URL(path, self.registration.scope).href; }
async function fetchIntoCache(cache, path) {
  const url = absolute(path);
  const request = new Request(url, { method: 'GET', cache: 'reload', credentials: 'same-origin' });
  const response = await fetch(request);
  if (!response || !response.ok || response.status !== 200 || response.type === 'opaque') {
    throw new Error(path + ' returned ' + (response ? response.status : 'no response'));
  }
  await cache.put(request, response.clone());
  return path;
}
async function warmGroup(cache, paths, concurrency = 6) {
  // Bound parallel requests so mobile browsers do not open one network request per shell asset.
  const results = new Array(paths.length);
  let next = 0;
  const workers = Array.from({ length: Math.min(Math.max(1, concurrency), paths.length) }, async () => {
    while (true) {
      const index = next++;
      if (index >= paths.length) return;
      try { await fetchIntoCache(cache, paths[index]); results[index] = { path: paths[index], ok: true, error: null }; }
      catch (error) { results[index] = { path: paths[index], ok: false, error: String(error && (error.message || error) || error) }; }
    }
  });
  await Promise.all(workers);
  return results;
}

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(SHELL_CACHE);
    const requiredResults = await warmGroup(cache, REQUIRED_SHELL);
    const requiredFailures = requiredResults.filter(row => !row.ok);
    if (requiredFailures.length) {
      await caches.delete(SHELL_CACHE);
      throw new Error('Stage 120 offline shell incomplete: ' + requiredFailures.map(row => row.path).slice(0, 8).join(', '));
    }
    const optionalResults = await warmGroup(cache, OPTIONAL_SHELL);
    const failedOptional = optionalResults.filter(row => !row.ok);
    if (failedOptional.length) console.warn('[Stage 120 SW] Optional diagnostics/icons not cached:', failedOptional.map(row => row.path));
    const summary = { release: RELEASE_VERSION, required: requiredResults.length, optional: optionalResults.length, optionalFailures: failedOptional.map(row => row.path), installedAt: new Date().toISOString() };
    await cache.put(absolute('__final_goat__/install-status.json'), new Response(JSON.stringify(summary), { headers: { 'Content-Type': 'application/json' } }));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith('ielts-boost-') && !KEEP_CACHES.includes(key)).map(key => caches.delete(key)));
    // Remove skill bundles that an earlier Stage96 build may have precached in the shell.
    const shell = await caches.open(SHELL_CACHE);
    for (const id of ['reading','listening','writing','speaking','vocabulary']) {
      await shell.delete(absolute(`./assets/js/modules/skill-${id}.js`));
    }
    await self.clients.claim();
  })());
});

async function audioResponse(request) {
  const url = new URL(request.url);
  const cache = await caches.open(AUDIO_CACHE);
  const cacheKey = new Request(url.href, { method: 'GET' });
  const range = request.headers.get('range');
  let full = await cache.match(cacheKey);
  if (!full) {
    const headers = new Headers(request.headers);
    headers.delete('range');
    const fullRequest = new Request(url.href, { method: 'GET', headers, credentials: 'same-origin' });
    full = await fetch(fullRequest);
    if (full.ok && full.status === 200) {
      try { await cache.put(cacheKey, full.clone()); } catch (_) { /* Quota pressure must not block the live response. */ }
    } else return fetch(request);
  }
  if (!range) return full;
  const buffer = await full.arrayBuffer();
  const total = buffer.byteLength;
  const match = /^bytes=(\d*)-(\d*)$/.exec(range.trim());
  if (!match) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${total}` } });
  let start, end;
  if (match[1] === '') {
    const suffix = Number(match[2]);
    if (!Number.isFinite(suffix) || suffix <= 0) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${total}` } });
    start = Math.max(0, total - suffix); end = total - 1;
  } else { start = Number(match[1]); end = match[2] ? Math.min(Number(match[2]), total - 1) : total - 1; }
  if (!Number.isFinite(start) || !Number.isFinite(end) || start < 0 || start >= total || end < start) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${total}` } });
  const chunk = buffer.slice(start, end + 1);
  const headers = new Headers(full.headers);
  headers.set('Accept-Ranges', 'bytes');
  headers.set('Content-Range', `bytes ${start}-${end}/${total}`);
  headers.set('Content-Length', String(chunk.byteLength));
  return new Response(chunk, { status: 206, headers });
}

self.addEventListener('message', event => {
  const message = event.data || {};
  if (message.type === 'FINAL_GOAT_SKIP_WAITING') self.skipWaiting();
  if (message.type === 'FINAL_GOAT_GET_VERSION' && event.ports && event.ports[0]) event.ports[0].postMessage({ release: RELEASE_VERSION, shellCache: SHELL_CACHE, moduleCache: MODULE_CACHE, requiredAssets: REQUIRED_SHELL.length });
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (!request || request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (/\/assets\/(?:js\/stages\/stage(?:97|98|100|101|102)-[^/]+\.js|css\/stage(?:97|98|100|101|102)-[^/]+\.css|compat\/stage120-mock-studio\.js)$/.test(url.pathname) || /\/data\/stage(?:98-listening-mocks|100-full-mock|101-mock-diagnostic|102-mock-progress)\.json$/.test(url.pathname)) {
    event.respondWith((async () => {
      const cache = await caches.open(MODULE_CACHE);
      const cached = await cache.match(request);
      if (cached) return cached;
      try {
        const response = await fetch(request);
        if (response.ok && response.status === 200 && response.type !== 'opaque') {
          try { await cache.put(request, response.clone()); } catch (_) { /* Best-effort demand cache; never block online use. */ }
        }
        return response;
      } catch (_) { return (await cache.match(request)) || Response.error(); }
    })());
    return;
  }
  if (/\/assets\/js\/modules\/skill-(reading|listening|writing|speaking|vocabulary)\.js$/.test(url.pathname)) {
    event.respondWith((async () => {
      const cache = await caches.open(MODULE_CACHE);
      const cached = await cache.match(request);
      if (cached) return cached;
      try {
        const response = await fetch(request);
        if (response.ok && response.status === 200 && response.type !== 'opaque') {
          try { await cache.put(request, response.clone()); } catch (_) { /* Runtime cache quota pressure must not block the first online visit. */ }
        }
        return response;
      } catch (_) {
        return (await cache.match(request)) || Response.error();
      }
    })());
    return;
  }
  if (/\/data\/days\/day-\d{2}\.json$/.test(url.pathname) || url.pathname.endsWith('/data/patterns.json')) {
    event.respondWith((async () => {
      const cache = await caches.open(DATA_CACHE);
      const cached = await cache.match(request);
      if (cached) return cached;
      try {
        const response = await fetch(request);
        if (response.ok && response.status === 200 && response.type !== 'opaque') {
          try { await cache.put(request, response.clone()); } catch (_) { /* Quota pressure never blocks a valid live response. */ }
        }
        return response;
      } catch (_) {
        return (await cache.match(request)) || Response.error();
      }
    })());
    return;
  }
  if (/\/data\/vocabulary-search\/(?:manifest\.json|shard-\d{2}\.json)$/.test(url.pathname)) {
    event.respondWith((async () => {
      const cache = await caches.open(VOCAB_CACHE);
      const cached = await cache.match(request);
      if (cached) return cached;
      try {
        const response = await fetch(request);
        if (response.ok && response.status === 200 && response.type !== 'opaque') {
          try { await cache.put(request, response.clone()); } catch (_) { /* Best-effort: cache quota never blocks search. */ }
        }
        return response;
      } catch (_) { return (await cache.match(request)) || Response.error(); }
    })());
    return;
  }
  if (/\/data\/vocabulary\/(?:manifest\.json|shard-\d{2}\.json)$/.test(url.pathname)) {
    event.respondWith((async () => {
      const cache = await caches.open(VOCAB_CACHE);
      const cached = await cache.match(request);
      if (cached) return cached;
      try {
        const response = await fetch(request);
        if (response.ok && response.status === 200 && response.type !== 'opaque') {
          try { await cache.put(request, response.clone()); } catch (_) { /* Quota pressure must not block first-use access. */ }
        }
        return response;
      } catch (_) { return (await cache.match(request)) || Response.error(); }
    })());
    return;
  }
  // Legacy development-only compatibility: retained for historical source-tree QA.
  // The Stage120 Pages builder excludes data/vocabulary-index.json, and current app modules
  // never request this path. The published runtime therefore cannot depend on the monolith.
  if (url.pathname.endsWith('/data/vocabulary-index.json')) {
    event.respondWith((async () => {
      const cache = await caches.open(VOCAB_CACHE);
      const cached = await cache.match(request);
      if (cached) return cached;
      try {
        const response = await fetch(request);
        if (response.ok && response.status === 200 && response.type !== 'opaque') {
          try { await cache.put(request, response.clone()); } catch (_) { /* Legacy cache is best effort only. */ }
        }
        return response;
      } catch (_) { return (await cache.match(request)) || Response.error(); }
    })());
    return;
  }
  if (/\/audio\/listening-day-\d{2}\.mp3$/.test(url.pathname)) { event.respondWith(audioResponse(request)); return; }

  event.respondWith((async () => {
    const cached = await caches.match(request);
    if (cached) return cached;
    try {
      const response = await fetch(request);
      if (response.ok && response.type !== 'opaque' && (request.destination === 'document' || SHELL.some(path => url.pathname.endsWith(path.replace('./', ''))))) {
        const cache = await caches.open(SHELL_CACHE);
        cache.put(request, response.clone()).catch(() => {});
      }
      return response;
    } catch (_) {
      if (request.mode === 'navigate') return (await caches.match(absolute('./index.html'))) || Response.error();
      return Response.error();
    }
  })());
});
