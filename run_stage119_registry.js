'use strict';
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm'), assert = require('node:assert/strict');
const ROOT = path.resolve(__dirname, '..');
const source = fs.readFileSync(path.join(ROOT, 'assets/js/core/module-registry.js'), 'utf8');
const window = {};
let scriptLoads = 0;
const document = { createElement(tag) { assert.equal(tag, 'script'); return { dataset: {}, src: '', async: true, onload: null, onerror: null }; }, body: { appendChild(script) { scriptLoads++; setImmediate(() => { window.FeatureAPI ||= { version: 'test.1', initCalls: 0, init() { this.initCalls++; } }; script.onload?.(); }); } } };
vm.runInNewContext(source, { window, document, Map, Set, Promise, Object, String, TypeError, Error, Date });
const api = window.IELTSBoostArchitecture;
const checks = [];
async function check(name, fn) { await fn(); checks.push(name); console.log('PASS', name); }
(async () => {
  api.registerModule({ id: 'base', version: '1', dependencies: [] });
  api.registerModule({ id: 'feature', version: '1', dependencies: ['base'] });
  await check('Dependency failure is surfaced, recorded and retryable', async () => {
    let dependencyRejected = false;
    try { await api.loadModule('feature', './feature.js'); } catch (error) { dependencyRejected = /Dependencies not ready/.test(String(error && error.message)); }
    assert.equal(dependencyRejected, true, 'missing dependency should reject the load');
    assert.equal(api.getModule('feature').status, 'failed');
    api.setModuleStatus('base', 'ready');
    const loaded = await api.loadModule('feature', './feature.js', g => g.FeatureAPI?.version === 'test.1', g => g.FeatureAPI.init());
    assert.equal(loaded.status, 'ready');
    assert.equal(window.FeatureAPI.initCalls, 1);
  });
  await check('Concurrent duplicate load requests share one script and one initializer', async () => {
    api.registerModule({ id: 'parallel', version: '1', dependencies: ['base'] });
    const [a, b] = await Promise.all([
      api.loadModule('parallel', './parallel.js', g => g.FeatureAPI?.version === 'test.1', g => g.FeatureAPI.init()),
      api.loadModule('parallel', './parallel.js', g => g.FeatureAPI?.version === 'test.1', g => g.FeatureAPI.init())
    ]);
    assert.equal(a.status, 'ready'); assert.equal(b.status, 'ready');
    assert.equal(scriptLoads, 2); // one failed-dependency-free first feature + one parallel feature
    assert.equal(window.FeatureAPI.initCalls, 2); // one init for each successful module
  });
  await check('Registry keeps stable dependency and status metadata', async () => {
    const report = api.report();
    assert.equal(report.length, 3);
    assert.ok(report.every(row => Array.isArray(row.dependencies)));
    assert.ok(report.find(row => row.id === 'parallel').dependencies.includes('base'));
  });
  console.log(`Stage119 registry tests: ${checks.length}/${checks.length} PASS`);
})().catch(error => { console.error(error); process.exitCode = 1; });
