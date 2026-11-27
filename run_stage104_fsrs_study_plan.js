#!/usr/bin/env node
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const ROOT=path.resolve(__dirname,'..');
const cfg89=JSON.parse(fs.readFileSync(path.join(ROOT,'data/stage89-fsrs.json'),'utf8'));
const cfg104=JSON.parse(fs.readFileSync(path.join(ROOT,'data/stage104-fsrs-study-plan.json'),'utf8'));
function env(initialState){
  let state=JSON.parse(JSON.stringify(initialState));
  const core={getStateSnapshot:()=>JSON.parse(JSON.stringify(state)),updateState(fn){fn(state);return JSON.parse(JSON.stringify(state));}};
  const win={__IELTS_BOOST_CORE__:core};
  const fetch=async url=>({ok:true,json:async()=>String(url).includes('stage104')?cfg104:cfg89});
  const ctx={window:win,document:{},fetch,Date,Math,Number,String,Object,Array,JSON,Promise,TypeError,RangeError,Error,console};
  vm.createContext(ctx);
  // Match production boot order: Stage118 policy contract is initialized before Stage104 consumes it.
  vm.runInContext(fs.readFileSync(path.join(ROOT,'assets/js/core/learning-intelligence-contract.js'),'utf8'),ctx);
  const policyInfo=win.IELTSBoostLearningIntelligenceContract.init();
  if(!policyInfo?.ready||policyInfo.maxNewWordsPerDay!==20)throw new Error('Stage118 learning policy contract fixture failed to initialize.');
  vm.runInContext(fs.readFileSync(path.join(ROOT,'assets/js/stages/stage89-fsrs-scheduler.js'),'utf8'),ctx);
  vm.runInContext(fs.readFileSync(path.join(ROOT,'assets/js/stages/stage104-fsrs-study-plan.js'),'utf8'),ctx);
  return {win,core,getState:()=>JSON.parse(JSON.stringify(state))};
}
(async()=>{
 const checks=[];const ck=(name,fn)=>{fn();checks.push(name);};
 const now=Date.now();
 const priorReviews=Array.from({length:725},(_,i)=>({cardId:i%2?'vocab:1001':'acl:42',rating:['Again','Hard','Good','Easy'][i%4],at:new Date(now-(i+1)*60000).toISOString(),legacyIndex:i,algorithm:'FSRS-6'}));
 const priorCards={
  'acl:42':{cardId:'acl:42',state:'review',stability:24,difficulty:5,lastReviewAt:new Date(now-24*86400000).toISOString(),dueAt:now-1000,scheduledDays:24,elapsedDays:24,lastGrade:'Good',reps:8,lapses:1,createdAt:new Date(now-60*86400000).toISOString(),algorithm:'FSRS-6'},
  'vocab:1001':{cardId:'vocab:1001',state:'learning',stability:3,difficulty:4,lastReviewAt:new Date(now-86400000).toISOString(),dueAt:now-1000,scheduledDays:1,elapsedDays:1,lastGrade:'Hard',reps:4,lapses:0,createdAt:new Date(now-6*86400000).toISOString(),algorithm:'FSRS-6'}
 };
 const oldReviewCopy=JSON.parse(JSON.stringify(priorReviews)),oldCardCopy=JSON.parse(JSON.stringify(priorCards));
 const first=env({stage89FSRS:{schema:1,desiredRetention:.95,cards:priorCards,reviews:priorReviews,createdAt:'2025-01-01T00:00:00.000Z',legacyExtra:{keep:true}}});
 const fsrs=first.win.IELTSBoostStage89FSRS,study=first.win.IELTSBoostStage104StudyPlan;
 const fsrsIdentity=fsrs;
 const i89=await fsrs.init();const i104=await study.init();
 ck('Stage104 initializes on the existing Stage89 FSRS-6 instance',()=>{assert.equal(i89.algorithm,'FSRS-6');assert.equal(i104.ready,true);assert.equal(i104.schedulerCount,1);assert.equal(i104.scheduler,'single-stage89-fsrs6');assert.equal(first.win.IELTSBoostStage89FSRS,fsrsIdentity);});
 ck('Legacy 725 review rows and every old card are preserved without rewriting',()=>{const stored=first.getState().stage89FSRS;assert.equal(stored.reviews.length,725);assert.deepEqual(stored.reviews,oldReviewCopy);assert.deepEqual(stored.cards,oldCardCopy);assert.equal(stored.legacyExtra.keep,true);assert.equal(stored.schema,2);assert.equal(stored.migration104.nonDestructive,true);});
 ck('Existing learner retention preference is preserved rather than reset to 90%',()=>{assert.equal(fsrs.stats().desiredRetention,.95);assert.equal(study.info().desiredRetention,.95);assert.equal(study.info().defaultDesiredRetention,.9);});
 ck('Review history is append-only and no longer capped at 500',()=>{const count=fsrs.stats().reviews;for(let i=0;i<520;i++)fsrs.review({cardId:`migration-proof:${i}`,rating:'good',now:now+i});assert.equal(fsrs.stats().reviews,count+520);assert.equal(first.getState().stage89FSRS.reviews.length,1245);assert.equal(fsrs.info().historyPolicy,'append-only-unbounded');});
 ck('Recognition and application have distinct stable card IDs and progress counters',()=>{const rec=fsrs.review({cardId:'acl:42',rating:'hard',dimension:'recognition',source:'stage103-acl',now:now+1000000});const app=fsrs.review({cardId:'acl:42:application',rating:'easy',dimension:'application',source:'stage103-acl',now:now+1000001});assert.equal(rec.cardId,'acl:42');assert.equal(app.cardId,'acl:42:application');assert.equal(fsrs.getCard('acl:42').dimension,'recognition');assert.equal(fsrs.getCard('acl:42:application').dimension,'application');assert.equal(fsrs.stats().recognitionCards,1);assert.equal(fsrs.stats().applicationCards,1);assert.equal(fsrs.stats().recognitionReviews,364);assert.equal(fsrs.stats().applicationReviews,1);});
 ck('Review history can be safely paginated and filtered by learning dimension',()=>{const all=study.getHistory({limit:17,offset:0});assert.equal(all.rows.length,17);assert.equal(all.total,1247);assert.equal(all.hasMore,true);const app=study.getHistory({dimension:'application',limit:20});assert.equal(app.total,1);assert(app.rows.every(x=>x.cardId.endsWith(':application')));});
 ck('84-day plan starts exactly 83 days before exam and includes the exam day',()=>{const d=new Date();d.setDate(d.getDate()+83);const exam=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;const plan=study.setExamDate(exam);assert.equal(plan.configured,true);assert.equal(plan.windowDays,84);assert.equal(plan.status,'active');assert.equal(plan.dayNumber,1);assert.equal(plan.windowStartDate,`${new Date().getFullYear()}-${String(new Date().getMonth()+1).padStart(2,'0')}-${String(new Date().getDate()).padStart(2,'0')}`);const examDay=new Date(d.getFullYear(),d.getMonth(),d.getDate(),12);assert.equal(study.getExamPlan(examDay).status,'exam-day');});
 ck('Exam date validation rejects impossible, malformed and past dates',()=>{assert.throws(()=>study.setExamDate('2026-02-30'),/haqiqiy sana/);assert.throws(()=>study.setExamDate('not-a-date'),/YYYY-MM-DD/);assert.throws(()=>study.setExamDate('2000-01-01'),/bugundan oldin/);});
 ck('Scheduler due dates are capped at the end of configured exam day',()=>{const tomorrow=new Date();tomorrow.setDate(tomorrow.getDate()+1);const exam=`${tomorrow.getFullYear()}-${String(tomorrow.getMonth()+1).padStart(2,'0')}-${String(tomorrow.getDate()).padStart(2,'0')}`;study.setExamDate(exam);const reviewAt=now+25*3600000;const card=fsrs.review({cardId:'acl:42',rating:'good',dimension:'recognition',now:reviewAt});const end=new Date(tomorrow.getFullYear(),tomorrow.getMonth(),tomorrow.getDate(),23,59,59,999).getTime();assert(card.dueAt<=end);assert.equal(card.dueAt,end);assert.equal(card.scheduledDays,Math.max(0,Math.floor((end-reviewAt)/86400000)));});
 ck('Exam date clearing removes deadline policy without deleting FSRS cards or history',()=>{const before=fsrs.stats();study.clearExamDate();const after=fsrs.stats();assert.equal(study.getExamPlan().status,'no-date');assert.equal(after.cards,before.cards);assert.equal(after.reviews,before.reviews);});
 ck('No duplicate scheduler API is created by Stage104',()=>{assert.equal(first.win.IELTSBoostStage89FSRS,fsrsIdentity);assert.equal(typeof first.win.IELTSBoostStage104StudyPlan.review,'undefined');assert.equal(study.info().schedulerCount,1);});
 const second=env({});await second.win.IELTSBoostStage89FSRS.init();const defaultInfo=await second.win.IELTSBoostStage104StudyPlan.init();
 ck('Fresh learner receives 90% desired retention as the initial setting',()=>{assert.equal(defaultInfo.desiredRetention,.9);assert.equal(second.win.IELTSBoostStage89FSRS.stats().desiredRetention,.9);});
 console.log(`Stage104 FSRS study plan tests: ${checks.length}/${checks.length} PASS`);checks.forEach(x=>console.log('PASS',x));
 const report={release:'104.0.0-fsrs6-study-plan',suite:'Stage104 migration, retention, dimension and exam-plan tests',passed:checks.length,failed:0,total:checks.length,checks:checks.map(name=>({name,pass:true})),notes:['725 legacy review rows retained; no destructive migration.','Existing learner retention preference preserved; fresh profile defaults to 0.90.','Recognition and application use separate card IDs in a single Stage89 FSRS-6 scheduler.','Review log is append-only and unbounded.','84-day exam window includes exam day; due dates do not run beyond exam day.']};
 fs.mkdirSync(path.join(ROOT,'docs'),{recursive:true});fs.writeFileSync(path.join(ROOT,'docs','STAGE104_UNIT_QA.json'),JSON.stringify(report,null,2)+'\n');
})().catch(e=>{console.error(e.stack||e);process.exit(1);});
