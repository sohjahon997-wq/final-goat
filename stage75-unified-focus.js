/* IELTS Boost · Stage 75 · Unified Focus, Error Intelligence & Practice Arena
 * Evidence-led, local-first. No publisher prompts, no automated language correctness claims,
 * no leaderboard, no forced countdown. Existing records are aggregated read-only; new records
 * are saved to the canonical core state and therefore remain part of normal device backups.
 */
(function (global, document) {
  'use strict';
  const VERSION = '75.0.0-unified-focus';
  const DATA_URL = './data/stage75-focus-arena.json';
  const CORE = global.__IELTS_BOOST_CORE__;
  const ADV = global.__IELTS_BOOST_ADVANCED_STUDIO__;
  let config = null;
  let initPromise = null;
  let activeView = 'overview';
  let errorFilter = 'all';
  let errorStatusFilter = 'open';
  let errorSearch = '';
  const SKILLS = [
    { id:'reading', label:'Reading' },
    { id:'listening', label:'Listening' },
    { id:'writing1', label:'Writing Task 1' },
    { id:'writing2', label:'Writing Task 2' },
    { id:'speaking', label:'Speaking' }
  ];
  const $ = (selector, root=document) => root.querySelector(selector);
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const clamp = (value, min, max) => Math.max(min, Math.min(max, Number(value) || 0));
  const isoDay = () => new Date().toISOString().slice(0,10);
  const uid = prefix => `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2,8)}`;
  const coreSnapshot = () => CORE?.getStateSnapshot?.() || {};
  const advancedSnapshot = () => ADV?.getStateSnapshot?.() || {};
  const norm = value => String(value ?? '').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
  const skillLabel = id => SKILLS.find(x => x.id === id)?.label || (id === 'general' ? 'General / aniqlanmagan' : String(id || 'General'));
  const resolveSkill = value => {
    const s = norm(value);
    if (/reading/.test(s)) return 'reading';
    if (/listening/.test(s)) return 'listening';
    if (/speaking|pronunciation|fluency/.test(s)) return 'speaking';
    if (/task.?1|writing1|academic writing task 1/.test(s)) return 'writing1';
    if (/task.?2|writing2|writing/.test(s)) return 'writing2';
    return 'general';
  };
  function savedFocus(state = coreSnapshot()) {
    const row = state.stage75Unified;
    if (!row || typeof row !== 'object' || Array.isArray(row)) return {
      schema:1, resolutions:{}, arena:{selectedErrorId:'', repairDraft:'', transferEvidence:'', diagnosedCause:'', history:[]},
      adaptive:{intensity:'balanced', selectedSkill:'auto', completedSteps:{}}, createdAt:new Date().toISOString()
    };
    const arena=Object.assign({selectedErrorId:'',repairDraft:'',transferEvidence:'',diagnosedCause:'',transferId:'',history:[]}, row.arena || {});
    arena.history=Array.isArray(arena.history)?arena.history.filter(x=>x&&typeof x==='object').slice(-200):[];
    const adaptive=Object.assign({intensity:'balanced',selectedSkill:'auto',completedSteps:{}}, row.adaptive || {});
    if(!['light','balanced','deep'].includes(adaptive.intensity))adaptive.intensity='balanced';
    if(!['auto',...SKILLS.map(x=>x.id)].includes(adaptive.selectedSkill))adaptive.selectedSkill='auto';
    return {
      schema:1,
      resolutions: row.resolutions && typeof row.resolutions === 'object' && !Array.isArray(row.resolutions) ? row.resolutions : {},
      arena,
      adaptive,
      createdAt: row.createdAt || new Date().toISOString(),
      updatedAt: row.updatedAt || null
    };
  }
  let model = savedFocus();
  function save(mutator) {
    if (!CORE?.updateState) throw new Error('Core state API topilmadi; progress xavfsiz saqlanmadi.');
    CORE.updateState(state => {
      const current = savedFocus(state);
      if (typeof mutator === 'function') mutator(current, state);
      current.schema = 1;
      current.updatedAt = new Date().toISOString();
      state.stage75Unified = current;
      model = current;
    }, false);
    return true;
  }
  function canonicalId(source, item, fallback='') {
    if (item?.id) return String(item.id);
    const text = [source, item?.skill, item?.type, item?.what, item?.actual, item?.day, fallback].map(x=>String(x??'')).join('|');
    let h = 2166136261;
    for (let i=0;i<text.length;i++) { h ^= text.charCodeAt(i); h = Math.imul(h,16777619); }
    return `legacy-${(h>>>0).toString(36)}`;
  }
  function aggregateErrors() {
    const core = coreSnapshot();
    const adv = advancedSnapshot();
    const state60 = global.IELTSBoostStage60?.getState?.() || {};
    const rows = [];
    const seen = new Set();
    const add = (source, item, extra={}) => {
      if (!item || typeof item !== 'object') return;
      const skill = resolveSkill(extra.skill || item.skill || item.section || item.type || extra.defaultSkill || item.kind || '');
      const id = canonicalId(source, item, extra.fallback || '');
      const duplicateKey = `${id}|${skill}`;
      if (seen.has(duplicateKey)) return;
      seen.add(duplicateKey);
      const resolvedByMap = Object.prototype.hasOwnProperty.call(model.resolutions || {}, id) ? !!model.resolutions[id] : (item.resolved === true || item.status === 'repaired');
      rows.push({
        id, source: (item.source==='stage75-unified-error-lab'?'Unified Error Lab':(item.source||source)),
        skill,
        skillLabel: skillLabel(skill),
        kind: String(item.kind || item.type || item.category || extra.kind || 'Practice review').slice(0,100),
        what: String(item.what || item.actual || item.issue || item.questionNote || item.note || item.question || extra.what || 'Learner logged an issue').slice(0,600),
        cause: String(item.cause || item.reason || item.reasoning || '').slice(0,600),
        fix: String(item.fix || item.repair || item.action || '').slice(0,600),
        evidence: String(item.evidence || item.location || '').slice(0,500),
        day: Number(item.day || extra.day || 0) || null,
        date: String(item.date || item.at || item.createdAt || '').slice(0,40),
        resolved: resolvedByMap,
        provenance: item.provenance || item.source || extra.provenance || source,
        raw: item
      });
    };
    (Array.isArray(core.errors) ? core.errors : []).forEach(x => add('Core Error Log', x));
    (Array.isArray(adv.errors) ? adv.errors : []).forEach(x => add('Advanced Studio', x));
    (Array.isArray(state60.errors) ? state60.errors : []).forEach(x => add('Listening Hub', x, {defaultSkill:'listening'}));
    Object.entries(core.stage65Reading || {}).forEach(([day, session]) => {
      (session?.loggedErrors || []).forEach(x => add('Reading Studio', x, {skill:'reading',day,kind:`Reading ${x.code || ''}`,what:`${x.label || x.code || 'Reading error'} · Count ${x.count || 1}`,fallback:`${day}-${x.code}`}));
    });
    Object.entries(core.stage70Reading || {}).forEach(([day, session]) => {
      (session?.evidence || []).filter(x => ['incorrect','unsure'].includes(x.outcome)).forEach(x => add('Reading Evidence Ledger', x, {skill:'reading',day,kind:x.outcome==='incorrect'?'Incorrect evidence check':'Uncertain evidence check',what:x.question || 'Reading evidence needs review',fallback:`${day}-${x.id || x.question}`}));
    });
    (core.stage71Listening?.reviews || []).filter(x => ['incorrect','unsure'].includes(x.outcome)).forEach(x => add('Listening Review Log', x, {skill:'listening',kind:x.errorId || x.questionTypeId || 'Listening review',what:x.questionNote || x.reasoning || 'Listening answer needs review'}));
    Object.entries(core.stage72Speaking?.days || {}).forEach(([day, row]) => {
      (row?.errors || []).filter(x => x && (x.actual || x.repair || x.type)).forEach((x,i)=>add('Speaking Studio',x,{skill:'speaking',day,kind:x.type || 'Speaking error',what:x.actual || 'Speaking issue recorded',fix:x.repair || '',cause:x.reason || '',fallback:`${day}-s72-${i}`}));
    });
    rows.sort((a,b)=>String(b.date).localeCompare(String(a.date)) || (b.day||0)-(a.day||0));
    return rows;
  }
  function scoreRows() {
    const core = coreSnapshot();
    const adv = advancedSnapshot();
    const rows = [];
    Object.entries(core.scores || {}).forEach(([key, value]) => {
      const match = /^(\d+):(reading|listening|writing|speaking)$/.exec(key);
      if (!match || !value || !Number.isFinite(Number(value.score))) return;
      const skill = match[2] === 'writing' ? 'writing2' : match[2];
      rows.push({skill, score:Number(value.score), day:Number(match[1]), date:value.submittedAt || '', source:'Core daily review'});
    });
    (Array.isArray(adv.scores) ? adv.scores : []).forEach(x => {
      const skill = resolveSkill(x.type || x.skill || 'writing');
      if (Number.isFinite(Number(x.score))) rows.push({skill,score:Number(x.score),day:Number(x.day)||null,date:x.date||x.createdAt||'',source:x.provenance||'Advanced Studio'});
    });
    Object.entries(core.stage72Speaking?.days || {}).forEach(([day,row]) => {
      const scores = row?.scores || {};
      const vals = ['fluency','lexical','grammar','pronunciation'].map(k=>Number(scores[k])).filter(Number.isFinite);
      if (vals.length) rows.push({skill:'speaking',score:vals.reduce((a,b)=>a+b,0)/vals.length,day:Number(day),date:row.updatedAt||'',source:'Speaking self-review'});
    });
    Object.entries(core.writingReviews || {}).forEach(([day,row]) => {
      for (const task of ['task1','task2']) {
        const review=row?.[task];
        const score=Number(review?.score);
        if (review && Number.isFinite(score) && score>=0 && score<=10) rows.push({skill:task==='task1'?'writing1':'writing2',score,day:Number(day),date:review.reviewedAt||'',source:`Writing ${task.toUpperCase()} four-criterion review`});
      }
    });
    return rows.filter(x=>x.score>=0&&x.score<=10).sort((a,b)=>String(a.date).localeCompare(String(b.date)) || (a.day||0)-(b.day||0));
  }
  function adaptiveProfile() {
    const errors = aggregateErrors();
    const scores = scoreRows();
    const bySkill = SKILLS.map(skill => {
      const open = errors.filter(x=>x.skill===skill.id&&!x.resolved);
      const closed = errors.filter(x=>x.skill===skill.id&&x.resolved);
      const results = scores.filter(x=>x.skill===skill.id).slice(-6);
      const latest = results.at(-1)?.score ?? null;
      const previous = results.at(-2)?.score ?? null;
      const drop = latest!==null&&previous!==null ? previous-latest : 0;
      const low = results.filter(x=>x.score<6.5).length;
      const scorePressure = results.length ? results.reduce((sum,x)=>sum+Math.max(0,6.5-x.score),0)/Math.max(1,results.length) : 0;
      const pressure = open.length*1.25 + low*0.7 + scorePressure + (drop>=0.8?1.2:0);
      const samples = open.length + closed.length + results.length;
      return {id:skill.id,label:skill.label,open:open.length,closed:closed.length,results:results.length,latest,previous,drop,low,pressure,samples};
    }).sort((a,b)=>b.pressure-a.pressure || b.samples-a.samples);
    const totalSamples = bySkill.reduce((n,x)=>n+x.samples,0);
    const priority = bySkill[0];
    const confidence = priority.samples>=15?'high':priority.samples>=5?'medium':'low';
    let reason = priority.samples===0 ? 'Hozircha bu skill bo‘yicha yetarli kuzatuv yo‘q. Birinchi real mashg‘ulot natijasini qayd et.' : `${priority.open} ta ochiq xato, ${priority.results} ta baholangan urinish va ${priority.low} ta 6.5 dan past practice natijasi hisobga olindi.`;
    if (priority.drop>=0.8) reason += ` Oxirgi ikki qayd orasida ${priority.drop.toFixed(1)} punkt pasayish kuzatilgan.`;
    const steps = priority.samples===0
      ? ['Bir skill mashqini bajargach, natija va dalilni Studio’da saqla.','Birinchi xatoni sabab va repair bilan qayd et.']
      : [`${priority.label} bo‘yicha eng so‘nggi ochiq xatoni tanla va sababini tekshir.`,`Repair harakatini bajarib, boshqa prompt yoki yangi materialda qayta sinab ko‘r.`,`Natijani dalil bilan qayd et; completion’ni mastery deb hisoblama.`];
    return {priority,bySkill,totalSamples,confidence,reason,steps,errors:errors.length,openErrors:errors.filter(x=>!x.resolved).length,scores:scores.length};
  }
  function skillFilterOptions(value='all') {
    return `<option value="all" ${value==='all'?'selected':''}>Barcha skill</option>${SKILLS.map(x=>`<option value="${x.id}" ${value===x.id?'selected':''}>${x.label}</option>`).join('')}<option value="general" ${value==='general'?'selected':''}>General / aniqlanmagan</option>`;
  }
  function visibleErrors() {
    const rows = aggregateErrors();
    const filter = errorFilter || 'all';
    const status = errorStatusFilter || 'open';
    const q=norm(errorSearch);
    return rows.filter(x=>(filter==='all'||x.skill===filter)&&(status==='all'||(status==='open'?!x.resolved:x.resolved))&&(!q||norm([x.skillLabel,x.source,x.kind,x.what,x.cause,x.fix,x.evidence].join(' ')).includes(q)));
  }
  function errorForm() {
    return `<details class="s75-panel s75-form-disclosure"><summary>Yangi xato qayd etish <span>faqat real mashqdan keyin</span></summary>
      <div class="s75-form-grid"><label>Skill<select id="s75-new-skill">${SKILLS.map(x=>`<option value="${x.id}">${x.label}</option>`).join('')}</select></label>
      <label>Xato turi<select id="s75-new-kind"><option>Evidence / comprehension</option><option>Task response / relevance</option><option>Coherence / idea development</option><option>Lexical precision / collocation</option><option>Grammar accuracy</option><option>Pronunciation / fluency</option><option>Paraphrase / distractor</option><option>Time / task management</option></select></label>
      <label class="s75-wide">Nima xato bo‘ldi?<textarea id="s75-new-what" rows="2" maxlength="600" placeholder="O‘z javobingdagi yoki mashqdagi aniq muammo"></textarea></label>
      <label class="s75-wide">Asosiy sabab<textarea id="s75-new-cause" rows="2" maxlength="600" placeholder="Dalilga tayangan sabab; shunchaki taxmin emas"></textarea></label>
      <label class="s75-wide">Repair harakati<textarea id="s75-new-fix" rows="2" maxlength="600" placeholder="Keyingi urinishda aynan nima qilasan?"></textarea></label>
      <label class="s75-wide">Manba / task ID / dalil <input id="s75-new-evidence" maxlength="180" placeholder="Masalan: Cambridge 18 · Test 2 · Q3 (PDF matnini ko‘chirish shart emas)"></label>
      </div><div class="s75-actions"><button type="button" class="s75-primary" data-s75-action="save-error">Xatoni saqlash</button><span class="s75-muted">Yangi qayd eski Error Log’ga ham ulanadi.</span></div></details>`;
  }
  function overviewView() {
    const profile=adaptiveProfile(),rows=profile.bySkill;
    const active=profile.priority;
    const history=model.arena?.history||[];
    const done=history.filter(x=>x.completed).length;
    const day=clamp(CORE?.getDay?.()||1,1,84);
    return `<div class="s75-welcome"><div><span class="s75-eyebrow">STAGE 75 · YOUR LEARNING FOCUS</span><h2>Bugun faqat eng muhim bitta narsaga e’tibor ber.</h2><p>Bir joyda xatolar, keyingi qadamlar va qisqa amaliy challenge. Bosimni oshirmasdan, keyingi aniq qadamni ko‘rsatadi.</p></div><div class="s75-day-pill">Kun ${day} / 84</div></div>
      <div class="s75-quick-stats"><article><small>Ochiq xatolar</small><b>${profile.openErrors}</b><span>yopilmagan qaydlar</span></article><article><small>Mashg‘ulot baholari</small><b>${profile.scores}</b><span>saqlangan natijalar</span></article><article><small>Bajarilgan repair</small><b>${done}</b><span>bajarilgan challenge</span></article></div>
      <section class="s75-panel s75-next"><div class="s75-panel-head"><div><span class="s75-eyebrow">NEXT BEST STEP</span><h3>${esc(active.label)} · asosiy fokus</h3></div><span class="s75-confidence ${profile.confidence}">${profile.confidence==='high'?'Dalil ko‘p':profile.confidence==='medium'?'O‘rta dalil':'Boshlang‘ich signal'}</span></div><p>${esc(profile.reason)}</p><ol>${profile.steps.slice(0,2).map(x=>`<li>${esc(x)}</li>`).join('')}</ol><div class="s75-actions"><button type="button" class="s75-primary" data-s75-view="arena">Repair challenge’ni boshlash</button><button type="button" class="s75-secondary" data-s75-view="adaptive">Tavsiya sababini ko‘rish</button></div></section>
      <section class="s75-panel"><div class="s75-panel-head"><div><h3>Skill signallari</h3><p class="s75-muted">Faqat mavjud qaydlar. Kam ma’lumot bo‘lsa, tizim buni yashirmaydi.</p></div></div><div class="s75-skill-list">${rows.map(x=>{const width=Math.min(100,Math.round(x.pressure/Math.max(1,rows[0].pressure||1)*100));return `<div class="s75-skill-row"><div><b>${esc(x.label)}</b><small>${x.open} ochiq · ${x.results} baholash</small></div><div class="s75-meter" role="img" aria-label="${esc(x.label)} relative review pressure"><span style="width:${width}%"></span></div><strong>${x.samples?x.pressure.toFixed(1):'—'}</strong></div>`;}).join('')}</div><p class="s75-footnote">Chiziq — boshqa skill’lar bilan solishtirilgan review ustuvorligi, IELTS band yoki obyektiv qobiliyat o‘lchovi emas.</p></section>
      <details class="s75-panel s75-method"><summary>Adaptive tizim qanday qaror qiladi?</summary><p>Ochiq xatolar, so‘nggi practice natijalari, 6.5 dan past formative qaydlar va yetarli namuna bo‘lsa natija pasayishi. Har bir signalning manbasi ko‘rsatiladi. Aynan tanlangan skill bo‘yicha kamida 5 ta kuzatuv bo‘lmasa confidence yuqori deb chiqmaydi. Ustuvorlik qoidalari deterministik; yashirin AI taxmini yo‘q.</p><p>Progress ma’lumotlari qurilmada saqlanadi. Boshqa qurilmada davom etish uchun platformaning umumiy backup funksiyasidan foydalan.</p></details>`;
  }
  function errorsView() {
    const rows=visibleErrors();
    return `<section class="s75-panel"><div class="s75-panel-head"><div><span class="s75-eyebrow">UNIFIED ERROR LAB</span><h3>Barcha skill xatolari bir joyda</h3><p class="s75-muted">Avvalgi modullardagi qaydlar birlashtirib ko‘rsatiladi; eski ma’lumotlar ko‘chirilmaydi yoki o‘zgartirilmaydi.</p></div><span class="s75-count">${aggregateErrors().length} records</span></div>
      <div class="s75-filter-row"><label>Skill<select id="s75-error-filter">${skillFilterOptions(errorFilter)}</select></label><label>Status<select id="s75-error-status-filter"><option value="open" ${errorStatusFilter==='open'?'selected':''}>Ochiq</option><option value="all" ${errorStatusFilter==='all'?'selected':''}>Barchasi</option><option value="done" ${errorStatusFilter==='done'?'selected':''}>Tuzatilgan</option></select></label><label class="s75-wide">Xatolar ichidan qidirish<input id="s75-error-search" type="search" maxlength="100" value="${esc(errorSearch)}" placeholder="Skill, xato, sabab yoki manba…"></label></div>
      <div class="s75-error-list">${rows.slice(0,30).map(x=>`<article class="s75-error-card ${x.resolved?'resolved':''}"><div class="s75-error-top"><span class="s75-skill-chip">${esc(x.skillLabel)}</span><small>${esc(x.source)}${x.day?` · Day ${x.day}`:''}</small><span class="s75-state">${x.resolved?'Tuzatilgan':'Ochiq'}</span></div><h4>${esc(x.kind)}</h4><p>${esc(x.what)}</p>${x.cause?`<p><b>Sabab:</b> ${esc(x.cause)}</p>`:''}${x.fix?`<p><b>Repair:</b> ${esc(x.fix)}</p>`:''}${x.evidence?`<small>Dalil: ${esc(x.evidence)}</small>`:''}<div class="s75-actions"><button type="button" class="s75-secondary" data-s75-action="resolve" data-s75-id="${esc(x.id)}">${x.resolved?'Qayta ochish':'Tuzatildi deb belgilash'}</button><button type="button" class="s75-ghost" data-s75-action="mission" data-s75-id="${esc(x.id)}">Repair challenge</button></div></article>`).join('') || '<div class="s75-empty"><b>Bu filterda qayd yo‘q.</b><p>Yangi IELTS mashqini bajarganingdan keyin real xatoni qo‘shishing mumkin. Tizim o‘zidan savol yoki xato to‘qimaydi.</p></div>'}</div>
      ${aggregateErrors().length>30?'<p class="s75-muted">Birinchi 30 ta yozuv ko‘rsatilmoqda; filter orqali toraytir.</p>':''}</section>${errorForm()}`;
  }
  function adaptiveView() {
    const p=adaptiveProfile();
    const intensity=model.adaptive?.intensity||'balanced';
    const current=model.adaptive?.selectedSkill||'auto';
    const priority=current==='auto'?p.priority:p.bySkill.find(x=>x.id===current)||p.priority;
    const count=intensity==='light'?1:intensity==='deep'?3:2;
    return `<section class="s75-panel"><div class="s75-panel-head"><div><span class="s75-eyebrow">TRANSPARENT ADAPTIVE ENGINE</span><h3>Keyingi mashg‘ulotni dalil bilan tanla</h3><p class="s75-muted">Tavsiya sababini va ma’lumot yetarliligini ko‘rishing mumkin.</p></div><span class="s75-confidence ${p.confidence}">${p.confidence.toUpperCase()} signal</span></div>
      <div class="s75-form-grid"><label>Qo‘shimcha mashq darajasi<select id="s75-intensity"><option value="light" ${intensity==='light'?'selected':''}>Yengil · 1 qadam</option><option value="balanced" ${intensity==='balanced'?'selected':''}>Muvozanatli · 2 qadam</option><option value="deep" ${intensity==='deep'?'selected':''}>Chuqur · 3 qadam</option></select></label><label>Fokus tanlash<select id="s75-priority-skill"><option value="auto" ${current==='auto'?'selected':''}>Tizim tavsiyasi · ${esc(p.priority.label)}</option>${SKILLS.map(x=>`<option value="${x.id}" ${current===x.id?'selected':''}>${x.label}</option>`).join('')}</select></label></div>
      <article class="s75-recommend"><span class="s75-eyebrow">RECOMMENDED FOCUS</span><h4>${esc(priority.label)}</h4><p>${esc(priority.open)} ta ochiq xato · ${priority.results} ta baholangan natija · ${priority.low} ta pastroq formative natija.</p><ol>${(priority.samples===0?['Avval real mashg‘ulotni bajaring va natijani saqlang.']:p.steps).slice(0,count).map(x=>`<li>${esc(x)}</li>`).join('')}</ol><button type="button" class="s75-primary" data-s75-action="use-focus" data-skill="${priority.id}">Shu skill uchun challenge tuz</button></article>
      <div class="s75-signal-table">${p.bySkill.map(x=>`<div><b>${esc(x.label)}</b><span>${x.samples} kuzatuv</span><span>${x.open} ochiq xato</span><strong>${x.latest===null?'Baho yo‘q':`${x.latest.toFixed(1)} / 10 mashq`}</strong></div>`).join('')}</div>
      <p class="s75-footnote">Bu 0–10 qiymatlar platformadagi avvalgi practice qaydlari bo‘lishi mumkin; ular IELTS 0–9 bandiga avtomatik aylantirilmaydi. Completion soni mastery emas. Ma’lumot oz bo‘lsa, confidence past qoladi.</p></section>`;
  }
  function arenaView() {
    const errors=aggregateErrors().filter(x=>!x.resolved);
    const arena=model.arena||{};
    const selected=errors.find(x=>x.id===arena.selectedErrorId)||errors[0]||null;
    const history=(arena.history||[]).filter(x=>x&&x.completed);
    const selectedMarkup=selected?`<div class="s75-selected-error"><span class="s75-skill-chip">${esc(selected.skillLabel)}</span><h4>${esc(selected.kind)}</h4><p>${esc(selected.what)}</p>${selected.cause?`<small>Oldingi sabab qaydi: ${esc(selected.cause)}</small>`:''}</div>`:'<div class="s75-empty"><b>Hozircha repair qilinadigan ochiq xato yo‘q.</b><p>Avval real Reading, Listening, Writing yoki Speaking mashqini bajaring, so‘ng xato dalilini Error Lab’da qayd eting. Arena tayyor test savollarini uydirmaydi.</p></div>';
    return `<section class="s75-panel"><div class="s75-panel-head"><div><span class="s75-eyebrow">PRACTICE ARENA · QUIET MODE</span><h3>Repair Sprint</h3><p class="s75-muted">O‘zingning haqiqiy xatongni tanla, sababini tushuntir, tuzat va yangi topshiriqda qayta tekshir.</p></div><span class="s75-count">${history.length} completed</span></div>
      <div class="s75-arena-intro"><div class="s75-arena-step"><b>01</b><span>Diagnose</span></div><div class="s75-arena-step"><b>02</b><span>Repair</span></div><div class="s75-arena-step"><b>03</b><span>Transfer</span></div></div>
      ${selected?`<label class="s75-label">Qaysi xato ustida ishlaysan?<select id="s75-arena-error">${errors.map(x=>`<option value="${esc(x.id)}" ${x.id===selected.id?'selected':''}>${esc(x.skillLabel)} · ${esc(x.kind)} · ${esc(x.what.slice(0,65))}</option>`).join('')}</select></label>`:''}
      ${selectedMarkup}
      ${selected?`<div class="s75-arena-grid"><label>1. Sababini o‘z so‘zing bilan izohla<textarea id="s75-arena-cause" rows="3" maxlength="600" placeholder="Nima sababdan xato yuz berdi?">${esc(arena.diagnosedCause||'')}</textarea></label><label>2. Tuzatilgan javob / aniq repair<textarea id="s75-arena-repair" rows="3" maxlength="1000" placeholder="O‘zingning tuzatilgan javobing yoki repair qadaming">${esc(arena.repairDraft||'')}</textarea></label><label>3. Yangi prompt / manba ID<input id="s75-arena-transfer-id" maxlength="160" placeholder="Boshqa test, yangi passage, yangi recording yoki essay ID" value="${esc(arena.transferId||'')}"></label><label>4. Transfer dalili<textarea id="s75-arena-transfer" rows="3" maxlength="1000" placeholder="Yangi topshiriqda nima o‘zgardi? Javobni qaysi dalil bilan tasdiqlading?">${esc(arena.transferEvidence||'')}</textarea></label></div><label class="s75-confirm"><input type="checkbox" id="s75-arena-confirm"> Men bu repair’ni boshqa, yangi prompt/materialda amalda sinab ko‘rdim.</label><div class="s75-actions"><button type="button" class="s75-primary" data-s75-action="complete-mission" data-error-id="${esc(selected.id)}">Transfer dalilini saqlash</button><span class="s75-muted">Yozilgan dalilni tizim avtomatik to‘g‘ri deb baholamaydi.</span></div>`:''}
      <div class="s75-history"><h4>Mission history</h4>${history.slice().reverse().slice(0,6).map(x=>`<div><b>${esc(skillLabel(x.skill))}</b><span>${esc(x.errorKind)} · ${esc(x.date)} · ${esc(x.transferId)}</span></div>`).join('')||'<p class="s75-muted">Hali completed mission yo‘q.</p>'}</div>
      <p class="s75-footnote">Arena credits — bajarilgan evidence workflow soni, bilim darajasi yoki IELTS band emas. Leaderboard, streak penalty va majburiy vaqt cheklovi yo‘q.</p></section>`;
  }
  function render() {
    if (!config) return '<section class="s75-panel"><p>Stage 75 yuklanmoqda…</p></section>';
    const views={overview:overviewView,errors:errorsView,adaptive:adaptiveView,arena:arenaView};
    const view=views[activeView]?activeView:'overview';
    return `<section class="s75-root" aria-label="Unified Focus Hub"><nav class="s75-subnav" role="tablist" aria-label="My Focus bo‘limlari">${[['overview','Bugungi fokus'],['errors','Error Lab'],['adaptive','Adaptive'],['arena','Practice Arena']].map(([id,label])=>`<button type="button" role="tab" id="s75-tab-${id}" aria-controls="s75-content" data-s75-view="${id}" class="${view===id?'active':''}" aria-selected="${view===id?'true':'false'}" tabindex="${view===id?'0':'-1'}">${label}</button>`).join('')}</nav><section class="s75-content" id="s75-content" role="tabpanel" aria-labelledby="s75-tab-${view}" tabindex="0">${views[view]()}</section></section>`;
  }
  function notify(message) {
    let node=$('#s75-status');
    if (!node) { node=document.createElement('div'); node.id='s75-status'; node.className='s75-status'; node.setAttribute('role','status'); node.setAttribute('aria-live','polite'); document.body.appendChild(node); }
    node.textContent=message; node.classList.add('show');
    clearTimeout(node._timer); node._timer=setTimeout(()=>node.classList.remove('show'),2600);
  }
  function refresh() {
    const host=$('#ib4050-tabpanel');
    if (host && ADV?.getStateSnapshot?.()?.activeTab==='focus') host.innerHTML=render();
  }
  function saveError() {
    const skill=$('#s75-new-skill')?.value||'reading';
    const kind=$('#s75-new-kind')?.value||'Practice error';
    const what=$('#s75-new-what')?.value?.trim()||'';
    const cause=$('#s75-new-cause')?.value?.trim()||'';
    const fix=$('#s75-new-fix')?.value?.trim()||'';
    const evidence=$('#s75-new-evidence')?.value?.trim()||'';
    if (what.length<8 || cause.length<10 || fix.length<10) throw new Error('Xato tavsifi, sabab va repair har biri aniqroq yozilsin (kamida 8–10 belgi).');
    const item={id:uid('S75E'),day:clamp(CORE?.getDay?.()||1,1,84),skill:skillLabel(skill),type:kind,what,cause,fix,evidence,date:isoDay(),resolved:false,source:'stage75-unified-error-lab',provenance:'Learner-entered practice record'};
    CORE.updateState(state=>{state.errors=Array.isArray(state.errors)?state.errors:[];state.errors.push(item);state.errors=state.errors.slice(-1500);},false);
    notify('Yangi xato umumiy Error Log’ga saqlandi.'); refresh();
  }
  function markResolved(id) {
    const all=aggregateErrors();
    if (!all.some(x=>x.id===id)) throw new Error('Tanlangan xato topilmadi.');
    const current=all.find(x=>x.id===id).resolved===true;
    const nextResolved=!current;
    save((focus, state)=>{
      focus.resolutions=focus.resolutions||{};
      focus.resolutions[id]=nextResolved;
      if (Array.isArray(state.errors)) {
        const row=state.errors.find(x=>String(x.id||'')===id);
        if (row) row.resolved=nextResolved;
      }
    });
    notify(nextResolved?'Xato tuzatildi deb belgilandi.':'Xato qayta ochildi.'); refresh();
  }
  function setArenaField(key, value) {
    save(focus=>{focus.arena=focus.arena||{};focus.arena[key]=String(value||'').slice(0,1000);});
  }
  function selectMission(id) {
    save(focus=>{focus.arena=focus.arena||{};focus.arena.selectedErrorId=id;focus.arena.diagnosedCause='';focus.arena.repairDraft='';focus.arena.transferId='';focus.arena.transferEvidence='';});
    activeView='arena'; refresh();
  }
  function completeMission(errorId) {
    const issue=aggregateErrors().find(x=>x.id===errorId&&!x.resolved);
    if (!issue) throw new Error('Challenge uchun ochiq xato topilmadi.');
    const cause=$('#s75-arena-cause')?.value?.trim()||'';
    const repair=$('#s75-arena-repair')?.value?.trim()||'';
    const transferId=$('#s75-arena-transfer-id')?.value?.trim()||'';
    const transferEvidence=$('#s75-arena-transfer')?.value?.trim()||'';
    const confirmed=$('#s75-arena-confirm')?.checked===true;
    if(cause.length<15||repair.length<15||transferId.length<4||transferEvidence.length<20||!confirmed) throw new Error('Diagnose, repair, yangi task ID va transfer dalilini to‘ldir; yangi materialda sinaganingni tasdiqla.');
    save((focus, state)=>{
      focus.arena=focus.arena||{history:[]};
      focus.arena.history=Array.isArray(focus.arena.history)?focus.arena.history:[];
      if(focus.arena.history.some(x=>x.errorId===errorId&&norm(x.transferId)===norm(transferId))) throw new Error('Bu xato uchun shu transfer ID oldin ishlatilgan. Boshqa yangi prompt ID ishlat.');
      focus.arena.history.push({id:uid('S75M'),errorId,skill:issue.skill,errorKind:issue.kind,cause,repair,transferId,transferEvidence,date:isoDay(),completed:true,credit:1,claim:'Learner-confirmed evidence; not automatic correctness or mastery.'});
      focus.arena.history=focus.arena.history.slice(-200);
      focus.resolutions=focus.resolutions||{};focus.resolutions[errorId]=true;
      const coreError=(state.errors||[]).find(x=>String(x.id||'')===errorId);if(coreError)coreError.resolved=true;
      focus.arena.selectedErrorId=errorId;focus.arena.diagnosedCause=cause;focus.arena.repairDraft=repair;focus.arena.transferId=transferId;focus.arena.transferEvidence=transferEvidence;
    });
    notify('Transfer dalili saqlandi. Bu urinish avtomatik to‘g‘ri deb baholanmadi.');
    refresh();
  }
  function onClick(event) {
    const view=event.target.closest('[data-s75-view]');
    if(view){activeView=view.dataset.s75View;refresh();return;}
    const action=event.target.closest('[data-s75-action]');
    if(!action)return;
    try {
      const a=action.dataset.s75Action;
      if(a==='save-error')saveError();
      else if(a==='resolve')markResolved(action.dataset.s75Id);
      else if(a==='mission')selectMission(action.dataset.s75Id);
      else if(a==='complete-mission')completeMission(action.dataset.errorId);
      else if(a==='use-focus'){const match=aggregateErrors().find(x=>!x.resolved&&x.skill===action.dataset.skill);if(!match){activeView='errors';notify('Bu skill uchun ochiq xato qaydi topilmadi. Haqiqiy mashqdan keyin Error Lab’da qayd et.');refresh();}else selectMission(match.id);}
    } catch(error){notify(error.message||'Amal bajarilmadi.');}
  }
  function onInput(event) { /* Drafts are written on change, not every keystroke, to keep the UI calm and storage writes light. */ }
  function onKeydown(event) {
    const current=event.target.closest?.('[data-s75-view]');
    if(!current)return;
    const tabs=Array.from(document.querySelectorAll('.s75-subnav [data-s75-view]'));
    const index=tabs.indexOf(current);
    if(index<0)return;
    let next=index;
    if(event.key==='ArrowRight')next=(index+1)%tabs.length;
    else if(event.key==='ArrowLeft')next=(index-1+tabs.length)%tabs.length;
    else if(event.key==='Home')next=0;
    else if(event.key==='End')next=tabs.length-1;
    else return;
    event.preventDefault();
    activeView=tabs[next].dataset.s75View;
    refresh();
    document.querySelector(`.s75-subnav [data-s75-view="${activeView}"]`)?.focus();
  }
  function onFieldChange(event) {
    const el=event.target;
    if(el.id==='s75-arena-cause')setArenaField('diagnosedCause',el.value);
    else if(el.id==='s75-arena-repair')setArenaField('repairDraft',el.value);
    else if(el.id==='s75-arena-transfer-id')setArenaField('transferId',el.value);
    else if(el.id==='s75-arena-transfer')setArenaField('transferEvidence',el.value);
  }
  function onChange(event) {
    const el=event.target;
    if(el.id==='s75-error-filter'){errorFilter=el.value;refresh();return;}
    if(el.id==='s75-error-status-filter'){errorStatusFilter=el.value;refresh();return;}
    if(el.id==='s75-error-search'){errorSearch=el.value;refresh();return;}
    if(el.id==='s75-arena-error'){save(focus=>{focus.arena=focus.arena||{};focus.arena.selectedErrorId=el.value;focus.arena.diagnosedCause='';focus.arena.repairDraft='';focus.arena.transferId='';focus.arena.transferEvidence='';});refresh();return;}
    if(el.id==='s75-intensity'||el.id==='s75-priority-skill'){
      save(focus=>{focus.adaptive=focus.adaptive||{};if(el.id==='s75-intensity')focus.adaptive.intensity=el.value;else focus.adaptive.selectedSkill=el.value;});refresh();
    }
  }
  async function init() {
    if(initPromise)return initPromise;
    initPromise=(async()=>{
      if(!CORE?.getStateSnapshot||!CORE?.updateState||!ADV?.getStateSnapshot||!ADV?.setExtensionState) throw new Error('Stage 75 requires Core and Advanced Studio state/backup APIs.');
      const response=await fetch(DATA_URL,{cache:'no-cache',credentials:'same-origin'});
      if(!response.ok)throw new Error(`Stage 75 configuration HTTP ${response.status}`);
      config=await response.json();
      if(config.release!==VERSION||config.subviews?.length!==4||config.skill_count!==5||config.persistence!=='core-backup-state')throw new Error('Stage 75 config contract mismatch.');
      model=savedFocus();
      document.addEventListener('click',onClick);
      document.addEventListener('input',onInput);
      document.addEventListener('change',onChange);
      document.addEventListener('change',onFieldChange);
      document.addEventListener('keydown',onKeydown);
      global.IELTSBoostStage75Focus=Object.freeze({version:VERSION,init:()=>init(),render,refresh,getProfile:adaptiveProfile,getErrors:aggregateErrors,getState:()=>JSON.parse(JSON.stringify(savedFocus())),saveError,markResolved,selectMission,completeMission});
      return {version:VERSION,ready:true,subviews:config.subviews.length,skills:SKILLS.length,unifiedSources:8,saveTarget:'core-backup-state',distractionPolicy:'quiet-mode'};
    })();
    try{return await initPromise;}catch(error){initPromise=null;throw error;}
  }
  global.IELTSBoostStage75Focus=Object.freeze({version:VERSION,init,render,refresh,getProfile:adaptiveProfile,getErrors:aggregateErrors,getState:()=>JSON.parse(JSON.stringify(savedFocus())),saveError,markResolved,selectMission,completeMission});
})(window, document);
