'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const source = fs.readFileSync(path.join(__dirname, '../sw.js'), 'utf8');
const handlers = new Map();
const cacheMap = new Map();
let active = 0, maxActive = 0, fetched = 0, skipped = false;
const self = {
  registration: { scope: 'https://ielts-boost.test/' },
  location: { origin: 'https://ielts-boost.test' },
  addEventListener(type, fn) { handlers.set(type, fn); },
  skipWaiting() { skipped = true; return Promise.resolve(); },
  clients: { claim: () => Promise.resolve() }
};
const caches = {
  async open(name) {
    if (!cacheMap.has(name)) cacheMap.set(name, new Map());
    const entries = cacheMap.get(name);
    return {
      async put(key, value) { entries.set(typeof key === 'string' ? key : key.url, value); },
      async match(key) { return entries.get(typeof key === 'string' ? key : key.url) || null; },
      async delete(key) { return entries.delete(typeof key === 'string' ? key : key.url); },
      async keys() { return [...entries.keys()]; }
    };
  },
  async delete(name) { return cacheMap.delete(name); },
  async keys() { return [...cacheMap.keys()]; },
  async match(key) { for (const entries of cacheMap.values()) { const hit = entries.get(typeof key === 'string' ? key : key.url); if (hit) return hit; } return null; }
};
const fakeFetch = async request => {
  active++; fetched++; maxActive = Math.max(maxActive, active);
  await new Promise(resolve => setTimeout(resolve, 2));
  active--;
  return new Response('ok', { status: 200, headers: { 'content-type': 'text/plain' } });
};
const context = { self, caches, fetch: fakeFetch, Request, Response, Headers, URL, console, setTimeout, clearTimeout, Date, Promise, Array, Map, Set, Number, String, Object, Error, Math, RegExp };
vm.runInNewContext(source, context, { filename: 'sw.js' });
(async () => {
  const install = handlers.get('install');
  assert.equal(typeof install, 'function', 'install event registered');
  let task;
  install({ waitUntil(promise) { task = promise; } });
  await task;
  assert.ok(fetched > 100, 'shell assets fetched');
  assert.ok(maxActive <= 6, `max concurrency <= 6 (got ${maxActive})`);
  assert.ok(maxActive > 1, 'requests remain parallel but bounded');
  assert.equal(skipped, true, 'skipWaiting invoked after complete shell install');
  const shellName = [...cacheMap.keys()].find(name => name.includes('120-shell'));
  assert.ok(shellName, 'Stage120 shell cache created while retaining Stage116 app identity');
  const entries = cacheMap.get(shellName);
  assert.ok(entries.has('https://ielts-boost.test/__final_goat__/install-status.json'), 'install status cached');
  const installStatus = await entries.get('https://ielts-boost.test/__final_goat__/install-status.json').json();
  assert.equal(installStatus.release, '120.0.0-lazy-mock-and-selective-recall');
  console.log(`Stage120 service worker: 8/8 assertions PASS · ${fetched} assets · max concurrency ${maxActive}`);
})().catch(error => { console.error(error); process.exitCode = 1; });
