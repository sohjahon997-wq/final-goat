#!/usr/bin/env node
'use strict';
const fs=require('fs'),vm=require('vm'),path=require('path');
const root=path.resolve(__dirname,'..');
const readJson=p=>JSON.parse(fs.readFileSync(path.join(root,p),'utf8'));
const stage81=readJson('data/stage81-listening-source-bridge.json');
const stage71=readJson('data/stage71-listening-intelligence.json');
const checks=[];function add(name,ok,detail=''){checks.push({name,ok:!!ok,detail:String(detail)});}
const context={console,Promise,Set,Map,Math,Number,String,Array,Object,Error,JSON,fetch:async()=>({ok:true,json:async()=>stage81}),IELTSBoostStage71Listening:{getData:()=>stage71}};
context.window=context;vm.createContext(context);
vm.runInContext(fs.readFileSync(path.join(root,'assets/js/stages/stage81-listening-source-bridge.js'),'utf8'),context,{filename:'stage81-listening-source-bridge.js'});
const api=context.IELTSBoostStage81ListeningSource;
(async()=>{
 try{
  add('Stage81 API and version',!!api&&api.version==='81.0.0-listening-source-bridge');
  add('Stage81 schema validates',api.validate(stage81));
  const info=await api.init();add('Stage81 initializes',info.ready&&info.days===84&&info.checkpoints===12&&info.sources===9,JSON.stringify(info));
  add('84-day sequence is contiguous',stage81.days.every((d,i)=>d.day===i+1));
  add('84 bundled tracks are correctly labelled',stage81.days.every((d,i)=>d.track.audio_asset===stage71.track_index[i].audio_asset&&d.track.official_ielts_audio===false&&d.track.not_a_full_mock===true));
  add('84 × 5 question practice count',stage81.days.length===84&&stage81.days.reduce((n,d)=>n+d.track.question_count,0)===420);
  add('12 weekly checkpoints, week sequence',stage81.weekly_checkpoints.length===12&&stage81.weekly_checkpoints.every((x,i)=>x.week===i+1));
  add('Source locators preserve all actual user materials',stage81.weekly_checkpoints.some(x=>x.source_id==='trainer2-test1'&&x.question_pdf_pages[0]===2&&x.transcript_pdf_pages[0]===110)&&stage81.weekly_checkpoints.some(x=>x.source_id==='collins-test1'&&x.resource_id==='collins-practice-tests-2'&&x.question_pdf_pages[0]===32)&&stage81.weekly_checkpoints.some(x=>x.source_id==='kaplan-test1'&&x.resource_id==='kaplan-ielts-premier-2016'&&x.question_pdf_pages[0]===250)&&stage81.weekly_checkpoints.some(x=>x.source_id==='trainer2-test1'&&x.resource_id==='ielts-trainer-2'&&x.question_pdf_pages[0]===2));
  add('Audio claims match registered archives and unbundled Cambridge locators',stage81.source_registry.filter(x=>['ielts-trainer-2','collins-practice-tests-2','kaplan-ielts-premier-2016'].includes(x.id)).every(x=>x.audio_archive?.member_count>0&&/not yet complete|not.*acoustic|not.*verified/i.test(x.audio_status))&&stage81.source_registry.filter(x=>['cambridge-ielts-10','cambridge-ielts-18'].includes(x.id)).every(x=>/not present|PDF locator only/i.test(x.audio_status)));
  add('Rights policy excludes publisher media',Object.values(stage81.rights_policy).includes(false)&&stage81.rights_policy.local_pdf_selection_only===true);
  add('Companion resources are optional external links',stage81.days.every(d=>!d.companion||d.companion.status==='optional-external-link-only'&&d.companion.url.startsWith('https://')));
  add('Official format and sample links are HTTPS',stage81.external_resources.every(x=>x.url.startsWith('https://')));
  add('Official practice is not falsely labelled timed/live',stage81.official_practice_rules.official_online_practice_is_untimed===true&&stage81.weekly_checkpoints[11].audio_file_in_project===false&&stage81.weekly_checkpoints[11].audio_archive_available_in_user_resources===true&&stage81.weekly_checkpoints[11].audio_section_count===4);
  add('Checkpoint lookup returns correct week',api.getCheckpoint(6)?.source_id==='kaplan-test2');
  add('Day source lookup returns correct session',api.getDaySource(84)?.day===84);
  add('Twelve weekly full tests are unique across the three audio-matched books',new Set(stage81.weekly_checkpoints.map(x=>x.audio_pack_id)).size===12&&stage81.weekly_checkpoints.every(x=>x.audio_section_count===4));
  add('Daily source map follows the weekly test locator',stage81.days.every((x,i)=>x.source_checkpoint===stage81.weekly_checkpoints[Math.floor(i/7)].source_id));
  add('Publisher resources remain outside the app bundle',stage81.rights_policy.publisher_audio_included===false&&stage81.rights_policy.publisher_question_text_included===false&&stage81.rights_policy.public_redistribution_permitted===false);
  let bad=false;try{api.validate({...stage81,days:stage81.days.slice(1)});}catch(_){bad=true;}add('Schema validator rejects missing day',bad);
 }catch(e){add('Runtime fatal',false,e.stack||e.message);}
 const pass=checks.filter(x=>x.ok).length;console.log(`Stage81 Listening Source Bridge: ${pass}/${checks.length} PASS; ${checks.length-pass} FAIL`);for(const c of checks)console.log(`${c.ok?'PASS':'FAIL'} | ${c.name}${c.detail?' | '+c.detail:''}`);process.exit(pass===checks.length?0:1);
})();
