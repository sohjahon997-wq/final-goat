/* IELTS Boost Stage 95 · IndexedDB-first learner state storage
 * Synchronous compatibility facade backed by an async IndexedDB record store.
 * Legacy keys are migrated read-back-first; localStorage remains a write shadow until IDB commit.
 * No network sync. Existing media databases are left untouched.
 */
(function (global, document) {
  'use strict';
  const VERSION = '95.0.0-indexeddb-storage';
  const DB_NAME = 'IELTSBoostState';
  const DB_VERSION = 1;
  const STORES = Object.freeze({ records: 'records', meta: 'meta', rollback: 'rollback' });
  const APP_KEYS = Object.freeze([
    'ielts-boost-rebuilt-1.0',
    'ielts-boost-state-v1',
    'IELTSBoost_PlanA_Stage4050_v1',
    'IELTSBoost_Stage58_Fallback_v1'
  ]);
  const cache = new Map();
  const generations = new Map();
  const pending = new Map();
  let dbPromise = null;
  let db = null;
  let initialized = false;
  let mode = 'not-initialized';
  let lastError = '';
  let migratedKeys = 0;
  let persistenceGranted = false;
  let lastEstimate = null;
  let nativeStorage = null;

  const now = () => new Date().toISOString();
  const safeLocalGet = key => { try { return nativeStorage?.getItem(key) ?? null; } catch (_) { return null; } };
  const safeLocalSet = (key, value) => { if (!nativeStorage) return false; try { nativeStorage.setItem(key, String(value)); return true; } catch (_) { return false; } };
  const safeLocalRemove = key => { if (!nativeStorage) return false; try { nativeStorage.removeItem(key); return true; } catch (_) { return false; } };

  function openDatabase() {
    if (dbPromise) return dbPromise;
    dbPromise = new Promise((resolve, reject) => {
      if (!global.indexedDB) return reject(new Error('IndexedDB bu brauzerda mavjud emas.'));
      let request;
      try { request = global.indexedDB.open(DB_NAME, DB_VERSION); }
      catch (error) { reject(error); return; }
      request.onupgradeneeded = () => {
        const target = request.result;
        if (!target.objectStoreNames.contains(STORES.records)) target.createObjectStore(STORES.records, { keyPath: 'key' });
        if (!target.objectStoreNames.contains(STORES.meta)) target.createObjectStore(STORES.meta, { keyPath: 'id' });
        if (!target.objectStoreNames.contains(STORES.rollback)) target.createObjectStore(STORES.rollback, { keyPath: 'id' });
      };
      request.onsuccess = () => {
        db = request.result;
        db.onversionchange = () => { try { db.close(); } catch (_) {} db = null; dbPromise = null; };
        resolve(db);
      };
      request.onerror = () => reject(request.error || new Error('IndexedDB ochilmadi.'));
      request.onblocked = () => reject(new Error('IndexedDB boshqa tabda band. Boshqa IELTS Boost oynalarini yoping va qayta yuklang.'));
    }).catch(error => { dbPromise = null; throw error; });
    return dbPromise;
  }

  function requestValue(request) {
    return new Promise((resolve, reject) => {
      request.onsuccess = () => resolve(request.result ?? null);
      request.onerror = () => reject(request.error || new Error('IndexedDB request failed.'));
    });
  }

  async function readRecord(key) {
    const handle = await openDatabase();
    return new Promise((resolve, reject) => {
      const tx = handle.transaction(STORES.records, 'readonly');
      const request = tx.objectStore(STORES.records).get(key);
      let result = null;
      request.onsuccess = () => { result = request.result || null; };
      request.onerror = () => reject(request.error || new Error('IndexedDB yozuvi o‘qilmadi.'));
      tx.oncomplete = () => resolve(result);
      tx.onerror = () => reject(tx.error || new Error('IndexedDB read transaction failed.'));
      tx.onabort = () => reject(tx.error || new Error('IndexedDB read transaction aborted.'));
    });
  }

  async function writeRecordsAtomic(rows, backup) {
    const handle = await openDatabase();
    return new Promise((resolve, reject) => {
      const stores = [STORES.records, STORES.meta, STORES.rollback];
      const tx = handle.transaction(stores, 'readwrite');
      const records = tx.objectStore(STORES.records);
      for (const row of rows) records.put(row);
      if (backup) tx.objectStore(STORES.rollback).put(backup);
      tx.objectStore(STORES.meta).put({ id: 'stage95-migration', version: 1, updatedAt: now(), keys: rows.map(x => x.key) });
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => reject(tx.error || new Error('IndexedDB migration transaction failed.'));
      tx.onabort = () => reject(tx.error || new Error('IndexedDB migration transaction aborted.'));
    });
  }

  async function commitRecord(key, value, deleted, generation) {
    const previous = pending.get(key) || Promise.resolve();
    const work = previous.catch(() => {}).then(async () => {
      const handle = await openDatabase();
      await new Promise((resolve, reject) => {
        const tx = handle.transaction(STORES.records, 'readwrite');
        tx.objectStore(STORES.records).put({ key, value: deleted ? null : value, deleted: !!deleted, updatedAt: now(), schemaVersion: 1 });
        tx.oncomplete = resolve;
        tx.onerror = () => reject(tx.error || new Error('Progress IndexedDB’ga yozilmadi.'));
        tx.onabort = () => reject(tx.error || new Error('Progress yozish bekor qilindi.'));
      });
      const check = await readRecord(key);
      if (!check || !!check.deleted !== !!deleted || (!deleted && check.value !== value)) throw new Error('IndexedDB read-back integrity tekshiruvi mos kelmadi.');
      if (generations.get(key) === generation) {
        const shadowRemoved = safeLocalRemove(key);
        if (deleted && !shadowRemoved) lastError = 'IndexedDB o‘chirish yozuvi tasdiqlandi, lekin eski localStorage compatibility nusxasini tozalash bloklandi. IndexedDB tombstone faol ilovada eski progressni yashiradi; browser storage ruxsatini tiklab qayta tekshiring.';
      }
      return true;
    });
    pending.set(key, work);
    try { return await work; }
    catch (error) {
      lastError = String(error?.message || error);
      // A failed write can be mirrored to localStorage. A failed delete cannot be
      // mirrored as the string "null": that would resurrect a stale value later.
      if (deleted) {
        mode = 'memory-only';
        lastError += ' · O‘chirish doimiy saqlanmadi; eski yozuv storage tiklanganda qaytishi mumkin.';
      } else {
        mode = safeLocalSet(key, value) ? 'degraded-local-shadow' : 'memory-only';
        if (mode === 'memory-only') lastError += ' · Progress faqat joriy tab sessiyasida saqlanadi.';
      }
      throw error;
    }
    finally { if (pending.get(key) === work) pending.delete(key); }
  }

  async function migrate() {
    const handle = await openDatabase();
    const localRows = APP_KEYS.map(key => ({ key, value: safeLocalGet(key) })).filter(row => row.value !== null);
    const idbRows = await Promise.all(APP_KEYS.map(key => readRecord(key)));
    const chosen = new Map();
    let changed = false;
    for (let i = 0; i < APP_KEYS.length; i++) {
      const key = APP_KEYS[i], local = safeLocalGet(key), record = idbRows[i];
      if (local !== null && !record?.deleted) {
        // An ordinary local shadow may be newer than an uncommitted/older IDB value.
        // A verified IDB tombstone is different: it is the durable delete decision and
        // must win over a stale compatibility shadow that the browser refused to remove.
        if (!record || record.value !== local) changed = true;
        chosen.set(key, { key, value: local, deleted: false, updatedAt: now(), schemaVersion: 1 });
      } else if (record) {
        if (local !== null && record.deleted) changed = true;
        chosen.set(key, record);
      }
    }
    const rows = [...chosen.values()];
    const backup = localRows.length ? {
      id: 'stage95-pre-migration-v1', createdAt: now(), keys: localRows,
      note: 'Verified localStorage source snapshot, retained inside IndexedDB rollback store.'
    } : null;
    if (changed || backup) await writeRecordsAtomic(rows, backup);
    // Verify every copied value before removing any localStorage source key.
    for (const [key, expected] of chosen.entries()) {
      const actual = await readRecord(key);
      if (!actual || !!actual.deleted !== !!expected.deleted || (!expected.deleted && actual.value !== expected.value)) {
        throw new Error('Migration read-back mismatch: ' + key + '. Source localStorage retained.');
      }
    }
    for (const [key, row] of chosen.entries()) {
      cache.set(key, row.deleted ? null : row.value);
      if (safeLocalGet(key) !== null && !safeLocalRemove(key) && row.deleted) {
        lastError = 'IndexedDB tombstone eski progressni faol ilovada yashirdi, lekin stale localStorage nusxasini tozalash bloklandi.';
      }
      migratedKeys++;
    }
    mode = 'indexeddb-first';
    return { migratedKeys, localSourceKeys: localRows.length, indexedDbRecords: rows.length };
  }

  async function init() {
    if (initialized) return getStatus();
    try { nativeStorage = global.localStorage; } catch (_) { nativeStorage = null; }
    try {
      await migrate();
      initialized = true;
      try {
        if (global.navigator?.storage?.persist) persistenceGranted = await global.navigator.storage.persist();
        else if (global.navigator?.storage?.persisted) persistenceGranted = await global.navigator.storage.persisted();
      } catch (_) { persistenceGranted = false; }
      await estimateStorage();
      return getStatus();
    } catch (error) {
      lastError = String(error?.message || error);
      mode = nativeStorage ? 'localstorage-fallback' : 'memory-only';
      // Keep source values intact. If neither durable store is usable, continue only in
      // an explicitly session-only cache; never claim that progress is persistent.
      for (const key of APP_KEYS) cache.set(key, safeLocalGet(key));
      initialized = true;
      return getStatus();
    }
  }

  function getItem(key) {
    key = String(key);
    if (cache.has(key)) return cache.get(key);
    return mode === 'memory-only' ? null : safeLocalGet(key);
  }

  function setItem(key, value) {
    key = String(key); value = String(value);
    cache.set(key, value);
    // In memory-only mode the current tab remains usable, but no persistence is promised.
    if (mode === 'memory-only') return true;
    // A temporary synchronous shadow closes the tab-crash window until IDB commit + read-back.
    const shadowSaved = safeLocalSet(key, value);
    if (mode === 'localstorage-fallback' || !dbPromise) {
      if (!shadowSaved) {
        mode = 'memory-only';
        lastError = 'IndexedDB va localStorage yozuvi mavjud emas; yangi progress faqat shu tab sessiyasida saqlanadi.';
        return true;
      }
      return true;
    }
    const generation = (generations.get(key) || 0) + 1;
    generations.set(key, generation);
    commitRecord(key, value, false, generation).catch(() => {});
    return true;
  }

  function removeItem(key) {
    key = String(key);
    cache.set(key, null);
    if (mode === 'memory-only') return true;
    // Clear the compatibility shadow immediately. If IndexedDB deletion then fails,
    // the status degrades to session-only rather than pretending the delete is durable.
    const shadowRemoved = safeLocalRemove(key);
    if (mode === 'localstorage-fallback' || !dbPromise) {
      if (!shadowRemoved) {
        mode = 'memory-only';
        lastError = 'IndexedDB o‘chiq va localStorage’dan yozuvni o‘chirish ham muvaffaqiyatsiz; o‘zgarish faqat joriy tab xotirasida.';
      }
      return true;
    }
    const generation = (generations.get(key) || 0) + 1;
    generations.set(key, generation);
    commitRecord(key, null, true, generation).catch(() => {});
    return true;
  }

  function clear() { for (const key of APP_KEYS) removeItem(key); }

  async function flush() { await Promise.all([...pending.values()].map(p => p.catch(error => { throw error; }))); return true; }

  async function estimateStorage() {
    try {
      const estimate = await global.navigator?.storage?.estimate?.();
      if (!estimate) return null;
      lastEstimate = { usage: Number(estimate.usage || 0), quota: Number(estimate.quota || 0), usageDetails: estimate.usageDetails || null };
      return lastEstimate;
    } catch (_) { return null; }
  }

  async function requestPersistence() {
    if (!global.navigator?.storage?.persist) return { supported: false, granted: false };
    try { persistenceGranted = !!(await global.navigator.storage.persist()); }
    catch (_) { persistenceGranted = false; }
    return { supported: true, granted: persistenceGranted };
  }

  async function checkQuota(incomingBytes = 0, threshold = 0.92) {
    const estimate = await estimateStorage();
    if (!estimate?.quota) return { supported: false, ok: true, estimate };
    const projected = estimate.usage + Math.max(0, Number(incomingBytes) || 0);
    return { supported: true, ok: projected <= estimate.quota * threshold, projected, estimate, threshold };
  }

  async function readPreMigrationSnapshot() {
    const handle = await openDatabase();
    return new Promise((resolve, reject) => {
      const tx = handle.transaction(STORES.rollback, 'readonly');
      const request = tx.objectStore(STORES.rollback).get('stage95-pre-migration-v1');
      let result = null;
      request.onsuccess = () => { result = request.result || null; };
      request.onerror = () => reject(request.error || new Error('Pre-migration rollback record o‘qilmadi.'));
      tx.oncomplete = () => resolve(result);
      tx.onerror = () => reject(tx.error || new Error('Rollback read transaction failed.'));
      tx.onabort = () => reject(tx.error || new Error('Rollback read transaction aborted.'));
    });
  }

  async function exportRecoverySnapshot() {
    if (mode === 'memory-only') throw new Error('Recovery export mavjud emas: progress faqat joriy tab sessiyasida. Durable storage tiklangach backup yarating.');
    await flush();
    const rows = [];
    if (mode === 'localstorage-fallback' || mode === 'degraded-local-shadow') {
      for (const key of APP_KEYS) {
        const value = cache.has(key) ? cache.get(key) : safeLocalGet(key);
        if (value !== null && value !== undefined) rows.push({ key, value, updatedAt: '' });
      }
    } else {
      for (const key of APP_KEYS) {
        const row = await readRecord(key);
        if (row && !row.deleted) rows.push({ key, value: row.value, updatedAt: row.updatedAt || '' });
      }
    }
    const previous = mode === 'localstorage-fallback' || mode === 'degraded-local-shadow' ? null : await readPreMigrationSnapshot();
    const preMigrationSnapshot = previous ? {
      createdAt: previous.createdAt || '',
      note: previous.note || 'Verified pre-migration compatibility snapshot',
      keys: (previous.keys || []).map(row => ({ key: row.key, value: row.value }))
    } : null;
    return { format: 'IELTSBoost.Stage95.StorageRecovery', schemaVersion: 1, createdAt: now(), database: mode === 'localstorage-fallback' || mode === 'degraded-local-shadow' ? null : DB_NAME, storageMode: mode, records: rows, preMigrationSnapshot };
  }

  async function restoreToCompatibilityStorage() {
    if (mode === 'memory-only') throw new Error('Restore mavjud emas: durable storage ishlamayapti. Avval browser storage ruxsatlarini tekshiring.');
    await flush();
    const rows = await exportRecoverySnapshot();
    const restored = [];
    if (mode === 'localstorage-fallback' || mode === 'degraded-local-shadow') {
      for (const key of APP_KEYS) {
        const value = cache.has(key) ? cache.get(key) : safeLocalGet(key);
        if (value == null) { safeLocalRemove(key); continue; }
        if (!safeLocalSet(key, value)) throw new Error('LocalStorage recovery write failed: ' + key);
        restored.push(key);
      }
      return { restoredKeys: restored, warning: 'LocalStorage is the active durable fallback. No application progress was deleted.' };
    }
    for (const row of rows.records) {
      if (!safeLocalSet(row.key, row.value)) throw new Error('LocalStorage recovery write failed: ' + row.key);
      restored.push(row.key);
    }
    return { restoredKeys: restored, warning: 'IndexedDB records were retained. No application progress was deleted.' };
  }

  function getStatus() {
    let appKeyCount = 0;
    for (const key of APP_KEYS) if (cache.get(key) != null) appKeyCount++;
    return {
      version: VERSION, database: DB_NAME, mode, ready: initialized,
      durable: mode === 'indexeddb-first' || mode === 'localstorage-fallback' || mode === 'degraded-local-shadow',
      sessionOnly: mode === 'memory-only',
      migratedKeys, appKeyCount, pendingWrites: pending.size,
      persistenceGranted, persistenceSupported: !!global.navigator?.storage?.persist,
      quotaSupported: !!global.navigator?.storage?.estimate,
      estimate: lastEstimate, quotaRatio: lastEstimate?.quota ? lastEstimate.usage / lastEstimate.quota : null,
      storageAtRisk: !!(lastEstimate?.quota && lastEstimate.usage / lastEstimate.quota >= 0.92), lastError,
      keys: APP_KEYS.slice()
    };
  }

  const api = Object.freeze({
    version: VERSION, database: DB_NAME, appKeys: APP_KEYS,
    init, getItem, setItem, removeItem, clear, flush,
    estimateStorage, requestPersistence, checkQuota,
    exportRecoverySnapshot, restoreToCompatibilityStorage, getStatus
  });
  global.IELTSBoostStage95Storage = api;

  function renderStatus() {
    const status = getStatus();
    const size = status.estimate?.usage != null ? `${(status.estimate.usage / 1048576).toFixed(1)} MB / ${status.estimate.quota ? (status.estimate.quota / 1048576).toFixed(0) + ' MB' : '—'}` : 'Brauzer estimate bermadi';
    const modeLabel = status.mode === 'indexeddb-first' ? 'IndexedDB · active' : status.mode === 'localstorage-fallback' ? 'LocalStorage fallback · tekshiruv kerak' : status.mode === 'memory-only' ? 'Session-only · doimiy saqlanmaydi' : status.mode;
    const tone = status.mode === 'indexeddb-first' && !status.storageAtRisk ? 'good' : 'warn';
    const durabilityNote = status.sessionOnly ? 'IndexedDB va localStorage ishlamayapti. Yangi progress faqat shu tab ochiq turgan vaqt davomida saqlanadi; tab yopilsa yo‘qolishi mumkin. Platformadan chiqishdan oldin backup imkoniyati tiklanganini tekshir.' : status.mode === 'localstorage-fallback' ? 'IndexedDB ishlamadi. Progress localStorage’da saqlanadi; muntazam backup tavsiya etiladi.' : 'Progress shu qurilmada saqlanadi. Browser storage o‘chirilishi yoki quota cheklovi xavfi uchun backupni muntazam eksport qil.';
    const quotaLabel = status.storageAtRisk ? ' · quota near limit' : ''; 
    return `<section class="card s95-storage-card" style="margin-top:14px"><div class="between"><div><h2>Stage 95 · IndexedDB-first storage</h2><p class="muted small">Progress, drafts, FSRS, Error Log va Speaking metadata qurilmaning mavjud storage mexanizmida lokal saqlanadi. Serverga avtomatik yuborilmaydi.</p></div><span class="pill ${tone}">${modeLabel}${quotaLabel}</span></div><div class="grid three"><div><small>Progress records</small><b>${status.appKeyCount} / ${APP_KEYS.length}</b></div><div><small>Pending writes</small><b>${status.pendingWrites}</b></div><div><small>Storage usage / quota</small><b>${size}</b></div></div><p class="muted tiny">${durabilityNote} Persistent storage: ${status.persistenceGranted ? 'Granted' : status.persistenceSupported ? 'Not granted / unavailable' : 'API not supported'}.</p><div class="row"><button class="btn small outline" type="button" data-s95-refresh>Refresh storage status</button><button class="btn small outline" type="button" data-s95-persist ${status.sessionOnly ? 'disabled' : ''}>Request persistent storage</button><button class="btn small outline" type="button" data-s95-export ${status.sessionOnly ? 'disabled' : ''}>Export recovery JSON</button><button class="btn small outline" type="button" data-s95-restore-shadow ${status.sessionOnly ? 'disabled' : ''}>Restore compatibility copy</button></div><p class="muted tiny" data-s95-status role="status" aria-live="polite">${status.lastError ? 'Last warning: ' + status.lastError.replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])) : 'Automatic migration verified; latest writes are mirrored until IndexedDB confirms them.'}</p></section>`;
  }

  global.IELTSBoostStage95StorageMarkup = renderStatus;
  document.addEventListener('click', async event => {
    const button = event.target?.closest?.('[data-s95-refresh],[data-s95-persist],[data-s95-export],[data-s95-restore-shadow]');
    if (!button) return;
    const statusNode = document.querySelector('[data-s95-status]');
    try {
      if (button.matches('[data-s95-refresh]')) { await flush(); await estimateStorage(); if (statusNode) statusNode.textContent = 'Storage status yangilandi.'; }
      else if (button.matches('[data-s95-persist]')) { const result = await requestPersistence(); if (statusNode) statusNode.textContent = result.granted ? 'Persistent storage granted.' : result.supported ? 'Brauzer persistent storage so‘rovini bermadi. Backupni muntazam saqlang.' : 'Bu brauzer persist() API’ni qo‘llab-quvvatlamaydi.'; }
      else if (button.matches('[data-s95-export]')) {
        const snapshot = await exportRecoverySnapshot();
        const blob = new Blob([JSON.stringify(snapshot, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob), link = document.createElement('a');
        link.href = url; link.download = `IELTS_Boost_Stage95_Recovery_${new Date().toISOString().replace(/[:.]/g, '-')}.json`;
        document.body.appendChild(link); link.click(); link.remove(); setTimeout(() => URL.revokeObjectURL(url), 30000);
        if (statusNode) statusNode.textContent = `Recovery snapshot eksport qilindi · ${snapshot.records.length} current key · ${snapshot.preMigrationSnapshot?.keys?.length || 0} pre-migration key.`;
      }
      else if (button.matches('[data-s95-restore-shadow]')) {
        const result = await restoreToCompatibilityStorage();
        if (statusNode) statusNode.textContent = `${result.restoredKeys.length} ta compatibility copy tiklandi. IndexedDB ma’lumotlari o‘chirilmagan.`;
      }
    } catch (error) { if (statusNode) statusNode.textContent = `Storage amali bajarilmadi: ${error.message || error}`; }
  }, true);
})(window, document);
