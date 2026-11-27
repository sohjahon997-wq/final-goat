'use strict';
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const ROOT = path.resolve(__dirname, '..');
const target = { innerHTML: '' };
const count = { textContent: '' };
const words = [{ id: 10, word: 'alleviate', meaning_en: 'make less severe', uzbek: 'yengillashtirmoq', example: 'Policies can alleviate congestion.', part_of_speech: 'verb', source: 'test', ipa_us: '/əˈliːvieɪt/', ipa_uk: '/əˈliːvieɪt/' }];
const metadata = words.map(w => ({ id: w.id, word: w.word, meaning_en: w.meaning_en, uzbek: w.uzbek, example: w.example, part_of_speech: w.part_of_speech, complete: true }));
const scope = {
  state: { vocabOffset: 0, savedCards: [], vocabCache: {} }, DATA: { words: [] }, WORDS: [],
  $: selector => selector === '#vocabResults' ? target : selector === '#vocabCount' ? count : null,
  esc: value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])),
  vxNormal: value => String(value || '').toLowerCase().trim(),
  vocabNote: word => words.find(w => w.word === word) || { word },
  vxComplete: value => !!(value.meaning_en && value.uzbek && value.example && value.part_of_speech),
  vxCambridgeUrl: word => `https://dictionary.cambridge.org/dictionary/english/${encodeURIComponent(word)}`,
  vxOxfordUrl: word => `https://www.oxfordlearnersdictionaries.com/definition/english/${encodeURIComponent(word)}`,
  p35State: () => ({ glossary: { entries: {} } }),
  renderWordResults: () => { throw new Error('old renderer should be replaced'); }
};
let loadAllCalls = 0, released = 0;
const loader = {
  async loadSearchIndex() { return metadata; },
  searchRecords(query, options = {}) { const filtered = metadata.filter(row => !query || row.word.includes(query.toLowerCase())); const rows = filtered.slice(options.offset || 0, (options.offset || 0) + (options.limit || 24)); return { total: filtered.length, ids: rows.map(row => row.id), metadata: rows }; },
  async loadIds(ids) { return ids.map(id => words.find(row => row.id === id) || null); },
  releaseShards() { released++; },
  async loadAll() { loadAllCalls++; return words; }
};
const window = { IELTSBoostCoreInternals: { version: '119.0.0-compatibility-scope', getVocabularySearchScope: () => scope }, IELTSBoostVocabularyShardLoader: loader };
vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'assets/js/compat/stage119-vocabulary-search-compat.js'), 'utf8'), { window, Map, Set, String, Number, Array, Object, Promise, Error });
(async () => {
  assert.equal(window.IELTSBoostStage119VocabularyCompat.ready, true);
  await scope.renderWordResults('alleviate', 'all');
  assert.match(target.innerHTML, /alleviate/);
  assert.match(target.innerHTML, /make less severe/);
  assert.match(count.textContent, /1 matches/);
  assert.equal(scope.WORDS.length, 1);
  assert.equal(released, 1);
  assert.equal(loadAllCalls, 0);
  console.log('Stage119 extracted Vocabulary compatibility adapter: 6/6 PASS');
})().catch(error => { console.error(error); process.exitCode = 1; });
