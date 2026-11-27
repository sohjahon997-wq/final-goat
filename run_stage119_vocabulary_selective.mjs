import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { webcrypto } from 'node:crypto';

const ROOT = path.resolve(import.meta.dirname, '..');
const contractSource = fs.readFileSync(path.join(ROOT, 'assets/js/core/contract.js'), 'utf8');
const loaderSource = fs.readFileSync(path.join(ROOT, 'assets/js/core/vocabulary-shard-loader.js'), 'utf8');
const ctx = { window: {} };
vm.runInNewContext(contractSource, ctx);
const window = {
  IELTSBoostContract: ctx.window.IELTSBoostContract,
  crypto: webcrypto,
  isSecureContext: true,
  CustomEvent: class CustomEvent { constructor(type, options) { this.type = type; this.detail = options?.detail; } },
  dispatchEvent() {}
};
const calls = new Map();
let active = 0, maxActive = 0;
const fetch = async (url) => {
  const key = String(url).replace(/^\.\//, '');
  calls.set(key, (calls.get(key) || 0) + 1);
  if (key.includes('/shard-')) { active += 1; maxActive = Math.max(maxActive, active); }
  try {
    const file = path.join(ROOT, key);
    const bytes = fs.readFileSync(file);
    await new Promise(resolve => setTimeout(resolve, 1));
    return { ok: true, status: 200, arrayBuffer: async () => Uint8Array.from(bytes).buffer };
  } finally { if (key.includes('/shard-')) active -= 1; }
};
vm.runInNewContext(loaderSource, { window, document: {}, fetch, TextDecoder, Uint8Array, Array, Map, Set, Promise, Object, Number, String, Math, Error });
const api = window.IELTSBoostVocabularyShardLoader;
assert.equal(typeof api.loadSearchIndex, 'function', 'Stage119 search API must be exported publicly');
assert.equal(typeof api.loadIds, 'function');
const checks = [];
async function check(name, fn) { await fn(); checks.push(name); console.log('PASS', name); }

await check('Metadata search index loads without any full vocabulary shard', async () => {
  const rows = await api.loadSearchIndex();
  assert.equal(rows.length, 19000);
  assert.equal(api.getStatus().loadedWords, 0);
  assert.equal(api.getStatus().allLoaded, false);
  assert.equal(api.getStatus().searchIndexRecords, 19000);
  assert.equal(api.getStatus().searchManifestDigest, 'verified');
  assert.equal([...calls.keys()].filter(key => /^data\/vocabulary\/shard-/.test(key)).length, 0);
});
await check('Search filtering and pagination return metadata IDs only', async () => {
  const result = api.searchRecords('abandon', { offset: 0, limit: 24 });
  assert.ok(result.total > 0);
  assert.ok(result.ids.length <= 24);
  assert.ok(result.metadata.every(row => row.word.toLowerCase().includes('abandon') || row.meaning_en.toLowerCase().includes('abandon') || row.uzbek.toLowerCase().includes('abandon') || row.example.toLowerCase().includes('abandon') || row.part_of_speech.toLowerCase().includes('abandon')));
  assert.equal(api.getStatus().loadedWords, 0);
});
await check('A visible page loads only required full-record shards and keeps original IDs', async () => {
  const result = api.searchRecords('', { offset: 0, limit: 24 });
  assert.deepEqual(Array.from(result.ids), Array.from({ length: 24 }, (_, i) => i + 1));
  const rows = await api.loadIds(result.ids);
  assert.equal(rows.length, 24);
  assert.deepEqual(Array.from(rows, row => row.id), Array.from({ length: 24 }, (_, i) => i + 1));
  assert.ok(api.getStatus().loadedWords <= 1000);
  assert.equal(api.getStatus().allLoaded, false);
  assert.ok(api.getStatus().loadedShards <= 1);
});
await check('Releasing the visible page clears the full records from memory', async () => {
  const result = api.searchRecords('', { offset: 0, limit: 24 });
  const released = api.releaseShards([]);
  assert.equal(released.retained, 0);
  assert.equal(api.getStatus().loadedWords, 0);
});
await check('A cross-shard page loads only its required shard and concurrency stays bounded', async () => {
  const rows = await api.loadIds([1001, 1002, 1003]);
  assert.deepEqual(rows.map(row => row.id), [1001, 1002, 1003]);
  assert.equal(api.getStatus().loadedShards, 1);
  assert.ok(maxActive <= 3);
  api.releaseShards([]);
});
console.log(`Stage119 selective vocabulary tests: ${checks.length}/${checks.length} PASS`);
