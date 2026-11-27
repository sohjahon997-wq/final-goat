'use strict';
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const assert=require('node:assert/strict');
const ROOT=path.resolve(__dirname,'..');
const app=JSON.parse(fs.readFileSync(path.join(ROOT,'data/app-data.json'),'utf8'));
const ng=JSON.parse(fs.readFileSync(path.join(ROOT,'data/stage65-national-geographic-vocabulary.json'),'utf8'));
const source=fs.readFileSync(path.join(ROOT,'assets/js/stages/stage65-reading-studio.js'),'utf8');
const article55=app.library.articles.find(a=>Number(a.number)===55);
const state={stage65Reading:{'55':{sourceWords:[{term:'word1',meaning:'meaning1'},{term:'word2',meaning:'meaning2'},{term:'word3',meaning:'meaning3'},{term:'word4',meaning:'meaning4'},{term:'word5',meaning:'meaning5'}]}},errors:[]};
const listeners={};let observerCallback=null;let renderedHtml='';let renderCount=0;
const checks=[];function check(c,n){assert.ok(c,n);checks.push({name:n,status:'PASS'});}
const root={};
const panel={querySelector:()=>null,querySelectorAll:()=>[]};
const host={parentNode:{querySelector:()=>null},nextElementSibling:panel,insertAdjacentHTML(_w,html){renderedHtml=html;this.nextElementSibling=panel;}};
const document={
 getElementById(id){if(id==='appData')return {textContent:JSON.stringify(app)};if(id==='app')return root;return null;},
 addEventListener(name,fn){listeners[name]=fn;},
 querySelector(sel){if(sel==='#app .stage64-reading-source')return host;return null;}
};
const core={getDay:()=>62,getPage:()=> 'reading',getStateSnapshot:()=>state,updateState(fn){fn(state);return true;},render(){renderCount++;}};
class FakeMutationObserver{constructor(fn){observerCallback=fn;}observe(){}disconnect(){}}
const window={__IELTS_BOOST_CORE__:core,addEventListener(name,fn){listeners['window:'+name]=fn;}};
const ctx={window,document,console,MutationObserver:FakeMutationObserver,fetch:async()=>({ok:true,status:200,json:async()=>ng}),setTimeout,clearTimeout,Date,Map,Set,Object,Array,String,Number,Math,JSON,Promise,Error};
vm.runInNewContext(source,ctx,{filename:'stage65-reading-studio.js'});
const api=window.IELTSBoostStage65Reading;
(async()=>{
 check(api.version==='65.2.0-source-sha-verified','source-only Reading API initialized');
 check(api.getArticleForDay(55)?.number===55,'Article 55 metadata resolves for day 55');
 check(api.getDueArticleForDay(62)?.number===55,'day 62 includes Article 55 seven-day retrieval review');
 api.init();
 await new Promise(resolve=>setImmediate(resolve));
 check(api.getNationalGeographicSession(62)?.vocabulary.length===5,'day 62 National Geographic session exposes five page-located terms');
 check(!!observerCallback,'Reading page observer is initialized');
 observerCallback();
 check(renderedHtml.includes('National Geographic reading lab'),'Day 62 NG Reading panel renders');
 check(renderedHtml.includes('7-day retrieval review')&&renderedHtml.includes('Article 55'),'cross-period review card is rendered in NG week');
 check(renderedHtml.includes('PDF 17–21')||renderedHtml.includes('17–21'),'NG source PDF page locator is displayed');
 check(renderedHtml.includes('data-s65-error="observed"'),'manual evidence/error observation input is displayed');
 check(!renderedHtml.includes(article55.title+' full text')&&!renderedHtml.includes('matching_answers'),'copyrighted article text and book answer keys are not rendered');
 const error=api.storeError(62,'P','I treated an implication as a directly stated fact.','Find the sentence and separate evidence from inference.','I selected Not Given without checking the exact evidence.');
 check(error.ok===true&&state.errors.length===1,'NG manual error enters the shared Error Log');
 check(state.errors[0].skill==='Reading'&&state.errors[0].day===62,'Error Log record preserves skill and active day');
 check(state.errors[0].source?.includes('National Geographic'),'Error Log preserves source provenance');
 check(state.stage65Reading['62'].loggedErrors.length===1,'Reading session keeps a local duplicate in its own error history');
 const out={release:'65.2.0-source-sha-verified',suite:'Stage65 SHA-verified source-only National Geographic day 62, cross-period SRS and common Error Log mock-DOM integration',passed:checks.length,failed:0,total:checks.length,checks};
 fs.writeFileSync(path.join(ROOT,'docs/STAGE65_RUNTIME_INTEGRATION.json'),JSON.stringify(out,null,2)+'\n');
 console.log(`Stage 65 source-only runtime integration: ${checks.length}/${checks.length} PASS`);
})().catch(e=>{console.error(e);process.exit(1);});
