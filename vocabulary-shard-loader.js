/* IELTS Boost Stage118 — integrity-checked, bounded-concurrency vocabulary shards.
 * The original 19K word records are preserved byte-for-byte as the source of each shard.
 * Production routes must use this API; the legacy monolithic JSON is not published.
 */
(function (global, document) {
  'use strict';

  const VERSION = '118.0.0-vocabulary-shards';
  const MANIFEST_URL = './data/vocabulary/manifest.json';
  const SEARCH_MANIFEST_URL = './data/vocabulary-search/manifest.json';
  const EXPECTED_SEARCH_MANIFEST_SHA = global.IELTSBoostContract && global.IELTSBoostContract.vocabularySearchManifestSha256;
  const EXPECTED_MANIFEST_SHA = global.IELTSBoostContract && global.IELTSBoostContract.vocabularyManifestSha256;
  const EXPECTED_WORDS = global.IELTSBoostContract && global.IELTSBoostContract.requiredCurriculum && global.IELTSBoostContract.requiredCurriculum.vocabularyIndex;
  const MAX_CONCURRENCY = 3;
  const manifestState = { value: null, promise: null, digest: 'unavailable' };
  const shardValues = new Map();
  const shardPromises = new Map();
  const searchManifestState = { value: null, promise: null, digest: 'unavailable' };
  const searchShardValues = new Map();
  const searchShardPromises = new Map();
  let searchIndexRows = null;
  let searchIndexPromise = null;
  let retainAllShards = false;
  let allWords = null;
  let allPromise = null;
  let loadedWordCount = 0;
  let lastError = '';

  function emitProgress(phase, shardId) {
    const detail = Object.freeze({
      version: VERSION,
      phase,
      shardId: Number.isInteger(shardId) ? shardId : null,
      loadedShards: shardValues.size,
      totalShards: manifestState.value ? manifestState.value.shardCount : 0,
      loadedWords: loadedWordCount,
      totalWords: manifestState.value ? manifestState.value.wordCount : EXPECTED_WORDS || 19000
    });
    if (typeof global.dispatchEvent === 'function' && typeof global.CustomEvent === 'function') {
      global.dispatchEvent(new global.CustomEvent('ielts-boost:vocabulary-progress', { detail }));
    }
    return detail;
  }

  function fail(message) { throw new Error('Vocabulary shards: ' + message); }

  async function sha256Hex(buffer) {
    if (!global.crypto || !global.crypto.subtle || !global.isSecureContext) return null;
    const digest = await global.crypto.subtle.digest('SHA-256', buffer);
    return Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('');
  }

  async function verifyDigest(buffer, expected, label) {
    const actual = await sha256Hex(buffer);
    if (actual === null) return 'unavailable';
    if (actual !== expected) fail(label + ' SHA-256 tekshiruvdan o‘tmadi.');
    return 'verified';
  }

  function validateManifest(parsed) {
    if (!parsed || parsed.schemaVersion !== 1 || parsed.release !== VERSION) fail('manifest schema/release mos emas.');
    if (parsed.wordCount !== EXPECTED_WORDS || parsed.wordCount !== 19000) fail('umumiy yozuvlar soni 19,000 emas.');
    if (!Number.isInteger(parsed.shardSize) || parsed.shardSize < 250 || parsed.shardSize > 2000) fail('shardSize ruxsat etilgan chegarada emas.');
    if (!Number.isInteger(parsed.shardCount) || !Array.isArray(parsed.shards) || parsed.shards.length !== parsed.shardCount) fail('shard ro‘yxati yaroqsiz.');
    if (!parsed.integrity || parsed.integrity.algorithm !== 'SHA-256' || parsed.integrity.encoding !== 'UTF-8' || parsed.integrity.idPolicy !== 'contiguous-one-based') fail('integrity policy mos emas.');

    let nextId = 1;
    let total = 0;
    const seenFiles = new Set();
    for (let index = 0; index < parsed.shards.length; index += 1) {
      const row = parsed.shards[index];
      const expectedId = index + 1;
      const expectedFile = './data/vocabulary/shard-' + String(expectedId).padStart(2, '0') + '.json';
      if (!row || row.id !== expectedId || row.file !== expectedFile || seenFiles.has(row.file)) fail('shard tartibi yoki fayl yo‘li noto‘g‘ri: ' + expectedId);
      if (row.startId !== nextId || !Number.isInteger(row.endId) || row.endId < row.startId) fail('ID intervali uzilgan: shard ' + expectedId);
      if (row.wordCount !== row.endId - row.startId + 1 || row.wordCount > parsed.shardSize) fail('shard wordCount noto‘g‘ri: ' + expectedId);
      if (!Number.isInteger(row.bytes) || row.bytes <= 0 || !/^[0-9a-f]{64}$/.test(row.sha256 || '')) fail('shard metadata yoki hash noto‘g‘ri: ' + expectedId);
      seenFiles.add(row.file);
      nextId = row.endId + 1;
      total += row.wordCount;
    }
    if (total !== parsed.wordCount || nextId !== parsed.wordCount + 1) fail('manifest barcha 19,000 ID ni uzluksiz qamrab olmaydi.');
    return parsed;
  }

  async function loadManifest() {
    if (manifestState.value) return manifestState.value;
    if (manifestState.promise) return manifestState.promise;
    manifestState.promise = (async () => {
      if (!/^[0-9a-f]{64}$/.test(EXPECTED_MANIFEST_SHA || '')) fail('pinned manifest SHA-256 contract topilmadi.');
      const response = await fetch(MANIFEST_URL, { cache: 'no-cache', credentials: 'same-origin' });
      if (!response.ok) fail('manifest HTTP ' + response.status);
      const buffer = await response.arrayBuffer();
      manifestState.digest = await verifyDigest(buffer, EXPECTED_MANIFEST_SHA, 'manifest.json');
      const source = new TextDecoder('utf-8', { fatal: true }).decode(buffer);
      const parsed = validateManifest(JSON.parse(source));
      if (parsed.sourceSha256 !== global.IELTSBoostContract.vocabularySha256) fail('manba dataset fingerprint contract bilan mos emas.');
      manifestState.value = parsed;
      emitProgress('manifest-ready');
      return parsed;
    })().catch(error => {
      manifestState.promise = null;
      lastError = String(error && (error.message || error));
      throw error;
    });
    return manifestState.promise;
  }

  function validateShard(parsed, row) {
    if (!parsed || parsed.schemaVersion !== 1 || parsed.shardId !== row.id || parsed.startId !== row.startId || parsed.endId !== row.endId || parsed.wordCount !== row.wordCount || !Array.isArray(parsed.words) || parsed.words.length !== row.wordCount) {
      fail('shard schema/metadata mos emas: ' + row.id);
    }
    for (let index = 0; index < parsed.words.length; index += 1) {
      const word = parsed.words[index];
      const expectedId = row.startId + index;
      if (!word || word.id !== expectedId || typeof word.word !== 'string' || !word.word.trim()) fail('canonical word ID yoki headword yaroqsiz: ' + expectedId);
    }
    return parsed.words;
  }

  async function loadShard(shardId) {
    const id = Number(shardId);
    const manifest = await loadManifest();
    if (!Number.isInteger(id) || id < 1 || id > manifest.shardCount) fail('noma’lum shard ID: ' + shardId);
    if (shardValues.has(id)) return shardValues.get(id);
    if (shardPromises.has(id)) return shardPromises.get(id);
    const row = manifest.shards[id - 1];
    const promise = (async () => {
      emitProgress('shard-loading', id);
      const response = await fetch(row.file, { cache: 'default', credentials: 'same-origin' });
      if (!response.ok) fail('shard ' + id + ' HTTP ' + response.status);
      const buffer = await response.arrayBuffer();
      if (buffer.byteLength !== row.bytes) fail('shard ' + id + ' byte length mos emas.');
      await verifyDigest(buffer, row.sha256, 'shard-' + String(id).padStart(2, '0') + '.json');
      const source = new TextDecoder('utf-8', { fatal: true }).decode(buffer);
      const words = validateShard(JSON.parse(source), row);
      shardValues.set(id, words);
      loadedWordCount = Array.from(shardValues.values()).reduce((count, current) => count + current.length, 0);
      emitProgress('shard-ready', id);
      return words;
    })().catch(error => {
      lastError = String(error && (error.message || error));
      throw error;
    }).finally(() => { shardPromises.delete(id); });
    shardPromises.set(id, promise);
    return promise;
  }

  async function runPool(items, concurrency, worker) {
    let cursor = 0;
    const workers = Array.from({ length: Math.min(concurrency, items.length) }, async () => {
      while (true) {
        const index = cursor;
        cursor += 1;
        if (index >= items.length) return;
        await worker(items[index], index);
      }
    });
    await Promise.all(workers);
  }


  function validateSearchManifest(parsed) {
    if (!parsed || parsed.schemaVersion !== 1 || parsed.release !== '119.0.0-vocabulary-search-index' || parsed.recordCount !== EXPECTED_WORDS || parsed.shardCount !== 19 || !Array.isArray(parsed.shards) || parsed.shards.length !== parsed.shardCount) fail('search manifest schema/release mos emas.');
    if (parsed.sourceSha256 !== global.IELTSBoostContract.vocabularySha256) fail('search index source fingerprint mos emas.');
    let nextId = 1;
    for (let i = 0; i < parsed.shards.length; i += 1) {
      const row = parsed.shards[i];
      if (!row || row.id !== i + 1 || row.startId !== nextId || row.endId < row.startId || row.recordCount !== row.endId - row.startId + 1 || row.recordCount > 1000 || !/^\.\/data\/vocabulary-search\/shard-\d{2}\.json$/.test(row.file) || !Number.isInteger(row.bytes) || row.bytes < 1 || !/^[0-9a-f]{64}$/.test(row.sha256 || '')) fail('search shard metadata noto‘g‘ri: ' + (i + 1));
      nextId = row.endId + 1;
    }
    if (nextId !== EXPECTED_WORDS + 1) fail('search index 19K ID intervalini to‘liq qamramaydi.');
    return parsed;
  }

  async function loadSearchManifest() {
    if (searchManifestState.value) return searchManifestState.value;
    if (searchManifestState.promise) return searchManifestState.promise;
    searchManifestState.promise = (async () => {
      if (!/^[0-9a-f]{64}$/.test(EXPECTED_SEARCH_MANIFEST_SHA || '')) fail('pinned vocabulary search manifest SHA-256 contract topilmadi.');
      const response = await fetch(SEARCH_MANIFEST_URL, { cache: 'no-cache', credentials: 'same-origin' });
      if (!response.ok) fail('search manifest HTTP ' + response.status);
      const buffer = await response.arrayBuffer();
      searchManifestState.digest = await verifyDigest(buffer, EXPECTED_SEARCH_MANIFEST_SHA, 'vocabulary-search/manifest.json');
      const parsed = validateSearchManifest(JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(buffer)));
      searchManifestState.value = parsed;
      return parsed;
    })().catch(error => { searchManifestState.promise = null; lastError = String(error && (error.message || error)); throw error; });
    return searchManifestState.promise;
  }

  async function loadSearchShard(shardId) {
    const id = Number(shardId), manifest = await loadSearchManifest();
    if (!Number.isInteger(id) || id < 1 || id > manifest.shardCount) fail('search shard ID noto‘g‘ri: ' + shardId);
    if (searchShardValues.has(id)) return searchShardValues.get(id);
    if (searchShardPromises.has(id)) return searchShardPromises.get(id);
    const row = manifest.shards[id - 1];
    const promise = (async () => {
      const response = await fetch(row.file, { cache: 'default', credentials: 'same-origin' });
      if (!response.ok) fail('search shard ' + id + ' HTTP ' + response.status);
      const buffer = await response.arrayBuffer();
      if (buffer.byteLength !== row.bytes) fail('search shard byte length mos emas: ' + id);
      await verifyDigest(buffer, row.sha256, 'vocabulary-search/shard-' + id);
      const parsed = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(buffer));
      if (parsed?.schemaVersion !== 1 || parsed.shardId !== id || parsed.startId !== row.startId || parsed.endId !== row.endId || parsed.wordCount !== row.recordCount || !Array.isArray(parsed.records) || parsed.records.length !== row.recordCount) fail('search shard schema/coverage xatosi: ' + id);
      parsed.records.forEach((item, index) => {
        if (!item || item.id !== row.startId + index || typeof item.word !== 'string' || !item.word.trim() || typeof item.complete !== 'boolean') fail('search record yaroqsiz: ' + (row.startId + index));
        for (const field of ['meaning_en','uzbek','example','part_of_speech']) if (typeof item[field] !== 'string') fail('search field turi yaroqsiz: ' + field);
      });
      searchShardValues.set(id, parsed.records);
      return parsed.records;
    })().catch(error => { lastError = String(error && (error.message || error)); throw error; }).finally(() => searchShardPromises.delete(id));
    searchShardPromises.set(id, promise);
    return promise;
  }

  async function loadSearchIndex(options = {}) {
    if (searchIndexRows) return searchIndexRows;
    if (searchIndexPromise) return searchIndexPromise;
    searchIndexPromise = (async () => {
      const manifest = await loadSearchManifest();
      await runPool(manifest.shards.map(row => row.id), MAX_CONCURRENCY, async id => {
        if (typeof options.onProgress === 'function') options.onProgress({ phase: 'search-index-loading', shardId: id, totalShards: manifest.shardCount });
        await loadSearchShard(id);
      });
      const rows = [];
      for (let id = 1; id <= manifest.shardCount; id += 1) {
        const shard = searchShardValues.get(id);
        if (!shard) fail('search index shard yetishmayapti: ' + id);
        rows.push(...shard);
      }
      if (rows.length !== manifest.recordCount || rows[0].id !== 1 || rows[rows.length - 1].id !== manifest.recordCount) fail('search index yakuniy ID yaxlitligi buzilgan.');
      searchIndexRows = rows;
      return rows;
    })().catch(error => { searchIndexPromise = null; throw error; });
    return searchIndexPromise;
  }

  function searchRecords(query, options = {}) {
    if (!searchIndexRows) fail('search index avval loadSearchIndex() bilan yuklanishi kerak.');
    const q = String(query || '').normalize('NFKC').toLocaleLowerCase().trim();
    const allowed = Array.isArray(options.ids) ? new Set(options.ids.map(Number)) : null;
    const completeOnly = options.complete === true;
    const matches = searchIndexRows.filter(row => (!allowed || allowed.has(row.id)) && (!completeOnly || row.complete) && (!q || [row.word,row.meaning_en,row.uzbek,row.example,row.part_of_speech].some(value => String(value || '').normalize('NFKC').toLocaleLowerCase().includes(q))));
    const offset = Math.max(0, Math.floor(Number(options.offset) || 0));
    const limit = Math.min(200, Math.max(1, Math.floor(Number(options.limit) || 30)));
    return { total: matches.length, offset, limit, ids: matches.slice(offset, offset + limit).map(row => row.id), metadata: matches.slice(offset, offset + limit).map(row => ({ ...row })) };
  }

  async function loadIds(ids) {
    if (!Array.isArray(ids)) fail('loadIds input array bo‘lishi kerak.');
    const manifest = await loadManifest();
    const unique = Array.from(new Set(ids.map(Number))).filter(id => Number.isInteger(id) && id >= 1 && id <= manifest.wordCount);
    const grouped = new Map();
    for (const id of unique) {
      const shardId = Math.floor((id - 1) / manifest.shardSize) + 1;
      if (!grouped.has(shardId)) grouped.set(shardId, []);
      grouped.get(shardId).push(id);
    }
    const shardIds = Array.from(grouped.keys()).sort((a,b)=>a-b);
    const loaded = new Map();
    await runPool(shardIds, MAX_CONCURRENCY, async shardId => {
      const records = await loadShard(shardId);
      const row = manifest.shards[shardId - 1];
      for (const id of grouped.get(shardId)) loaded.set(id, records[id - row.startId]);
    });
    return ids.map(Number).map(id => loaded.get(id) || null);
  }

  function releaseShards(keepIds = []) {
    if (allWords) return { retained: shardValues.size, released: 0, reason: 'all-words-already-loaded' };
    const keep = new Set(Array.from(keepIds, Number).filter(Number.isInteger).map(id => Math.floor((id - 1) / 1000) + 1));
    let released = 0;
    for (const id of Array.from(shardValues.keys())) if (!keep.has(id) && !shardPromises.has(id)) { shardValues.delete(id); released += 1; }
    loadedWordCount = Array.from(shardValues.values()).reduce((count, words) => count + words.length, 0);
    return { retained: shardValues.size, released, reason: 'selective-page-cache' };
  }

  async function loadAll(options) {
    if (allWords) return allWords;
    if (allPromise) return allPromise;
    const opts = options && typeof options === 'object' ? options : {};
    retainAllShards = true;
    allPromise = (async () => {
      const manifest = await loadManifest();
      const ids = manifest.shards.map(row => row.id);
      await runPool(ids, MAX_CONCURRENCY, async id => {
        if (opts.onProgress && typeof opts.onProgress === 'function') opts.onProgress(emitProgress('loading', id));
        await loadShard(id);
      });
      const combined = [];
      for (let id = 1; id <= manifest.shardCount; id += 1) {
        const words = shardValues.get(id);
        if (!words) fail('loadAll yakunida shard yetishmayapti: ' + id);
        combined.push(...words);
      }
      if (combined.length !== manifest.wordCount || combined[0].id !== 1 || combined[combined.length - 1].id !== manifest.wordCount) fail('to‘liq vocabulary yakuniy yaxlitlik tekshiruvidan o‘tmadi.');
      allWords = combined;
      emitProgress('complete');
      return allWords;
    })().catch(error => {
      allPromise = null;
      retainAllShards = false;
      lastError = String(error && (error.message || error));
      emitProgress('failed');
      throw error;
    });
    return allPromise;
  }

  async function loadRange(startId, endId) {
    const start = Number(startId), end = Number(endId);
    const manifest = await loadManifest();
    if (!Number.isInteger(start) || !Number.isInteger(end) || start < 1 || end < start || end > manifest.wordCount) fail('range yaroqsiz.');
    const firstShard = Math.floor((start - 1) / manifest.shardSize) + 1;
    const lastShard = Math.floor((end - 1) / manifest.shardSize) + 1;
    const ids = [];
    for (let id = firstShard; id <= lastShard; id += 1) ids.push(id);
    const loaded = await Promise.all(ids.map(loadShard));
    const combined = loaded.flat().filter(word => word.id >= start && word.id <= end);
    if (combined.length !== end - start + 1) fail('range load natijasi to‘liq emas.');
    return combined;
  }

  async function getWordById(id) {
    const wordId = Number(id);
    const manifest = await loadManifest();
    if (!Number.isInteger(wordId) || wordId < 1 || wordId > manifest.wordCount) return null;
    const shardId = Math.floor((wordId - 1) / manifest.shardSize) + 1;
    const words = await loadShard(shardId);
    return words[wordId - manifest.shards[shardId - 1].startId] || null;
  }

  function getStatus() {
    return Object.freeze({
      version: VERSION,
      manifestLoaded: !!manifestState.value,
      manifestDigest: manifestState.digest,
      totalWords: manifestState.value ? manifestState.value.wordCount : EXPECTED_WORDS || 19000,
      totalShards: manifestState.value ? manifestState.value.shardCount : 0,
      loadedShards: shardValues.size,
      loadedWords: loadedWordCount,
      allLoaded: !!allWords,
      pendingShards: shardPromises.size,
      searchManifestLoaded: !!searchManifestState.value,
      searchManifestDigest: searchManifestState.digest,
      searchIndexLoaded: !!searchIndexRows,
      searchIndexRecords: searchIndexRows?.length || 0,
      searchShardsLoaded: searchShardValues.size,
      lastError
    });
  }

  function init() {
    if (!EXPECTED_WORDS || EXPECTED_WORDS !== 19000) fail('contract vocabulary count noto‘g‘ri.');
    if (!EXPECTED_MANIFEST_SHA) fail('contract manifest SHA-256 yo‘q.');
    if (!/^[0-9a-f]{64}$/.test(EXPECTED_SEARCH_MANIFEST_SHA || '')) fail('contract search manifest SHA-256 yo‘q.');
    return Object.freeze({ ready: true, version: VERSION, strategy: 'on-demand-json-shards', wordCount: EXPECTED_WORDS, maxConcurrency: MAX_CONCURRENCY, manifestLoaded: false });
  }

  global.IELTSBoostVocabularyShardLoader = Object.freeze({
    version: VERSION,
    init,
    loadManifest,
    loadShard,
    loadRange,
    loadAll,
    loadSearchManifest,
    loadSearchShard,
    loadSearchIndex,
    searchRecords,
    loadIds,
    releaseShards,
    getWordById,
    getStatus
  });
})(window, document);
