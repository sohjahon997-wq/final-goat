#!/usr/bin/env node
'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert');
const ROOT=path.join(__dirname,'..');
const source=fs.readFileSync(path.join(ROOT,'assets/js/stages/stage101-mock-diagnostic.js'),'utf8');
const config=JSON.parse(fs.readFileSync(path.join(ROOT,'data/stage101-mock-diagnostic.json'),'utf8'));
const listeners={};
const document={readyState:'loading',activeElement:null,addEventListener(n,f){(listeners[n] ||= []).push(f)},querySelector(){return null},querySelectorAll(){return []},createElement(){return {setAttribute(){},appendChild(){},remove(){},click(){},style:{}}},body:{appendChild(){}}};
const window={addEventListener(){},setTimeout(){return 1},clearTimeout(){},confirm:()=>true,URL:{createObjectURL:()=> 'blob:test',revokeObjectURL(){}}};
const context={window,document,console,Date,Math,JSON,Number,String,Array,Object,Set,Promise,Blob,URL:window.URL,fetch:async()=>({ok:true,json:async()=>config})};
vm.createContext(context);vm.runInContext(source,context,{filename:'stage101-mock-diagnostic.js'});
const api=window.IELTSBoostStage101Diagnostic;assert(api,'Stage101 API published');
assert.strictEqual(api.version,'101.0.0-mock-diagnostic-action-plan');assert.strictEqual(api.validateConfig(config),true);
const invalid={...config,official_band_prediction:true};assert.strictEqual(api.validateConfig(invalid),false);
console.log('PASS · Stage101 API release and diagnostic contract');
const makeMock=(id,score=31)=>({id,status:'completed',startedAt:1700000000000,completedAt:1700009600000,timerMode:'timed',sections:{
 listening:{status:'completed',result:{score,total:40,sectionScores:[8,6,9,8],testTitle:'Mock A'}},
 reading:{status:'completed',result:{answered:37,unanswered:3,passageCount:3}},
 writing:{status:'completed',result:{task1Words:132,task2Words:278,task1ReferenceMinimumMet:false,task2ReferenceMinimumMet:true}},
 speaking:{status:'completed',result:{audioParts:3,selfRatings:{fluency:6,lexical:5,grammar:7,pronunciation:6},ratedCriteria:4}}
}});
const mock=makeMock('completed-01');
assert.strictEqual(api.isCompletedMock(mock),true);
const evidence=api.extractEvidence(mock);
assert.strictEqual(evidence.listening.score,31);assert.deepStrictEqual(JSON.parse(JSON.stringify(evidence.listening.sectionScores)),[8,6,9,8]);
assert.strictEqual(evidence.reading.answered,37);assert.strictEqual(evidence.reading.unanswered,3);
assert.strictEqual(evidence.writing.task1Words,132);assert.strictEqual(evidence.writing.task1MinimumMet,false);
assert.strictEqual(evidence.speaking.ratedCriteria,4);
console.log('PASS · Completed Full Mock evidence extracts exact per-skill source fields');
const diagnostic=api.buildDiagnostic(mock);
assert.strictEqual(diagnostic.analysis.lowestListeningPart.part,2);
assert.strictEqual(diagnostic.analysis.lowestSpeaking.criteria[0],'lexical');
assert(diagnostic.analysis.findings.some(x=>x.skill==='reading'&&x.level==='coverage'));
assert(diagnostic.analysis.findings.some(x=>x.skill==='writing'&&x.level==='task-requirement'));
assert(diagnostic.analysis.findings.some(x=>x.skill==='speaking'&&x.level==='self-report'));
console.log('PASS · Diagnostic findings retain metric-specific provenance and avoid cross-skill scoring');
const plan=api.createPlan(mock,1700009999999);
assert.strictEqual(plan.actions.length,7);assert.deepStrictEqual(JSON.parse(JSON.stringify(plan.actions.map(x=>x.day))),[1,2,3,4,5,6,7]);
assert.strictEqual(plan.actions[5].skill,'writing');assert.strictEqual(api.progress(plan).percent,0);
plan.actions[0].status='done';plan.actions[0].completedAt=1700010000000;
assert.strictEqual(api.progress(api.normaliseState({plans:[plan],activePlanId:plan.id}).plans[0]).done,1);
console.log('PASS · Seven-day personalized action plan, task completion and progress');
const partial={...mock,id:'partial-01',status:'partial'};
assert.strictEqual(api.isCompletedMock(partial),false);assert.strictEqual(api.extractEvidence(partial),null);
assert.throws(()=>api.createPlan(partial),/to‘liq yakunlangan/);
console.log('PASS · Incomplete and timed-out sessions cannot generate completed-mock diagnostic');
const missing=makeMock('missing-01');missing.sections.listening.result={score:27};missing.sections.reading.result={answered:40,unanswered:0};missing.sections.writing.result={task1Words:160,task2Words:260,task1ReferenceMinimumMet:true,task2ReferenceMinimumMet:true};missing.sections.speaking.result={selfRatings:{fluency:7,lexical:null,grammar:7,pronunciation:8},ratedCriteria:3};
const missingDiag=api.buildDiagnostic(missing);
assert.strictEqual(missingDiag.evidence.listening.sectionScores,null);
assert(!missingDiag.analysis.findings.some(x=>x.skill==='listening'&&x.level==='relative'));
assert(missingDiag.analysis.findings.some(x=>x.skill==='speaking'&&x.level==='incomplete-self-report'));
assert(missingDiag.analysis.findings.some(x=>x.skill==='reading'&&/40 ta/.test(x.label)));
console.log('PASS · Missing section detail is reported as unavailable, not inferred');
const unsafe=makeMock('unsafe-01');unsafe.sections.speaking.result.selfRatings={fluency:10,lexical:0,grammar:'x',pronunciation:5};
const safe=api.extractEvidence(unsafe);
assert.deepStrictEqual(JSON.parse(JSON.stringify(safe.speaking.ratings)),{fluency:null,lexical:null,grammar:null,pronunciation:5});
console.log('PASS · Self-rating values are range-validated and invalid values discarded');
const normalized=api.normaliseState({plans:[{id:'bad',actions:[{day:1}]},{...plan,id:'valid'}],activePlanId:'bad'});
assert.strictEqual(normalized.plans.length,1);assert.strictEqual(normalized.activePlanId,'valid');
assert.strictEqual(normalized.plans[0].actions.length,7);
console.log('PASS · Saved plan storage schema validates and clamps invalid records');
const json=JSON.stringify(plan);
assert(!json.includes('drafts')&&!json.includes('clips'));
console.log('PASS · Stored plan contains compact metrics only, never essays or audio clip data');
const actions=api.buildActions(diagnostic.evidence,diagnostic.analysis);
assert.strictEqual(actions.length,7);assert(actions.every(x=>x.instruction&&x.rationale&&x.evidence));
assert(actions[6].instruction.includes('timed Full Mock'));
console.log('PASS · Each plan task has action, reason and evidence with repeat-mock closure');
console.log('\nSTAGE 101 UNIT: 10/10 PASS');
