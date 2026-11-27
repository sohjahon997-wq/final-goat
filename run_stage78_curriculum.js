#!/usr/bin/env node
'use strict';
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const ROOT=__dirname+'/..';
const payload=JSON.parse(fs.readFileSync(ROOT+'/data/stage78-learning-route.json','utf8'));
const inserted=[];
const host={querySelector:s=>null,insertBefore:(node)=>inserted.push(node)};
const document={getElementById:id=>id==='app'?host:null,createElement:tag=>({tagName:tag,dataset:{},attrs:{},setAttribute(k,v){this.attrs[k]=v;}})};
class MutationObserver{constructor(cb){this.cb=cb}observe(){}}
const window={MutationObserver,__IELTS_BOOST_CORE__:{getPage:()=> 'plan',getDay:()=>29}};
const context={window,document,fetch:async()=>({ok:true,json:async()=>payload}),Object,Array,Math,Number,String,Error,Promise};
vm.runInNewContext(fs.readFileSync(ROOT+'/assets/js/stages/stage78-curriculum-route.js','utf8'),context);
(async()=>{
 const info=await window.IELTSBoostStage78Curriculum.init();
 assert.strictEqual(info.ready,true);assert.strictEqual(info.days,84);assert.strictEqual(info.articleDays,61);assert.strictEqual(info.nationalGeographicDays,23);assert.strictEqual(info.checkpoints,5);
 assert.strictEqual(inserted.length,1,'plan view panel must be injected');
 assert(inserted[0].innerHTML.includes('84 kunlik yo‘l xaritasi'));
 assert(inserted[0].innerHTML.includes('DAY 29 · WEEK 5'));
 assert(inserted[0].innerHTML.includes('Checkpoint xaritasi'));
 console.log('STAGE78 84-day route validation and plan-panel injection PASS');
})().catch(error=>{console.error(error);process.exitCode=1;});
