'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const ROOT=path.resolve(__dirname,'..');
const window={};let state={};
const reviews=[];const fsrs={reviewHistory:({offset=0,limit=50}={})=>({total:reviews.length,rows:reviews.slice(offset,offset+limit)}),stats:()=>({due:2,reviews:reviews.length})};
const core={getStateSnapshot:()=>JSON.parse(JSON.stringify(state)),updateState:fn=>fn(state)};
window.__IELTS_BOOST_CORE__=core;window.IELTSBoostStage89FSRS=fsrs;
const ctx={window,Date,Map,Set,Array,Object,Number,String,Math,JSON,Error,TypeError,RangeError,Promise,fetch:async()=>({ok:true,json:async()=>({stage:104,release:'104.0.0-fsrs6-study-plan',algorithm:'FSRS-6',defaultDesiredRetention:.9,studyWindowDays:84,schedulerCount:1,tsFsrsPackage:{version:'6.0.1'}})})};
vm.runInNewContext(fs.readFileSync(path.join(ROOT,'assets/js/core/learning-intelligence-contract.js'),'utf8'),ctx);
vm.runInNewContext(fs.readFileSync(path.join(ROOT,'assets/js/stages/stage104-fsrs-study-plan.js'),'utf8'),ctx);
const api=window.IELTSBoostStage104StudyPlan;const checks=[];
function check(name,fn){fn();checks.push(name);console.log('PASS',name);}
const now=new Date();
check('No history starts with a conservative eight-word default',()=>{const p=api.getDailyNewWordPolicy(now);assert.equal(p.newWordsLimit,8);assert.equal(p.introduced,0);assert.equal(p.signals.confidence,'insufficient-history');assert.equal(p.dueReviewsCapped,false);});
check('A learner-reported high load reduces new words without capping due reviews',()=>{api.setPerceivedStudyLoad('high');const p=api.getDailyNewWordPolicy(now);assert.equal(p.newWordsLimit,5);assert.equal(p.dueReviewsCapped,false);api.setPerceivedStudyLoad('moderate');});
check('Daily new introductions are counted once and cannot exceed the derived limit',()=>{const limit=api.getDailyNewWordPolicy(now).newWordsLimit;for(let i=1;i<=limit;i++)api.recordNewWordIntroduction(`vocab:${i}`,{source:'test',now});const duplicate=api.recordNewWordIntroduction('vocab:1',{source:'duplicate',now});assert.equal(duplicate.alreadyIntroducedToday,true);assert.equal(api.getDailyNewWordPolicy(now).introduced,limit);assert.equal(api.canIntroduceNewWord('vocab:next',now).allowed,false);});
check('A new local day has a new independent allowance',()=>{const tomorrow=new Date(now.getTime()+86400000);assert.equal(api.getDailyNewWordPolicy(tomorrow).introduced,0);assert.equal(api.canIntroduceNewWord('vocab:next',tomorrow).allowed,true);});
check('Stable high recall-confidence proxy and explicit opt-in may raise limit to twenty',()=>{
  reviews.length=0;
  for(let daysAgo=0;daysAgo<3;daysAgo++){
    const day=new Date(now.getTime()-daysAgo*86400000);
    for(let i=0;i<4;i++)reviews.push({cardId:`vocab:${daysAgo*4+i+1}`,dimension:'recognition',rating:'good',at:new Date(day.getFullYear(),day.getMonth(),day.getDate(),0,i).toISOString()});
  }
  api.setPerceivedStudyLoad('low');
  let p=api.getDailyNewWordPolicy(now);assert.equal(p.newWordsLimit,15);assert.equal(p.signals.stableDays,3);assert.ok(p.signals.note.includes('mustaqil test accuracy'));
  api.setHigherDailyLoadOptIn(true);p=api.getDailyNewWordPolicy(now);assert.equal(p.newWordsLimit,20);
  api.setHigherDailyLoadOptIn(false);assert.equal(api.getDailyNewWordPolicy(now).newWordsLimit,15);
});
console.log(`Stage119 adaptive policy tests: ${checks.length}/${checks.length} PASS`);
