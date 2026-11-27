#!/usr/bin/env node
'use strict';
const fs = require('fs');
const vm = require('vm');
const path = require('path');
const root = path.resolve(__dirname, '..');
const registryData = JSON.parse(fs.readFileSync(path.join(root,'data/stage70-reading-intelligence.json'),'utf8'));
const checks=[];
function check(name, ok, detail='') { checks.push({name,pass:!!ok,detail}); console.log(`${ok?'PASS':'FAIL'} · ${name}${detail?` — ${detail}`:''}`); }
const state = {
  stage65Reading: {
    '1': {saved:true,loggedErrors:[{code:'P',count:2},{code:'T',count:1}]},
    '2': {saved:true,loggedErrors:[{code:'V',count:1}]}
  },
  stage70Reading: {
    '1': {evidence:[{id:'e1',outcome:'incorrect'},{id:'e2',outcome:'unsure'}],ratings:{paraphrase:2,evidence:2,vocabulary:4}},
    '2': {evidence:[{id:'e3',outcome:'confirmed'}],ratings:{pace:2,instructions:4}}
  }
};
const core = {
  updateState(fn) { fn(state); },
  getStateSnapshot() { return state; },
  getPage() { return 'reading'; },
  getDay() { return 1; }
};
const listeners={};
const document = {
  addEventListener(type,fn) { (listeners[type] ||= []).push(fn); },
  getElementById() { return null; },
  querySelector() { return null; }
};
const window = {__IELTS_BOOST_CORE__:core,addEventListener(type,fn){(listeners[`window:${type}`]||=[]).push(fn);}};
class MutationObserver { constructor(fn){this.fn=fn;} observe(){} disconnect(){} }
const context = {window,document,MutationObserver,fetch:async()=>({ok:true,json:async()=>registryData}),console,Date,Math,Number,String,Object,Array,Set,Map,Promise,setInterval,clearInterval};
vm.runInNewContext(fs.readFileSync(path.join(root,'assets/js/stages/stage70-reading-intelligence.js'),'utf8'),context,{filename:'stage70-reading-intelligence.js'});
(async()=>{
  const api=window.IELTSBoostStage70Reading;
  check('Module version',api?.version==='70.0.0-reading-intelligence',api?.version||'missing');
  const info=await api.init();
  check('Module initialization',info.ready&&info.questionTypes===11&&info.evidenceLedger&&info.practiceClockMinutes===60,JSON.stringify(info));
  check('Official task types are 11',registryData.question_types.length===11&&new Set(registryData.question_types.map(x=>x.id)).size===11);
  check('All task types have strategy, trap and evidence guidance',registryData.question_types.every(x=>x.steps?.length>=3&&x.trap&&x.proof));
  check('T/F/NG and Y/N/NG are distinct',api.getQuestionType('true_false_not_given')?.id!==api.getQuestionType('yes_no_not_given')?.id);
  check('Matching headings vs information distinct',api.getQuestionType('matching_headings')?.id!==api.getQuestionType('matching_information')?.id);
  const profile=api.getProfile();
  check('Adaptive profile reads Stage65 errors',profile.errorCounts.P===2&&profile.errorCounts.T===1&&profile.errorCounts.V===1,JSON.stringify(profile.errorCounts));
  check('Adaptive profile reads confidence/evidence signals',profile.evidenceCount===3&&profile.wrong===1&&profile.unsure===1&&profile.ratings.paraphrase===2,JSON.stringify({evidence:profile.evidenceCount,wrong:profile.wrong,unsure:profile.unsure,ratings:profile.ratings}));
  check('Adaptive priorities favour active weaknesses',profile.priorities[0]==='P'||profile.priorities[0]==='T',profile.priorities.join(','));
  const html=api.renderPanel(1);
  check('Panel renders evidence ledger',html.includes('Evidence & paraphrase ledger')&&html.includes('data-s70-action="add-evidence"'));
  check('Panel renders timer',html.includes('60-minute Reading clock')&&html.includes('data-s70-clock="start"'));
  check('Panel renders adaptive profile',html.includes('Reading weakness map')&&html.includes('Save my calibration'));
  check('Question playbook is present',html.includes('QUESTION-TYPE PLAYBOOK')&&html.includes('Choose the task, use its method'));
  check('Clock format',api.clockText(3600)==='60:00'&&api.clockText(59)==='00:59'&&api.clockText(0)==='00:00');
  check('Stage70 ratings map has six dimensions',registryData.skill_ratings.length===6);
  check('Copyright boundaries are explicit',registryData.rights_and_limits?.source_text_reproduced===false&&registryData.rights_and_limits?.publisher_answer_keys_included===false);
  const failed=checks.filter(x=>!x.pass);
  const out={release:'70.0.0-reading-intelligence',suite:'Stage 70 Reading Intelligence logic and render contract',passed:checks.length-failed.length,failed:failed.length,total:checks.length,checks};
  fs.writeFileSync(path.join(root,'docs/STAGE70_RUNTIME_QA.json'),JSON.stringify(out,null,2)+'\n');
  console.log(`\nSTAGE70 JS RESULT: ${out.passed}/${out.total} PASS`);
  process.exitCode=failed.length?1:0;
})().catch(error=>{console.error(error);process.exit(1);});
