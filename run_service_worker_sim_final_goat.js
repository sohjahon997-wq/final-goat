const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert');
const ROOT=path.resolve(__dirname,'..'),code=fs.readFileSync(path.join(ROOT,'sw.js'),'utf8');
function keyOf(req){return typeof req==='string'?new URL(req).href:req.url;}
function makeCaches(){
 const maps=new Map();
 const api={
  async open(name){if(!maps.has(name))maps.set(name,new Map());const m=maps.get(name);return {async put(req,res){m.set(keyOf(req),res.clone());},async match(req){const r=m.get(keyOf(req));return r?r.clone():undefined;},async delete(req){return m.delete(keyOf(req));},async keys(){return [...m.keys()];}};},
  async keys(){return [...maps.keys()];},
  async delete(name){return maps.delete(name);},
  async match(req){for(const m of maps.values()){const r=m.get(keyOf(req));if(r)return r.clone();}return undefined;},
  _maps:maps
 };return api;
}
function makeWorker(options={}){
 const handlers={},caches=makeCaches(),base='https://example.github.io/final-goat/';let online=true,skip=false,claimed=false;
 const self={location:new URL(base),registration:{scope:base},clients:{claim:async()=>{claimed=true;}},skipWaiting:async()=>{skip=true;},addEventListener:(name,fn)=>{handlers[name]=fn;}};
 async function fetchMock(req){
  if(!online)throw new Error('offline');
  const url=new URL(typeof req==='string'?req:req.url);
  const prefix='/final-goat/';let rel=url.pathname.startsWith(prefix)?url.pathname.slice(prefix.length):''; if(!rel) rel='index.html';
  if(options.failPaths?.has(rel))throw new Error('simulated fetch failure: '+rel);
  const full=path.resolve(ROOT,rel);
  if(!full.startsWith(ROOT+path.sep)&&full!==ROOT) return new Response('blocked',{status:403});
  if(!fs.existsSync(full)||!fs.statSync(full).isFile())return new Response('not found',{status:404});
  const headers=new Headers();
  if(rel.endsWith('.mp3'))headers.set('Content-Type','audio/mpeg');
  else if(rel.endsWith('.json')||rel.endsWith('.webmanifest'))headers.set('Content-Type','application/json');
  else if(rel.endsWith('.js'))headers.set('Content-Type','text/javascript');
  return new Response(fs.readFileSync(full),{status:200,headers});
 }
 const ctx={self,caches,fetch:fetchMock,Request,Response,Headers,URL,Promise,Error,console,Date,Array,Object,String,Number,Math,RegExp};
 vm.createContext(ctx);vm.runInContext(code,ctx,{filename:'sw.js'});
 async function dispatch(name,event){let promise;handlers[name]({...event,waitUntil:p=>{promise=p;},respondWith:p=>{promise=Promise.resolve(p);}});if(promise) return await promise;}
 return {handlers,caches,self,dispatch,setOnline(v){online=v;},getSkip:()=>skip,getClaimed:()=>claimed};
}
(async()=>{
 const checks=[];const add=(name,ok,detail='')=>checks.push({name,pass:!!ok,detail:String(detail)});
 const worker=makeWorker({failPaths:new Set(['icons/icon-192.png'])});
 await worker.dispatch('install',{});
 const shell='ielts-boost-final-goat-120-shell-v1';
 add('Install succeeds when an optional icon fails',worker.caches._maps.has(shell));
 add('Worker activates itself after required shell is cached',worker.getSkip());
 const cache=worker.caches._maps.get(shell);
 add('Required app entrypoint is cached',cache.has('https://example.github.io/final-goat/index.html'));
 add('All required JS/data resources were cached',cache.has('https://example.github.io/final-goat/assets/js/core/boot.js')&&cache.has('https://example.github.io/final-goat/data/app-data.json'));
 add('Stage113 Writing module, CSS and reference index are cached for offline shell',cache.has('https://example.github.io/final-goat/assets/js/stages/stage113-writing-calibration.js')&&cache.has('https://example.github.io/final-goat/assets/css/stage113-writing-calibration.css')&&cache.has('https://example.github.io/final-goat/data/stage113-writing-reference-index.json'));
 add('Stage115 Reading canonical curriculum, source bridge, evidence rubric, NG vocabulary and SHA identity metadata are cached for offline shell',cache.has('https://example.github.io/final-goat/data/stage64-curriculum.json')&&cache.has('https://example.github.io/final-goat/data/stage79-reading-source-bridge.json')&&cache.has('https://example.github.io/final-goat/data/stage80-reading-studio.json')&&cache.has('https://example.github.io/final-goat/data/stage65-national-geographic-vocabulary.json')&&fs.readFileSync(path.join(ROOT,'data/stage64-curriculum.json'),'utf8').includes('source_file_identity'));
 add('Stage120 Service Worker reports the current release identity and fail-closed shell contract',code.includes("120.0.0-lazy-mock-and-selective-recall")&&code.includes('Stage 120 offline shell incomplete'));
 add('Stage118 vocabulary integrity loader and learning contract remain required offline-shell assets',cache.has('https://example.github.io/final-goat/assets/js/core/vocabulary-shard-loader.js')&&cache.has('https://example.github.io/final-goat/assets/js/core/learning-intelligence-contract.js'));
 add('Vocabulary manifest and shard paths use a separate runtime cache and are not shell-preloaded',(code.includes('manifest')&&code.includes('shard-')&&code.includes('VOCAB_CACHE'))&&!cache.has('https://example.github.io/final-goat/data/vocabulary/manifest.json')&&!cache.has('https://example.github.io/final-goat/data/vocabulary/shard-01.json'));

 add('Stage103 ACL module, manifest, original practice and stylesheet are in offline shell',cache.has('https://example.github.io/final-goat/assets/js/stages/stage103-acl-collocation.js')&&cache.has('https://example.github.io/final-goat/data/stage103-acl-manifest.json')&&cache.has('https://example.github.io/final-goat/data/stage103-original-practice.json')&&cache.has('https://example.github.io/final-goat/assets/css/stage103-acl-collocation.css'));
 add('Stage91/92/95 stay in the offline shell while Stage96 skill modules remain demand-loaded',cache.has('https://example.github.io/final-goat/assets/js/stages/stage91-production-hardening.js')&&cache.has('https://example.github.io/final-goat/assets/js/stages/stage92-final-release.js')&&cache.has('https://example.github.io/final-goat/assets/js/stages/stage95-storage.js')&&!['reading','listening','writing','speaking','vocabulary'].some(name=>cache.has('https://example.github.io/final-goat/assets/js/modules/skill-'+name+'.js')));
 const moduleUrl='https://example.github.io/final-goat/assets/js/modules/skill-reading.js';
 const moduleCacheName='ielts-boost-final-stage-120-demand-modules-v1';
 const moduleReq=new Request(moduleUrl);
 const moduleFirst=await worker.dispatch('fetch',{request:moduleReq});
 add('First entry to a skill route fetches and caches only the requested module',moduleFirst?.status===200&&worker.caches._maps.get(moduleCacheName)?.has(moduleUrl)&&!worker.caches._maps.get(moduleCacheName)?.has('https://example.github.io/final-goat/assets/js/modules/skill-listening.js'));
 worker.setOnline(false);
 const moduleOffline=await worker.dispatch('fetch',{request:moduleReq});
 add('A previously opened skill module remains available offline',moduleOffline?.status===200);
 const beforeKeys=await worker.caches.keys();
 const oldShell=await worker.caches.open(shell);
 for(const name of ['reading','listening','writing','speaking','vocabulary'])await oldShell.put('https://example.github.io/final-goat/assets/js/modules/skill-'+name+'.js',new Response('stale preloaded module'));
 await worker.caches.open('ielts-boost-final-stage-audio');await worker.caches.open('ielts-boost-final-stage-56-vocabulary-v1');await worker.caches.open('ielts-boost-final-stage-120-vocabulary-v1');await worker.caches.open('ielts-boost-old-shell');
 await worker.dispatch('activate',{});
 const afterKeys=await worker.caches.keys();
 const cleanedOldSkillModules=['reading','listening','writing','speaking','vocabulary'].every(name=>!worker.caches._maps.get(shell)?.has('https://example.github.io/final-goat/assets/js/modules/skill-'+name+'.js'));
 add('Activation preserves audio and vocabulary shard cache, removes obsolete monolith cache/old shell and evicts legacy preloaded skill bundles',afterKeys.includes('ielts-boost-final-stage-audio')&&afterKeys.includes('ielts-boost-final-stage-120-vocabulary-v1')&&!afterKeys.includes('ielts-boost-final-stage-56-vocabulary-v1')&&!afterKeys.includes('ielts-boost-old-shell')&&afterKeys.includes(shell)&&cleanedOldSkillModules);
 worker.setOnline(false);
 const navReq={url:'https://example.github.io/final-goat/index.html',method:'GET',headers:new Headers(),mode:'navigate',destination:'document'};
 const navResp=await worker.dispatch('fetch',{request:navReq});
 add('Offline navigation falls back to cached index.html',navResp?.status===200);
 const badWorker=makeWorker({failPaths:new Set(['data/app-data.json'])});
 let installRejected=false;try{await badWorker.dispatch('install',{});}catch(_){installRejected=true;}
 add('Install fails closed when a required core resource is missing',installRejected&&!badWorker.caches._maps.has(shell));
 const audioWorker=makeWorker();
 const rangeReq=new Request('https://example.github.io/final-goat/audio/listening-day-01.mp3',{headers:{Range:'bytes=0-1'}});
 const rangeResp=await audioWorker.dispatch('fetch',{request:rangeReq});
 add('MP3 Range request returns HTTP 206 and Content-Range',rangeResp?.status===206&&/^bytes 0-1\//.test(rangeResp.headers.get('Content-Range')||''));
 const bytes=await rangeResp.arrayBuffer();add('MP3 Range body contains exactly two bytes',bytes.byteLength===2);
 const invalidReq=new Request('https://example.github.io/final-goat/audio/listening-day-01.mp3',{headers:{Range:'bytes=999999999-'}});
 const invalidResp=await audioWorker.dispatch('fetch',{request:invalidReq});
 add('Invalid out-of-range audio request safely returns 416',invalidResp?.status===416);
 const passed=checks.filter(x=>x.pass).length,failed=checks.length-passed;
 console.log(JSON.stringify({suite:'Final GOAT Service Worker Simulation',passed,failed,total:checks.length,checks},null,2));
 if(failed)process.exit(1);
})().catch(e=>{console.error(e);process.exit(1);});
