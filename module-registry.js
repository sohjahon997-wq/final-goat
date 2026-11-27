/* IELTS Boost Final GOAT · Final release dependency registry */
(function (global) {
  'use strict';
  const records = new Map();
  const loading = new Map();
  const allowed = new Set(['registered', 'loading', 'ready', 'failed', 'skipped']);
  function registerModule(spec) {
    if (!spec || typeof spec.id !== 'string' || !/^[a-z][a-z0-9-]*$/.test(spec.id)) {
      throw new TypeError('Module id must be kebab-case.');
    }
    if (records.has(spec.id)) throw new Error('Duplicate module: ' + spec.id);
    const deps = Array.isArray(spec.dependencies) ? spec.dependencies.slice() : [];
    records.set(spec.id, {
      id: spec.id,
      version: String(spec.version || '1.0.0'),
      description: String(spec.description || ''),
      dependencies: deps,
      status: 'registered',
      startedAt: null,
      finishedAt: null,
      error: null
    });
    return records.get(spec.id);
  }
  function setModuleStatus(id, status, error) {
    const row = records.get(id);
    if (!row) throw new Error('Unknown module: ' + id);
    if (!allowed.has(status)) throw new TypeError('Invalid module status: ' + status);
    row.status = status;
    if (status === 'loading') row.startedAt = new Date().toISOString();
    if (['ready', 'failed', 'skipped'].includes(status)) row.finishedAt = new Date().toISOString();
    row.error = error ? String(error.message || error).slice(0, 500) : null;
    return row;
  }
  function loadModule(id, src, validate, initialize) {
    const row = records.get(id);
    if (!row) return Promise.reject(new Error('Unknown module: ' + id));
    if (row.status === 'ready') return Promise.resolve(getModule(id));
    if (loading.has(id)) return loading.get(id);
    // Defer execution one microtask so loading.set() happens before any
    // synchronous dependency failure can run the finally cleanup.
    const task = Promise.resolve().then(async () => {
      try {
        assertDependencies(id);
        setModuleStatus(id, 'loading');
        await new Promise((resolve, reject) => {
          const script = document.createElement('script');
          script.src = src;
          script.async = false;
          script.dataset.moduleId = id;
          script.onload = () => resolve();
          script.onerror = () => reject(new Error('Module script load failed: ' + id));
          document.body.appendChild(script);
        });
        if (typeof validate === 'function' && validate(global) !== true) throw new Error('Module API validation failed: ' + id);
        if (typeof initialize === 'function') await initialize(global);
        setModuleStatus(id, 'ready');
        return getModule(id);
      } catch (error) {
        if (row.status !== 'failed') setModuleStatus(id, 'failed', error);
        throw error;
      } finally {
        loading.delete(id);
      }
    });
    loading.set(id, task);
    return task;
  }
  function getModule(id) {
    const row = records.get(id);
    return row ? Object.freeze({ ...row, dependencies: row.dependencies.slice() }) : null;
  }
  function report() {
    return Object.freeze(Array.from(records.values(), row => Object.freeze({ ...row, dependencies: row.dependencies.slice() })));
  }
  function assertDependencies(id) {
    const row = records.get(id);
    if (!row) throw new Error('Unknown module: ' + id);
    const missing = row.dependencies.filter(dep => !records.has(dep) || records.get(dep).status !== 'ready');
    if (missing.length) throw new Error('Dependencies not ready for ' + id + ': ' + missing.join(', '));
    return true;
  }
  global.IELTSBoostArchitecture = Object.freeze({
    release: '92.0.0-final-goat',
    loaderVersion: '119.0.0-registry-loader',
    contractVersion: '1.0.0',
    registerModule,
    setModuleStatus,
    getModule,
    report,
    assertDependencies,
    loadModule
  });
})(window);
