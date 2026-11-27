'use strict';
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const { webcrypto, createHash } = require('node:crypto');
const ROOT = path.resolve(__dirname, '..');
const app = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/app-data.json'), 'utf8'));
const curriculum = app.stage64Curriculum;
const source = fs.readFileSync(path.join(ROOT, 'assets/js/stages/stage65-reading-studio.js'), 'utf8');
const payload = Buffer.from('%PDF-1.7\nSTAGE114-IDENTITY-TEST-FILE\n', 'utf8');
const payloadBuffer = Uint8Array.from(payload).buffer;
const digest = createHash('sha256').update(payload).digest('hex');
const testSourceId = 'STAGE114_TEST_PDF';
curriculum.days[0].reading.source_id = testSourceId;
curriculum.reading_source_policy.source_file_identity.sources[testSourceId] = {
  file_name: 'source-test.pdf', bytes: payload.length, sha256: digest,
  verification: 'Synthetic test fixture only; never a learner source.'
};
const appData = { ...app, stage64Curriculum: curriculum };
const core = { getDay: () => 1, getStateSnapshot: () => ({}), updateState: () => true, getPage: () => 'reading', render: () => {} };
const window = { __IELTS_BOOST_CORE__: core, crypto: webcrypto, isSecureContext: true, addEventListener() {} };
const document = { getElementById: id => id === 'appData' ? { textContent: JSON.stringify(appData) } : null, addEventListener() {} };
class FakeMutationObserver { observe() {} disconnect() {} }
vm.runInNewContext(source, {
  window, document, console, MutationObserver: FakeMutationObserver,
  fetch: async () => ({ ok: true, json: async () => ({ sessions: [] }) }),
  setTimeout, clearTimeout, Date, Math, Map, Set, Object, Array, String,
  Number, JSON, Promise, Error, Uint8Array
}, { filename: 'stage65-reading-studio.js' });
const api = window.IELTSBoostStage65Reading;
assert.equal(api.version, '65.2.0-source-sha-verified');
const passed = [];
const check = (condition, label) => { assert.ok(condition, label); passed.push(label); };
(async () => {
  const verified = await api.verifySourcePdf({
    size: payload.length,
    arrayBuffer: async () => payloadBuffer
  }, testSourceId);
  check(verified.sha256 === digest && verified.bytes === payload.length, 'Exact bytes pass registered SHA-256 and byte-size check');
  await assert.rejects(() => api.verifySourcePdf({
    size: payload.length + 1,
    arrayBuffer: async () => payloadBuffer
  }, testSourceId), /Fayl hajmi mos emas/);
  check(true, 'Wrong byte size is rejected before reading file bytes');
  const tampered = Buffer.from(payload); tampered[tampered.length - 2] ^= 1;
  const tamperedBuffer = Uint8Array.from(tampered).buffer;
  await assert.rejects(() => api.verifySourcePdf({
    size: tampered.length,
    arrayBuffer: async () => tamperedBuffer
  }, testSourceId), /SHA-256 mos kelmadi/);
  check(true, 'Same-size but modified PDF bytes fail SHA-256 check');
  await assert.rejects(() => api.verifySourcePdf({
    size: payload.length,
    arrayBuffer: async () => payloadBuffer
  }, 'UNKNOWN_SOURCE'), /fingerprint’i topilmadi/);
  check(true, 'Unregistered source ID is rejected');
  check(api.validateLocalPdfForDay(1, {
    selected: true, verified: true, type: 'article', day: 1,
    sourceId: testSourceId, page: 4, bytes: payload.length, sha256: digest
  }), 'Only identity-verified source with allowed page qualifies for source log');
  check(!api.validateLocalPdfForDay(1, {
    selected: true, verified: false, type: 'article', day: 1,
    sourceId: testSourceId, page: 4, bytes: payload.length, sha256: digest
  }), 'Unverified PDF cannot qualify for source completion');
  check(!api.validateLocalPdfForDay(1, {
    selected: true, verified: true, type: 'article', day: 1,
    sourceId: testSourceId, page: 99, bytes: payload.length, sha256: digest
  }), 'Identity-verified PDF still cannot open an unrelated page for this day');
  const offlineWindow = { ...window, isSecureContext: false };
  const offlineDocument = { ...document, getElementById: id => id === 'appData' ? { textContent: JSON.stringify(appData) } : null };
  vm.runInNewContext(source, { window: offlineWindow, document: offlineDocument, console, MutationObserver: FakeMutationObserver,
    fetch: async () => ({ ok: true, json: async () => ({ sessions: [] }) }), setTimeout, clearTimeout, Date, Math, Map, Set, Object, Array, String, Number, JSON, Promise, Error, Uint8Array }, { filename: 'stage65-reading-offline.js' });
  await assert.rejects(() => offlineWindow.IELTSBoostStage65Reading.verifySourcePdf({ size: payload.length, arrayBuffer: async () => payloadBuffer }, testSourceId), /secure context/);
  check(true, 'Non-secure file origin cannot claim an exact source identity verification');
  const report = { release: '65.2.0-source-sha-verified', suite: 'Stage65 local source PDF cryptographic identity gate', passed: passed.length, failed: 0, total: passed.length, checks: passed.map(name => ({ name, status: 'PASS' })) };
  fs.writeFileSync(path.join(ROOT, 'docs/STAGE65_PDF_IDENTITY_QA.json'), JSON.stringify(report, null, 2) + '\n');
  console.log(`Stage65 PDF identity: ${passed.length}/${passed.length} PASS`);
})().catch(error => { console.error(error); process.exit(1); });
