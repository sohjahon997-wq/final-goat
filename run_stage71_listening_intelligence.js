#!/usr/bin/env node
'use strict';
const fs=require('fs');
const path=require('path');
const vm=require('vm');
const root=path.resolve(__dirname,'..');
const data=JSON.parse(fs.readFileSync(path.join(root,'data/stage71-listening-intelligence.json'),'utf8'));
const app=JSON.parse(fs.readFileSync(path.join(root,'data/app-data.json'),'utf8'));
const checks=[];
function check(name,ok,detail=''){checks.push({name,pass:!!ok,detail});console.log(`${ok?'PASS':'FAIL'} · ${name}${detail?` — ${detail}`:''}`);}
const state={stage71Listening:{reviews:[]}};
let launchedDay=null,launchedExamMode=null;
const s60={
  attempts:[{id:'a1',accuracyPct:60,correctMarks:3,totalMarks:5,createdAt:'2026-11-21'}],
  dictations:[{id:'d1',werRate:0.25}],
  errors:[{kind:'distractor'},{kind:'number-name'},{kind:'distractor'}],
  items:[{id:'import-1',accent:'British'},{id:'import-2',accent:'Australian'}]
};
const core={updateState(fn){fn(state);},getStateSnapshot(){return JSON.parse(JSON.stringify(state));}};
const document={
  body:{appendChild(){}},
  querySelector(){return null;},
  createElement(){return {setAttribute(){},classList:{add(){},remove(){}},focus(){},appendChild(){}};},
  addEventListener(){}
};
const window={__IELTS_BOOST_CORE__:core,IELTSBoostStage60:{getState:()=>s60,openDay:(day,options)=>{launchedDay=day;launchedExamMode=options?.examMode;return true;}},addEventListener(){},setTimeout(){return 1;},MutationObserver:class{observe(){} disconnect(){}}};
const context={window,document,fetch:async()=>({ok:true,json:async()=>data}),console,Date,Math,Number,String,Object,Array,Set,Map,Promise,MutationObserver:window.MutationObserver};
vm.runInNewContext(fs.readFileSync(path.join(root,'assets/js/stages/stage71-listening-intelligence.js'),'utf8'),context,{filename:'stage71-listening-intelligence.js'});
(async()=>{
  const api=window.IELTSBoostStage71Listening;
  check('Module version',api?.version==='71.0.0-listening-intelligence',api?.version||'missing');
  const info=await api.init();
  check('Module initialization',info.ready&&info.questionTypes===10&&info.tracks===84&&info.questionCount===420,JSON.stringify({ready:info.ready,types:info.questionTypes,tracks:info.tracks,questions:info.questionCount}));
  check('Official structure: four parts, forty questions, approximate thirty minutes',data.official_test_format.parts.length===4&&data.official_test_format.questions===40&&data.official_test_format.approximate_minutes===30);
  check('Official playback and ordering guidance',data.official_test_format.recordings_played_once===true&&data.official_test_format.question_order_follows_recording===true);
  check('Ten unique official task groups',data.question_types.length===10&&new Set(data.question_types.map(x=>x.id)).size===10);
  check('Every task group has step-by-step strategy, trap and proof rule',data.question_types.every(x=>x.steps.length>=4&&x.trap&&x.proof));
  check('Cross-cutting listening skill library',data.cross_cutting_skills.length>=7&&data.cross_cutting_skills.every(x=>x.look_for));
  const dayListening=Array.from({length:84},(_,i)=>JSON.parse(fs.readFileSync(path.join(root,`data/days/day-${String(i+1).padStart(2,'0')}.json`),'utf8')).core.listening);
  check('84-day track map matches lazy day-shard titles and question counts',data.track_index.length===84&&data.track_index.every((x,i)=>x.day===i+1&&x.title===dayListening[i].title&&x.question_count===dayListening[i].questions.length));
  check('420 original questions accounted for without duplicating prompts',data.track_policy.bundled_question_count===dayListening.reduce((n,d)=>n+d.questions.length,0)&&!JSON.stringify(data).includes('evidence phrase text'));
  check('Bundled tracks are explicitly synthetic, rasmiy IELTS yozuvlari',data.track_index.every(x=>x.voice_profile==='synthetic_voice'&&x.official_ielts_audio===false)&&data.track_policy.not_a_mock_test===true);
  check('No publisher question text, transcript, answer keys, or official audio',Object.values(data.rights_and_limits).every(x=>x===false));
  const p=api.getProfile();
  check('Reads Stage60 quiz attempts and raw marks',p.attempts===1&&p.scoredAttempts===1&&p.rawMarks===3&&p.maxMarks===5&&p.rawAccuracy===60,JSON.stringify({attempts:p.attempts,marks:p.rawMarks+'/'+p.maxMarks,accuracy:p.rawAccuracy}));
  check('Reads Stage60 dictation and calculates WER mean',p.dictations===1&&p.meanWer===0.25);
  check('Maps Stage60 error categories',p.errors===3&&p.errorCounts.distractor===2&&p.errorCounts.number_name===1);
  check('Accent labels count as learner metadata, not verified',p.labelledImportedAudio===2&&p.labelledAccents.length===2);
  const saved=api.recordReview({questionTypeId:'matching',outcome:'incorrect',errorId:'distractor',confidence:2,day:7,note:'I chose the first idea before the correction.'});
  check('Review log validates and persists to local core state',saved.questionTypeId==='matching'&&state.stage71Listening.reviews.length===1);
  const p2=api.getProfile();
  check('Adaptive profile identifies the reviewed weak task type',p2.typePriority[0]?.id==='matching'&&p2.typeStats.matching.incorrect===1,p2.typePriority.map(x=>x.id).join(','));
  check('Recommendation engine returns evidence-based repair actions',api.buildRecommendations(p2).actions.length>=3&&api.buildRecommendations(p2).primaryType.id==='matching');
  check('Overview renders official format and synthetic-audio limits',api.renderPanel().includes('4 parts · 40 questions')&&api.renderPanel().includes('rasmiy IELTS yozuvlari'));
  check('Task strategies view renders ten official options',api.renderStrategies().includes('10 OFFICIAL QUESTION TYPES')&&data.question_types.every(x=>api.renderStrategies().includes(x.name)));
  check('Review log view renders validated form and history',api.renderReview().includes('data-s71-review-form')&&api.renderReview().includes('Matching'));
  check('Track index view renders all 84 original tracks',api.renderTracks().includes('DAY 84')&&api.renderTracks().includes('Synthetic voice'));
  check('Natural audio resource panel discloses label limitations',api.renderResources().includes('0')&&api.renderResources().includes('metadata'));
  check('Stage60 day launcher bridges into strict one-play mode',api.openDay(12)===true&&launchedDay===12&&launchedExamMode===true);
  check('Invalid review and day are rejected',(()=>{try{api.recordReview({questionTypeId:'unknown',outcome:'wrong'});return false;}catch(e){return true;}})()&&(()=>{try{api.openDay(99);return false;}catch(e){return true;}})());
  const failed=checks.filter(x=>!x.pass);
  const out={release:'72.0.0-speaking-intelligence',suite:'Stage71 Listening Intelligence runtime, adaptive review and source-integrity tests',passed:checks.length-failed.length,failed:failed.length,total:checks.length,checks};
  fs.writeFileSync(path.join(root,'docs/STAGE71_RUNTIME_QA.json'),JSON.stringify(out,null,2)+'\n');
  console.log(`\nSTAGE71 JS RESULT: ${out.passed}/${out.total} PASS`);
  process.exitCode=failed.length?1:0;
})().catch(error=>{console.error(error);process.exit(1);});
