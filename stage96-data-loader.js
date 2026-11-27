/* IELTS Boost Stage 96 — verified day-shard and on-demand pattern loader.
 * Fetches the selected day only, then one adjacent day while idle. It never preloads all 84 days.
 */
(function (global, document) {
  'use strict';
  const VERSION = '96.0.0-lazy-data';
  const CONTRACT = global.IELTSBoostContract;
  const MANIFEST_URL = './data/stage96-manifest.json';
  const MANIFEST_SHA = CONTRACT && CONTRACT.stage96ManifestSha256;
  const loadedDays = new Set();
  const pendingDays = new Map();
  let base = null;
  let manifest = null;
  let manifestPromise = null;
  let patterns = null;
  let patternsPromise = null;
  let lastError = '';
  let digestState = 'unavailable';
  let prefetchQueued = new Set();

  function sha256Hex(buffer) {
    return global.crypto && global.crypto.subtle && global.isSecureContext
      ? global.crypto.subtle.digest('SHA-256', buffer).then(digest => Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2, '0')).join(''))
      : Promise.resolve(null);
  }
  async function verify(buffer, expected, label) {
    const actual = await sha256Hex(buffer);
    if (actual === null) return 'unavailable';
    if (actual !== expected) throw new Error(label + ' SHA-256 tekshiruvidan o‘tmadi.');
    return 'verified';
  }
  function appBase() {
    if (base) return base;
    const node = document.getElementById('appData');
    if (!node) throw new Error('Stage 96: bootstrap app-data topilmadi.');
    base = JSON.parse(node.textContent || '{}');
    if (!base.stage96Index || base.stage96Index.days !== 84 || !Array.isArray(base.stage96Index.daySummaries) || base.stage96Index.daySummaries.length !== 84) {
      throw new Error('Stage 96: day index schema xato.');
    }
    return base;
  }
  async function loadManifest() {
    if (manifest) return manifest;
    if (manifestPromise) return manifestPromise;
    manifestPromise = (async () => {
      if (!MANIFEST_SHA) throw new Error('Stage 96 manifest hash contract topilmadi.');
      const response = await fetch(MANIFEST_URL, { cache: 'no-cache', credentials: 'same-origin' });
      if (!response.ok) throw new Error('Stage 96 manifest HTTP ' + response.status);
      const buffer = await response.arrayBuffer();
      digestState = await verify(buffer, MANIFEST_SHA, 'stage96-manifest.json');
      const parsed = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(buffer));
      if (parsed.schemaVersion !== 1 || parsed.release !== VERSION || !Array.isArray(parsed.days) || parsed.days.length !== 84) {
        throw new Error('Stage 96 manifest 84 kunlik schema talabiga mos emas.');
      }
      const seen = new Set();
      for (let i = 0; i < parsed.days.length; i++) {
        const row = parsed.days[i];
        if (row.day !== i + 1 || !/^\.\/data\/days\/day-\d{2}\.json$/.test(row.file) || !/^[0-9a-f]{64}$/.test(row.sha256) || !Number.isInteger(row.bytes) || row.bytes <= 0 || seen.has(row.day)) {
          throw new Error('Stage 96 manifest day record noto‘g‘ri: ' + (row && row.day));
        }
        seen.add(row.day);
      }
      if (!parsed.patterns || parsed.patterns.count !== CONTRACT.requiredCurriculum.patterns || !/^\.\/data\/patterns\.json$/.test(parsed.patterns.file) || !/^[0-9a-f]{64}$/.test(parsed.patterns.sha256)) {
        throw new Error('Stage 96 patterns manifest yozuvi yaroqsiz.');
      }
      manifest = parsed;
      appBase();
      return manifest;
    })().catch(error => { manifestPromise = null; lastError = String(error && (error.message || error)); throw error; });
    return manifestPromise;
  }
  async function fetchJSON(row, label) {
    const response = await fetch(row.file, { cache: 'default', credentials: 'same-origin' });
    if (!response.ok) throw new Error(label + ' HTTP ' + response.status);
    const buffer = await response.arrayBuffer();
    if (row.bytes && buffer.byteLength !== row.bytes) throw new Error(label + ' byte length mos emas.');
    const state = await verify(buffer, row.sha256, label);
    const parsed = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(buffer));
    return { parsed, digest: state, bytes: buffer.byteLength };
  }
  function prefetchOne(dayNo) {
    const target = Number(dayNo) + 1;
    if (!Number.isInteger(target) || target < 1 || target > 84 || loadedDays.has(target) || prefetchQueued.has(target)) return;
    prefetchQueued.add(target);
    const schedule = global.requestIdleCallback || ((fn) => global.setTimeout(fn, 800));
    schedule(() => ensureDay(target, { prefetch: true }).catch(() => {}).finally(() => prefetchQueued.delete(target)), { timeout: 2500 });
  }
  async function ensureDay(dayNo, options = {}) {
    const n = Number(dayNo);
    if (!Number.isInteger(n) || n < 1 || n > 84) throw new RangeError('Day 1–84 oralig‘ida bo‘lishi kerak.');
    const app = appBase();
    if (loadedDays.has(n)) return getDayPayload(n);
    if (pendingDays.has(n)) return pendingDays.get(n);
    const task = (async () => {
      const mf = await loadManifest();
      const row = mf.days[n - 1];
      const result = await fetchJSON(row, `Day ${String(n).padStart(2, '0')}`);
      const shard = result.parsed;
      if (shard.schemaVersion !== 1 || shard.day !== n || shard.plan?.day !== n || shard.core?.day !== n || shard.resources?.day !== n) {
        throw new Error(`Day ${n}: shard schema/day identity mos emas.`);
      }
      const idx = n - 1;
      // Commit only after all fields have passed validation; references used by legacy-core stay stable.
      Object.assign(app.plan.days[idx], shard.plan);
      Object.assign(app.core.days[idx], shard.core);
      Object.assign(app.resources.days[idx], shard.resources);
      loadedDays.add(n);
      if (!options.prefetch) prefetchOne(n);
      return shard;
    })().catch(error => { lastError = String(error && (error.message || error)); throw error; }).finally(() => pendingDays.delete(n));
    pendingDays.set(n, task);
    return task;
  }
  function getDayPayload(dayNo) {
    const n = Number(dayNo), idx = n - 1, app = appBase();
    if (!loadedDays.has(n)) return null;
    return { day: n, plan: app.plan.days[idx], core: app.core.days[idx], resources: app.resources.days[idx] };
  }
  async function ensurePatterns() {
    if (patterns) return patterns;
    if (patternsPromise) return patternsPromise;
    patternsPromise = (async () => {
      const mf = await loadManifest();
      const result = await fetchJSON(mf.patterns, 'Patterns bank');
      if (result.parsed.schemaVersion !== 1 || !Array.isArray(result.parsed.patterns) || result.parsed.patterns.length !== mf.patterns.count) {
        throw new Error('Patterns bank: 864 item schema tekshiruvidan o‘tmadi.');
      }
      patterns = result.parsed.patterns;
      return patterns;
    })().catch(error => { patternsPromise = null; lastError = String(error && (error.message || error)); throw error; });
    return patternsPromise;
  }
  function getSavedDay() {
    const key = CONTRACT && CONTRACT.storage && CONTRACT.storage.main;
    try {
      const raw = global.IELTSBoostStage95Storage?.getItem?.(key) ?? global.localStorage?.getItem(key);
      const state = raw ? JSON.parse(raw) : null;
      const n = Number(state && state.day);
      return Number.isInteger(n) && n >= 1 && n <= 84 ? n : 1;
    } catch (_) { return 1; }
  }
  async function init() {
    const app = appBase();
    const mf = await loadManifest();
    if (mf.sourceIntegrity?.originalAppDataSha256 !== app.stage96Index.sourceIntegrity.originalAppDataSha256 ||
        mf.sourceIntegrity?.originalCanonicalSha256 !== app.stage96Index.sourceIntegrity.originalCanonicalSha256) {
      throw new Error('Stage 96 base/manifest source fingerprint mismatch.');
    }
    const selectedDay = getSavedDay();
    await ensureDay(selectedDay);
    return Object.freeze({ version: VERSION, ready: true, days: mf.days.length, loadedDays: loadedDays.size, patterns: mf.patterns.count, selectedDay, baseBytes: mf.base.bytes, originalAppDataSha256: mf.sourceIntegrity ? mf.sourceIntegrity.originalAppDataSha256 : null, digest: digestState, mode: 'selected-day-plus-one-idle-prefetch' });
  }
  global.IELTSBoostStage96Data = Object.freeze({
    version: VERSION, init, ensureDay, ensurePatterns, getBaseData: appBase, getDayPayload,
    getDaySummaries: () => appBase().stage96Index.daySummaries,
    isDayLoaded: n => loadedDays.has(Number(n)),
    getLoadedDays: () => Array.from(loadedDays).sort((a,b)=>a-b),
    getPatterns: () => patterns,
    getStatus: () => Object.freeze({ version: VERSION, loadedDays: Array.from(loadedDays).sort((a,b)=>a-b), patternsLoaded: !!patterns, manifestReady: !!manifest, digest: digestState, lastError })
  });
  document.addEventListener('click', event => {
    const retry = event.target && event.target.closest && event.target.closest('[data-stage96-retry]');
    if (!retry) return;
    const n = Number(retry.dataset.stage96Retry || getSavedDay());
    const host = document.getElementById('app');
    retry.disabled = true;
    ensureDay(n).then(() => global.render && global.render()).catch(error => { lastError = String(error.message || error); if (host) host.insertAdjacentHTML('beforeend', `<p class="stage96-error" role="alert">${String(lastError).replace(/[&<>]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]))}</p>`); }).finally(() => { retry.disabled = false; });
  });
})(window, document);
