'use strict';
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const ROOT = path.resolve(__dirname, '..');
const listeners = [];
const document = { addEventListener: (...args) => listeners.push(args), querySelector: () => null, querySelectorAll: () => [] };
const window = {};
const source = fs.readFileSync(path.join(ROOT, 'assets/js/compat/stage120-mock-studio.js'), 'utf8');
vm.runInNewContext(source, { window, document, Date, Math, Number, String, Object, Array, Boolean, Blob, URL, setTimeout, setInterval, clearInterval, navigator: {}, MediaRecorder: function () {} });
const state = { page: 'mock', stage31: undefined };
let currentRender = () => 'base-render';
let currentRenderMock = () => 'fallback-render';
const ctx = {
  esc: value => String(value ?? ''), loadBlob: async () => null, pageHead: () => '', save: () => {}, state,
  storeBlob: async () => {}, toast: () => {}, wordCount: text => String(text || '').trim().split(/\s+/).filter(Boolean).length,
  getRender: () => currentRender, setRender: fn => { currentRender = fn; },
  getRenderMock: () => currentRenderMock, setRenderMock: fn => { currentRenderMock = fn; }, getDay: () => 27
};
const api = window.IELTSBoostStage120MockStudio;
assert.equal(api.version, '120.0.0-mock-studio-lazy-module');
const instance = api.install(ctx);
assert.equal(instance.version, '120.0.0-mock-studio-lazy-module');
assert.equal(typeof currentRenderMock, 'function', 'the extracted renderer must be installed into the legacy route');
assert.equal(typeof currentRender, 'function', 'the extracted timer/audio render wrapper must be installed');
assert.ok(state.stage31 && Array.isArray(state.stage31.attempts), 'existing Stage31 state schema is initialized without resetting prior attempts');
assert.equal(api.install(ctx), instance, 'repeat installs must not duplicate document listeners or wrappers');
assert.equal(listeners.filter(row => ['input','change','click'].includes(row[0])).length, 3);
assert.equal(instance.getAttemptCount(), 0);
assert.match(fs.readFileSync(path.join(ROOT, 'assets/js/compat/legacy-core.js'), 'utf8'), /stage120-mock-studio\.js/);
assert.doesNotMatch(fs.readFileSync(path.join(ROOT, 'assets/js/compat/legacy-core.js'), 'utf8'), /STAGE 31 — MOCK STUDIO/);
console.log('Stage120 extracted Mock Studio lazy module: 9/9 PASS');
