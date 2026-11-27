/* IELTS Boost Stage 89 · FSRS-6 spaced repetition scheduler
 * Evidence-based scheduling; persistent local state; no streak penalties.
 * Algorithm implements FSRS-6 stability/difficulty updates with explicit short-term learning steps.
 */
(function (g, d) {
  'use strict';
  const VERSION = '89.0.0-fsrs6';
  const CFG_URL = './data/stage89-fsrs.json';
  const CORE = g.__IELTS_BOOST_CORE__;
  const DAY = 86400000;
  const W_DEFAULT = [0.212,1.2931,2.3065,8.2956,6.4133,0.8334,3.0194,0.001,1.8722,0.1666,0.796,1.4835,0.0614,0.2629,1.6483,0.6014,1.8729,0.5425,0.0912,0.0658,0.1542];
  let cfg = null, ready = false, initPromise = null;
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, Number(v) || lo));
  const round = (v, digits=4) => Number(Number(v).toFixed(digits));
  const nowMs = value => { if (value instanceof Date) return value.getTime(); if (typeof value === 'string') { const parsed=Date.parse(value); return Number.isFinite(parsed)?parsed:Date.now(); } const n=Number(value); return Number.isFinite(n)?n:Date.now(); };
  function root(state = CORE?.getStateSnapshot?.() || {}) {
    const r = state.stage89FSRS && typeof state.stage89FSRS === 'object' ? state.stage89FSRS : {};
    // Preserve unknown fields and every pre-existing card/review row during schema upgrades.
    return {...r, schema:2, desiredRetention:clamp(r.desiredRetention ?? cfg?.defaultDesiredRetention ?? .9, cfg?.minDesiredRetention ?? .8, cfg?.maxDesiredRetention ?? .97), cards:r.cards && typeof r.cards === 'object' ? r.cards : {}, reviews:Array.isArray(r.reviews) ? r.reviews : [], createdAt:r.createdAt || new Date().toISOString(), historyPolicy:'append-only-unbounded'};
  }
  function persist(mutator) {
    if (!CORE?.updateState) throw new Error('FSRS: core local state API mavjud emas.');
    CORE.updateState(state => { const r=root(state); mutator(r); r.updatedAt=new Date().toISOString(); state.stage89FSRS=r; }, false);
  }
  function decay(weights=cfg?.weights||W_DEFAULT) { return Number(weights[20]||W_DEFAULT[20]); }
  function factor(weights=cfg?.weights||W_DEFAULT) { const d=decay(weights); return Math.pow(.9, -1 / d) - 1; }
  function retrievability(stability, elapsedDays) {
    const s=Number(stability), t=Math.max(0,Number(elapsedDays)||0);
    if (!(s>0)) return null;
    const w=cfg?.weights||W_DEFAULT; return round(Math.pow(1 + factor(w)*t/s, -decay(w)), 6);
  }
  function intervalFor(stability, retention) {
    const r=clamp(retention, cfg?.minDesiredRetention ?? .8, cfg?.maxDesiredRetention ?? .97);
    const w=cfg?.weights||W_DEFAULT; const days=stability/factor(w)*(Math.pow(r,-1/decay(w))-1);
    return clamp(Math.round(days),1,cfg?.maxIntervalDays||365);
  }
  function initial(grade, weights) {
    const stability=clamp(weights[grade-1],.01,36500);
    const difficulty=clamp(weights[4]-Math.exp(weights[5]*(grade-1))+1,1,10);
    return {stability,difficulty};
  }
  function nextDifficulty(oldDifficulty, grade, weights) {
    const delta=-weights[6]*(grade-3);
    const damped=delta*(10-oldDifficulty)/9;
    const updated=oldDifficulty+damped;
    const initialDifficulty=weights[4]-Math.exp(weights[5]*(4-1))+1;
    return clamp(weights[7]*initialDifficulty+(1-weights[7])*updated,1,10);
  }
  function sameDayStability(stability, grade, weights) {
    const inc=Math.pow(Math.max(.01,stability),-weights[19])*Math.exp(weights[17]*(grade-3+weights[18]));
    const multiplier=grade===1?inc:Math.max(inc,1);
    return clamp(stability*multiplier,.01,36500);
  }
  function recalledStability(stability, difficulty, retrievabilityValue, grade, weights) {
    const hard=grade===2?weights[15]:1;
    const easy=grade===4?weights[16]:1;
    const growth=1+Math.exp(weights[8])*(11-difficulty)*Math.pow(stability,-weights[9])*(Math.exp(weights[10]*(1-retrievabilityValue))-1)*hard*easy;
    return clamp(stability*growth,.01,36500);
  }
  function forgottenStability(stability, difficulty, retrievabilityValue, weights) {
    const forget=weights[11]*Math.pow(difficulty,-weights[12])*(Math.pow(stability+1,weights[13])-1)*Math.exp(weights[14]*(1-retrievabilityValue));
    const cap=stability*Math.exp(-weights[17]*weights[18]);
    return clamp(Math.min(forget,cap),.01,36500);
  }
  function gradeId(value) {
    if (Number.isInteger(value) && value>=1 && value<=4) return value;
    const map=cfg?.ratingMap || {again:1,hard:2,good:3,easy:4};
    return map[String(value||'').toLowerCase()] || 0;
  }
  function review(input) {
    if (!ready) throw new Error('FSRS hali ishga tushmagan.');
    const cardId=String(input?.cardId||'').trim();
    const grade=gradeId(input?.rating ?? input?.grade);
    if (!cardId || cardId.length>180) throw new TypeError('FSRS cardId 1–180 belgidan iborat bo‘lishi kerak.');
    if (!grade) throw new TypeError('FSRS rating: Again, Hard, Good yoki Easy bo‘lishi kerak.');
    const now=nowMs(input?.now);
    const ratingName=['','Again','Hard','Good','Easy'][grade];
    let output=null;
    persist(r=>{
      const old=r.cards[cardId] || null;
      const w=Array.isArray(cfg.weights)&&cfg.weights.length===21?cfg.weights:W_DEFAULT;
      let stability,difficulty,elapsed=0,recall=null,state='review',dueAt,scheduledDays=0,lapses=old?.lapses||0,reps=(old?.reps||0)+1;
      if (!old || old.state==='new' || !(Number(old.stability)>0)) {
        ({stability,difficulty}=initial(grade,w));
        // Every new card enters the explicit short-term learning path first.
        // FSRS stability/difficulty are initialized now; the first successful
        // recall then graduates to a retention-based interval.
        state=grade===1?'relearning':'learning';
        const stepMinutes=Number(cfg.learningStepsMinutes[ratingName.toLowerCase()]||1440);
        dueAt=now+stepMinutes*60000;
        if (grade===1) lapses++;
      } else {
        const last=nowMs(old.lastReviewAt || old.createdAt || now);
        elapsed=Math.max(0,Math.floor((now-last)/DAY));
        recall=retrievability(old.stability,elapsed);
        const preReviewDifficulty=clamp(Number(old.difficulty)||5,1,10);
        difficulty=nextDifficulty(preReviewDifficulty,grade,w);
        if (elapsed<1) {
          stability=sameDayStability(Number(old.stability),grade,w);
          state=grade===1?'relearning':'learning';
          const minutes=Number(cfg.learningStepsMinutes[ratingName.toLowerCase()]||1440);
          dueAt=now+minutes*60000;
          if (grade===1) lapses++;
        } else if (grade===1) {
          stability=forgottenStability(Number(old.stability),preReviewDifficulty,recall,w);
          state='relearning'; dueAt=now+(cfg.learningStepsMinutes.again||10)*60000; lapses++;
        } else {
          stability=recalledStability(Number(old.stability),preReviewDifficulty,recall,grade,w);
          state='review'; scheduledDays=intervalFor(stability,r.desiredRetention); dueAt=now+scheduledDays*DAY;
        }
      }
      // If an exam date is configured, keep the next review on or before that local exam day.
      const examDate = CORE?.getStateSnapshot?.()?.stage104StudyPlan?.examDate;
      if (typeof examDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(examDate)) {
        const [ey,em,ed]=examDate.split('-').map(Number);
        const examEnd = new Date(ey,em-1,ed,23,59,59,999).getTime();
        if (Number.isFinite(examEnd) && now < examEnd && dueAt > examEnd) {
          dueAt = examEnd;
          scheduledDays = Math.max(0, Math.floor((examEnd-now)/DAY));
        }
      }
      const dimension = input?.dimension || (cardId.startsWith('acl:') ? (cardId.endsWith(':application') ? 'application' : 'recognition') : 'general');
      const card={cardId,state,stability:round(stability,6),difficulty:round(difficulty,6),lastReviewAt:new Date(now).toISOString(),dueAt,scheduledDays,elapsedDays:round(elapsed,6),lastRetrievability:recall===null?null:round(recall,6),lastGrade:ratingName,reps,lapses,dimension,source:input?.source||old?.source||null,createdAt:old?.createdAt||new Date(now).toISOString(),updatedAt:new Date(now).toISOString(),algorithm:'FSRS-6'};
      r.cards[cardId]=card;
      // Review history is append-only. Do not silently trim records at 500 (or any other cap).
      r.reviews.push({reviewId:`${cardId}:${reps}:${now}`,cardId,dimension,rating:ratingName,at:new Date(now).toISOString(),elapsedDays:round(elapsed,6),retrievability:card.lastRetrievability,stability:card.stability,difficulty:card.difficulty,dueAt,algorithm:'FSRS-6'});
      output=card;
    });
    return JSON.parse(JSON.stringify(output));
  }
  function getCard(cardId) { const c=root().cards[String(cardId)]; return c?JSON.parse(JSON.stringify(c)):null; }
  function dueCards(now=Date.now(), limit=100) {
    const t=nowMs(now);return Object.values(root().cards).filter(c=>Number(c.dueAt)<=t).sort((a,b)=>a.dueAt-b.dueAt).slice(0,clamp(limit,1,500)).map(c=>JSON.parse(JSON.stringify(c)));
  }
  function stats(now=Date.now()) {
    const r=root(),cards=Object.values(r.cards),due=cards.filter(c=>Number(c.dueAt)<=nowMs(now));
    const dimensionOf = c => c.dimension || (String(c.cardId||'').startsWith('acl:') ? (String(c.cardId).endsWith(':application')?'application':'recognition') : 'general');
    return {cards:cards.length,due:due.length,learning:cards.filter(c=>['learning','relearning'].includes(c.state)).length,review:cards.filter(c=>c.state==='review').length,reviews:r.reviews.length,recognitionCards:cards.filter(c=>dimensionOf(c)==='recognition').length,applicationCards:cards.filter(c=>dimensionOf(c)==='application').length,recognitionDue:due.filter(c=>dimensionOf(c)==='recognition').length,applicationDue:due.filter(c=>dimensionOf(c)==='application').length,recognitionReviews:r.reviews.filter(x=>x.dimension==='recognition'||(!x.dimension&&String(x.cardId||'').startsWith('acl:')&&!String(x.cardId).endsWith(':application'))).length,applicationReviews:r.reviews.filter(x=>x.dimension==='application'||String(x.cardId||'').endsWith(':application')).length,lapses:cards.reduce((n,c)=>n+(Number(c.lapses)||0),0),desiredRetention:r.desiredRetention,algorithm:'FSRS-6',historyPolicy:'append-only-unbounded'};
  }
  function migrateHistorySchema() {
    const before = CORE?.getStateSnapshot?.()?.stage89FSRS || {};
    const beforeReviews = Array.isArray(before.reviews) ? before.reviews.length : 0;
    const beforeCards = before.cards && typeof before.cards==='object' ? Object.keys(before.cards).length : 0;
    persist(r => { r.schema=2; r.historyPolicy='append-only-unbounded'; r.migration104={schema:1,fromSchema:Number(before.schema||1),toSchema:2,reviewCountAtMigration:beforeReviews,cardCountAtMigration:beforeCards,completedAt:new Date().toISOString(),nonDestructive:true}; });
    const after = CORE?.getStateSnapshot?.()?.stage89FSRS || {};
    const afterReviews=Array.isArray(after.reviews)?after.reviews.length:0;
    const afterCards=after.cards&&typeof after.cards==='object'?Object.keys(after.cards).length:0;
    if(afterReviews!==beforeReviews||afterCards!==beforeCards) throw new Error('Stage 104 migration guard: legacy cards/review rows changed.');
    return {beforeReviews,afterReviews,beforeCards,afterCards,preserved:beforeReviews===afterReviews&&beforeCards===afterCards};
  }
  function reviewHistory(options={}) {
    const rows=root().reviews; const cardId=options.cardId?String(options.cardId):null; const dimension=options.dimension?String(options.dimension):null;
    const filtered=rows.filter(x=>(!cardId||x.cardId===cardId)&&(!dimension||x.dimension===dimension||(!x.dimension&&dimension==='recognition'&&String(x.cardId||'').startsWith('acl:')&&!String(x.cardId).endsWith(':application'))||(!x.dimension&&dimension==='application'&&String(x.cardId||'').endsWith(':application'))));
    const limit=clamp(options.limit??50,1,500),offset=clamp(options.offset??0,0,Number.MAX_SAFE_INTEGER);
    return {total:filtered.length,offset,limit,rows:filtered.slice(offset,offset+limit).map(x=>JSON.parse(JSON.stringify(x))),hasMore:offset+limit<filtered.length};
  }
  function setDesiredRetention(value) {
    const next=Number(value);if(!Number.isFinite(next)||next<(cfg?.minDesiredRetention||.8)||next>(cfg?.maxDesiredRetention||.97))throw new RangeError('Desired retention 0.80–0.97 oralig‘ida bo‘lishi kerak.');
    persist(r=>{r.desiredRetention=round(next,3);});return rState().desiredRetention;
  }
  function rState(){return root();}
  async function init() {
    if(initPromise)return initPromise;
    initPromise=(async()=>{
      if(!CORE?.getStateSnapshot||!CORE?.updateState)throw new Error('Stage89 Core local state/backup API kerak.');
      const response=await fetch(CFG_URL,{cache:'no-cache',credentials:'same-origin'});if(!response.ok)throw new Error('Stage89 config HTTP '+response.status);
      cfg=await response.json();
      if(cfg.stage!==89||cfg.release!==VERSION||cfg.algorithm!=='FSRS-6'||cfg.weights?.length!==21||cfg.defaultDesiredRetention!==.9)throw new Error('Stage89 FSRS-6 configuration integrity error.');
      ready=true;return info();
    })();
    try{return await initPromise;}catch(e){initPromise=null;throw e;}
  }
  function info(){const s=stats();return {ready,version:VERSION,algorithm:'FSRS-6',weights:cfg?.weights?.length||0,desiredRetention:s.desiredRetention,decay:decay(),cardCount:s.cards,dueCount:s.due,reviewLog:s.reviews,historyPolicy:'append-only-unbounded',storage:'canonical-core-local-backup',shortTermSteps:true,source:'https://open-spaced-repetition.github.io/ts-fsrs/guide/model/fsrs-6'};}
  g.IELTSBoostStage89FSRS=Object.freeze({version:VERSION,init,review,getCard,dueCards,stats,retrievability,scheduleDays:intervalFor,setDesiredRetention,migrateHistorySchema,reviewHistory,info});
})(window,document);
