'use strict';
const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const path = require('node:path');
const payload = JSON.parse(fs.readFileSync(path.join(__dirname, '../data/stage113-writing-reference-index.json'), 'utf8'));
const listeners = new Map();
const document = {
  addEventListener(type, fn) { listeners.set(type, fn); },
  querySelector() { return null; },
  createElement() { return { style: {}, click() {}, remove() {} }; },
  body: { appendChild() {} }
};
const window = {
  addEventListener() {},
  URL: { createObjectURL() { return 'blob:test'; }, revokeObjectURL() {} },
  open() { return {}; }
};
const context = {
  window, document,
  fetch: async () => ({ ok: true, json: async () => payload }),
  TextDecoder, Map, Set, Object, Array, Number, String, Error, JSON, Promise,
  console
};
vm.createContext(context);
vm.runInContext(fs.readFileSync(path.join(__dirname, '../assets/js/stages/stage113-writing-calibration.js'), 'utf8'), context);
(async () => {
  const api = window.IELTSBoostStage113WritingCalibration;
  assert.ok(api, 'Stage113 API exported');
  const info = await api.init();
  assert.equal(info.ready, true);
  assert.equal(info.simonMethods, 36);
  assert.equal(info.simonTask2Ideas, 60);
  assert.equal(info.task1Examples, 22);
  assert.equal(info.visualTypes, 6);
  assert.equal(info.officialWholeTaskAnchors, 4);
  assert.equal(info.criterionGoldLabels, 0);
  assert.equal(info.statisticalCalibration, false);
  assert.equal(info.sourcePayloadIncluded, false);
  assert.equal(api.getResource('SIMON_T2_IDEA_60').pdf_page, 101);
  assert.equal(api.getResource('SIMON_T1_1_2').pdf_page, 2);
  assert.equal(api.getResource('IELTS_T2_SAMPLE_BAND75').pdf_page, 5);
  assert.equal(api.getResource('does-not-exist'), null);
  const panel = api.renderPanel();
  assert.ok(panel.includes('Manbali Writing kutubxonasi'));
  assert.ok(panel.includes('60 ta idea/topic bo‘limi'));
  assert.ok(panel.includes('statistik kalibrlangan emas'));
  assert.ok(panel.includes('alohida examiner verification taqdim etilmagan')); 
  assert.ok(panel.includes('data-s113-file="simonT2"'));
  assert.ok(panel.includes('ielts.org/cdn/ielts-guides/ielts-writing-band-descriptors.pdf'));
  assert.equal(listeners.has('change'), true);
  assert.equal(listeners.has('click'), true);

  const badCount = structuredClone(payload);
  badCount.simon_task2.idea_sections.pop();
  assert.throws(() => api.validate(badCount), /60 entries/);
  const badRights = structuredClone(payload);
  badRights.simon_task1.examples[0].content_included = true;
  assert.throws(() => api.validate(badRights), /must not be bundled/);
  const badGold = structuredClone(payload);
  badGold.calibration_contract.criterion_level_gold_scripts = 60;
  assert.throws(() => api.validate(badGold), /must not overstate/);
  const badPage = structuredClone(payload);
  badPage.simon_task2.idea_sections[59].pdf_page = 102;
  assert.throws(() => api.validate(badPage), /outside source PDF/);
  console.log('Stage113 Writing Calibration: 19/19 PASS');
})().catch(error => { console.error(error); process.exitCode = 1; });
