'use strict';
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const assert=require('node:assert/strict');
const ROOT=path.resolve(__dirname,'..');
const source=fs.readFileSync(path.join(ROOT,'assets/js/compat/legacy-core.js'),'utf8');
const start=source.indexOf('function readingStage65State(d)');
const end=source.indexOf('function session(s,d=day())',start);
assert(start>=0&&end>start,'Reading analytics helper block exists');
const helperSource=source.slice(start,end);
const DATA={stage64Curriculum:{days:Array.from({length:84},(_,i)=>({reading:{source_id:i<61?'USER_61_ARTICLES':'USER_NATIONAL_GEOGRAPHIC'}}))}};
const state={stage65Reading:{},stage80Reading:{},gameAttempts:[]};
const context={DATA,state,validQualityScore:v=>v!==null&&v!==undefined&&v!==''&&Number.isFinite(Number(v))&&Number(v)>=0&&Number(v)<=10};
vm.runInNewContext(helperSource,context,{filename:'stage114-reading-analytics-helpers.js'});
const checks=[];
function check(ok,label){assert.ok(ok,label);checks.push(label);}
const keys=['comprehension','structure','evidence','paraphrase','review'];
const ratings={comprehension:2,structure:1,evidence:2,paraphrase:1,review:2};
const sourceWork={saved:true,sourceId:'USER_61_ARTICLES',sourceFileVerified:true,sourceFileIdentityVersion:1,sourceFileSourceId:'USER_61_ARTICLES',sourceFileBytes:2488675,sourceFileSha256:'67caf4adbc63db49f0581c56028cab24ea6b127f23068df62acae09fc76a43bc',sourceIdentityAlgorithm:'SHA-256'};
const attempt={sourceId:'USER_61_ARTICLES',sourceFileSha256:sourceWork.sourceFileSha256,sourceFileBytes:sourceWork.sourceFileBytes,sourceRead:true,taskAttempted:true,reviewed:true,ratings,score:8,evidenceLocation:'PDF p. 4 · Paragraph B',evidenceNote:'A specific paragraph supports the summary; I checked the exact source wording.',at:'2026-11-26T00:00:00Z'};
check(context.readingDaySourceId(1)==='USER_61_ARTICLES','Day 1 canonical source ID resolves');
check(context.readingSourceWorkSaved(1)===false,'missing source log is not saved');
state.stage65Reading['1']={...sourceWork,sourceId:'OTHER_SOURCE',sourceFileSourceId:'OTHER_SOURCE'};
check(context.readingSourceWorkSaved(1)===false,'mismatched Stage65 source ID is rejected');
state.stage65Reading['1']={...sourceWork,sourceFileVerified:false};
check(context.readingSourceWorkSaved(1)===false,'legacy source log without exact PDF fingerprint is not accepted');
state.stage65Reading['1']={...sourceWork};
check(context.readingSourceWorkSaved(1)===true,'verified source log is accepted only for the exact canonical source');
check(context.readingSessionDone(1)===false,'source log alone does not complete Reading');
state.stage80Reading['1']={completed:true,latestScore:8,lastAttempt:{...attempt,sourceId:'OTHER_SOURCE'}};
check(context.readingSessionDone(1)===false,'Stage80 result from another source is rejected');
state.stage80Reading['1']={completed:true,latestScore:8,lastAttempt:{...attempt,sourceFileSha256:'0'.repeat(64)}};
check(context.readingSessionDone(1)===false,'Stage80 rubric with a different PDF fingerprint is rejected');
state.stage80Reading['1']={completed:true,latestScore:8,lastAttempt:{...attempt,evidenceNote:'too short'}};
check(context.readingSessionDone(1)===false,'short evidence note is rejected');
state.stage80Reading['1']={completed:true,latestScore:8,lastAttempt:{...attempt,evidenceLocation:''}};
check(context.readingSessionDone(1)===false,'missing PDF locator is rejected');
state.stage80Reading['1']={completed:true,latestScore:8,lastAttempt:{...attempt,ratings:{comprehension:2}}};
check(context.readingSessionDone(1)===false,'incomplete five-part rubric is rejected');
state.stage80Reading['1']={completed:true,latestScore:7,lastAttempt:{...attempt}};
check(context.readingSessionDone(1)===false,'latest score inconsistent with five rubric ratings is rejected');
state.stage80Reading['1']={completed:false,latestScore:8,lastAttempt:{...attempt}};
check(context.readingSessionDone(1)===false,'uncompleted rubric state is rejected');
state.stage80Reading['1']={completed:true,latestScore:8,lastAttempt:{...attempt}};
check(context.readingSessionDone(1)===true,'matched source log + five rubric ratings + evidence completes Reading');

state.gameAttempts=[
 {id:'read-evidence',skill:'reading',score:10},
 {id:'paraphrase-match',skill:'reading',score:9},
 {id:'reading-format-01',skill:'reading',score:8},
 {id:'old-read-quiz',skill:'Reading',score:7},
 {id:'writing-precision',skill:'writing',score:8},
 {id:'listen-shadow',skill:'listening',score:9},
 {id:'legacy-unknown-source-only',retiredSourceOnly:true,score:5}
];
const active=context.activeGameAttempts();
check(active.length===2&&active.every(x=>x.skill==='writing'||x.skill==='listening'),'legacy Reading attempts are archived; Writing and Listening games remain scoreable');
check(context.archivedReadingAttemptCount()===5,'archived Reading attempt count is separate from active games');

console.log(`Stage115 Reading analytics integrity: ${checks.length}/${checks.length} PASS`);
for(const x of checks)console.log('PASS · '+x);
