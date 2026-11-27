import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const source = fs.readFileSync(path.join(root, 'assets/js/modules/skill-vocabulary.js'), 'utf8')
  .replace('export const id =', 'const id =')
  .replace('export const version =', 'const version =')
  .replace('export function install(', 'function install(') + '\nglobalThis.__stage120Install = install;';
const metadata = Array.from({ length: 20 }, (_, i) => ({ id: i + 1, word: `word-${i + 1}`, meaning_en: `meaning-${i + 1}`, uzbek: `uzbek-${i + 1}`, example: `example-${i + 1}`, part_of_speech: 'noun', complete: true }));
const records = metadata.slice(0, 5).map(row => ({ ...row }));
let loadIndexCalls = 0, loadIdsCalls = 0, loadAllCalls = 0, releaseCalls = 0;
let shouldFail = false;
const loader = {
  version: '118.0.0-vocabulary-shards',
  async loadSearchIndex() { loadIndexCalls++; return metadata; },
  async loadIds(ids) { loadIdsCalls++; if (shouldFail) throw new Error('simulated shard interruption'); return ids.map(id => records.find(row => row.id === id) || null); },
  loadAll() { loadAllCalls++; throw new Error('Stage120 recall game must never call loadAll()'); },
  releaseShards() { releaseCalls++; return { released: 1 }; }
};
const document = { addEventListener() {} };
const window = { IELTSBoostVocabularyShardLoader: loader };
const host = { innerHTML: '', querySelectorAll: () => [], querySelector: () => null };
const bootstrapWords = [{ id: 50001, word: 'bootstrap-only', meaning_en: 'bootstrap', uzbek: 'bootstrap' }];
const ctx = {
  state: { page: 'games', activeGame: 'vocab-recall', vocabOffset: 0, savedCards: [], vocabCache: {} },
  DATA: { words: [] }, WORDS: bootstrapWords,
  S56_FULL_VOCABULARY_LOADED: false, S56_FULL_VOCABULARY_PROMISE: null,
  S56_VOCABULARY_WORD_COUNT: 19000, S56_VOCABULARY_GAME_POOL: [], S56_VOCABULARY_GAME_POOL_READY: false, S56_VOCABULARY_GAME_POOL_PROMISE: null,
  S56_VOCABULARY_DIGEST_VERIFIED: false, S56_VX_NORMAL_CACHE: new Map(), S56_P36_NORMAL_CACHE: new Map(),
  $: () => host, esc: value => String(value ?? ''), vxNormal: value => String(value || '').toLowerCase(), vocabNote: w => w,
  vxComplete: w => !!(w.meaning_en && w.uzbek && w.example && w.part_of_speech), vxCambridgeUrl: w => String(w), vxOxfordUrl: w => String(w),
  p35State: () => ({ glossary: { entries: {} } }), renderWordResults() {}, render: () => {}, header() {}
};
const sandbox = { window, document, globalThis: null, Promise, Set, Map, Array, Object, String, Number, Math, Error, TypeError };
sandbox.globalThis = sandbox;
vm.runInNewContext(source, sandbox);
const api = sandbox.__stage120Install(ctx);
assert.equal(typeof api.ensureVocabularyGamePool, 'function');
shouldFail = true;
await assert.rejects(api.ensureVocabularyGamePool(), /simulated shard interruption/);
assert.equal(ctx.S56_VOCABULARY_GAME_POOL_READY, false, 'failure must not poison the pool-ready flag');
shouldFail = false;
const result = await api.ensureVocabularyGamePool();
assert.deepEqual(JSON.parse(JSON.stringify(result)), { loaded: true, count: 5, source: 'selective-game-pool', fullDatasetLoaded: false });
assert.equal(ctx.S56_VOCABULARY_GAME_POOL.length, 5);
assert.equal(ctx.S56_VOCABULARY_GAME_POOL_READY, true);
assert.equal(ctx.S56_FULL_VOCABULARY_LOADED, false, 'five game words must not be reported as the 19K dataset');
assert.equal(ctx.WORDS, bootstrapWords, 'the legacy bootstrap vocabulary array must remain untouched');
assert.equal(loadAllCalls, 0, 'the recall game must not call loadAll()');
assert.equal(loadIndexCalls, 2);
assert.equal(loadIdsCalls, 2);
assert.equal(releaseCalls, 1);
console.log('Stage120 selective Vocabulary Recall pool: 9/9 PASS');
