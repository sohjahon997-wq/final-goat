/* Stage 85 · Writing source bridge. Bibliographic metadata and page locators only. */
(function(global){'use strict';
 const VERSION='85.0.0-writing-source-bridge',URL='./data/stage85-writing-source-bridge.json';let data=null,promise=null;
 function validate(d){
  if(!d||d.stage!==85||d.release!==VERSION)throw new Error('Stage85 release/schema mismatch.');
  for(const [key,count] of [['task1_publisher_sources',14],['task2_publisher_sources',14]]){
   const rows=d[key];if(!Array.isArray(rows)||rows.length!==count)throw new Error(`Stage85 ${key} count mismatch.`);
   const ids=new Set();for(const s of rows){if(!s.id||ids.has(s.id))throw new Error(`Duplicate/missing source id in ${key}.`);ids.add(s.id);if(!Number.isInteger(s.pdf_page)||s.pdf_page<1||!Number.isInteger(s.printed_page)||s.printed_page<1)throw new Error(`Bad PDF page locator: ${s.id}`);if(!s.file_name)throw new Error(`Missing source filename: ${s.id}`);if(s.content_included!==false)throw new Error(`Publisher content included: ${s.id}`);const v=s.verification?.status;if(!['visually_verified','prior_verified_registry'].includes(v))throw new Error(`Unverified source must not be marked active: ${s.id}`);}
  }
  if(!Array.isArray(d.days)||d.days.length!==84||d.days.some((x,i)=>x.day!==i+1))throw new Error('Stage85 merged day map must contain ordered 84 days.');
  if(d.source_counts?.task1_scheduled_days!==48||d.source_counts?.task2_scheduled_days!==60)throw new Error('Stage85 task schedule differs from the inherited Stage73/74 maps.');
  if(d.source_counts?.task1_first_attempts!==12||d.source_counts?.task2_friday_first_attempts!==10)throw new Error('Stage85 first-attempt counts do not match inherited source plans.');
  if(d.verification?.copyright_payload_included!==false||d.verification?.prompt_text_included!==false||d.verification?.prompt_images_included!==false||d.verification?.candidate_essays_included!==false||d.verification?.answer_keys_included!==false)throw new Error('Stage85 content rights contract failed.');
  if(d.official_task1_samples?.length!==3||d.official_task2_samples?.length!==2||d.official_task2_candidate_benchmarks?.length!==2)throw new Error('Stage85 official sample locators incomplete.');
  return Object.freeze({task1Sources:d.task1_publisher_sources.length,task2Sources:d.task2_publisher_sources.length,days:d.days.length,task1Scheduled:d.source_counts.task1_scheduled_days,task2Scheduled:d.source_counts.task2_scheduled_days,task1FirstAttempts:d.source_counts.task1_first_attempts,task2FirstAttempts:d.source_counts.task2_friday_first_attempts,officialTask1:d.official_task1_samples.length,officialTask2:d.official_task2_samples.length,benchmarks:d.official_task2_candidate_benchmarks.length});
 }
 async function init(){if(promise)return promise;promise=(async()=>{const r=await fetch(URL,{cache:'no-cache',credentials:'same-origin'});if(!r.ok)throw new Error('Stage85 data HTTP '+r.status);const d=await r.json(),info=validate(d);data=d;return Object.freeze({version:VERSION,ready:true,...info});})();try{return await promise;}catch(e){promise=null;throw e;}}
 const clone=x=>x==null?null:JSON.parse(JSON.stringify(x));
 function getData(){return clone(data)}
 function getDay(n){return data?clone(data.days.find(x=>x.day===Number(n))):null}
 function getSources(task){if(!data)return [];return clone(task==='task1'?data.task1_publisher_sources:task==='task2'?data.task2_publisher_sources:[])}
 function getSource(task,id){if(!data)return null;const rows=task==='task1'?data.task1_publisher_sources:task==='task2'?data.task2_publisher_sources:[];return clone(rows.find(x=>x.id===id)||null)}
 function getOfficial(task){if(!data)return [];return clone(task==='task1'?data.official_task1_samples:task==='task2'?data.official_task2_samples.concat(data.official_task2_candidate_benchmarks):[])}
 global.IELTSBoostStage85WritingSource=Object.freeze({version:VERSION,init,validate,getData,getDay,getSources,getSource,getOfficial});
})(window);
