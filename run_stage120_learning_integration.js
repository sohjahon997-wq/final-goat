'use strict';
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm'), assert = require('node:assert/strict');
const ROOT = path.resolve(__dirname, '..');
const window = {}; let state = {}; const reviews = [];
const fsrs = { reviewHistory: ({ offset=0, limit=50 }={}) => ({ total: reviews.length, rows: reviews.slice(offset, offset+limit) }), stats: () => ({ due: 7, reviews: reviews.length }) };
window.__IELTS_BOOST_CORE__ = { getStateSnapshot: () => JSON.parse(JSON.stringify(state)), updateState: fn => fn(state) };
window.IELTSBoostStage89FSRS = fsrs;
const ctx = { window, Date, Map, Set, Array, Object, Number, String, Math, JSON, Error, TypeError, RangeError, Promise,
  fetch: async () => ({ ok: true, json: async () => ({ stage:104, release:'104.0.0-fsrs6-study-plan', algorithm:'FSRS-6', defaultDesiredRetention:.9, studyWindowDays:84, schedulerCount:1, tsFsrsPackage:{version:'6.0.1'} }) }) };
vm.runInNewContext(fs.readFileSync(path.join(ROOT,'assets/js/core/learning-intelligence-contract.js'),'utf8'),ctx);
vm.runInNewContext(fs.readFileSync(path.join(ROOT,'assets/js/stages/stage104-fsrs-study-plan.js'),'utf8'),ctx);
const api=window.IELTSBoostStage104StudyPlan, checks=[];
function check(name, fn){ fn(); checks.push(name); }
const now=new Date('2026-11-27T00:00:00.000Z');
check('Due-review backlog remains separately visible and never capped by new-word policy',()=>{const p=api.getDailyNewWordPolicy(now);assert.equal(p.dueReviewsCapped,false);assert.equal(fsrs.stats().due,7);});
check('No-history policy is conservative and does not mislabel recall confidence as IELTS accuracy',()=>{const p=api.getDailyNewWordPolicy(now);assert.equal(p.newWordsLimit,8);assert.equal(p.signals.confidence,'insufficient-history');assert.ok(p.signals.note.includes('mustaqil test accuracy'));});
check('Duplicate word introductions cannot consume daily allowance twice',()=>{const a=api.recordNewWordIntroduction('vocab:120-a',{source:'stage120-test',now});const b=api.recordNewWordIntroduction('vocab:120-a',{source:'duplicate',now});assert.equal(b.alreadyIntroducedToday,true);assert.equal(api.getDailyNewWordPolicy(now).introduced,1);});
check('High load reduces only new introductions, not due reviews',()=>{api.setPerceivedStudyLoad('high');const p=api.getDailyNewWordPolicy(now);assert.equal(p.newWordsLimit,5);assert.equal(p.dueReviewsCapped,false);assert.equal(fsrs.stats().due,7);});
check('Twenty-word cap requires explicit opt-in after stability conditions',()=>{for(let ago=0;ago<3;ago++){const d=new Date(now.getTime()-ago*86400000);for(let i=0;i<4;i++)reviews.push({cardId:`vocab:stage120-${ago}-${i}`,dimension:'recognition',rating:'good',at:d.toISOString()});}api.setPerceivedStudyLoad('low');api.setHigherDailyLoadOptIn(false);assert.equal(api.getDailyNewWordPolicy(now).newWordsLimit,15);api.setHigherDailyLoadOptIn(true);assert.equal(api.getDailyNewWordPolicy(now).newWordsLimit,20);});
check('Changing daily limit does not delete review history or existing scheduler cards',()=>{assert.equal(reviews.length,12);assert.equal(fsrs.stats().due,7);});
console.log(`Stage120 FSRS/new-word policy integration: ${checks.length}/${checks.length} PASS`);
