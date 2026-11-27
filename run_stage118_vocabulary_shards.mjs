import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { webcrypto } from 'node:crypto';

const ROOT = path.resolve(import.meta.dirname, '..');
const original = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/vocabulary-index.json'), 'utf8'));
const contractSource = fs.readFileSync(path.join(ROOT, 'assets/js/core/contract.js'), 'utf8');
const loaderSource = fs.readFileSync(path.join(ROOT, 'assets/js/core/vocabulary-shard-loader.js'), 'utf8');
const contractContext = { window: {} };
vm.runInNewContext(contractSource, contractContext);
const contract = contractContext.window.IELTSBoostContract;

function toArrayBuffer(buffer) {
  const copy = Uint8Array.from(buffer);
  return copy.buffer;
}

function makeEnvironment({ corruptShard = null, delayMs = 0 } = {}) {
  let active = 0;
  let maxActive = 0;
  const calls = new Map();
  const window = {
    IELTSBoostContract: contract,
    crypto: webcrypto,
    isSecureContext: true,
    CustomEvent: class CustomEvent { constructor(type, options) { this.type = type; this.detail = options?.detail; } },
    dispatchEvent() {}
  };
  const document = {};
  const fetch = async (url) => {
    const key = String(url).replace(/^\.\//, '');
    calls.set(key, (calls.get(key) || 0) + 1);
    if (key.startsWith('data/vocabulary/shard-')) {
      active += 1;
      maxActive = Math.max(maxActive, active);
    }
    try {
      if (delayMs) await new Promise(resolve => setTimeout(resolve, delayMs));
      let filePath;
      if (key === 'data/vocabulary/manifest.json') filePath = path.join(ROOT, key);
      else if (/^data\/vocabulary\/shard-\d{2}\.json$/.test(key)) filePath = path.join(ROOT, key);
      else throw new Error('Unexpected fetch path: ' + key);
      let bytes = fs.readFileSync(filePath);
      if (corruptShard && key.endsWith(corruptShard)) bytes = Buffer.concat([bytes, Buffer.from(' ') ]);
      return { ok: true, status: 200, arrayBuffer: async () => toArrayBuffer(bytes) };
    } finally {
      if (key.startsWith('data/vocabulary/shard-')) active -= 1;
    }
  };
  vm.runInNewContext(loaderSource, { window, document, fetch, TextDecoder, Uint8Array, Array, Map, Set, Promise, Object, Number, String, Math, Error });
  return { api: window.IELTSBoostVocabularyShardLoader, calls, get maxActive() { return maxActive; } };
}

const checks = [];
const check = async (name, fn) => { await fn(); checks.push(name); console.log('PASS', name); };

const env = makeEnvironment({ delayMs: 2 });
const api = env.api;
assert.equal(api.version, '118.0.0-vocabulary-shards');
assert.equal(api.init().ready, true);
assert.equal(api.getStatus().manifestLoaded, false);

await check('Manifest remains lazy until a vocabulary operation is requested', async () => {
  assert.equal(api.getStatus().manifestLoaded, false);
  assert.equal(env.calls.size, 0);
  await api.loadManifest();
  assert.equal(api.getStatus().manifestLoaded, true);
  assert.equal(api.getStatus().manifestDigest, 'verified');
  assert.equal(env.calls.get('data/vocabulary/manifest.json'), 1);
});

await check('Concurrent requests for the same shard are deduplicated', async () => {
  const before = env.calls.get('data/vocabulary/shard-02.json') || 0;
  const [a, b] = await Promise.all([api.loadShard(2), api.loadShard(2)]);
  assert.equal(a, b);
  assert.equal(a.length, 1000);
  assert.equal(env.calls.get('data/vocabulary/shard-02.json') - before, 1);
});

await check('Single-word and cross-shard range retrieval preserve canonical IDs', async () => {
  const word1000 = await api.getWordById(1000);
  const word1001 = await api.getWordById(1001);
  const range = await api.loadRange(990, 1010);
  assert.equal(word1000.id, 1000);
  assert.equal(word1001.id, 1001);
  assert.equal(range.length, 21);
  assert.deepEqual(range.map(x => x.id), Array.from({ length: 21 }, (_, i) => 990 + i));
});

await check('Full 19K load uses no more than three simultaneous shard requests and never fetches the monolith', async () => {
  const words = await api.loadAll();
  assert.equal(words.length, 19000);
  assert.equal(words[0].id, 1);
  assert.equal(words[18999].id, 19000);
  assert.equal(new Set(words.map(x => x.id)).size, 19000);
  assert.equal(JSON.stringify(words[0]), JSON.stringify(original.words[0]));
  assert.equal(JSON.stringify(words[18999]), JSON.stringify(original.words[18999]));
  assert(env.maxActive <= 3, `max active requests=${env.maxActive}`);
  assert([...env.calls.keys()].every(x => !x.endsWith('vocabulary-index.json')));
  assert.equal(api.getStatus().loadedWords, 19000);
  assert.equal(api.getStatus().allLoaded, true);
});

await check('Manifest and all shards match the pinned source fingerprint and exact record data', async () => {
  const all = await api.loadAll();
  assert.equal(all.length, contract.requiredCurriculum.vocabularyIndex);
  assert.equal(api.getStatus().totalShards, 19);
  assert.equal(env.calls.get('data/vocabulary/shard-01.json'), 1);
  assert.equal(env.calls.get('data/vocabulary/shard-19.json'), 1);
  for (const id of [1, 672, 9000, 18999, 19000]) assert.equal(JSON.stringify(all[id - 1]), JSON.stringify(original.words[id - 1]));
});

await check('Tampered shard is rejected instead of silently accepted', async () => {
  const bad = makeEnvironment({ corruptShard: 'shard-03.json' });
  await assert.rejects(bad.api.loadShard(3), /byte length mos emas/);
  assert.match(bad.api.getStatus().lastError, /byte length mos emas/);
});

await check('A checksum mismatch in the manifest is rejected before any shard is loaded', async () => {
  const badWindow = { ...contract, vocabularyManifestSha256: '0'.repeat(64) };
  const window = { IELTSBoostContract: badWindow, crypto: webcrypto, isSecureContext: true, dispatchEvent() {} };
  const fetch = async () => {
    const bytes = fs.readFileSync(path.join(ROOT, 'data/vocabulary/manifest.json'));
    return { ok: true, status: 200, arrayBuffer: async () => toArrayBuffer(bytes) };
  };
  vm.runInNewContext(loaderSource, { window, document: {}, fetch, TextDecoder, Uint8Array, Array, Map, Set, Promise, Object, Number, String, Math, Error });
  await assert.rejects(window.IELTSBoostVocabularyShardLoader.loadManifest(), /SHA-256 tekshiruvdan o‘tmadi/);
});

console.log(`Stage118 vocabulary shard tests: ${checks.length}/${checks.length} PASS`);
