'use strict';
const fs=require('fs'),vm=require('vm'),path=require('path');
const root=path.resolve(__dirname,'..');
const config=JSON.parse(fs.readFileSync(path.join(root,'data/stage75-focus-arena.json'),'utf8'));
let coreState={
  errors:[{id:'CORE-RESOLVED',skill:'Other',type:'General',what:'Historical resolved issue from an unclassified task',resolved:true},{id:'CORE-1',skill:'Reading',kind:'Paraphrase',what:'Missed the author paraphrase',cause:'Matched a single repeated keyword',fix:'Locate the sentence that preserves the whole meaning',evidence:'D1-R-Q4',date:'2026-11-20',resolved:false}],
  scores:{'1:reading':{score:6.2,submittedAt:'2026-11-18T00:00:00Z'},'1:listening':{score:7.1,submittedAt:'2026-11-19T00:00:00Z'},...Object.fromEntries(Array.from({length:16},(_,i)=>[`${i+2}:listening`,{score:9.2,submittedAt:`2026-11-${String(i+20).padStart(2,'0')}T00:00:00Z`}]))},
  writingReviews:{'1':{task1:{score:7.5,reviewedAt:'2026-11-20T00:00:00Z'},task2:{score:6.8,reviewedAt:'2026-11-20T00:00:00Z'}}},
  stage65Reading:{'1':{loggedErrors:[{code:'P',label:'Paraphrase recognition',cause:'Keyword matching',fix:'Check equivalent meaning',count:1,at:'2026-11-19T00:00:00Z'}]}},
  stage70Reading:{'1':{evidence:[{id:'R70-1',question:'Evidence check',outcome:'incorrect',reasoning:'I chose a matching word, not the claim',location:'Paragraph C',confidence:2,at:'2026-11-19T00:00:00Z'}]}},
  stage71Listening:{reviews:[{id:'L71-1',questionTypeId:'form_completion',outcome:'unsure',errorId:'distractor',note:'Correction cue was missed',day:1,createdAt:'2026-11-19T00:00:00Z'}]},
  stage72Speaking:{days:{'1':{errors:[{type:'grammar',actual:'I have went there',repair:'I have been there',reason:'Past participle form',updatedAt:'2026-11-20T00:00:00Z'}],scores:{fluency:6,lexical:6,grammar:5.5,pronunciation:6.5}}}}
};
let advancedState={activeTab:'focus',errors:[{id:'ADV-T1',skill:'Writing Task 1',kind:'Overview',what:'Overview missed two main features',cause:'The key patterns were not grouped',fix:'Choose two dominant features before drafting',evidence:'C10-T1',date:'2026-11-19',resolved:false,source:'stage67-task1'},{id:'ADV-1',skill:'Writing Task 2',kind:'Task Response',what:'One part of the question was only partly addressed',cause:'The plan had one main idea only',fix:'Map each question instruction to a separate paragraph',evidence:'Cambridge 18 Test 2',date:'2026-11-19',resolved:false,source:'stage74-task2'}],scores:[{id:'W1',type:'writing1',score:6.2,day:1,date:'2026-11-18'},{id:'W2',type:'writing2',score:6.0,day:1,date:'2026-11-19'}]};
const listeners={};
const fakeInputs={
 '#s75-new-skill':{value:'writing2'},'#s75-new-kind':{value:'Task response / relevance'},'#s75-new-what':{value:'My argument did not address the second instruction clearly.'},'#s75-new-cause':{value:'I planned only one supporting reason and missed the second instruction.'},'#s75-new-fix':{value:'Underline every instruction and allocate one clear idea to each part.'},'#s75-new-evidence':{value:'Cambridge 18 Test 3 Task 2'},
 '#s75-arena-cause':{value:'I did not map every task instruction to a clear point before writing.'},'#s75-arena-repair':{value:'I will plan one direct answer for each instruction and verify the paragraph link.'},'#s75-arena-transfer-id':{value:'C18-T4-Task2-new-attempt'},'#s75-arena-transfer':{value:'On a separate prompt I wrote two distinct claims, then checked each paragraph against the question wording.'},'#s75-arena-confirm':{checked:true}
};
const host={innerHTML:''};
let focusedTab='';
const fakeTabs=['overview','errors','adaptive','arena'].map(id=>({dataset:{s75View:id},focus(){focusedTab=id;}}));
const doc={
  readyState:'complete',
  addEventListener:(type,fn)=>{(listeners[type]||(listeners[type]=[])).push(fn);},
  querySelector:(selector)=>selector==='#ib4050-tabpanel'?host:(selector.startsWith('.s75-subnav [data-s75-view=')?fakeTabs.find(x=>x.dataset.s75View===selector.match(/\"([^\"]+)\"/)?.[1]):(fakeInputs[selector]||null)),
  querySelectorAll:(selector)=>selector==='.s75-subnav [data-s75-view]'?fakeTabs:[],
  createElement:()=>({id:'',className:'',textContent:'',classList:{add(){},remove(){}},setAttribute(){},appendChild(){},_timer:null}),
  body:{appendChild(){}}
};
const CORE={
  getDay:()=>1,
  getStateSnapshot:()=>JSON.parse(JSON.stringify(coreState)),
  updateState(fn){fn(coreState);return JSON.parse(JSON.stringify(coreState));}
};
const ADV={getStateSnapshot:()=>JSON.parse(JSON.stringify(advancedState)),setExtensionState(){return true;}};
const window={__IELTS_BOOST_CORE__:CORE,__IELTS_BOOST_ADVANCED_STUDIO__:ADV,IELTSBoostStage60:{getState:()=>({errors:[{id:'S60-1',kind:'spelling',what:'Spelling error in final answer',cause:'Did not verify plural form',fix:'Check the noun form before submitting',day:1}]})},addEventListener(){}};
const fetch=async()=>({ok:true,status:200,json:async()=>config});
const ctx={window,document:doc,fetch,console,Math,Date,JSON,Object,Array,Set,Map,String,Number,RegExp,Error,TypeError,Promise,Intl,setTimeout:(fn)=>{fn();return 1;},clearTimeout(){}};
vm.runInNewContext(fs.readFileSync(path.join(root,'assets/js/stages/stage75-unified-focus.js'),'utf8'),ctx,{filename:'stage75-unified-focus.js'});
const api=window.IELTSBoostStage75Focus;
const results=[];
function check(name,condition,detail=''){results.push({name,pass:!!condition,detail});if(!condition)console.error('FAIL',name,detail);}
(async()=>{
 const init=await api.init();
 check('Module initializes',init.ready&&init.version==='75.0.0-unified-focus');
 check('Four focus subviews',init.subviews===4);
 check('Five skill domains',init.skills===5);
 check('Core backup persistence selected',init.saveTarget==='core-backup-state');
 let errors=api.getErrors();
 check('Legacy and module logs aggregated',errors.some(x=>x.id==='CORE-RESOLVED'&&x.skill==='general')&&errors.some(x=>x.id==='CORE-1')&&errors.some(x=>x.id==='ADV-1')&&errors.some(x=>x.source==='Reading Studio')&&errors.some(x=>x.source==='Reading Evidence Ledger')&&errors.some(x=>x.source==='Listening Review Log')&&errors.some(x=>x.source==='Speaking Studio')&&errors.some(x=>x.source==='Listening Hub'),`count=${errors.length}`);
 check('Stable ID dedupe applied',new Set(errors.map(x=>x.id+'|'+x.skill)).size===errors.length);
 const profile=api.getProfile();
 check('Adaptive profile covers five skills',profile.bySkill.length===5);
 check('Adaptive recommendation transparent',profile.priority&&profile.reason.length>10&&['low','medium','high'].includes(profile.confidence));
 check('Confidence is calculated per priority skill, not across the whole account',profile.totalSamples>=15&&profile.priority.samples<5&&profile.confidence==='low');
 check('Task 1 and Task 2 writing reviews feed separate adaptive domains',profile.bySkill.find(x=>x.id==='writing1').results>=1&&profile.bySkill.find(x=>x.id==='writing2').results>=1);
 let html=api.render();
 check('Overview is low-distraction and clear',html.includes('Bugun faqat eng muhim bitta narsaga')&&html.includes('Repair challenge’ni boshlash')&&!html.includes('data-s75-leaderboard'));
 activeViewTest();
 function activeViewTest(){
   // Select the Error Lab through the delegated click event.
   const target={closest(selector){return selector==='[data-s75-view]'?{dataset:{s75View:'errors'}}:null;}};
   listeners.click[0]({target});
 }
 html=api.render();
 check('Error Lab has skill, status and search filters',html.includes('s75-error-filter')&&html.includes('s75-error-status-filter')&&html.includes('s75-error-search'));
 check('Focus Hub uses accessible tab and panel semantics',html.includes('role=\"tablist\"')&&html.includes('role=\"tabpanel\"')&&html.includes('aria-selected=\"true\"'));
 let prevented=false;
 listeners.keydown[0]({target:{closest:()=>fakeTabs[0]},key:'ArrowRight',preventDefault(){prevented=true;}});
 check('Keyboard arrow moves Focus Hub tab and focus',prevented&&focusedTab==='errors'&&api.render().includes('id=\"s75-tab-errors\" aria-controls=\"s75-content\" data-s75-view=\"errors\" class=\"active\"'));
 check('Error provenance keeps Stage 73 / Stage 74 source IDs',api.getErrors().some(x=>x.source==='stage74-task2')&&api.getErrors().some(x=>x.source==='stage67-task1'));
 check('Error Lab renders old skill errors',html.includes('CORE-1')&&html.includes('Missed the author paraphrase')&&html.includes('Writing Task 2'));
 // Save a new, evidence-based record into the canonical core Error Log.
 api.saveError();
 check('New error is written to core Error Log',coreState.errors.some(x=>x.source==='stage75-unified-error-lab'));
 check('New error fields preserved',coreState.errors.some(x=>(x.cause||'').includes('second instruction')&&(x.fix||'').includes('Underline every instruction')));
 check('Unified log includes new record',api.getErrors().some(x=>x.source==='Unified Error Lab'&&x.what.includes('second instruction')));
 // Historical pre-resolved and unclassified records must remain reopenable and correctly categorized.
 api.markResolved('CORE-RESOLVED');
 check('Originally-resolved legacy error can be reopened',api.getErrors().find(x=>x.id==='CORE-RESOLVED').resolved===false);
 // Resolve and reopen a core record via delegated click.
 listeners.click[0]({target:{closest(selector){return selector==='[data-s75-view]'?null:selector==='[data-s75-action]'?{dataset:{s75Action:'resolve',s75Id:'CORE-1'}}:null;}}});
 check('Existing core error can be resolved',coreState.errors.find(x=>x.id==='CORE-1').resolved===true);
 listeners.click[0]({target:{closest(selector){return selector==='[data-s75-view]'?null:selector==='[data-s75-action]'?{dataset:{s75Action:'resolve',s75Id:'CORE-1'}}:null;}}});
 check('Existing core error can be reopened',coreState.errors.find(x=>x.id==='CORE-1').resolved===false);
 // Select a real open error, then save a learner-confirmed transfer mission.
 const errorId=api.getErrors().find(x=>!x.resolved)?.id;
 listeners.click[0]({target:{closest(selector){return selector==='[data-s75-view]'?null:selector==='[data-s75-action]'?{dataset:{s75Action:'mission',s75Id:errorId}}:null;}}});
 check('Arena can be opened from a real error',api.getState().arena.selectedErrorId===errorId);
 listeners.click[0]({target:{closest(selector){return selector==='[data-s75-view]'?null:selector==='[data-s75-action]'?{dataset:{s75Action:'complete-mission',errorId}}:null;}}});
 check('Repair Arena mission saved from evidence',api.getState().arena.history.length===1);
 check('Arena mission keeps learner-confirmed provenance',api.getState().arena.history[0].claim.includes('not automatic correctness'));
 check('Arena progress persists in core state',!!coreState.stage75Unified&&coreState.stage75Unified.arena.history.length===1);
 check('Transfer confirmation closes issue as learner-resolved, not mastery',api.getErrors().find(x=>x.id===errorId)?.resolved===true&&api.getState().arena.history[0].claim.includes('not automatic correctness'));
 // Duplicate transfer ID must be blocked.
 let before=api.getState().arena.history.length;
 listeners.click[0]({target:{closest(selector){return selector==='[data-s75-view]'?null:selector==='[data-s75-action]'?{dataset:{s75Action:'complete-mission',errorId}}:null;}}});
 check('Duplicate transfer attempt is blocked',api.getState().arena.history.length===before);
 // Filters and mode changes persist without timers.
 listeners.change[0]({target:{id:'s75-error-filter',value:'speaking'}});
 check('Skill filter changes retain selection',api.render().includes('id="s75-error-filter"><option value="all"')===false);
 listeners.click[0]({target:{closest(selector){return selector==='[data-s75-view]'?{dataset:{s75View:'errors'}}:null;}}});
 listeners.change[0]({target:{id:'s75-error-filter',value:'all'}});
 listeners.change[0]({target:{id:'s75-error-search',value:'paraphrase'}});
 check('Error search narrows the rendered log',api.render().includes('Missed the author paraphrase')&&!api.render().includes('Historical resolved issue'));
 listeners.change[0]({target:{id:'s75-intensity',value:'light'}});
 check('Adaptive intensity preference persists',api.getState().adaptive.intensity==='light');
 check('No forced countdown or generated IELTS prompt in arena',!api.render().includes('00:')&&!api.render().includes('timer')&&!config.arena_policy.publisher_questions_embedded);
 const failed=results.filter(x=>!x.pass);
 console.log(JSON.stringify({suite:'Stage 75 Unified Focus Runtime',total:results.length,passed:results.length-failed.length,failed:failed.length,results},null,2));
 if(failed.length)process.exitCode=1;
})();
