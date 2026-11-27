/* IELTS Boost Stage 104 · non-destructive FSRS-6 retention and 84-day exam plan.
 * This is a policy/migration layer around the single Stage 89 scheduler, not a second scheduler.
 */
(function (g) {
  'use strict';
  const VERSION='104.0.0-fsrs6-study-plan';
  const CFG_URL='./data/stage104-fsrs-study-plan.json';
  const CORE=g.__IELTS_BOOST_CORE__;
  const FSRS=()=>g.IELTSBoostStage89FSRS;
  const DAY=86400000;
  let cfg=null,ready=false,initPromise=null;
  const clone=value=>JSON.parse(JSON.stringify(value));
  const validDateOnly=value=>{
    if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(value))return false;
    const [y,m,d]=value.split('-').map(Number);
    const parsed=new Date(Date.UTC(y,m-1,d));
    return parsed.getUTCFullYear()===y&&parsed.getUTCMonth()===m-1&&parsed.getUTCDate()===d;
  };
  const dateKey=value=>{
    const d=value instanceof Date?value:new Date(value);
    return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
  };
  const utcDay=value=>{
    if(!validDateOnly(value))return NaN;
    const [y,m,d]=value.split('-').map(Number);return Math.floor(Date.UTC(y,m-1,d)/DAY);
  };
  function root(){
    const state=CORE?.getStateSnapshot?.()||{};
    const raw=state.stage104StudyPlan&&typeof state.stage104StudyPlan==='object'?state.stage104StudyPlan:{};
    return {...raw,schema:1,examDate:validDateOnly(raw.examDate)?raw.examDate:null,defaultDesiredRetention:0.9,createdAt:raw.createdAt||new Date().toISOString()};
  }
  function persist(mutator){
    if(!CORE?.updateState)throw new Error('Stage 104: canonical local state API mavjud emas.');
    CORE.updateState(state=>{
      const raw=state.stage104StudyPlan&&typeof state.stage104StudyPlan==='object'?state.stage104StudyPlan:{};
      const next={...raw,schema:1,examDate:validDateOnly(raw.examDate)?raw.examDate:null,defaultDesiredRetention:0.9,createdAt:raw.createdAt||new Date().toISOString()};
      mutator(next);next.updatedAt=new Date().toISOString();state.stage104StudyPlan=next;
    },false);
  }
  function setExamDate(value){
    if(!validDateOnly(value))throw new TypeError('Imtihon sanasi YYYY-MM-DD formatida haqiqiy sana bo‘lishi kerak.');
    const today=utcDay(dateKey(new Date())),target=utcDay(value);
    if(target<today)throw new RangeError('Imtihon sanasi bugundan oldin bo‘lishi mumkin emas.');
    persist(s=>{s.examDate=value;s.examDateSetAt=new Date().toISOString();});
    return getExamPlan();
  }
  function clearExamDate(){persist(s=>{s.examDate=null;s.examDateSetAt=null;});return getExamPlan();}
  function getExamPlan(now=new Date()){
    const examDate=root().examDate;
    if(!examDate)return {configured:false,examDate:null,status:'no-date',windowDays:cfg?.studyWindowDays||84,windowStartDate:null,daysRemaining:null,dayNumber:null,daysInWindow:null,remainingStudyDays:null};
    const today=dateKey(now),remaining=utcDay(examDate)-utcDay(today),window=Number(cfg?.studyWindowDays||84),start=utcDay(examDate)-(window-1);
    const active=remaining>=0&&remaining<window;
    const status=remaining<0?'past':remaining===0?'exam-day':active?'active':'before-window';
    return {configured:true,examDate,status,windowDays:window,windowStartDate:new Date(start*DAY).toISOString().slice(0,10),daysRemaining:remaining,dayNumber:active?window-remaining:null,daysInWindow:active?window-remaining:0,remainingStudyDays:Math.max(0,remaining),startsInDays:remaining>=window?remaining-window+1:0};
  }
  function getRetention(){return FSRS()?.stats?.().desiredRetention??0.9;}
  function getHistory(options={}){return FSRS()?.reviewHistory?.(options)||{total:0,offset:0,limit:50,rows:[],hasMore:false};}
  function dimensionsForAcl(id){
    const api=FSRS();
    return {recognition:api?.getCard?.(`acl:${id}`)||null,application:api?.getCard?.(`acl:${id}:application`)||null};
  }
  async function init(){
    if(initPromise)return initPromise;
    initPromise=(async()=>{
      if(!CORE?.getStateSnapshot||!CORE?.updateState||!FSRS()?.review||!FSRS()?.migrateHistorySchema)throw new Error('Stage 104 uchun yagona Stage 89 FSRS-6 va Core storage kerak.');
      const response=await fetch(CFG_URL,{cache:'no-cache',credentials:'same-origin'});
      if(!response.ok)throw new Error('Stage 104 config HTTP '+response.status);
      cfg=await response.json();
      if(cfg.stage!==104||cfg.release!==VERSION||cfg.algorithm!=='FSRS-6'||cfg.defaultDesiredRetention!==0.9||cfg.studyWindowDays!==84||cfg.schedulerCount!==1||cfg.tsFsrsPackage?.version!=='6.0.1')throw new Error('Stage 104 configuration integrity xatosi.');
      const before=CORE.getStateSnapshot()||{};
      const oldRetention=before.stage89FSRS?.desiredRetention;
      if(!Number.isFinite(Number(oldRetention)))FSRS().setDesiredRetention(0.9);
      const migration=FSRS().migrateHistorySchema();
      if(!migration.preserved)throw new Error('Stage 104 legacy history migration no-loss guard ishlamadi.');
      persist(s=>{
        if(!s.migration104)s.migration104={completedAt:new Date().toISOString(),reviewCount:migration.afterReviews,cardCount:migration.afterCards,nonDestructive:true};
        if(!s.examPlanPolicy)s.examPlanPolicy='84-day-window-before-exam';
      });
      ready=true;return info();
    })();
    try{return await initPromise;}catch(error){initPromise=null;throw error;}
  }
  const learningContract=()=>g.IELTSBoostLearningIntelligenceContract;
  function learningRoot(){
    const state=CORE?.getStateSnapshot?.()||{};
    const raw=state.stage119LearningPolicy&&typeof state.stage119LearningPolicy==='object'?state.stage119LearningPolicy:{};
    return {schema:1,dailyIntroductions:raw.dailyIntroductions&&typeof raw.dailyIntroductions==='object'?raw.dailyIntroductions:{},perceivedStudyLoad:['low','moderate','high'].includes(raw.perceivedStudyLoad)?raw.perceivedStudyLoad:'unknown',allowHigherDailyLoad:raw.allowHigherDailyLoad===true,updatedAt:raw.updatedAt||null};
  }
  function persistLearning(mutator){
    if(!CORE?.updateState)throw new Error('Stage119 learning policy uchun local state API mavjud emas.');
    CORE.updateState(state=>{const raw=state.stage119LearningPolicy&&typeof state.stage119LearningPolicy==='object'?state.stage119LearningPolicy:{};const next={...raw,schema:1,dailyIntroductions:raw.dailyIntroductions&&typeof raw.dailyIntroductions==='object'?raw.dailyIntroductions:{},perceivedStudyLoad:['low','moderate','high'].includes(raw.perceivedStudyLoad)?raw.perceivedStudyLoad:'unknown',allowHigherDailyLoad:raw.allowHigherDailyLoad===true};mutator(next);next.updatedAt=new Date().toISOString();state.stage119LearningPolicy=next;},false);
  }
  function adaptiveSignals(now=new Date()){
    const fsrs=FSRS(),total=fsrs?.reviewHistory?.({limit:1})?.total||0;
    const history=fsrs?.reviewHistory?.({offset:Math.max(0,total-500),limit:500})?.rows||[];
    const cutoff=now.getTime()-7*DAY;
    const vocabularyRows=history.filter(row=>{
      const id=String(row.cardId||'');
      if(!(id.startsWith('vocab:')||id.startsWith('acl:')||id.startsWith('awl:')))return false;
      if(id.endsWith(':application')||row.dimension==='application')return false;
      const at=Date.parse(row.at||'');return Number.isFinite(at)&&at>=cutoff&&at<=now.getTime();
    });
    const good=vocabularyRows.filter(row=>['good','easy'].includes(String(row.rating||'').toLowerCase())).length;
    const recallConfidence=vocabularyRows.length?good/vocabularyRows.length:null;
    const byDay=new Map();
    for(const row of vocabularyRows){const day=dateKey(row.at);if(!byDay.has(day))byDay.set(day,[]);byDay.get(day).push(row);}
    const stableDays=Array.from(byDay.values()).filter(rows=>rows.length>=3&&rows.filter(row=>['good','easy'].includes(String(row.rating||'').toLowerCase())).length/rows.length>=.9).length;
    const dueBacklog=Number(fsrs?.stats?.(now.getTime())?.due);
    const learner=learningRoot();
    return {recentVocabularyAccuracy:recallConfidence,dueBacklog:Number.isInteger(dueBacklog)&&dueBacklog>=0?dueBacklog:null,stableHighAccuracySessions:stableDays,recentCompletionRate:null,perceivedStudyLoad:learner.perceivedStudyLoad,allowHigherDailyLoad:learner.allowHigherDailyLoad,signalMethod:'last-seven-day-fsrs-good-easy-recall-confidence-proxy',sampleSize:vocabularyRows.length,stableDays,confidence: vocabularyRows.length>=5?'limited-proxy-sample':'insufficient-history',note:'Good/Easy ratinglar o‘quvchining eslash qulayligi bo‘yicha o‘z bahosi; mustaqil test accuracy yoki IELTS band emas.'};
  }
  function getDailyNewWordPolicy(now=new Date()){
    const contract=learningContract();
    if(!contract?.deriveDailyNewWordLimit)throw new Error('Stage118 Learning Intelligence policy contract mavjud emas.');
    const signals=adaptiveSignals(now),policy=contract.deriveDailyNewWordLimit(signals),day=dateKey(now),rows=learningRoot().dailyIntroductions[day]||[];
    const introduced=Array.isArray(rows)?new Set(rows.map(row=>String(typeof row==='string'?row:row?.id||'' )).filter(Boolean)).size:0;
    return Object.freeze({...policy,day,introduced,remaining:Math.max(0,policy.newWordsLimit-introduced),signals,accuracyInterpretation:'FSRS recall-confidence proxy; not independently measured accuracy'});
  }
  function canIntroduceNewWord(id,now=new Date()){
    const key=String(id||'').trim();if(!key||key.length>180)throw new TypeError('Yangi material ID bo‘sh yoki juda uzun.');
    const learner=learningRoot(),day=dateKey(now),rows=Array.isArray(learner.dailyIntroductions[day])?learner.dailyIntroductions[day]:[];
    const already=rows.some(row=>String(typeof row==='string'?row:row?.id||'')===key),policy=getDailyNewWordPolicy(now);
    return Object.freeze({allowed:already||policy.introduced<policy.newWordsLimit,alreadyIntroducedToday:already,limit:policy.newWordsLimit,introduced:policy.introduced,remaining:already?policy.remaining:Math.max(0,policy.remaining),day,reasons:policy.reasons});
  }
  function recordNewWordIntroduction(id,options={}){
    const key=String(id||'').trim();const now=options.now instanceof Date?options.now:new Date();
    const gate=canIntroduceNewWord(key,now);if(!gate.allowed)throw new Error(`Bugungi yangi material limiti ${gate.limit} ta. Due review’larni bajarish va ertaga davom etish tavsiya qilinadi.`);
    if(gate.alreadyIntroducedToday)return {recorded:false,alreadyIntroducedToday:true,...gate};
    const source=String(options.source||'unspecified').slice(0,100),day=dateKey(now);
    persistLearning(state=>{const rows=Array.isArray(state.dailyIntroductions[day])?state.dailyIntroductions[day]:[];if(!rows.some(row=>String(typeof row==='string'?row:row?.id||'')===key))rows.push({id:key,source,at:now.toISOString()});state.dailyIntroductions[day]=rows;});
    return {recorded:true,...canIntroduceNewWord(key,now)};
  }
  function setPerceivedStudyLoad(value){if(!['low','moderate','high'].includes(value))throw new TypeError('Study load low, moderate yoki high bo‘lishi kerak.');persistLearning(state=>{state.perceivedStudyLoad=value;});return getDailyNewWordPolicy();}
  function setHigherDailyLoadOptIn(value){if(typeof value!=='boolean')throw new TypeError('Higher-load opt-in boolean bo‘lishi kerak.');persistLearning(state=>{state.allowHigherDailyLoad=value;});return getDailyNewWordPolicy();}
  function info(){
    const stats=FSRS()?.stats?.()||{};const plan=getExamPlan();
    return {ready,version:VERSION,algorithm:'FSRS-6',scheduler:'single-stage89-fsrs6',schedulerCount:1,desiredRetention:stats.desiredRetention??0.9,defaultDesiredRetention:0.9,reviewHistory:stats.reviews||0,historyPolicy:'append-only-unbounded',studyWindowDays:cfg?.studyWindowDays||84,examDate:plan.examDate,examPlanStatus:plan.status,packagePin:cfg?.tsFsrsPackage?.version||null,packageRole:'CI-conformance-only; browser uses one existing Stage89 runtime scheduler',adaptiveNewWordPolicy:getDailyNewWordPolicy()};
  }
  g.IELTSBoostStage104StudyPlan=Object.freeze({version:VERSION,init,info,setExamDate,clearExamDate,getExamPlan,getRetention,getHistory,dimensionsForAcl,getDailyNewWordPolicy,canIntroduceNewWord,recordNewWordIntroduction,setPerceivedStudyLoad,setHigherDailyLoadOptIn});
})(window);
