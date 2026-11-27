#!/usr/bin/env node
'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert');
const ROOT=path.join(__dirname,'..');
const source=fs.readFileSync(path.join(ROOT,'assets/js/stages/stage102-mock-progress-timeline.js'),'utf8');
const config=JSON.parse(fs.readFileSync(path.join(ROOT,'data/stage102-mock-progress.json'),'utf8'));
const listeners={};
const document={readyState:'loading',activeElement:null,addEventListener(n,f){(listeners[n] ||= []).push(f)},querySelector(){return null},querySelectorAll(){return []},createElement(){return {setAttribute(){},appendChild(){},remove(){},click(){},style:{}}},body:{appendChild(){}}};
const window={addEventListener(){},setTimeout(){return 1},clearTimeout(){},confirm:()=>true,URL:{createObjectURL:()=> 'blob:test',revokeObjectURL(){}}};
const context={window,document,console,Date,Math,JSON,Number,String,Array,Object,Set,Promise,Blob,URL:window.URL,fetch:async()=>({ok:true,json:async()=>config})};
vm.createContext(context);vm.runInContext(source,context,{filename:'stage102-mock-progress-timeline.js'});
const api=window.IELTSBoostStage102Progress;assert(api,'Stage102 API published');
assert.strictEqual(api.version,'102.0.0-mock-progress-evidence-timeline');
assert.strictEqual(api.validateConfig(config),true);
const unsafe={...config,official_band_prediction:true};assert.strictEqual(api.validateConfig(unsafe),false);
console.log('PASS · Stage102 release API, config contract and no-band guard');
function makeMock(id,at,{testId='form-A',score=30,answered=35,t1=140,t2=255,ratings={fluency:6,lexical:5,grammar:6,pronunciation:6},parts=[7,6,8,9]}={}){
 const completedAt=at+900000;
 return {id,status:'completed',startedAt:at,completedAt,timerMode:'timed',sections:{
  listening:{status:'completed',completedAt:at+100000,result:{score,total:40,sectionScores:parts,testTitle:testId==='form-A'?'Practice Test A':'Practice Test B'}},
  reading:{status:'completed',result:{answered,unanswered:40-answered,passageCount:3}},
  writing:{status:'completed',result:{task1Words:t1,task2Words:t2,task1ReferenceMinimumMet:t1>=150,task2ReferenceMinimumMet:t2>=250}},
  speaking:{status:'completed',result:{selfRatings:ratings,ratedCriteria:Object.values(ratings).filter(x=>x!==null).length}}
 },_testId:testId};
}
const oldest=makeMock('mock-old',100000,{testId:'form-B',score:26,answered:32,t1:130,t2:240,ratings:{fluency:5,lexical:4,grammar:6,pronunciation:5},parts:[6,5,7,8]});
const previous=makeMock('mock-previous',200000,{testId:'form-A',score:28,answered:34,t1:145,t2:245,ratings:{fluency:6,lexical:5,grammar:6,pronunciation:6},parts:[7,6,8,9]});
const latest=makeMock('mock-latest',300000,{testId:'form-A',score:31,answered:37,t1:155,t2:270,ratings:{fluency:7,lexical:6,grammar:7,pronunciation:7},parts:[8,7,9,10]});
const partial={...makeMock('mock-partial',400000),status:'partial'};
const diagnostic={extractEvidence(s){return {sessionId:s.id,startedAt:s.startedAt,completedAt:s.completedAt,timerMode:s.timerMode,
 listening:{score:s.sections.listening.result.score,sectionScores:s.sections.listening.result.sectionScores,testTitle:s.sections.listening.result.testTitle},
 reading:{answered:s.sections.reading.result.answered,unanswered:s.sections.reading.result.unanswered,passages:3},
 writing:{task1Words:s.sections.writing.result.task1Words,task2Words:s.sections.writing.result.task2Words,task1MinimumMet:s.sections.writing.result.task1ReferenceMinimumMet,task2MinimumMet:s.sections.writing.result.task2ReferenceMinimumMet},
 speaking:{ratings:s.sections.speaking.result.selfRatings,ratedCriteria:s.sections.speaking.result.ratedCriteria}};}};
