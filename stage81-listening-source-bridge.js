/* IELTS Boost Stage 81 · Listening Source Bridge (metadata + local source locators only) */
(function(global){
  'use strict';
  const VERSION='81.0.0-listening-source-bridge';
  const DATA_URL='./data/stage81-listening-source-bridge.json';
  let data=null,ready=false;
  const dayNumber=n=>Math.max(1,Math.min(84,Number(n)||1));
  function getDaySource(day){return data?.days?.[dayNumber(day)-1]||null;}
  function getCheckpoint(week){return data?.weekly_checkpoints?.find(x=>x.week===Math.max(1,Math.min(12,Number(week)||1)))||null;}
  function getResource(id){return data?.source_registry?.find(x=>x.id===String(id))||null;}
  function validate(d){
    if(!d||d.stage!==81||d.schema_version!==1||d.release!==VERSION||d.days?.length!==84||d.weekly_checkpoints?.length!==12||d.source_registry?.length<8)throw new Error('Stage 81 Listening Source Bridge schema invalid.');
    if(d.days.some((x,i)=>x.day!==i+1||x.track?.official_ielts_audio!==false||x.track?.not_a_full_mock!==true||!x.track?.audio_asset||x.track.question_count!==5))throw new Error('Stage 81 day/audio integrity invalid.');
    if(d.weekly_checkpoints.some((x,i)=>x.week!==i+1||!x.source_id||!x.resource_id||!d.source_registry.some(r=>r.id===x.resource_id)||!x.audio_status))throw new Error('Stage 81 weekly source map invalid.');
    if(d.days.some((x,i)=>x.source_checkpoint!==d.weekly_checkpoints[Math.floor(i/7)]?.source_id))throw new Error('Stage 81 daily source checkpoint does not match its weekly map.');
    if(d.rights_policy?.publisher_question_text_included!==false||d.rights_policy?.publisher_transcripts_included!==false||d.rights_policy?.publisher_audio_included!==false)throw new Error('Stage 81 rights policy must block publisher content redistribution.');
    for(const row of d.external_resources||[]){if(!/^https:\/\//.test(row.url||''))throw new Error('Stage 81 external resource URL must use HTTPS.');}
    return true;
  }
  async function init(){if(ready)return {ready:true,days:data.days.length,checkpoints:data.weekly_checkpoints.length,sources:data.source_registry.length};const response=await fetch(DATA_URL,{cache:'no-cache',credentials:'same-origin'});if(!response.ok)throw new Error('Stage 81 data HTTP '+response.status);const next=await response.json();validate(next);const s71=global.IELTSBoostStage71Listening?.getData?.();if(!s71||s71.track_index?.length!==84||s71.track_index.some((x,i)=>x.day!==next.days[i].day||x.audio_asset!==next.days[i].track.audio_asset))throw new Error('Stage 81 cross-check against Stage 71 audio index failed.');data=next;ready=true;return {ready:true,days:data.days.length,checkpoints:data.weekly_checkpoints.length,sources:data.source_registry.length,companionLinks:data.days.filter(x=>x.companion?.url).length,allBundledTracksClearlySynthetic:data.days.every(x=>x.track.official_ielts_audio===false)};}
  global.IELTSBoostStage81ListeningSource=Object.freeze({version:VERSION,init,validate,getDaySource,getCheckpoint,getResource,getData:()=>data});
})(window);
