#!/usr/bin/env node
'use strict';
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const ROOT=path.resolve(__dirname,'..');
const read=p=>fs.readFileSync(path.join(ROOT,p));
const app=read('data/app-data.json'),vocab=read('data/vocabulary-index.json');
const contract=JSON.parse(JSON.stringify({appId:'IELTS-BOOST-84D-V1',release:'78.0.0-curriculum-protected',dataSha256:crypto.createHash('sha256').update(app).digest('hex'),vocabularySha256:crypto.createHash('sha256').update(vocab).digest('hex')}));
class Element{constructor(){this.disabled=false;this.textContent='';this.innerHTML='';this.style={};this.listeners={};}addEventListener(n,f){this.listeners[n]=f;}}
const els=new Map(['#rc-run','#rc-export','#rc-results','#rc-progress-bar','#rc-summary'].map(s=>[s,new Element()]));
const location={href:'https://learner.github.io/final-goat/release-check.html',pathname:'/final-goat/release-check.html',protocol:'https:'};
const base='https://learner.github.io/final-goat/';
const calls=[];
async function fetchMock(url,opts={}){
 const u=new URL(url,location.href),method=opts.method||'GET';
 calls.push({url:u.href,method});
 if(u.origin!==new URL(location.href).origin)return new Response('blocked',{status:403});
 let rel=u.pathname.startsWith('/final-goat/')?decodeURIComponent(u.pathname.slice('/final-goat/'.length)):'';
 if(!rel||rel.endsWith('/'))rel='index.html';
 const file=path.resolve(ROOT,rel);
 if(!file.startsWith(ROOT+path.sep)&&file!==ROOT)return new Response('blocked',{status:403});
 if(/^audio\/listening-day-\d{2}\.mp3$/.test(rel)){
   if(method==='HEAD')return new Response(null,{status:fs.existsSync(file)?200:404,headers:{'Content-Type':'audio/mpeg'}});
   const range=opts.headers?.Range||opts.headers?.range;
   if(range)return new Response(new Uint8Array([0,1]),{status:206,headers:{'Content-Range':'bytes 0-1/8','Content-Type':'audio/mpeg'}});
 }
 if(!fs.existsSync(file)||!fs.statSync(file).isFile())return new Response('not found',{status:404});
 const ext=path.extname(file).toLowerCase();
 const type=ext==='.json'?'application/json':ext==='.js'?'text/javascript':ext==='.css'?'text/css':ext==='.html'?'text/html':ext==='.webmanifest'?'application/manifest+json':'application/octet-stream';
 if(method==='HEAD')return new Response(null,{status:200,headers:{'Content-Type':type,'Content-Length':String(fs.statSync(file).size)}});
 return new Response(fs.readFileSync(file),{status:200,headers:{'Content-Type':type}});
}
const navigator={userAgent:'Stage78 preflight VM',serviceWorker:{controller:{scriptURL:base+'sw.js'},getRegistration:async()=>({scope:base,active:{state:'activated'},waiting:null,installing:null})},storage:{estimate:async()=>({usage:5000000,quota:200000000}),persisted:async()=>true},mediaDevices:{getUserMedia:async()=>{throw new Error('must not be called');}}};
const local=new Map();const localStorage={setItem:(k,v)=>local.set(k,String(v)),getItem:k=>local.has(k)?local.get(k):null,removeItem:k=>local.delete(k)};
const document={querySelector:s=>els.get(s)||new Element()};
const ctx={window:{IELTSBoostContract:contract,MediaRecorder:function(){},SpeechRecognition:function(){}},document,navigator,location,localStorage,indexedDB:{},caches:{keys:async()=>['ielts-boost-final-goat78-shell-v1','ielts-boost-final-stage-120-vocabulary-v1','ielts-boost-final-stage-audio']},performance:{getEntriesByType:()=>[],getEntriesByName:()=>[]},fetch:fetchMock,Response,URL,TextDecoder,Blob,crypto:crypto.webcrypto,isSecureContext:true,Math,Date,Promise,JSON,String,Number,Array,Set,Object,console,URLSearchParams,setTimeout,clearTimeout};
ctx.window.window=ctx.window;ctx.window.crypto=crypto.webcrypto;ctx.window.navigator=navigator;ctx.window.location=location;ctx.window.isSecureContext=true;ctx.window.indexedDB={};
vm.createContext(ctx);
vm.runInContext(read('assets/js/release-check.js').toString(),ctx,{filename:'release-check.js'});
(async()=>{await ctx.window.IELTSBoostReleaseCheck.run();const out=ctx.window.IELTSBoostReleaseCheck.getReport();const fails=out.checks.filter(x=>x.status==='FAIL');const notTested=out.checks.filter(x=>x.status==='NOT TESTED');assert.equal(fails.length,0,JSON.stringify(fails,null,2));assert.equal(notTested.length,1);assert.equal(out.checks.find(x=>x.id==='Stage 78 protected curriculum release contract').status,'PASS');assert.equal(out.checks.find(x=>x.id==='Stage 78 release metadata consistency').status,'PASS');assert.equal(out.checks.find(x=>x.id==='Stage 78 Service Worker cache namespace').status,'PASS');assert.equal(out.checks.find(x=>x.id==='Service Worker complete precache manifest').status,'PASS');assert.equal(out.checks.find(x=>x.id==='GitHub Pages Actions deployment workflow').status,'PASS');assert.equal(out.checks.find(x=>x.id==='Stage 60 Listening Hub assets').status,'PASS');assert.equal(out.checks.find(x=>x.id==='Stage 70 Reading Intelligence assets').status,'PASS');assert.equal(out.checks.find(x=>x.id==='Stage 70 official task map and schema').status,'PASS');assert.equal(out.checks.find(x=>x.id==='Stage 73 14 visually verified PDF locators').status,'PASS');assert.equal(out.checks.find(x=>x.id==='Stage 74 14 verified/traceable Task 2 PDF locators').status,'PASS');assert.equal(out.checks.find(x=>x.id==='Stage 74 84-day map, 60 practice days, 12 weeks and unseen policy').status,'PASS');assert.equal(out.checks.find(x=>x.id==='Stage 74 five weekly workflows each total 70 study minutes').status,'PASS');assert.equal(out.checks.find(x=>x.id==='Stage 74 copyright and source exposure safeguards').status,'PASS');assert.equal(out.checks.find(x=>x.id==='Stage 74 boot, Task 2 Studio, grammar lab, AI brief and exact PDF guard').status,'PASS');assert.equal(out.checks.find(x=>x.id==='Stage 74 separate 9/10 internal readiness gate and IELTS 0–9 scoring scale').status,'PASS');assert.equal(out.checks.find(x=>x.id==='Stage 75 deterministic adaptive policy, 5 skills and safe evidence arena').status,'PASS');assert.equal(out.checks.find(x=>x.id==='Stage 75 boot, one-tab Focus Hub, unified read model and PWA cache').status,'PASS');assert.equal(out.checks.find(x=>x.id==='Stage 75 quiet UX accessibility and low-distraction safeguards').status,'PASS');assert.equal(out.checks.find(x=>x.id==='Stage 75 low-distraction interaction and accessible tabs').status,'PASS');assert.equal(out.checks.find(x=>x.id==='Stage 75 advanced-studio legacy tab migration').status,'PASS');assert.equal(out.checks.find(x=>x.id==='Stage 75 backup-compatible persistence').status,'PASS');assert.equal(out.checks.find(x=>x.id==='Stage 73 84-day source rotation, workflow and 9/10 quality gate').status,'PASS');assert.equal(out.checks.find(x=>x.id==='Stage 73 boot, Task 1 Studio, AI brief and exact-PDF guard').status,'PASS');assert.equal(out.checks.find(x=>x.id==='84 MP3 HTTP endpoints').status,'PASS');assert.equal(out.checks.find(x=>x.id==='19,000 vocabulary schema/IDs').status,'PASS');assert.ok(calls.filter(x=>/audio\/listening-day-/.test(x.url)&&x.method==='HEAD').length===84);const report={release:'78.0.0-curriculum-protected',simulation:'Node VM of release-check.js with HTTPS final-stage origin, actual app-data/vocabulary asset bytes and deterministic platform APIs; not a live public-host check',passed:out.summary.pass,failed:out.summary.fail,warn:out.summary.warn,notTested:out.summary.notTested,total:out.checks.length,checks:out.checks};fs.writeFileSync(path.join(ROOT,'docs/STAGE73_RELEASE_CHECK_HARNESS.json'),JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify({passed:report.passed,failed:report.failed,warn:report.warn,notTested:report.notTested,total:report.total},null,2));})().catch(e=>{console.error(e);process.exit(1)});
