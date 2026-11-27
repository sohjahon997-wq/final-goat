'use strict';
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const ROOT = path.resolve(__dirname, '..');
const ids = [];
const initCounts = { 100: 0, 101: 0, 102: 0 };
const versions = {
  IELTSBoostStage97ComputerMode: { version: '97.0.0-computer-mode' },
  IELTSBoostStage98Listening: { version: '98.0.0-listening-mock-voice' },
  IELTSBoostStage100FullMock: { version: '100.1.0-full-mock-timed-sequence', init() { initCounts[100]++; } },
  IELTSBoostStage101Diagnostic: { version: '101.0.0-mock-diagnostic-action-plan', init() { initCounts[101]++; } },
  IELTSBoostStage102Progress: { version: '102.0.0-mock-progress-evidence-timeline', init() { initCounts[102]++; } }
};
const window = { __IELTS_BOOST_CORE__: { getPage: () => 'mock' }, setTimeout: fn => fn() };
Object.assign(window, {
  IELTSBoostArchitecture: {
    loadModule: async (id, src, validate, initialize) => {
      ids.push(id);
      if (validate && validate(window) !== true) throw new Error('validation failed: ' + id);
      if (initialize) await initialize(window);
      return { id, status: 'ready', src };
    },
    getModule: id => ({ status: ids.includes(id) ? 'ready' : 'registered' })
  }
});
const links = [];
const listeners = {};
const document = {
  baseURI: 'https://example.test/',
  querySelectorAll: () => [],
  querySelector: () => null,
  createElement: tag => ({ tagName: tag, dataset: {}, remove() {}, addEventListener() {} }),
  head: { appendChild(link) { links.push(link.href); setImmediate(() => link.onload?.()); } },
  addEventListener: (name, fn) => { listeners[name] = fn; },
  dispatchEvent: () => true
};
const context = { window, document, URL, Array, Set, Promise, String, Error, Object, CustomEvent: class { constructor(name) { this.type = name; } }, setImmediate };
vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'assets/js/core/stage119-feature-loader.js'), 'utf8'), context);
(async () => {
  assert.equal(ids.length, 0, 'Mock feature scripts must not load on the home page until requested');
  assert.equal(links.length, 0, 'Mock CSS must not load on the home page until requested');
  Object.assign(window, versions);
  const first = window.IELTSBoostStage119FeatureLoader.load();
  const second = window.IELTSBoostStage119FeatureLoader.load();
  await Promise.all([first, second]);
  assert.equal(ids.length, 5, 'concurrent requests must deduplicate module loads');
  assert.deepEqual(ids, ['stage97-computer-mode','stage98-listening-mock','stage100-full-mock','stage101-mock-diagnostic','stage102-mock-progress']);
  assert.equal(links.length, 5);
  assert.deepEqual(initCounts, { 100: 1, 101: 1, 102: 1 });
  assert.equal(window.IELTSBoostStage119FeatureLoader.getStatus().modules.every(x => x.status === 'ready'), true);
  await window.IELTSBoostStage119FeatureLoader.load();
  assert.equal(ids.length, 5, 'already ready modules must not be loaded twice');
  console.log('Stage119 demand-loaded mock feature modules: 7/7 PASS');
})().catch(error => { console.error(error); process.exitCode = 1; });
