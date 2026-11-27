#!/usr/bin/env node
'use strict';
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const ROOT=__dirname+'/..';
const contract=vm.runInNewContext(`(()=>{${fs.readFileSync(ROOT+'/assets/js/core/contract.js','utf8')} return window.IELTSBoostContract;})()`,{window:{}});
const payload=JSON.parse(fs.readFileSync(ROOT+'/data/app-data.json','utf8'));
const ids=['stage58-adaptive','stage59-scoring','stage60-listening','stage65-reading','stage66-speaking','stage69-resource-intelligence','stage70-reading-intelligence','stage71-listening-intelligence','stage72-speaking-intelligence','stage73-writing-task1-ultimate','stage74-writing-task2-ultimate','stage75-unified-focus'];
const makeContext=app=>{const w={IELTSBoostContract:contract,IELTSBoostArchitecture:{getModule:id=>ids.includes(id)?{status:'ready'}:null}};const d={getElementById:id=>id==='appData'?{textContent:JSON.stringify(app)}:null};const c={window:w,document:d,Set,Object,Array,JSON,String,Number,Error};vm.runInNewContext(fs.readFileSync(ROOT+'/assets/js/stages/stage77-integrity-guard.js','utf8'),c);return w.IELTSBoostStage77Integrity;};
const before=JSON.stringify(payload);const api=makeContext(payload);const result=api.init();
assert.strictEqual(result.ready,true);assert.strictEqual(result.failed,0);assert.strictEqual(result.passed,10);assert.strictEqual(result.mode,'read-only');assert.strictEqual(result.stateMigration,'none');assert.strictEqual(JSON.stringify(payload),before,'guard must not mutate app data');
const damaged=JSON.parse(before);damaged.library.articles[0].vocabulary_item_count=11;
assert.throws(()=>makeContext(damaged).init(),/Stage 77 integrity guard failed/,'damaged canonical data must be rejected');
console.log(`STAGE77 ${result.passed}/${result.checks.length} PASS; read-only integrity guard and fail-closed test PASS`);
