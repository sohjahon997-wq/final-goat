const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const code = fs.readFileSync('assets/js/compat/stage119-pwa-tools.js', 'utf8');
const listeners = {};
const status = { textContent: '' };
const document = {
  baseURI: 'https://example.test/final-goat/',
  addEventListener: (name, fn) => { listeners[name] = fn; },
  querySelector: selector => selector === 'link[rel="manifest"]' ? { href: 'https://example.test/final-goat/manifest.webmanifest' } : null
};
const window = {
  matchMedia: () => ({ matches: false }),
  navigator: { standalone: false, onLine: true, serviceWorker: { getRegistration: async () => ({ scope: 'https://example.test/final-goat/' }), controller: {} }, storage: { estimate: async () => ({ usage: 10, quota: 100 }) } },
  location: { protocol: 'https:' },
  isSecureContext: true,
  fetch: async () => ({ ok: true, status: 200, json: async () => ({ display: 'standalone', start_url: './', icons: [{ sizes: '192x192' }, { sizes: '512x512' }] }) }),
  caches: { keys: async () => ['ielts-boost-final-stage-audio'], open: async () => ({ match: async () => ({}) }) },
  setTimeout,
  URL,
  Navigator: function Navigator() {}
};
const scope = { $: selector => selector === '#s52HealthStatus' ? status : null, toast: message => { window.lastToast = message; }, get p36InstallPrompt() { return null; } };
vm.runInNewContext(code, { window, document, URL, setTimeout, console });
const api = window.IELTSBoostStage119PwaTools;
assert.equal(api.version, '119.0.0-pwa-tools');
assert.throws(() => api.install(null), /narrow compatibility scope/);
assert.equal(api.install(scope).ready, true);
assert.equal(api.install(scope).alreadyInstalled, true);
assert.equal(typeof listeners.click, 'function');
(async () => {
  listeners.click({ target: { closest: selector => selector === '[data-action="s52-check-app"]' ? {} : null } });
  await new Promise(resolve => setImmediate(resolve));
  assert.match(status.textContent, /HTTPS \/ secure context: PASS/);
  assert.match(status.textContent, /Manifest fetch \+ JSON: PASS/);
  assert.match(status.textContent, /Service Worker registration: PASS/);
  assert.match(status.textContent, /Network: online/);
  console.log('Stage119 extracted PWA tools: 5/5 PASS');
})().catch(error => { console.error(error); process.exitCode = 1; });
