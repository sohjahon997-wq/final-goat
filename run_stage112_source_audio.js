#!/usr/bin/env node
'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm'),{File}=require('node:buffer'),{webcrypto,createHash}=require('node:crypto');
const root=path.resolve(__dirname,'..');
const data=JSON.parse(fs.readFileSync(path.join(root,'data/stage112-source-audio-map.json'),'utf8'));
const stage81=JSON.parse(fs.readFileSync(path.join(root,'data/stage81-listening-source-bridge.json'),'utf8'));
const checks=[];const add=(name,ok,detail='')=>checks.push({name,ok:!!ok,detail:String(detail)});
const ctx={console,Promise,Set,Map,Math,Number,String,Array,Object,Error,JSON,Date,URL,Uint8Array,crypto:webcrypto,document:{},fetch:async()=>({ok:true,json:async()=>data})};ctx.window=ctx;vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(root,'assets/js/stages/stage112-source-audio-import.js'),'utf8'),ctx,{filename:'stage112-source-audio-import.js'});
const api=ctx.IELTSBoostStage112SourceAudio;
(async()=>{
 try{
  add('Stage112 API/version',api?.version==='112.0.0-source-audio-import');
  add('Manifest validates 16 listening packs / 64 sections / Collins speaking assets',api.validateData(data)&&data.packs.filter(x=>x.kind==='listening-test').length===16&&data.packs.filter(x=>x.kind!=='listening-test').reduce((n,p)=>n+p.assets.length,0)===16);
  add('All 16 academic Listening packs contain four ordered sections',data.packs.filter(x=>x.kind==='listening-test').every(p=>p.assets.length===4&&p.assets.every((a,i)=>a.section_number===i+1)));
  add('12-week plan references 12 unique first-cycle tests',data.weekly_rotation.length===12&&new Set(data.weekly_rotation.map(x=>x.pack_id)).size===12&&data.weekly_rotation.every(x=>data.packs.some(p=>p.pack_id===x.pack_id&&p.kind==='listening-test')));
  add('All weekly locators resolve to actual registered source PDFs',stage81.weekly_checkpoints.every((x,i)=>data.archives.some(a=>a.resource_id===x.resource_id&&a.pdf_filename===x.source_file)));
  add('Collins speaking prompts and model answers are classified separately',data.packs.filter(x=>x.kind==='speaking-prompt-set').length===4&&data.packs.filter(x=>x.kind==='speaking-model-answer').length===4&&data.packs.filter(x=>x.kind==='speaking-prompt-set').reduce((n,p)=>n+p.assets.length,0)===12);
  add('Publisher source bytes are explicitly excluded from public ZIP',data.policy.publisher_pdfs_in_public_zip===false&&data.policy.publisher_audio_in_public_zip===false&&data.policy.publisher_questions_transcripts_answer_keys_in_public_zip===false&&data.policy.github_redistribution_of_publisher_media===false);
  const content=Buffer.from('stage112-audio-fixture');const hash=createHash('sha256').update(content).digest('hex');
  const fixture={pack_id:'fixture',assets:[{audio_id:'fixture-01',file_name:'fixture-01.mp3',file_size_bytes:content.length,sha256:hash}]};
  const goodFile=new File([content],'fixture-01.mp3',{type:'audio/mpeg'});
  const good=await api.validateSelection(fixture,[goodFile]);add('Importer accepts exact filename + size + SHA-256 match',good.length===1&&good[0].asset.audio_id==='fixture-01');
  let wrongName=false;try{await api.validateSelection(fixture,[new File([content],'other.mp3',{type:'audio/mpeg'})]);}catch(e){wrongName=/Fayl topilmadi/.test(e.message);}add('Importer rejects incorrect archive member name',wrongName);
  let wrongSize=false;try{await api.validateSelection(fixture,[new File([Buffer.from('x')],'fixture-01.mp3',{type:'audio/mpeg'})]);}catch(e){wrongSize=/hajm mos emas/.test(e.message);}add('Importer rejects byte-size mismatch',wrongSize);
  let wrongHash=false;try{await api.validateSelection(fixture,[new File([Buffer.from('stage112-audio-fixTure')],'fixture-01.mp3',{type:'audio/mpeg'})]);}catch(e){wrongHash=/SHA-256 mos kelmadi/.test(e.message);}add('Importer rejects same-size but modified MP3',wrongHash);
  const duplicatePack={pack_id:'duplicate-fixture',assets:[{audio_id:'duplicate-01',file_name:'fixture-01.mp3',file_size_bytes:content.length,sha256:hash},{audio_id:'duplicate-02',file_name:'fixture-01.mp3',file_size_bytes:content.length,sha256:hash}]};let duplicate=false;try{await api.validateSelection(duplicatePack,[goodFile,goodFile]);}catch(e){duplicate=/bir xil nomdagi/i.test(e.message);}add('Importer rejects duplicate selected filenames',duplicate);
  add('Stage60 import uses the existing storage API and batch capacity guard',/checkSourceAudioBatch\(files\)/.test(fs.readFileSync(path.join(root,'assets/js/stages/stage60-listening-hub.js'),'utf8'))&&/importSourceAudio\(file,descriptor,rightsConfirmed\)/.test(fs.readFileSync(path.join(root,'assets/js/stages/stage60-listening-hub.js'),'utf8'))&&!/indexedDB\.open\([^)]*stage112/i.test(fs.readFileSync(path.join(root,'assets/js/stages/stage112-source-audio-import.js'),'utf8')));
  add('Archive SHA values are pinned to Stage94 resource registry',data.archives.every(a=>{const src=JSON.parse(fs.readFileSync(path.join(root,'data/stage94-resource-registry.json'),'utf8')).resources.find(x=>x.source_id===a.source_id);return !!src&&src.audio_archive.sha256===a.audio_archive.sha256&&src.audio_archive.size_bytes===a.audio_archive.size_bytes;}));
 }catch(e){add('Runtime fatal',false,e.stack||e.message);}
 const passed=checks.filter(x=>x.ok).length;console.log(`Stage112 Source Audio Import: ${passed}/${checks.length} PASS; ${checks.length-passed} FAIL`);for(const c of checks)console.log(`${c.ok?'PASS':'FAIL'} | ${c.name}${c.detail?' | '+c.detail:''}`);process.exit(passed===checks.length?0:1);
})();
