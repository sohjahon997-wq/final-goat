#!/usr/bin/env node
'use strict';
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict');
const ROOT=path.resolve(__dirname,'..');
const data=JSON.parse(fs.readFileSync(path.join(ROOT,'data/stage74-task2-ultimate.json'),'utf8'));
const context={window:{},fetch:async()=>new Response(JSON.stringify(data),{status:200,headers:{'Content-Type':'application/json'}}),Response,Promise,JSON,Number,Set,Array,Math,Object,TypeError,Error};
vm.createContext(context);
vm.runInContext(fs.readFileSync(path.join(ROOT,'assets/js/stages/stage74-writing-task2.js'),'utf8'),context,{filename:'stage74-writing-task2.js'});
(async()=>{
 const api=context.window.IELTSBoostStage74Task2;assert.ok(api,'API exported');
 const init=await api.init();assert.equal(init.version,'74.0.0-writing-task2-ultimate');assert.equal(init.sources,14);assert.equal(init.visuallyVerifiedNewSources,10);assert.equal(init.carriedForwardSources,4);assert.equal(init.days,84);assert.equal(init.scheduledDays,60);assert.equal(init.weeks,12);assert.equal(init.workflowMinutes,70);assert.equal(init.fridayFirstAttempts,10);assert.equal(init.learnerSuppliedUnseen,2);
 for(const [day,workflow] of Object.entries(data.daily_workflows)){assert.equal(workflow.reduce((n,x)=>n+Number(x[1]),0),70,`${day} workflow`);}
 assert.equal(api.getDay(75).source_id,'LEARNER_SUPPLIED_UNSEEN_TASK');
 assert.equal(api.getSource('CAM18_T1_TASK2_PDF32').pdf_page,32);
 assert.equal(api.getSource('BAR2_T6_TASK2_PDF185').pdf_page,185);
 assert.deepEqual(JSON.parse(JSON.stringify(api.qualityGate([1,2,3,4,5,6,7,8,9,9]))),{checked:9,required:9,passed:true,outOf:10,meaning:'Internal task-completion checklist only; not IELTS band.'});
 assert.equal(api.qualityGate([0,0,1,1,2,2,3,3,4]).passed,false);
 assert.equal(api.weightedWriting(6,6.5),6.33);
 assert.equal(api.weightedWriting(9,9),9);
 assert.throws(()=>api.weightedWriting(9.5,7),/0–9/);
 const badSource=structuredClone(data);badSource.publisher_sources[0].pdf_page='32';assert.throws(()=>api.validate(badSource),/PDF locator/);
 const badRights=structuredClone(data);badRights.publisher_sources[0].prompt_text_included=true;assert.throws(()=>api.validate(badRights),/Copyright/);
 const badSchedule=structuredClone(data);badSchedule.daily_workflows.Tuesday[0][1]=1;assert.throws(()=>api.validate(badSchedule),/Tuesday workflow/);
 const badFirst=structuredClone(data);badFirst.publisher_sources=badFirst.publisher_sources.slice(0,13);assert.throws(()=>api.validate(badFirst),/14 source locators/);
 const badMap=structuredClone(data);badMap.day_map.days.pop();assert.throws(()=>api.validate(badMap),/84-day map/);
 console.log(JSON.stringify({suite:'Stage74 Task2 Ultimate runtime',passed:29,failed:0,summary:init},null,2));
})().catch(e=>{console.error(e);process.exit(1);});
