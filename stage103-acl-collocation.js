/* IELTS Boost Stage 103 · Academic Collocation Learning System
 * Pearson ACL content is learner-imported from a lawful personal copy; no full publisher list is bundled.
 * Recognition and use-in-context are persisted separately. FSRS-6 remains the single scheduler.
 */
(function (g, d) {
  'use strict';
  const VERSION = '103.0.0-academic-collocation-lab';
  const CFG_URL = './data/stage103-acl-manifest.json';
  const SEED_URL = './data/stage103-original-practice.json';
  const CORE = g.__IELTS_BOOST_CORE__;
  const $ = (s, root=d) => root.querySelector(s);
  const $$ = (s, root=d) => Array.from(root.querySelectorAll(s));
  const esc = value => String(value ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const POS = new Set(['adj','n','v','adv','vpp']);
  const DAY = 86400000;
  let cfg=null, seed=[], ready=false, overlay=null, tab='overview', search='', category='all', selectedId=null;
  let practice=[], practiceIndex=0, practiceResult=null, practiceRated=false, practiceCorrect=0, practiceAnswered=0, statusMessage='', focusBeforeOpen=null;

  function snapshot(){ return CORE?.getStateSnapshot?.() || {}; }
  function root(){
    const raw=snapshot().stage103Acl;
    if(!raw || typeof raw!=='object') return {schema:1,sourceImport:null,entries:[],progress:{},updatedAt:null};
    return {schema:1,sourceImport:raw.sourceImport||null,entries:Array.isArray(raw.entries)?raw.entries:[],progress:raw.progress&&typeof raw.progress==='object'?raw.progress:{},updatedAt:raw.updatedAt||null};
  }
  function mutate(fn){
    if(!CORE?.updateState) throw new Error('Stage 103: canonical local state mavjud emas.');
    CORE.updateState(state=>{
      const cur=state.stage103Acl&&typeof state.stage103Acl==='object'?state.stage103Acl:{schema:1,sourceImport:null,entries:[],progress:{}};
      cur.schema=1;cur.entries=Array.isArray(cur.entries)?cur.entries:[];cur.progress=cur.progress&&typeof cur.progress==='object'?cur.progress:{};
      fn(cur);cur.updatedAt=new Date().toISOString();state.stage103Acl=cur;
    },false);
  }
  function categoryId(pos1,pos2){ return `${String(pos1||'').toLowerCase()}-${String(pos2||'').toLowerCase()}`; }
  function categoryMeta(id){ return cfg?.categories?.find(c=>c.id===id)||{id,label:'Other POS pattern',pos1:'',pos2:'',source_count:0}; }
  function tidy(value){ return String(value??'').trim().replace(/\s+/g,' '); }
  function normaliseEntry(row){
    const id=typeof row.id==='string'&&/^\d+$/.test(row.id.trim())?Number(row.id):Number(row.id);
    const c1=tidy(row.component1), c2=tidy(row.component2), p1=tidy(row.pos1).toLowerCase(), p2=tidy(row.pos2).toLowerCase();
    if(!Number.isInteger(id)||id<1||id>2469) throw new Error('ID 1–2469 oralig‘idagi butun son bo‘lishi kerak.');
    if(!c1||!c2||c1.length>100||c2.length>100) throw new Error(`ID ${id}: component1/component2 bo‘sh yoki 100 belgidan uzun.`);
    if(!POS.has(p1)||!POS.has(p2)) throw new Error(`ID ${id}: POS kodi qo‘llab-quvvatlanmaydi (${p1}/${p2}).`);
    if(!['adj-n','v-n','adv-adj','adv-vpp','n-n','v-adj','v-adv','adv-v'].includes(categoryId(p1,p2))) throw new Error(`ID ${id}: ACL pattern oilasida mavjud bo‘lmagan POS juftligi (${p1}/${p2}).`);
    return {id,prefix:tidy(row.prefix),component1:c1,pos1:p1,component2:c2,pos2:p2,suffix:tidy(row.suffix),category:categoryId(p1,p2)};
  }
  function splitLayoutLine(line){
    const fields=String(line).trim().split(/\s{2,}/).filter(Boolean);
    if(fields.length!==5&&fields.length!==6) return null;
    const head=fields[0].match(/^(\d{1,4})(?:\s+(\([^)]*\)))?$/);
    if(!head) return null;
    const row={id:Number(head[1]),prefix:head[2]||'',component1:fields[1],pos1:fields[2],component2:fields[3],pos2:fields[4],suffix:fields[5]||''};
    if(!POS.has(row.pos1.toLowerCase())||!POS.has(row.pos2.toLowerCase())) return null;
    return row;
  }
  function parseLayoutText(text){
    const rows=[];const lines=String(text||'').split(/\r?\n/);
    for(const line of lines){const row=splitLayoutLine(line);if(row)rows.push(normaliseEntry(row));}
    return rows;
  }
  function parseCSV(text){
    const lines=String(text||'').split(/\r?\n/).filter(x=>x.trim());
    if(!lines.length) return [];
    function parseLine(line){let out=[],v='',quoted=false;for(let i=0;i<line.length;i++){const ch=line[i];if(ch==='"'){if(quoted&&line[i+1]==='"'){v+='"';i++;}else quoted=!quoted;}else if(ch===','&&!quoted){out.push(v.trim());v='';}else v+=ch;}out.push(v.trim());return out;}
    const head=parseLine(lines[0]).map(x=>x.toLowerCase().replace(/[ _-]/g,''));
    const names=['id','prefix','component1','pos1','component2','pos2','suffix'];
    const hasHeader=head.includes('component1')&&head.includes('component2');
    const rows=[];
    for(const line of lines.slice(hasHeader?1:0)){
      const cols=parseLine(line);let row={};
      if(hasHeader){head.forEach((key,i)=>{if(key)row[key]=cols[i]??'';});}
      else names.forEach((key,i)=>row[key]=cols[i]??'');
      rows.push(normaliseEntry(row));
    }
    return rows;
  }
  function parseJSON(text){
    const data=JSON.parse(text);const rows=Array.isArray(data)?data:data?.entries;
    if(!Array.isArray(rows)) throw new Error('JSON ichida entries massivi topilmadi.');
    return rows.map(normaliseEntry);
  }
  function validateEntries(rows){
    const errors=[],seen=new Set();
    if(!Array.isArray(rows)||!rows.length) return {valid:false,complete:false,count:0,errors:['Importda birorta ham collocation topilmadi.']};
    for(const row of rows){if(seen.has(row.id))errors.push(`Takrorlangan ID: ${row.id}`);seen.add(row.id);}
    const missing=[];for(let id=1;id<=2469;id++)if(!seen.has(id))missing.push(id);
    const unexpected=rows.filter(r=>!Number.isInteger(r.id)||r.id<1||r.id>2469).length;
    if(unexpected)errors.push(`${unexpected} ta ID diapazondan tashqarida.`);
    if(seen.size!==rows.length) errors.push('ID takrorlangan; importni to‘liq deb belgilab bo‘lmaydi.');
    let distribution=null;
    if(rows.length===2469&&missing.length===0){distribution={};for(const row of rows)distribution[row.category]=(distribution[row.category]||0)+1;for(const item of cfg?.categories||[]){const actual=distribution[item.id]||0;if(actual!==item.source_count)errors.push(`${item.label}: kutilgan ${item.source_count}, topilgan ${actual}.`);}}
    const complete=rows.length===2469&&missing.length===0&&errors.length===0;
    return {valid:errors.length===0,complete,count:rows.length,missingCount:missing.length,missingPreview:missing.slice(0,12),distribution,errors};
  }
  function posLabel(code){return ({adj:'adjective',n:'noun',v:'verb',adv:'adverb',vpp:'past participle'})[code]||code;}
  function phrase(row){return [row.prefix,row.component1,row.component2,row.suffix].filter(Boolean).join(' ');}
  function progressFor(id){return root().progress[String(id)]||{recognitionCount:0,correctCount:0,incorrectCount:0,applications:[]};}
  function allEntries(){const r=root();return r.entries.length?r.entries:seed.map(x=>({...x,sourceKind:'original-seed'}));}
  function sourceFull(){const r=root();return !!(r.sourceImport?.complete&&r.entries.length===2469);}
  function stats(){
    const r=root(),rows=allEntries(),progress=Object.values(r.progress);const recognised=progress.filter(p=>(p.correctCount||0)>0).length;
    const applied=progress.filter(p=>(p.applications||[]).some(a=>a.learnerConfirmed)).length;
    const mastered=progress.filter(p=>(p.correctCount||0)>0&&(p.applications||[]).some(a=>a.learnerConfirmed)).length;
    const scheduler=g.IELTSBoostStage89FSRS;
    // Count only cards belonging to this Stage 103 namespace, never all Stage 88/89 cards.
    const recognitionCards=rows.filter(x=>!!scheduler?.getCard?.(`acl:${x.id}`)).length;
    const applicationCards=rows.filter(x=>!!scheduler?.getCard?.(`acl:${x.id}:application`)).length;
    const recognitionDue=rows.filter(x=>{const card=scheduler?.getCard?.(`acl:${x.id}`);return !!card&&Number.isFinite(Number(card.dueAt))&&Number(card.dueAt)<=Date.now();}).length;
    const applicationDue=rows.filter(x=>{const card=scheduler?.getCard?.(`acl:${x.id}:application`);return !!card&&Number.isFinite(Number(card.dueAt))&&Number(card.dueAt)<=Date.now();}).length;
    return {available:rows.length,sourceCount:r.entries.length,fullImport:sourceFull(),recognised,applied,evidenceComplete:mastered,due:recognitionDue+applicationDue,recognitionDue,applicationDue,recognitionCards,applicationCards,fsrsCards:recognitionCards+applicationCards};
  }
  function applicationCheck(text,row){
    const clean=s=>tidy(s).toLowerCase().replace(/[^a-z0-9' ]+/g,' ').replace(/\s+/g,' ').trim();
    const body=clean(text).split(' ').filter(Boolean);
    // Parenthesised additions printed inside a Pearson component are optional forms.
    // Match the two lexical components as one contiguous phrase; distant occurrences
    // elsewhere in a sentence must not count as correct collocation use.
    const componentVariants=value=>{
      let variants=[''],cursor=0;
      const re=/\(([^)]+)\)/g;let match;
      while((match=re.exec(String(value||'')))){
        const before=String(value).slice(cursor,match.index);
        variants=variants.map(v=>v+before);
        variants=variants.flatMap(v=>[v,v+' '+match[1]]);
        cursor=re.lastIndex;
      }
      const tail=String(value||'').slice(cursor);variants=variants.map(v=>v+tail);
      const unique=new Map();
      for(const value of variants){const tokens=clean(value).split(' ').filter(Boolean);if(tokens.length)unique.set(tokens.join(' '),tokens);}
      return Array.from(unique.values());
    };
    const aOptions=componentVariants(row.component1),bOptions=componentVariants(row.component2);
    let matchedAt=-1,matchedPhrase=null;
    outer: for(const a of aOptions){for(const b of bOptions){const pattern=a.concat(b);for(let i=0;i<=body.length-pattern.length;i++){if(pattern.every((word,j)=>body[i+j]===word)){matchedAt=i;matchedPhrase=pattern.join(' ');break outer;}}}}
    const enough=body.length>=6,contiguous=matchedAt>=0;
    return {lexicalOrder:contiguous,contiguous,matchedAt,matchedPhrase,wordCount:body.length,enoughWords:enough,ready:contiguous&&enough};
  }
  function promptFor(row,skill){
    if(row.sourceKind==='original-seed') return skill==='speaking'?row.speaking:row.writing;
    const target=`“${phrase(row)}”`;
    const writing={
      'adj-n':`Writing cue: Describe a trend, issue or research finding for which ${target} is accurate. Support the description with a specific detail.`,
      'v-n':`Writing cue: Explain a policy or action that can naturally use ${target}. State its purpose or likely effect.`,
      'adv-adj':`Writing cue: Describe a result or situation that can truthfully be characterised by ${target}. Explain why.`,
      'adv-vpp':`Writing cue: Describe a process, proposal or decision that could accurately be described using ${target}.`,
      'n-n':`Writing cue: Discuss an issue where ${target} is a natural noun phrase. Explain its relevance in context.`,
      'v-adj':`Writing cue: Describe a situation in which ${target} forms a natural verb–adjective pattern. Explain the result.`,
      'v-adv':`Writing cue: Describe an action or pattern that could naturally be expressed using ${target}.`,
      'adv-v':`Writing cue: Explain an effect or action where ${target} is an accurate adverb–verb choice.`
    };
    const speaking={
      'adj-n':`Speaking cue: Give a real example of something that could accurately be described by ${target}. Explain your example.`,
      'v-n':`Speaking cue: Describe a practical action or experience in which someone might ${target}.`,
      'adv-adj':`Speaking cue: Talk about a result or situation that could genuinely be described as ${target}.`,
      'adv-vpp':`Speaking cue: Describe something that has been ${target} and explain how it happened.`,
      'n-n':`Speaking cue: Explain a familiar topic in which ${target} would be a natural noun phrase.`,
      'v-adj':`Speaking cue: Describe a situation where ${target} expresses the result or judgement accurately.`,
      'v-adv':`Speaking cue: Give an example of an action that could be expressed naturally using ${target}.`,
      'adv-v':`Speaking cue: Explain a real effect or action where ${target} is the precise choice.`
    };
    const prompts=skill==='speaking'?speaking:writing;
    return prompts[row.category]||`Use ${target} naturally in an original ${skill==='speaking'?'Speaking response':'Writing sentence'} about a real issue or experience.`;
  }
  function chooseRows(){
    const entries=allEntries().filter(x=>x&&x.component1&&x.component2);if(!entries.length)return [];
    const pool=entries.slice();for(let i=pool.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]];}
    return pool.slice(0,Math.min(10,pool.length));
  }
  function buildQuestion(entry){
    const source=allEntries();const distractors=[];for(const x of source){if(x.id===entry.id||x.pos1!==entry.pos1||x.component1.toLowerCase()===entry.component1.toLowerCase())continue;if(!distractors.some(y=>y.component1.toLowerCase()===x.component1.toLowerCase()))distractors.push(x);if(distractors.length>=3)break;}
    const options=[{value:entry.component1,correct:true},...distractors.map(x=>({value:x.component1,correct:false}))];
    for(let i=options.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[options[i],options[j]]=[options[j],options[i]];}
    return {entry,options,prompt:promptFor(entry,'writing')};
  }
  function updateRecognition(entry,correct){
    mutate(r=>{const p=r.progress[String(entry.id)]||(r.progress[String(entry.id)]={recognitionCount:0,correctCount:0,incorrectCount:0,applications:[]});p.recognitionCount=(p.recognitionCount||0)+1;if(correct){p.correctCount=(p.correctCount||0)+1;p.lastRecognisedAt=new Date().toISOString();}else p.incorrectCount=(p.incorrectCount||0)+1;p.lastRecognitionCorrect=!!correct;});
  }
  function grade(entry,level,dimension='recognition'){
    const map={again:1,hard:2,good:3,easy:4};const api=g.IELTSBoostStage89FSRS;
    if(!map[level])throw new Error('Review bahosi noto‘g‘ri.');
    if(!['recognition','application'].includes(dimension))throw new Error('FSRS dimension faqat recognition yoki application bo‘lishi mumkin.');
    if(!api?.review)throw new Error('Mavjud Stage 89 FSRS-6 scheduler topilmadi; ikkinchi scheduler ishga tushirilmadi.');
    const cardId=dimension==='application'?`acl:${entry.id}:application`:`acl:${entry.id}`;
    const study=g.IELTSBoostStage104StudyPlan;const isNew=dimension==='recognition'&&!api.getCard(cardId);
    if(isNew){const gate=study?.canIntroduceNewWord?.(cardId);if(gate&&!gate.allowed)throw new Error(`Bugungi yangi material limiti ${gate.limit} ta. Avval due review’larni bajaring.`);}
    const result=api.review({cardId,rating:map[level],dimension,source:'stage103-acl'});
    if(isNew&&study?.recordNewWordIntroduction)study.recordNewWordIntroduction(cardId,{source:'stage103-acl-recognition'});
    mutate(r=>{const p=r.progress[String(entry.id)]||(r.progress[String(entry.id)]={recognitionCount:0,correctCount:0,incorrectCount:0,applications:[]});if(dimension==='recognition'){p.lastRecognitionFsrsAt=new Date().toISOString();p.lastRecognitionFsrsGrade=level;}else{p.lastApplicationFsrsAt=new Date().toISOString();p.lastApplicationFsrsGrade=level;const latest=(p.applications||[]).slice(-1)[0];if(latest){latest.fsrsGrade=level;latest.fsrsAt=new Date().toISOString();}}});
    return result;
  }
  function saveApplication(entry,text,skill,confirmed){
    const check=applicationCheck(text,entry);if(!check.ready)throw new Error('Gapda collocation komponentlari to‘g‘ri tartibda ko‘rinmadi yoki gap juda qisqa. Avval gapni qayta yoz.');
    if(!confirmed)throw new Error('Grammatika, ma’no va original kontekstni o‘zing tekshirganingni tasdiqla.');
    if(tidy(text).length>1200)throw new Error('Gap 1,200 belgidan oshmasligi kerak.');
    const saved={id:`ACLAPP-${entry.id}-${Date.now()}`,text:tidy(text),skill,at:new Date().toISOString(),learnerConfirmed:true,lexicalOrderMatched:true,verification:'learner-self-check-not-independent-assessment',fsrsGrade:null,fsrsAt:null};
    mutate(r=>{const p=r.progress[String(entry.id)]||(r.progress[String(entry.id)]={recognitionCount:0,correctCount:0,incorrectCount:0,applications:[]});p.applications=Array.isArray(p.applications)?p.applications:[];p.applications.push(saved);});
    return {...check,savedId:saved.id};
  }
  function filteredEntries(){
    const q=search.toLowerCase().trim();return allEntries().filter(x=>(category==='all'||x.category===category)&&(!q||[x.component1,x.component2,x.prefix,x.suffix,phrase(x),x.theme].some(v=>String(v||'').toLowerCase().includes(q))));
  }
  function close(){if(overlay&&!overlay.hidden){overlay.hidden=true;const prior=focusBeforeOpen;focusBeforeOpen=null;prior?.focus?.();}}
  function open(){if(!ready)throw new Error('Stage 103 hali ishga tushmagan.');focusBeforeOpen=d.activeElement;if(!overlay){overlay=d.createElement('div');overlay.id='s103-overlay';overlay.className='s103-overlay';overlay.innerHTML=`<section class="s103-dialog" role="dialog" aria-modal="true" aria-labelledby="s103-title"><header class="s103-head"><div><span class="s103-eyebrow">IELTS BOOST · STAGE 103</span><h1 id="s103-title">Academic Collocation Lab</h1><p>Recognise it. Choose it. Use it naturally.</p></div><button type="button" id="s103-head-close" data-s103-close aria-label="Close Stage 103">×</button></header><div id="s103-body"></div></section>`;d.body.appendChild(overlay);}overlay.hidden=false;render();$('#s103-head-close',overlay)?.focus?.();}
  function renderOverview(){const s=stats(),m=root().sourceImport;return `<section class="s103-hero"><div><span class="s103-eyebrow">PEARSON ACADEMIC COLLOCATION LIST · SOURCE-AWARE PRACTICE</span><h2>Collocationni yodlamang — gapda ishlating.</h2><p>Academic collocationlar Writing va Speaking’da tabiiy, aniq ifoda tanlashga yordam beradi. Tanish va real gapda qo‘llash alohida kuzatiladi.</p><div class="s103-tags"><span>8 pattern families</span><span>84-day study context</span><span>Local-first progress</span></div></div><div class="s103-hero-kpi"><strong>${s.fullImport?'2,469':'2,469 target'}</strong><span>${s.fullImport?'Full source imported':'Pearson source target'}</span><small>${s.sourceCount.toLocaleString()} imported records</small></div></section>
    <div class="s103-stats"><article><strong>${s.recognised}</strong><span>Recognised</span><small>Tanish dalili bor</small></article><article><strong>${s.applied}</strong><span>Applied</span><small>Gapda qo‘llagan</small></article><article><strong>${s.evidenceComplete}</strong><span>Evidence complete</span><small>Recognition + self-reviewed use</small></article><article><strong>${s.due}</strong><span>Due reviews</span><small>FSRS-6 queue</small></article></div>
    <div class="s103-source-state ${s.fullImport?'is-full':'is-pending'}"><b>${s.fullImport?'To‘liq ACL import tekshirildi':'To‘liq ACL hali import qilinmagan'}</b><p>${m?`Oxirgi import: ${esc(m.fileName||'local source')} · ${Number(m.count||0).toLocaleString()} yozuv · ${m.complete?'1–2469 uzluksiz ID tekshiruvi PASS':'qisman import; to‘liq ACL sifatida belgilanmaydi'}`:'Pearson ACL PDF’ni o‘zingning qonuniy nusxangdan layout-text, CSV yoki Stage 103 JSON formatida import qil. To‘liq publisher ro‘yxati public ZIP’ga ko‘chirilmagan.'}</p><button class="s103-primary" data-s103-tab="import">ACL manbasini import qilish →</button></div>
    <div class="s103-patterns"><div class="s103-section-head"><h3>ACL pattern distribution</h3><span>Source aggregate counts</span></div>${cfg.categories.map(c=>`<div class="s103-bar-row"><div><b>${esc(c.label)}</b><span>${Number(c.source_count).toLocaleString()} · ${(c.source_count/2469*100).toFixed(1)}%</span></div><i><em style="width:${(c.source_count/1773*100).toFixed(2)}%"></em></i></div>`).join('')}</div>
    <p class="s103-note">Source note: The Academic Collocation List is a Pearson PTE Academic resource based on PICAE; it is supplementary academic-English support, not an official IELTS list or IELTS band predictor.</p>`;}
  function renderLearn(){const rows=filteredEntries().slice(0,120);return `<section class="s103-panel"><div class="s103-section-head"><div><span class="s103-eyebrow">COLLOCATION LIBRARY</span><h2>Find a pattern and study its form</h2></div><span class="s103-count">${filteredEntries().length.toLocaleString()} matches</span></div><div class="s103-filters"><label>Search<input type="search" id="s103-search" value="${esc(search)}" placeholder="Search component or phrase…"></label><label>Pattern<select id="s103-category"><option value="all">All patterns</option>${cfg.categories.map(c=>`<option value="${c.id}" ${category===c.id?'selected':''}>${esc(c.label)}</option>`).join('')}</select></label></div><div class="s103-entry-list">${rows.map(entryCard).join('')||'<p class="s103-empty">Hech qanday yozuv topilmadi. To‘liq Pearson ACL uchun import kerak bo‘lishi mumkin.</p>'}</div>${filteredEntries().length>120?'<p class="s103-note">Birinchi 120 natija ko‘rsatildi. Qidiruv orqali ro‘yxatni toraytir.</p>':''}</section>`;}
  function entryCard(row){const m=categoryMeta(row.category),p=progressFor(row.id),apps=(p.applications||[]).length,rec=g.IELTSBoostStage89FSRS?.getCard?.(`acl:${row.id}`),app=g.IELTSBoostStage89FSRS?.getCard?.(`acl:${row.id}:application`);return `<article class="s103-entry"><div class="s103-entry-top"><span>${esc(m.label)}</span><small>${row.sourceKind==='original-seed'?'IELTS Boost original seed':`ACL ID ${row.id}`}</small></div><h3>${esc(phrase(row))}</h3><p class="s103-pos">${esc(posLabel(row.pos1))} + ${esc(posLabel(row.pos2))}${row.prefix?` · prefix/frame ${esc(row.prefix)}`:''}${row.suffix?` · suffix/frame ${esc(row.suffix)}`:''}</p><div class="s103-entry-status"><span>Recognition: ${p.correctCount||0} correct</span><span>Applications: ${apps}</span><span>Tanish FSRS: ${rec?esc(rec.state):'—'}</span><span>Qo‘llash FSRS: ${app?esc(app.state):'—'}</span></div><div class="s103-actions"><button data-s103-apply="${esc(row.id)}">Write / Speak use</button><button data-s103-study="${esc(row.id)}">Review</button></div></article>`;}
  function renderPractice(){
    if(!practice.length)return `<section class="s103-panel"><span class="s103-eyebrow">RECOGNITION PRACTICE</span><h2>Choose the correct collocation component</h2><p>Quiz savollari ${sourceFull()?'import qilingan ACL':'original starter pack'} yozuvlaridan tuziladi. To‘liq ACL uchun Import bo‘limidan 2,469 yozuvni yukla.</p><button class="s103-primary" data-s103-start-practice>Start practice · 10 questions</button></section>`;
    if(practiceIndex>=practice.length)return `<section class="s103-panel s103-result"><span class="s103-eyebrow">SESSION COMPLETE</span><h2>${practiceCorrect}/${practiceAnswered} correct</h2><p>Bu recognition natijasi. Collocation’ni haqiqiy mastery deb hisoblash uchun Apply bo‘limida o‘z gapingni ham yozishing kerak.</p><button class="s103-primary" data-s103-restart>New practice session</button><button data-s103-tab="apply">Go to application →</button></section>`;
    const q=practice[practiceIndex];return `<section class="s103-panel s103-question"><div class="s103-section-head"><div><span class="s103-eyebrow">QUESTION ${practiceIndex+1} / ${practice.length}</span><h2>Complete the academic expression</h2></div><span class="s103-count">${practiceCorrect} correct</span></div><p class="s103-context">${esc(q.prompt)}</p><p class="s103-instruction">Qaysi component1 bu kontekstda component2 bilan to‘g‘ri birikadi?</p><div class="s103-options">${q.options.map((o,i)=>`<button class="s103-option" data-s103-option="${i}" ${practiceResult?'disabled':''}>${String.fromCharCode(65+i)}. ${esc(o.value)}</button>`).join('')}</div>${practiceResult?`<div class="s103-feedback ${practiceResult.correct?'good':'bad'}"><b>${practiceResult.correct?'To‘g‘ri tanlov':'Bu javob mos kelmadi'}</b><p>Target expression: <strong>${esc(phrase(q.entry))}</strong></p><p>Category: ${esc(categoryMeta(q.entry.category).label)}. Bu topshiriq collocation recognition’ni tekshiradi, sentence appropriacy’ni emas.</p><div class="s103-rating"><span>FSRS-6 recall rating:</span>${['again','hard','good','easy'].map(x=>`<button data-s103-grade="${x}" data-s103-id="${esc(q.entry.id)}" ${practiceRated?'disabled':''}>${x[0].toUpperCase()+x.slice(1)}</button>`).join('')}</div><button class="s103-primary" data-s103-next>Next question →</button><button data-s103-apply="${esc(q.entry.id)}">Use it in my own sentence →</button></div>`:''}</section>`;
  }
  function renderApply(){const rows=allEntries().filter(x=>selectedId===null?false:String(x.id)===String(selectedId));const row=rows[0]||allEntries()[0];if(!row)return `<section class="s103-panel"><h2>Application practice</h2><p>Avval library’dan collocation tanla.</p><button data-s103-tab="learn">Open library →</button></section>`;return renderApplyFor(row);}
  function renderApplyFor(row){const p=progressFor(row.id),apps=(p.applications||[]).slice(-3).reverse(),latest=(p.applications||[]).slice(-1)[0],appCard=g.IELTSBoostStage89FSRS?.getCard?.(`acl:${row.id}:application`);return `<section class="s103-panel"><div class="s103-section-head"><div><span class="s103-eyebrow">ACTIVE APPLICATION</span><h2>Use it in an original context</h2></div><span class="s103-count">${esc(categoryMeta(row.category).label)}</span></div><div class="s103-focus-entry"><small>Target collocation</small><strong>${esc(phrase(row))}</strong><span>${esc(posLabel(row.pos1))} + ${esc(posLabel(row.pos2))}</span></div><label class="s103-block-label">Skill context<select id="s103-skill"><option value="writing">IELTS Writing</option><option value="speaking">IELTS Speaking</option></select></label><div class="s103-prompt-box"><b>Original context cue</b><p id="s103-prompt-text">${esc(promptFor(row,'writing'))}</p></div><label class="s103-block-label">Your own sentence<textarea id="s103-sentence" rows="4" placeholder="Write your own complete sentence. Do not copy a dictionary or source example."></textarea></label><div class="s103-selfcheck"><b>Before saving, review:</b><label><input type="checkbox" id="s103-confirm-meaning"> The collocation expresses the meaning I intend.</label><label><input type="checkbox" id="s103-confirm-grammar"> Its grammar and word order fit my sentence.</label><label><input type="checkbox" id="s103-confirm-original"> This is my own original context.</label></div><button class="s103-primary" data-s103-save-application="${esc(row.id)}">Check phrase & save application evidence</button><div id="s103-apply-feedback" aria-live="polite"></div>${latest?`<div class="s103-rating"><span>Qo‘llashni FSRS-6 bilan rejalashtir: latest saved use</span>${['again','hard','good','easy'].map(x=>`<button data-s103-app-grade="${x}" data-s103-id="${esc(row.id)}">${x[0].toUpperCase()+x.slice(1)}</button>`).join('')}<small>${appCard?`Qo‘llash kartasi: ${esc(appCard.state)} · ${esc(appCard.lastGrade||'—')}`:'Qo‘llash uchun hali FSRS bahosi yo‘q'}</small></div>`:''}${apps.length?`<div class="s103-application-history"><h3>Recent applications</h3>${apps.map(a=>`<article><span>${esc(a.skill)} · ${new Date(a.at).toLocaleDateString()}</span><p>${esc(a.text)}</p><small>Learner self-check · not independently assessed${a.fsrsGrade?` · FSRS ${esc(a.fsrsGrade)}`:''}</small></article>`).join('')}</div>`:''}<p class="s103-note">Automatic check only confirms that both components appear in the right order and the sentence is long enough. It does not prove semantic or grammatical correctness; that remains a learner/teacher review. FSRS rating is a review schedule response, not a correctness score.</p></section>`;}
  function renderImport(){const s=stats(),m=root().sourceImport;return `<section class="s103-panel"><span class="s103-eyebrow">PERSONAL SOURCE IMPORT</span><h2>Import your own Pearson ACL copy</h2><p>Full publisher list public ZIP ichiga joylanmagan. O‘zingdagi qonuniy nusxadan ma’lumotni local import qilishing mumkin; hech narsa serverga yuborilmaydi.</p><div class="s103-import-guidance"><b>Supported:</b><span>1) Layout-preserved .txt exported from your PDF (PDF itself is not accepted directly)</span><span>2) CSV: id,prefix,component1,pos1,component2,pos2,suffix</span><span>3) JSON: {"format":"IELTSBoost.ACLImport","entries":[…]}</span></div><label class="s103-file-label">Choose local .txt, .csv or .json<input type="file" id="s103-import-file" accept=".txt,.csv,.json,text/plain,text/csv,application/json"></label><div class="s103-import-status" id="s103-import-status" aria-live="polite">${m?`Last import: ${Number(m.count||0).toLocaleString()} entries · ${m.complete?'complete':'partial'}`:'No source list imported yet.'}</div><div class="s103-import-actions"><button data-s103-template>Download CSV template</button><button data-s103-clear-import ${root().entries.length?'':'disabled'}>Remove imported source list</button></div><div class="s103-callout"><b>Full-source acceptance:</b> exactly 2,469 valid entries, unique IDs, continuous sequence 1–2469, supported POS codes and no parser errors. Partial imports are usable for testing but never shown as complete ACL.</div><p class="s103-note">Parenthetical additions are preserved separately. Component spelling and POS labels are not silently corrected. Always check the imported data against your own copy of the source PDF.</p></section>`;}
  function renderProgress(){const s=stats(),r=root(),list=Object.entries(r.progress).map(([id,p])=>({id,p,entry:allEntries().find(x=>String(x.id)===String(id))})).filter(x=>x.entry).sort((a,b)=>(b.p.correctCount||0)-(a.p.correctCount||0)).slice(0,30);return `<section class="s103-panel"><span class="s103-eyebrow">EVIDENCE, NOT STREAKS</span><h2>Your collocation development</h2><div class="s103-progress-grid"><article><b>${s.recognised}</b><span>Recognised</span></article><article><b>${s.applied}</b><span>Applied with learner confirmation</span></article><article><b>${s.mastered}</b><span>Both recognition + application</span></article><article><b>${s.fsrsCards}</b><span>Cards in shared FSRS-6</span></article></div><div class="s103-application-history"><h3>Recent evidence</h3>${list.map(x=>`<article><b>${esc(phrase(x.entry))}</b><span>${x.p.correctCount||0} correct recognition · ${(x.p.applications||[]).length} saved applications</span></article>`).join('')||'<p>Hozircha practice evidence yo‘q.</p>'}</div><p class="s103-note">“Evidence complete” mustaqil examiner hukmi emas. U kamida bitta to‘g‘ri recognition va o‘quvchining o‘zi tasdiqlagan kamida bitta application saqlanganini bildiradi; gapning semantik/grammatik to‘g‘riligini faqat bu avtomatik tekshiruv isbotlamaydi.</p></section>`;}
  function render(){const body=$('#s103-body',overlay);if(!body)return;const s=stats();body.innerHTML=`<nav class="s103-tabs" aria-label="Stage 103 sections">${[['overview','Overview'],['learn','Library'],['practice','Practise'],['apply','Apply'],['import','Import'],['progress','Progress']].map(([id,label])=>`<button data-s103-tab="${id}" class="${tab===id?'active':''}" ${id==='learn'&&s.available===0?'disabled':''}>${label}</button>`).join('')}</nav>${tab==='overview'?renderOverview():tab==='learn'?renderLearn():tab==='practice'?renderPractice():tab==='apply'?renderApply():tab==='import'?renderImport():renderProgress()}${statusMessage?`<p class="s103-live" role="status">${esc(statusMessage)}</p>`:''}`;}
  async function importFile(file){
    if(file.size>5*1024*1024)throw new Error('Import fayli 5 MB limitdan oshdi.');
    const ext=(file.name.split('.').pop()||'').toLowerCase();const text=await file.text();let rows;
    if(ext==='json')rows=parseJSON(text);else if(ext==='csv')rows=parseCSV(text);else if(ext==='txt')rows=parseLayoutText(text);else throw new Error('Faqat TXT, CSV yoki JSON format qo‘llanadi.');
    const validation=validateEntries(rows);if(!validation.valid)throw new Error(validation.errors.join(' '));
    const sorted=rows.slice().sort((a,b)=>a.id-b.id);
    const fingerprint=await digest(text);
    mutate(r=>{r.entries=sorted;r.sourceImport={fileName:file.name,count:sorted.length,complete:validation.complete,missingCount:validation.missingCount||0,importedAt:new Date().toISOString(),sha256:fingerprint,format:ext,source:'user-supplied personal Pearson ACL copy',validation:'IDs/shape/POS checked locally'};});
    practice=[];practiceIndex=0;practiceResult=null;search='';category='all';
    return validation;
  }
  async function digest(text){try{if(!g.crypto?.subtle)return null;const bytes=new TextEncoder().encode(text);const hash=await g.crypto.subtle.digest('SHA-256',bytes);return Array.from(new Uint8Array(hash)).map(x=>x.toString(16).padStart(2,'0')).join('');}catch(_){return null;}}
  function download(name,content,type){const blob=new Blob([content],{type}),url=URL.createObjectURL(blob),a=d.createElement('a');a.href=url;a.download=name;d.body.appendChild(a);a.click();a.remove();URL.revokeObjectURL(url);}
  function action(event){const target=event.target;const closeBtn=target.closest?.('[data-s103-close]');if(closeBtn){close();return;}
    const tabBtn=target.closest?.('[data-s103-tab]');if(tabBtn){tab=tabBtn.dataset.s103Tab;statusMessage='';render();return;}
    if(target.closest?.('[data-s103-open]')){open();return;}
    if(target.closest?.('[data-s103-start-practice]')||target.closest?.('[data-s103-restart]')){practice=chooseRows().map(buildQuestion);practiceIndex=0;practiceResult=null;practiceRated=false;practiceCorrect=0;practiceAnswered=0;tab='practice';render();return;}
    const option=target.closest?.('[data-s103-option]');if(option&&!practiceResult){const q=practice[practiceIndex];const selected=q.options[Number(option.dataset.s103Option)];const correct=!!selected?.correct;practiceResult={correct,selected:selected?.value};practiceAnswered++;if(correct)practiceCorrect++;updateRecognition(q.entry,correct);render();return;}
    const next=target.closest?.('[data-s103-next]');if(next){practiceIndex++;practiceResult=null;practiceRated=false;render();return;}
    const apply=target.closest?.('[data-s103-apply]');if(apply){selectedId=apply.dataset.s103Apply;tab='apply';render();return;}
    const study=target.closest?.('[data-s103-study]');if(study){selectedId=study.dataset.s103Study;tab='apply';render();return;}
    const rate=target.closest?.('[data-s103-grade]');if(rate){const id=rate.dataset.s103Id,entry=allEntries().find(x=>String(x.id)===String(id));if(!entry)return;try{if(practiceRated)return;grade(entry,rate.dataset.s103Grade);practiceRated=true;statusMessage=`${rate.dataset.s103Grade} · FSRS-6 review saqlandi.`;render();}catch(e){statusMessage=e.message;render();}return;}
    const appRate=target.closest?.('[data-s103-app-grade]');if(appRate){const id=appRate.dataset.s103Id,entry=allEntries().find(x=>String(x.id)===String(id));if(!entry||!(progressFor(id).applications||[]).length)return;try{grade(entry,appRate.dataset.s103AppGrade,'application');statusMessage=`Qo‘llash review’i ${appRate.dataset.s103AppGrade} sifatida saqlandi.`;render();}catch(e){statusMessage=e.message;render();}return;}
    const save=target.closest?.('[data-s103-save-application]');if(save){const id=save.dataset.s103SaveApplication,entry=allEntries().find(x=>String(x.id)===String(id));if(!entry)return;const text=$('#s103-sentence',overlay)?.value||'',skill=$('#s103-skill',overlay)?.value||'writing',confirmed=['#s103-confirm-meaning','#s103-confirm-grammar','#s103-confirm-original'].every(sel=>$(sel,overlay)?.checked);const check=applicationCheck(text,entry);const feedback=$('#s103-apply-feedback',overlay);if(tidy(text).length>1200){if(feedback)feedback.innerHTML='<div class="s103-feedback bad">Matn 1,200 belgidan oshmasligi kerak. Faqat bitta aniq, to‘liq gap yoz.</div>';return;}if(!check.ready){if(feedback)feedback.innerHTML=`<div class="s103-feedback bad">Ikki komponent to‘g‘ri tartibda topilmadi yoki kamida 6 ta so‘z kerak. Hozirgi matn: ${check.wordCount} so‘z.</div>`;return;}if(!confirmed){if(feedback)feedback.innerHTML='<div class="s103-feedback bad">Uchala self-review bandini ham tekshir va tasdiqla.</div>';return;}saveApplication(entry,text,skill,true);statusMessage='Application evidence lokal ravishda saqlandi. Endi Qo‘llash uchun alohida Again/Hard/Good/Easy bahosini ber.';render();return;}
    if(target.closest?.('[data-s103-template]')){download('stage103-acl-import-template.csv','id,prefix,component1,pos1,component2,pos2,suffix\n1,,first_component,adj,second_component,n,\n','text/csv;charset=utf-8');return;}
    if(target.closest?.('[data-s103-clear-import]')){const ok=g.confirm?g.confirm('Import qilingan ACL source rows olib tashlanadi. Recognition/application progress va FSRS history saqlanadi. Davom etilsinmi?'):false;if(!ok)return;mutate(r=>{r.entries=[];r.sourceImport=null;});statusMessage='Import qilingan source list olib tashlandi; learner progress va FSRS history saqlandi.';render();return;}
  }
  async function change(event){if(event.target?.id==='s103-skill'){const row=allEntries().find(x=>String(x.id)===String(selectedId))||allEntries()[0];const cue=$('#s103-prompt-text',overlay);if(cue&&row)cue.textContent=promptFor(row,event.target.value);return;}if(event.target?.id==='s103-import-file'){const file=event.target.files?.[0];if(!file)return;const box=$('#s103-import-status',overlay);if(box)box.textContent='Fayl tekshirilmoqda…';try{const result=await importFile(file);statusMessage=`Import tekshirildi: ${result.count} yozuv. ${result.complete?'1–2469 complete ACL':'Qisman import'}; progress eski holida saqlandi.`;render();}catch(e){if(box)box.textContent=`Import xatosi: ${e.message}`;statusMessage='Import muvaffaqiyatsiz tugadi. Oldingi dataset va progress saqlab qolindi.';}}else if(event.target?.id==='s103-category'){category=event.target.value;render();}}
  function input(event){if(event.target?.id==='s103-search'){search=event.target.value;const pos=event.target.selectionStart;render();const node=$('#s103-search',overlay);if(node){node.focus();node.setSelectionRange(pos,pos);}}}
  async function init(){if(ready)return info();if(!CORE?.getStateSnapshot||!CORE?.updateState)throw new Error('Stage 103 canonical local state API kerak.');const [cr,sr]=await Promise.all([fetch(CFG_URL,{cache:'no-cache',credentials:'same-origin'}),fetch(SEED_URL,{cache:'no-cache',credentials:'same-origin'})]);if(!cr.ok||!sr.ok)throw new Error('Stage 103 data manifest yoki original seed yuklanmadi.');cfg=await cr.json();const pack=await sr.json();if(cfg.stage!==103||cfg.release!==VERSION||cfg.source.expected_entries!==2469||cfg.categories.reduce((n,c)=>n+c.source_count,0)!==2469||pack.stage!==103||!Array.isArray(pack.entries)||pack.entries.length<12)throw new Error('Stage 103 manifest/data integrity tekshiruvi o‘tmadi.');seed=pack.entries.map(x=>({...x,sourceKind:'original-seed'}));document.addEventListener('click',action,true);document.addEventListener('change',change);document.addEventListener('input',input);document.addEventListener('keydown',e=>{if(e.key==='Escape'){close();return;}if(e.key==='Tab'&&overlay&&!overlay.hidden){const items=$$('[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])',overlay).filter(x=>x.offsetParent!==null);if(!items.length)return;const first=items[0],last=items[items.length-1];if(e.shiftKey&&d.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&d.activeElement===last){e.preventDefault();first.focus();}}});ready=true;return info();}
  function getEntryById(id){const row=allEntries().find(x=>String(x.id)===String(id));return row?JSON.parse(JSON.stringify(row)):null;}
  function getProgressFor(id){return JSON.parse(JSON.stringify(progressFor(id)));}
  function info(){const s=stats();return {ready,version:VERSION,expectedEntries:cfg?.source.expected_entries||0,sourceImported:s.sourceCount,fullImport:s.fullImport,categories:cfg?.categories.length||0,starterEntries:seed.length,recognised:s.recognised,applied:s.applied,evidenceComplete:s.evidenceComplete,scheduler:'single-stage89-fsrs6-stage104-policy',localOnly:true};}
  g.IELTSBoostStage103ACL=Object.freeze({version:VERSION,init,info,open,close,stats,allEntries,getEntryById,getProgressFor,parseLayoutText,parseCSV,parseJSON,validateEntries,applicationCheck,buildQuestion,grade,saveApplication});
})(window,document);