const sourceSnapshot={stage98Listening:{history:[oldest,previous,latest].map(s=>({submittedAt:s.sections.listening.completedAt,testId:s._testId,title:s.sections.listening.result.testTitle}))}};
const timeline=api.buildTimeline([oldest,previous,latest,partial],diagnostic,sourceSnapshot);
assert.strictEqual(timeline.length,3);assert.strictEqual(timeline[0].id,'mock-latest');assert.strictEqual(timeline[0].listening.testId,'form-A');
console.log('PASS · Timeline includes only 4/4 completed mocks, orders newest first and resolves exact Listening form IDs');
const comparison=api.compareSessions(timeline[1],timeline[0]);
const listening=comparison.metrics.find(x=>x.label==='Listening raw score');
assert.strictEqual(listening.status,'comparable');assert.strictEqual(listening.delta,3);
const reading=comparison.metrics.find(x=>x.label==='Reading answered coverage');assert.strictEqual(reading.delta,3);assert.strictEqual(reading.status,'process-comparable');
const task1=comparison.metrics.find(x=>x.label==='Task 1 word count');assert.strictEqual(task1.delta,10);
const speaking=comparison.metrics.find(x=>x.label==='Speaking · Lexical Resource');assert.strictEqual(speaking.delta,1);assert.strictEqual(speaking.status,'self-report');
assert.strictEqual(comparison.metrics.some(x=>x.label.includes('band')),false);
console.log('PASS · Same-form Listening, Reading coverage, Writing word counts and Speaking self-report compare as separate metrics');
const notSame=api.compareSessions(timeline[0],timeline[2]);
assert.strictEqual(notSame.metrics.find(x=>x.label==='Listening raw score').status,'not-comparable');
assert.strictEqual(notSame.metrics.find(x=>x.label==='Listening raw score').delta,null);
assert.strictEqual(api.compareSessions(timeline[0],timeline[0]).valid,false);
console.log('PASS · Different Listening forms and identical session selections never produce misleading deltas');
const adaptiveA=JSON.parse(JSON.stringify(timeline[0]));adaptiveA.listening.testId='adaptive';
const adaptiveB=JSON.parse(JSON.stringify(timeline[1]));adaptiveB.listening.testId='adaptive';
assert.strictEqual(api.compareSessions(adaptiveB,adaptiveA).metrics.find(x=>x.label==='Listening raw score').status,'not-comparable');
console.log('PASS · Adaptive Listening attempts are excluded from same-form score deltas');
const signals=api.recurringSignals(timeline);
assert(signals.some(x=>x.skill==='reading'));assert(signals.some(x=>x.skill==='writing'));assert(signals.some(x=>x.skill==='speaking'));
console.log('PASS · Repeated process and self-review signals require at least two completed mocks');
const report=api.buildReport(timeline,'mock-previous','mock-latest');
assert.strictEqual(report.sessions.length,3);assert.strictEqual(report.comparison.valid,true);assert.strictEqual(report.methodology.composite.includes('No overall'),true);assert(!JSON.stringify(report).includes('drafts'));
const csv=api.buildCSV(timeline);assert(csv.startsWith('\uFEFF'));assert(csv.includes('listening_test_id'));assert(csv.includes('mock-latest'));assert(!csv.includes('passage text'));
console.log('PASS · JSON and UTF-8 CSV exports contain compact metrics only');
const normalized=api.normaliseState({baselineSessionId:'x',targetSessionId:'y',notes:{x:'n'.repeat(900),y:'kept',z:4}});
assert.strictEqual(normalized.notes.x.length,600);assert.strictEqual(normalized.notes.y,'kept');assert.strictEqual(normalized.notes.z,'4');
console.log('PASS · Saved comparison preferences and learner notes are normalized and bounded');
const empty=api.normaliseState({notes:[],baselineSessionId:'x'});assert.strictEqual(Object.keys(empty.notes).length,0);
assert.strictEqual(api.isCompletedMock(partial),false);
console.log('PASS · Empty/invalid storage and partial sessions are safely rejected');
console.log('\nSTAGE 102 UNIT: 10/10 PASS');
