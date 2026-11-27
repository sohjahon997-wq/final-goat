const fs=require('fs'),vm=require('vm'),assert=require('assert'),path=require('path');
const ROOT=path.resolve(__dirname,'..');
const code=fs.readFileSync(path.join(ROOT,'assets/js/stages/stage92-final-release.js'),'utf8');
const config=JSON.parse(fs.readFileSync(path.join(ROOT,'data/stage92-final-release.json'),'utf8'));
function context(cfg=config, release='92.0.0-final-goat', statuses={}){
 const rows=[...cfg.required_modules.map(id=>({id,status:statuses[id]||'ready'})),{id:'stage92-final-release',status:'loading'}];
 const architecture={release,report:()=>rows.map(x=>({...x}))};
 const window={IELTSBoostContract:{release,version:release,requiredCurriculum:{days:84,mp3:84,vocabularyIndex:19000}},IELTSBoostArchitecture:architecture};
 window.fetch=async()=>new Response(JSON.stringify(cfg),{status:200});
 const ctx={window,Response,URL,Promise,Map,Object,Array,String,Error};
 vm.createContext(ctx);vm.runInContext(code,ctx,{filename:'stage92-final-release.js'});return {ctx,rows};
}
(async()=>{
 const checks=[];const add=(name,ok,detail='')=>checks.push({name,pass:!!ok,detail:String(detail)});
 const {ctx,rows}=context();
 add('Stage92 API version',ctx.window.IELTSBoostStage92FinalRelease.version==='92.0.0-final-goat');
 const result=await ctx.window.IELTSBoostStage92FinalRelease.init();
 add('Final release gate succeeds when all required modules are ready',result.ready&&result.allRequiredModulesReady&&result.release==='92.0.0-final-goat');
 add('All expected modules are represented',result.requiredModuleCount===config.required_modules.length&&result.moduleCount===rows.length);
 add('Repository slug and final release identity match',result.repository==='final-goat'&&ctx.window.__IELTS_BOOST_FINAL_RELEASE__===result);
 add('Legacy progress is marked non-destructive',result.preservesProgress===true);
 add('Public publisher PDFs are not bundled',result.publisherPdfsBundled===false);
 add('Internal scores are not represented as IELTS official bands',result.internalScoresAreIeltsBands===false);
 const wrongStatus=context(config,'92.0.0-final-goat',{'stage89-fsrs-scheduler':'failed'});
 let rejected=false;try{await wrongStatus.ctx.window.IELTSBoostStage92FinalRelease.init();}catch(_){rejected=true;}
 add('Final release rejects failed or not-ready required modules',rejected);
 const wrongRelease=context(config,'90.0.0-learning-loop');
 rejected=false;try{await wrongRelease.ctx.window.IELTSBoostStage92FinalRelease.init();}catch(_){rejected=true;}
 add('Final release rejects stale parent release identity',rejected);
 const badConfig={...config,repository_slug:'finally-'};
 const wrongRepo=context(badConfig);
 rejected=false;try{await wrongRepo.ctx.window.IELTSBoostStage92FinalRelease.init();}catch(_){rejected=true;}
 add('Final release rejects old repository slug',rejected);
 const passed=checks.filter(x=>x.pass).length,failed=checks.length-passed;
 console.log(JSON.stringify({suite:'Stage92 Final GOAT Release Gate',passed,failed,total:checks.length,checks},null,2));
 if(failed)process.exit(1);
})().catch(e=>{console.error(e);process.exit(1);});
