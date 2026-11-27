#!/usr/bin/env node
'use strict';
const fs=require('fs'),vm=require('vm'),path=require('path');
const root=path.resolve(__dirname,'..');const data=JSON.parse(fs.readFileSync(path.join(root,'data/stage82-listening-studio.json'),'utf8'));
const stage71=JSON.parse(fs.readFileSync(path.join(root,'data/stage71-listening-intelligence.json'),'utf8'));
const sourceBridge=JSON.parse(fs.readFileSync(path.join(root,'data/stage81-listening-source-bridge.json'),'utf8'));
const state={};let stage71Rows=[],opened=[];
const document={body:{},querySelector:()=>null,querySelectorAll:()=>[],getElementById:()=>null,addEventListener:()=>{},createElement:()=>({}),activeElement:null};
class MutationObserver{constructor(fn){this.fn=fn;}observe(){}disconnect(){}}
const ctx={console,Promise,Set,Map,Math,Number,String,Array,Object,Error,JSON,Date,URL,document,MutationObserver,
 fetch:async()=>({ok:true,json:async()=>data}),
 __IELTS_BOOST_CORE__:{getStateSnapshot:()=>JSON.parse(JSON.stringify(state)),updateState:fn=>fn(state),getDay:()=>14},
 IELTSBoostStage60:{openDay:(day,options)=>opened.push({day,options})},
 IELTSBoostStage81ListeningSource:{getData:()=>sourceBridge,getCheckpoint:week=>sourceBridge.weekly_checkpoints.find(x=>x.week===week)},
 IELTSBoostStage71Listening:{getData:()=>stage71,recordReview:row=>{stage71Rows.push(row);return row;},open:()=>{}},
 addEventListener:()=>{},setTimeout,clearTimeout};
ctx.window=ctx;vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(root,'assets/js/stages/stage82-listening-studio.js'),'utf8'),ctx,{filename:'stage82-listening-studio.js'});
const api=ctx.IELTSBoostStage82ListeningStudio,checks=[];function add(name,ok,detail=''){checks.push({name,ok:!!ok,detail:String(detail)});}
(async()=>{
 try{
  add('Stage82 API and version',!!api&&api.version==='82.0.0-listening-studio');
  const info=await api.init();add('Stage82 initializes with required modules',info.ready&&info.days===84&&info.weeklyPattern===7&&info.workflow===6&&info.rubric===5&&info.scoreScale==='0-10-internal',JSON.stringify(info));
  add('Unrated rubric is rejected',api.calcScore({preparation:null,attention:null,evidence:null,diagnosis:null,repair:null})===null);
  add('Complete rubric scores 0–10',api.calcScore({preparation:2,attention:2,evidence:2,diagnosis:2,repair:2})===10&&api.calcScore({preparation:0,attention:1,evidence:0,diagnosis:1,repair:0})===2);
  const valid={predicted:true,listened:true,reviewed:true,repaired:true,materialStatus:'unseen',evidenceNote:'First listen identified key details; I repaired plural ending errors using transcript.',ratings:{preparation:2,attention:1,evidence:2,diagnosis:1,repair:2},rawCorrect:'',rawTotal:''};
  add('Valid reflection passes validation',api.validateAttempt(valid).valid);
  add('Incomplete practice checklist is rejected',!api.validateAttempt({...valid,repaired:false}).valid);
  add('Missing evidence note is rejected',!api.validateAttempt({...valid,evidenceNote:'too short'}).valid);
  add('Unverified raw accuracy is rejected',!api.validateAttempt({...valid,rawCorrect:'7',rawTotal:'10',keyChecked:false}).valid);
  const verified=api.validateAttempt({...valid,rawCorrect:'7',rawTotal:'10',keyChecked:true});add('Checked raw accuracy remains separate',verified.valid&&verified.score===8&&verified.rawAccuracy.percent===70);
  add('Raw accuracy impossible counts are rejected',!api.validateAttempt({...valid,rawCorrect:'11',rawTotal:'10',keyChecked:true}).valid);
  add('Stage82 has 84 contiguous map entries',data.day_crosswalk.every((x,i)=>x.day===i+1));
  add('Stage82 score is explicitly not IELTS band',data.score_policy.scale==='0-10-internal'&&data.score_policy.not_ielts_band_score===true);
  add('Studio does not claim synthetic tracks are full mock',data.policy.some(x=>x.includes('not official IELTS audio'))&&data.policy.some(x=>x.includes('complete mock')));
  add('84-day interactive map is provided',typeof api.renderMap==='function'&&data.day_crosswalk.length===84);
  add('Local PDF selector and no-upload policy present',fs.readFileSync(path.join(root,'assets/js/stages/stage82-listening-studio.js'),'utf8').includes("accept=\"application/pdf\"")&&data.integrations.progress_storage.includes('backup-manager'));
  const sourceMarkup=api.renderSourceLibrary();add('Source Library reads the Stage81 registry instead of missing Stage82 data',sourceMarkup.includes('IELTS Trainer 2')&&sourceMarkup.includes('Collins Practice Tests for IELTS 2')&&sourceMarkup.includes('Kaplan')&&!/data\.source_registry/.test(fs.readFileSync(path.join(root,'assets/js/stages/stage82-listening-studio.js'),'utf8')));
  add('Source Library exposes the local Stage112 importer and 12-week page locators',sourceMarkup.includes('open-stage112-audio')&&sourceMarkup.includes('Week 12')&&sourceMarkup.includes('16')&&sourceMarkup.includes('64'));
  add('Stage71 adaptive review API is linked',fs.readFileSync(path.join(root,'assets/js/stages/stage82-listening-studio.js'),'utf8').includes('recordReview({questionTypeId:values.questionTypeId'));
  add('Existing Dictation and Shadowing Hub remains linked',fs.readFileSync(path.join(root,'assets/js/stages/stage82-listening-studio.js'),'utf8').includes('open-hub'));
  add('No data-migration or separate IndexedDB added',!fs.readFileSync(path.join(root,'assets/js/stages/stage82-listening-studio.js'),'utf8').includes('indexedDB.open'));
  add('Weekly rotation exactly seven days',data.weekly_pattern.length===7);
  add('Progress key is isolated from previous stores',data.integrations.local_progress_key==='stage82Listening');
  const saved=api.saveAttempt(14,{...valid,questionTypeId:'multiple_choice',outcome:'incorrect',errorId:'paraphrase',confidence:'4'});
  add('Session save writes to the existing local progress state',saved.ok&&state.stage82Listening.sessions['14'].attempts.length===1&&state.stage82Listening.sessions['14'].latestScore===8);
  add('Adaptive link writes a Stage71 review record',saved.stage71Logged&&stage71Rows.length===1&&stage71Rows[0].questionTypeId==='multiple_choice'&&stage71Rows[0].errorId==='paraphrase');
  const second=api.saveAttempt(14,{...valid,materialStatus:'retake'});
  add('Second attempt appends without overwriting history',second.ok&&state.stage82Listening.sessions['14'].attempts.length===2);
 }catch(e){add('Runtime fatal',false,e.stack||e.message);}
 const pass=checks.filter(x=>x.ok).length;console.log(`Stage82 Listening Studio: ${pass}/${checks.length} PASS; ${checks.length-pass} FAIL`);for(const c of checks)console.log(`${c.ok?'PASS':'FAIL'} | ${c.name}${c.detail?' | '+c.detail:''}`);process.exit(pass===checks.length?0:1);
})();
