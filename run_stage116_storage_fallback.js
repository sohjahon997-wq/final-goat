'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const source = fs.readFileSync(path.join(__dirname, '../assets/js/stages/stage95-storage.js'), 'utf8');

function loadContext({ storageMode }) {
  const store = new Map();
  const document = { addEventListener() {}, querySelector() { return null; } };
  const context = { document, console, navigator: {}, indexedDB: undefined, URL, Blob, setTimeout, clearTimeout };
  context.window = context;
  if (storageMode === 'throws') {
    Object.defineProperty(context, 'localStorage', { configurable: true, get() { throw new Error('Storage access denied'); } });
  } else if (storageMode === 'works' || storageMode === 'remove-throws') {
    context.localStorage = {
      getItem(key) { return store.has(key) ? store.get(key) : null; },
      setItem(key, value) { store.set(String(key), String(value)); },
      removeItem(key) { if (storageMode === 'remove-throws') throw new Error('Removal blocked'); store.delete(String(key)); }
    };
  } else {
    context.localStorage = null;
  }
  vm.runInNewContext(source, context, { filename: 'stage95-storage.js' });
  return { context, store, api: context.IELTSBoostStage95Storage };
}

(async () => {
  // IndexedDB unavailable, localStorage blocked: usable in-memory session with explicit warning.
  const memory = loadContext({ storageMode: 'throws' });
  const status = await memory.api.init();
  assert.equal(status.ready, true);
  assert.equal(status.mode, 'memory-only');
  assert.equal(status.sessionOnly, true);
  assert.equal(status.durable, false);
  assert.equal(memory.api.setItem('session-test', 'kept-in-tab'), true);
  assert.equal(memory.api.getItem('session-test'), 'kept-in-tab');
  assert.match(memory.api.getStatus().lastError, /IndexedDB|Storage access denied/);
  assert.match(memory.context.IELTSBoostStage95StorageMarkup(), /faqat shu tab/);
  assert.match(memory.context.IELTSBoostStage95StorageMarkup(), /disabled/);
  await assert.rejects(memory.api.exportRecoverySnapshot(), /faqat joriy tab sessiyasida/);
  assert.equal(memory.api.removeItem('session-test'), true);
  assert.equal(memory.api.getItem('session-test'), null);

  // IndexedDB unavailable, localStorage available: the established durable fallback still works.
  const local = loadContext({ storageMode: 'works' });
  local.store.set('ielts-boost-rebuilt-1.0', JSON.stringify({ progress: 7 }));
  const localStatus = await local.api.init();
  assert.equal(localStatus.mode, 'localstorage-fallback');
  assert.equal(localStatus.durable, true);
  local.api.setItem('fallback-test', 'persistent-shadow');
  assert.equal(local.store.get('fallback-test'), 'persistent-shadow');
  assert.equal(local.api.getItem('fallback-test'), 'persistent-shadow');
  const exported = await local.api.exportRecoverySnapshot();
  assert.equal(exported.storageMode, 'localstorage-fallback');
  assert.equal(exported.database, null);
  assert.equal(exported.records.some(row => row.key === 'ielts-boost-rebuilt-1.0'), true);
  const restored = await local.api.restoreToCompatibilityStorage();
  assert.ok(restored.warning.includes('active durable fallback'));
  assert.equal(local.api.removeItem('fallback-test'), true);
  assert.equal(local.store.has('fallback-test'), false);

  const blockedDelete = loadContext({ storageMode: 'remove-throws' });
  await blockedDelete.api.init();
  blockedDelete.api.setItem('blocked-delete', 'old');
  assert.equal(blockedDelete.api.removeItem('blocked-delete'), true);
  assert.equal(blockedDelete.api.getStatus().mode, 'memory-only');
  assert.match(blockedDelete.api.getStatus().lastError, /o‘chirish ham muvaffaqiyatsiz/);

  console.log('Stage 116 storage fallback: 25/25 assertions PASS');
})().catch(error => { console.error(error); process.exitCode = 1; });
