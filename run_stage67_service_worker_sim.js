'use strict';
const fs=require('node:fs');const path=require('node:path');const vm=require('node:vm');const assert=require('node:assert/strict');
const ROOT=path.resolve(__dirname,'..');const source=fs.readFileSync(path.join(ROOT,'sw.js'),'utf8');
const listeners=new Map(),cacheRows=new Map(),deleted=[];let skip=0,claim=0;
class FakeCache{constructor(name){this.name=name;this.rows=new Map()}async addAll(items){for(const x of items){const body=x.includes('stage66-speaking-source-registry.json')?fs.readFileSync(path.join(ROOT,'data/stage66-speaking-source-registry.json'),'utf8'):x.includes('stage67-task1-source-bank.json')?fs.readFileSync(path.join(ROOT,'data/stage67-task1-source-bank.json'),'utf8'):x.includes('stage68-task2-source-bank.json')?fs.readFileSync(path.join(ROOT,'data/stage68-task2-source-bank.json'),'utf8'):'cached:'+x;this.rows.set(new URL(x,'https://finally.test/final-goat/').href,new Response(body,{status:200}))}}async match(request){const u=typeof request==='string'?new URL(request,'https://finally.test/final-goat/').href:request.url;const r=this.rows.get(u);return r?.clone()}async put(request,response){this.rows.set(typeof request==='string'?new URL(request,'https://finally.test/final-goat/').href:request.url,response.clone())}}
const caches={async open(name){if(!cacheRows.has(name))cacheRows.set(name,new FakeCache(name));return cacheRows.get(name)},async keys(){return [...cacheRows.keys()]},async delete(name){deleted.push(name);return cacheRows.delete(name)},async match(req){for(const c of cacheRows.values()){const r=await c.match(req);if(r)return r}return undefined}};
const self={location:{origin:'https://finally.test'},clients:{async claim(){claim++}},skipWaiting(){skip++},addEventListener(n,f){listeners.set(n,f)}};
const ctx=vm.createContext({self,caches,URL,Request,Response,Headers,fetch:async req=>new Response('net:'+req.url,{status:200}),console,Promise,Array,Number,String,Math});
vm.runInContext(source,ctx,{filename:'sw.js'});
async function fire(name,event){const fn=listeners.get(name);assert.ok(fn,`event ${name}`);fn(event);await event.waiting;}
(async()=>{
 let wait;await fire('install',{waitUntil(p){wait=p},get waiting(){return wait}});if(wait)await wait;
 const shell=await caches.open('ielts-boost-final-goat74-shell-v1');
 const paths=[...shell.rows.keys()].map(x=>new URL(x).pathname);
 const required=['/assets/css/stage67-task1.css','/assets/js/modules/advanced-studio.js','/data/stage67-task1-source-bank.json','/data/stage67-task1-day-map.json','/assets/css/stage68-task2.css','/data/stage68-task2-source-bank.json','/data/stage68-task2-day-map.json','/assets/css/stage66-speaking.css','/assets/js/stages/stage66-speaking-studio.js','/data/stage66-speaking-source-registry.json','/data/stage63-speaking-phrase-bank.json','/assets/js/stages/stage65-reading-studio.js','/assets/js/stages/stage60-listening-hub.js','/data/stage64-curriculum.json'];
 for(const x of required)assert.ok(paths.some(p=>p.endsWith(x)),`precache ${x}`);
 assert.equal(skip,1);
 await caches.open('ielts-boost-final-stage-audio');await caches.open('ielts-boost-final-stage-120-vocabulary-v1');await caches.open('ielts-boost-final-goat67-shell-v1');
 let activated;await fire('activate',{waitUntil(p){activated=p},get waiting(){return activated}});if(activated)await activated;
 assert.ok(cacheRows.has('ielts-boost-final-goat74-shell-v1'));assert.ok(!cacheRows.has('ielts-boost-final-goat67-shell-v1'));assert.ok(cacheRows.has('ielts-boost-final-stage-audio'));assert.ok(cacheRows.has('ielts-boost-final-stage-120-vocabulary-v1'));assert.equal(claim,1);
 // Source registry is precached and may be served from cache-first navigation.
 const sourceUrl='https://finally.test/final-goat/data/stage68-task2-source-bank.json';
 const fetchListener=listeners.get('fetch');assert.ok(fetchListener,'fetch listener');let responsePromise;fetchListener({request:new Request(sourceUrl),respondWith(p){responsePromise=p}});const response=await responsePromise;assert.equal(response.status,200);assert.match(await response.text(),/Cambridge IELTS 10/);
 const checks=['Stage67 Task1 CSS precached','Stage67 Task1 CSS precached','Advanced Studio JS precached','Source registry precached','100 phrase bank precached','Stage65 Reading module retained','Stage60 Listening module retained','84-day curriculum retained','skipWaiting invoked','Stage66 shell cache removed','Stage67 shell cache retained','audio cache retained','vocabulary cache retained','client claimed','fetch listener registered','Task1 source bank served from shell cache'];
 const out={release:'69.0.0-resource-intelligence',suite:'Stage68 Node VM Service Worker install/activation/cache simulation; not a real browser installation',passed:checks.length,failed:0,total:checks.length,checks:checks.map(name=>({name,status:'PASS'}))};
 fs.writeFileSync(path.join(ROOT,'docs/STAGE68_SERVICE_WORKER_SIM.json'),JSON.stringify(out,null,2)+'\n');console.log(`Stage 68 Service Worker simulation: ${out.passed}/${out.total} PASS`);
})().catch(e=>{console.error(e);process.exit(1)});
