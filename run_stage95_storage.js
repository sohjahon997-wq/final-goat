'use strict';
const fs = require('fs');
const vm = require('vm');
const assert = require('assert/strict');
const source = fs.readFileSync(require('path').join(__dirname, '../assets/js/stages/stage95-storage.js'), 'utf8');

class Names { constructor(){ this.values = new Set(); } contains(v){ return this.values.has(v); } }
class FakeStore {
  constructor(map, tx){ this.map=map; this.tx=tx; }
  get(key){ return this.tx.request(()=>this.map.has(key)?this.map.get(key):undefined); }
  put(value){ return this.tx.request(()=>{ const key=value.key ?? value.id; this.map.set(key,value); return key; }); }
  delete(key){ return this.tx.request(()=>this.map.delete(key)); }
  clear(){ return this.tx.request(()=>{this.map.clear();return undefined;}); }
  getAll(){ return this.tx.request(()=>[...this.map.values()]); }
  getAllKeys(){ return this.tx.request(()=>[...this.map.keys()]); }
}
class FakeTx {
  constructor(db, names){ this.db=db; this.names=names; this.pending=0; this.finished=false; this.scheduled=false; }
  objectStore(name){ if(!this.names.includes(name))throw new Error('store missing '+name); if(!this.db.stores.has(name))throw new Error('store missing '+name); return new FakeStore(this.db.stores.get(name),this); }
  request(fn){ const req={result:undefined,error:null}; this.pending++; setTimeout(()=>{try{req.result=fn();req.onsuccess?.();}catch(e){req.error=e;req.onerror?.();this.onerror?.({target:{error:e}});}finally{this.pending--;this.scheduleComplete();}},0); return req; }
  scheduleComplete(){ if(this.pending||this.scheduled||this.finished)return; this.scheduled=true; setTimeout(()=>{this.finished=true;this.oncomplete?.();},0); }
}
class FakeDB {
  constructor(name){ this.name=name;this.objectStoreNames=new Names();this.stores=new Map();this.onversionchange=null; }
  createObjectStore(name){this.objectStoreNames.values.add(name);this.stores.set(name,new Map());return new FakeStore(this.stores.get(name),{request:fn=>({})});}
  transaction(names){const list=Array.isArray(names)?names:[names];return new FakeTx(this,list);}
  close(){}
}
class FakeIDB {
  constructor(){this.databases=new Map();this.failOpen=false;}
  open(name){const req={result:null,error:null};setTimeout(()=>{if(this.failOpen){req.error=new Error('IDB deliberately disabled');req.onerror?.();return;}let db=this.databases.get(name);const fresh=!db;if(!db){db=new FakeDB(name);this.databases.set(name,db);}req.result=db;if(fresh){req.transaction={};req.onupgradeneeded?.({target:req});}req.onsuccess?.();},0);return req;}
}
function makeHarness({indexed=true,local={},sharedIDB=null,sharedLocalStore=null}={}){
 const data=sharedLocalStore || new Map(Object.entries(local));
 const localStorage={getItem:k=>data.has(k)?data.get(k):null,setItem:(k,v)=>data.set(k,String(v)),removeItem:k=>data.delete(k),clear:()=>data.clear()};
 const indexedDB=sharedIDB || new FakeIDB(); if(!indexed && !sharedIDB)indexedDB.failOpen=true;
 const document={addEventListener(){},querySelector(){return null;},createElement(){return {};},body:{appendChild(){}}};
 const navigator={storage:{persist:async()=>true,estimate:async()=>({usage:1024,quota:10000000}),persisted:async()=>false}};
 const context={console,Map,Set,Promise,Date,JSON,String,Number,Math,Object,Array,Error,Blob,URL,document,navigator,indexedDB,localStorage,setTimeout,clearTimeout};
 context.window=context; context.globalThis=context;
 vm.runInNewContext(source,context,{filename:'stage95-storage.js'});
 return {api:context.IELTSBoostStage95Storage,localStorage,indexedDB,localStore:data,context};
}
async function run(){
 const results=[]; const test=async(name,fn)=>{try{await fn();results.push({name,ok:true});}catch(e){results.push({name,ok:false,error:String(e.stack||e)});}};
 const seededMain=JSON.stringify({version:2,day:12,errors:[{id:'error-seed'}],scores:{}});
 const seededStudio=JSON.stringify({schema:2,day:8,transcripts:{p1:'saved'},scores:[],errors:[],labs:[],audioClips:[],srs:{},task1Drafts:{},task2Drafts:{},extensions:{}});
 const seededStage58=JSON.stringify({day:4,history:[{id:'adaptive-seed'}]});
 const h=makeHarness({local:{'ielts-boost-rebuilt-1.0':seededMain,'IELTSBoost_PlanA_Stage4050_v1':seededStudio,'IELTSBoost_Stage58_Fallback_v1':seededStage58,'ielts-boost-state-v1':JSON.stringify({lastSelectedDay:2})}});
 await test('legacy progress keys migrate to IndexedDB and verify before local shadow removal',async()=>{
   const status=await h.api.init(); assert.equal(status.mode,'indexeddb-first'); assert.equal(status.ready,true); assert.equal(status.migratedKeys,4);
   assert.equal(h.localStorage.getItem('ielts-boost-rebuilt-1.0'),null); assert.equal(h.localStorage.getItem('IELTSBoost_PlanA_Stage4050_v1'),null);
   const row=await new Promise(resolve=>{const req=h.indexedDB.databases.get('IELTSBoostState').transaction('records').objectStore('records').get('ielts-boost-rebuilt-1.0');req.onsuccess=()=>resolve(req.result);});
   assert.equal(row.value,seededMain); assert.equal(row.deleted,false);
 });
 await test('IndexedDB adapter uses local shadow until read-back commit, then clears shadow',async()=>{
   h.api.setItem('ielts-boost-rebuilt-1.0','{"version":2,"day":21}');
   assert.equal(h.localStorage.getItem('ielts-boost-rebuilt-1.0'),' {"version":2,"day":21}'.trim());
   await h.api.flush(); assert.equal(h.localStorage.getItem('ielts-boost-rebuilt-1.0'),null);
   assert.equal(h.api.getItem('ielts-boost-rebuilt-1.0'),' {"version":2,"day":21}'.trim());
 });
 await test('removeItem writes a tombstone and prevents stale state resurrection',async()=>{
   h.api.removeItem('IELTSBoost_Stage58_Fallback_v1'); await h.api.flush();
   assert.equal(h.api.getItem('IELTSBoost_Stage58_Fallback_v1'),null);
   const req=await new Promise(resolve=>{const r=h.indexedDB.databases.get('IELTSBoostState').transaction('records').objectStore('records').get('IELTSBoost_Stage58_Fallback_v1');r.onsuccess=()=>resolve(r.result);});
   assert.equal(req.deleted,true);
 });
 await test('verified IndexedDB tombstone wins over an undeletable stale localStorage shadow after reload',async()=>{
   const key='ielts-boost-rebuilt-1.0';
   const first=makeHarness({local:{[key]:seededMain}});
   await first.api.init();
   first.api.setItem(key,'new-value'); await first.api.flush();
   first.localStorage.setItem(key,'stale-compatibility-copy');
   first.localStorage.removeItem=()=>{throw new Error('shadow removal denied');};
   first.api.removeItem(key); await first.api.flush();
   assert.equal(first.api.getStatus().mode,'indexeddb-first');
   assert.match(first.api.getStatus().lastError,/tombstone faol ilovada eski progressni yashiradi/);
   const second=makeHarness({sharedIDB:first.indexedDB,sharedLocalStore:first.localStore});
   second.localStorage.removeItem=()=>{throw new Error('shadow removal still denied');};
   const reloaded=await second.api.init();
   assert.equal(reloaded.mode,'indexeddb-first');
   assert.equal(second.api.getItem(key),null);
   assert.match(reloaded.lastError,/tombstone eski progressni faol ilovada yashirdi/);
   assert.equal(second.localStorage.getItem(key),'stale-compatibility-copy');
 });
 await test('storage estimate, quota guard and persistent-storage status are exposed',async()=>{
   const estimate=await h.api.estimateStorage();assert.equal(estimate.quota,10000000);
   const q=await h.api.checkQuota(100);assert.equal(q.ok,true);
   const nearLimit=await h.api.checkQuota(20_000_000);assert.equal(nearLimit.ok,false);
   const grant=await h.api.requestPersistence();assert.equal(grant.granted,true);
   assert.equal(h.api.getStatus().persistenceGranted,true);
 });
 await test('recovery snapshot exports current IndexedDB-first records and compatibility restore is non-destructive',async()=>{
   const snapshot=await h.api.exportRecoverySnapshot();assert.equal(snapshot.format,'IELTSBoost.Stage95.StorageRecovery');assert(snapshot.records.some(x=>x.key==='ielts-boost-rebuilt-1.0'));assert.equal(snapshot.preMigrationSnapshot.keys.length,4);assert(snapshot.preMigrationSnapshot.keys.some(x=>x.key==='IELTSBoost_PlanA_Stage4050_v1'));
   const restored=await h.api.restoreToCompatibilityStorage();assert(restored.restoredKeys.includes('ielts-boost-rebuilt-1.0'));
   assert.equal(h.api.getItem('ielts-boost-rebuilt-1.0'),' {"version":2,"day":21}'.trim());
 });
 await test('IndexedDB unavailable leaves original localStorage progress intact and advertises fallback',async()=>{
   const f=makeHarness({indexed:false,local:{'ielts-boost-rebuilt-1.0':seededMain}});
   const status=await f.api.init();assert.equal(status.mode,'localstorage-fallback');assert.equal(f.localStorage.getItem('ielts-boost-rebuilt-1.0'),seededMain);
   f.api.setItem('ielts-boost-rebuilt-1.0','fallback-write');assert.equal(f.localStorage.getItem('ielts-boost-rebuilt-1.0'),'fallback-write');
 });
 await test('Rapid consecutive saves serialize and keep the newest generation',async()=>{
   h.api.setItem('ielts-boost-rebuilt-1.0','generation-one');
   h.api.setItem('ielts-boost-rebuilt-1.0','generation-two');
   await h.api.flush();
   assert.equal(h.api.getItem('ielts-boost-rebuilt-1.0'),'generation-two');
   assert.equal(h.localStorage.getItem('ielts-boost-rebuilt-1.0'),null);
 });
 await test('IndexedDB write failure keeps compatibility shadow and marks degraded storage',async()=>{
   const f=makeHarness({local:{}});await f.api.init();
   const handle=f.indexedDB.databases.get('IELTSBoostState'),original=handle.transaction;
   handle.transaction=(names,mode)=>{if(mode==='readwrite')throw new Error('simulated write failure');return original.call(handle,names,mode);};
   f.api.setItem('ielts-boost-rebuilt-1.0','recoverable-shadow');
   await assert.rejects(()=>f.api.flush(),/simulated write failure/);
   assert.equal(f.localStorage.getItem('ielts-boost-rebuilt-1.0'),'recoverable-shadow');
   assert.equal(f.api.getStatus().mode,'degraded-local-shadow');
   assert.match(f.api.getStatus().lastError,/simulated write failure/);
 });
 const failed=results.filter(x=>!x.ok);
 const report={stage:95,component:'IndexedDB-first storage adapter',total:results.length,passed:results.length-failed.length,failed:failed.length,results};
 console.log(JSON.stringify(report,null,2));
 if(failed.length)process.exitCode=1;
}
run().catch(e=>{console.error(e);process.exit(1);});
