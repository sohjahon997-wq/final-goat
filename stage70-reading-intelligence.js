/* IELTS Boost Stage 70 · Reading Intelligence 2.0
 * Adds adaptive diagnosis, question-type strategy coaching, a learner-owned evidence ledger,
 * and a 60-minute practice clock. It never embeds publisher passages or answer keys.
 */
(function (global, document) {
  'use strict';
  const VERSION = '70.0.0-reading-intelligence';
  const CORE = global.__IELTS_BOOST_CORE__;
  const DATA_URL = './data/stage70-reading-intelligence.json';
  const ERROR_NAMES = {L:'Vocabulary in context',P:'Paraphrase recognition',T:'Evidence / distractors',V:'Timing / pace',F:'Question format',X:'Instructions / word limits'};
  const REPAIR = {
    L:{title:'Vocabulary in context',action:'Matn ichidagi so‘zning grammatik vazifasi va atrofidagi signalni top. Keyin collocation hamda o‘zing tuzgan misolni qayd et.'},
    P:{title:'Paraphrase recognition',action:'Uch ustunli zanjir tuz: savol g‘oyasi → matndagi parafraz → aniq paragraf/sahifa dalili.'},
    T:{title:'Evidence discipline',action:'Har bir claimni supported / contradicted / not stated guruhidan biriga joyla. Faqat tanish so‘zga qarab variant tanlama.'},
    V:{title:'Timing and pace',action:'Avval tez gist ol, so‘ng kalit ma’lumotni scan qil, faqat dalil kerak bo‘lgan joyni chuqur o‘qi.'},
    F:{title:'Question format',action:'Boshlashdan oldin savol turini nomla va uning qoidalarini tekshir: tartib, qayta ishlatish, variantlar soni va javob shakli.'},
    X:{title:'Instructions and word limit',action:'Javobni topishdan oldin word limitni belgilab ol va oxirida so‘z sonini qayta tekshir.'}
  };
  let registry = null;
  let initialized = false;
  let observer = null;
  let clockRemaining = 3600;
  let clockStatus = 'idle';
  let clockInterval = null;

  function esc(value) { return String(value ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch])); }
  function dayNow() { return Math.max(1, Math.min(84, Number(CORE?.getDay?.()) || 1)); }
  function snapshot() { return CORE?.getStateSnapshot?.() || {}; }
  function dayState(day = dayNow()) { return snapshot().stage70Reading?.[String(day)] || {}; }
  function writeDay(day, patcher) {
    if (!CORE?.updateState) return false;
    CORE.updateState(state => {
      state.stage70Reading = state.stage70Reading || {};
      const k = String(day);
      const current = state.stage70Reading[k] || {};
      patcher(current);
      current.updatedAt = new Date().toISOString();
      state.stage70Reading[k] = current;
    }, false);
    return true;
  }
  function getType(id) { return registry?.question_types?.find(x => x.id === id) || registry?.question_types?.[0] || null; }
  function renderTypeDetail(type) {
    if (!type) return '<p class="muted small">Strategy data unavailable.</p>';
    return `<div class="s70-type-detail"><div class="s70-type-meta"><span class="s70-chip">${esc(type.skill)}</span><span class="s70-chip">Type ${type.number} / 11</span></div>
      <ol>${type.steps.map(x => `<li>${esc(x)}</li>`).join('')}</ol>
      <div class="s70-warning"><b>Common trap:</b> ${esc(type.trap)}</div>
      <p class="s70-proof"><b>Evidence check:</b> ${esc(type.proof)}</p>
      <p class="muted tiny">${esc(type.official_note)}</p></div>`;
  }
  function getProfile() {
    const state = snapshot();
    const reading = state.stage65Reading || {};
    const own = state.stage70Reading || {};
    const errorCounts = {L:0,P:0,T:0,V:0,F:0,X:0};
    Object.values(reading).forEach(session => (session.loggedErrors || []).forEach(err => { if (errorCounts[err.code] !== undefined) errorCounts[err.code] += Number(err.count || 1); }));
    let evidenceCount = 0, wrong = 0, unsure = 0;
    Object.values(own).forEach(session => (session.evidence || []).forEach(item => {
      evidenceCount++;
      if (item.outcome === 'incorrect') wrong++;
      if (item.outcome === 'unsure') unsure++;
    }));
    const ratings = {};
    (registry?.skill_ratings || []).forEach(item => {
      const vals = Object.values(own).map(x => Number(x.ratings?.[item.id])).filter(x => Number.isFinite(x) && x >= 1 && x <= 5);
      if (vals.length) ratings[item.id] = Math.round((vals.reduce((a,b)=>a+b,0)/vals.length)*10)/10;
    });
    const pressure = {L:errorCounts.L*2, P:errorCounts.P*2, T:errorCounts.T*2+wrong+unsure, V:errorCounts.V*2, F:errorCounts.F*2, X:errorCounts.X*2};
    (registry?.skill_ratings || []).forEach(item => {
      if (ratings[item.id] !== undefined) pressure[item.maps_to] += Math.max(0, 5-ratings[item.id]);
    });
    const priorities = Object.keys(pressure).sort((a,b)=>pressure[b]-pressure[a]).filter(k=>pressure[k]>0).slice(0,3);
    const completed = Object.values(reading).filter(x=>x.saved).length;
    return {errorCounts,evidenceCount,wrong,unsure,ratings,pressure,priorities,completed};
  }
  function renderDiagnosis(day, session, profile) {
    const priority = profile.priorities.length ? profile.priorities : ['P','T'];
    const items = priority.slice(0,2).map(code=>`<article class="s70-repair-card"><span class="s70-repair-code">${code}</span><div><b>${esc(REPAIR[code].title)}</b><p>${esc(REPAIR[code].action)}</p></div></article>`).join('');
    const ratingRows = registry.skill_ratings.map(item=>`<label class="s70-rating-row"><span><b>${esc(item.uzbek)}</b><small>${esc(item.label)}</small></span><select class="input" data-s70-rating="${esc(item.id)}" aria-label="${esc(item.label)}">${[1,2,3,4,5].map(n=>`<option value="${n}" ${Number(session.ratings?.[item.id]||3)===n?'selected':''}>${n} / 5</option>`).join('')}</select></label>`).join('');
    return `<section class="s70-card s70-diagnosis"><div class="s70-section-head"><div><span class="s70-kicker">ADAPTIVE READING PROFILE</span><h3>Reading weakness map</h3><p class="muted small">Stage 65 xatolari, dalil jurnalidagi natijalar va o‘zing bergan baholar asosida.</p></div><span class="s70-chip">Day ${day}</span></div>
      <div class="s70-stat-grid"><div><b>${profile.completed}/84</b><small>saved Reading days</small></div><div><b>${profile.evidenceCount}</b><small>evidence records</small></div><div><b>${Object.values(profile.errorCounts).reduce((a,b)=>a+b,0)}</b><small>logged Reading errors</small></div><div><b>${profile.wrong+profile.unsure}</b><small>review-needed evidence</small></div></div>
      <div class="s70-repair-list">${items}</div>
      <details class="s70-rating-details"><summary>Skill self-check (1 = weak, 5 = confident)</summary><div class="s70-rating-grid">${ratingRows}</div><button class="btn outline small" type="button" data-s70-action="save-ratings">Save my calibration</button><p class="muted tiny" data-s70-rating-status aria-live="polite">Saved per day; recommendations update from all saved Reading sessions.</p></details>
      <p class="s70-footnote">Bu ichki o‘quv diagnostikasi. U IELTS band score yoki rasmiy natijani hisoblamaydi.</p>
    </section>`;
  }
  function renderEvidence(session) {
    const types = registry.question_types.map(x=>`<option value="${esc(x.id)}">${esc(x.name)}</option>`).join('');
    const rows = (session.evidence || []).slice().reverse().slice(0,12).map(item=>`<article class="s70-evidence-row"><div class="s70-evidence-top"><b>${esc(item.question || 'Unlabelled item')}</b><span class="s70-outcome ${esc(item.outcome)}">${item.outcome==='confirmed'?'Confirmed':item.outcome==='incorrect'?'Needs repair':'Uncertain'}</span></div><p><b>Type:</b> ${esc(getType(item.type)?.name || item.type)} · <b>Evidence:</b> ${esc(item.location)}</p><p><b>Paraphrase link:</b> ${esc(item.paraphrase)}</p><p><b>Reasoning:</b> ${esc(item.reasoning)}</p><small>Confidence ${item.confidence}/5 · ${esc(new Date(item.at).toLocaleDateString())}</small><button class="btn text small" type="button" data-s70-action="delete-evidence" data-s70-id="${esc(item.id)}">Remove record</button></article>`).join('');
    return `<section class="s70-card s70-evidence"><div class="s70-section-head"><div><span class="s70-kicker">LEARNER-OWNED DATA</span><h3>Evidence & paraphrase ledger</h3><p class="muted small">Har bir javobni matndagi dalil bilan isbotla. Savol matnini ko‘chirish shart emas; o‘zingning qisqa qayding yetarli.</p></div><span class="s70-chip">Local progress</span></div>
      <div class="s70-evidence-form"><label class="field"><span class="label">Question reference</span><input class="input" maxlength="40" data-s70-evidence="question" placeholder="e.g. Q4 / paragraph B"></label>
      <label class="field"><span class="label">Question type</span><select class="input" data-s70-evidence="type">${types}</select></label>
      <label class="field"><span class="label">Evidence location</span><input class="input" maxlength="140" data-s70-evidence="location" placeholder="Paragraph / PDF page / line cue"></label>
      <label class="field"><span class="label">Question idea → text paraphrase</span><textarea class="textarea" rows="2" maxlength="500" data-s70-evidence="paraphrase" placeholder="Write the meaning link in your own words"></textarea></label>
      <label class="field"><span class="label">Why does the evidence support / contradict the answer?</span><textarea class="textarea" rows="2" maxlength="500" data-s70-evidence="reasoning" placeholder="Explain the logic; for NG, note what the text does not establish"></textarea></label>
      <div class="s70-evidence-controls"><label class="field"><span class="label">Self-check outcome</span><select class="input" data-s70-evidence="outcome"><option value="confirmed">Confirmed against source answer key</option><option value="incorrect">Incorrect — repair needed</option><option value="unsure">Not sure yet</option></select></label><label class="field"><span class="label">Confidence</span><select class="input" data-s70-evidence="confidence">${[1,2,3,4,5].map(n=>`<option value="${n}" ${n===3?'selected':''}>${n} / 5</option>`).join('')}</select></label><button class="btn primary" type="button" data-s70-action="add-evidence">Add evidence record</button></div>
      <p class="muted tiny" data-s70-evidence-status aria-live="polite">Evidence stays in your local study progress. Source passages and publisher answer keys are not copied.</p>
      <div class="s70-evidence-list">${rows || '<p class="s70-empty">Hozircha dalil qaydi yo‘q. Birinchi javobingni matn bilan asoslab yoz.</p>'}</div>
    </section>`;
  }
  function clockText(total) { const n=Math.max(0,Math.floor(total));return `${String(Math.floor(n/60)).padStart(2,'0')}:${String(n%60).padStart(2,'0')}`; }
  function renderClock() {
    return `<section class="s70-card s70-clock"><div class="s70-section-head"><div><span class="s70-kicker">EXAM-PACING PRACTICE</span><h3>60-minute Reading clock</h3><p class="muted small">Academic Reading formatiga mos mashq taymeri: 60 daqiqa. Bu rasmiy test oynasi emas.</p></div><span class="s70-chip">40 questions · 3 sections</span></div>
      <div class="s70-clock-display" data-s70-clock-value aria-live="off">${clockText(clockRemaining)}</div><div class="s70-clock-track"><span data-s70-clock-bar style="width:100%"></span></div><div class="s70-clock-actions"><button class="btn primary" type="button" data-s70-clock="start">Start</button><button class="btn outline" type="button" data-s70-clock="pause">Pause</button><button class="btn outline" type="button" data-s70-clock="reset">Reset</button></div><p class="muted tiny" data-s70-clock-status role="status">${clockStatus==='running'?'Timer is running':clockStatus==='done'?'Time is up. Review your evidence.':'Start when you begin a full timed practice.'}</p>
      <div class="s70-pace-guide"><span><b>Before</b> Read all instructions.</span><span><b>During</b> Record question references, not copied text.</span><span><b>After</b> Review every uncertain answer.</span></div>
    </section>`;
  }
  function renderPlaybook(session) {
    const selected = getType(session.strategyType) || getType('multiple_choice');
    const options = registry.question_types.map(x=>`<option value="${esc(x.id)}" ${x.id===selected.id?'selected':''}>${x.number}. ${esc(x.name)}</option>`).join('');
    return `<section class="s70-card s70-playbook"><div class="s70-section-head"><div><span class="s70-kicker">QUESTION-TYPE PLAYBOOK</span><h3>Choose the task, use its method</h3><p class="muted small">11 ta rasmiy savol turi. Har birida boshqa ko‘nikma va boshqa xato xavfi bor.</p></div><span class="s70-chip">11 task types</span></div>
      <label class="field"><span class="label">Question type</span><select class="input" data-s70-strategy-type>${options}</select></label><div data-s70-type-detail>${renderTypeDetail(selected)}</div>
    </section>`;
  }
  function renderPanel(day) {
    const session = dayState(day), profile = getProfile();
    return `<section class="card s70-reading-intelligence" data-s70-panel data-day="${day}"><div class="s70-hero"><div><span class="s70-kicker">STAGE 70 · READING INTELLIGENCE 2.0</span><h2>Read with evidence. Improve with data.</h2><p>Stage 65 dagi manba mashg‘ulotlari endi savol turi, dalil sifati va shaxsiy zaiflik xaritasi bilan bog‘lanadi.</p></div><div class="s70-hero-mark">70</div></div>
      ${renderDiagnosis(day,session,profile)}${renderPlaybook(session)}${renderEvidence(session)}${renderClock()}
      <section class="s70-card s70-cycle"><div class="s70-section-head"><div><span class="s70-kicker">REPEATABLE READING CYCLE</span><h3>Preview → Locate → Prove → Review</h3><p class="muted small">Har bir 61 Articles yoki National Geographic sessiyasida shu siklni qo‘llang.</p></div></div><div class="s70-cycle-grid">${registry.study_cycle.map(x=>`<article><span>${x.step}</span><div><b>${esc(x.title)} · ${esc(x.minutes)} min</b><p>${esc(x.action)}</p></div></article>`).join('')}</div></section>
      <p class="s70-policy">Copyright-safe: bu bosqich yangi strategiyalar va shaxsiy qayd vositalarini qo‘shadi. Kitoblarning passage, savol matnlari va answer key’lari ZIPga kiritilmaydi.</p>
    </section>`;
  }
  function mount() {
    if (!initialized || !registry || CORE?.getPage?.() !== 'reading') return false;
    const anchor = document.querySelector('#app [data-s65-panel]');
    if (!anchor) return false;
    const day = dayNow();
    let existing = document.querySelector('#app [data-s70-panel]');
    if (existing && Number(existing.dataset.day) === day) return true;
    if (existing) existing.remove();
    anchor.insertAdjacentHTML('afterend', renderPanel(day));
    return true;
  }
  function rerender() {
    const current = document.querySelector('#app [data-s70-panel]');
    if (!current) return mount();
    const day = dayNow();
    current.outerHTML = renderPanel(day);
  }
  function readForm(panel, key) { return panel.querySelector(`[data-s70-evidence="${key}"]`)?.value?.trim() || ''; }
  function addEvidence(panel) {
    const row = {id:`s70-${dayNow()}-${Date.now()}`,question:readForm(panel,'question'),type:readForm(panel,'type'),location:readForm(panel,'location'),paraphrase:readForm(panel,'paraphrase'),reasoning:readForm(panel,'reasoning'),outcome:readForm(panel,'outcome')||'unsure',confidence:Math.max(1,Math.min(5,Number(readForm(panel,'confidence'))||3)),at:new Date().toISOString()};
    const status = panel.querySelector('[data-s70-evidence-status]');
    if (row.question.length < 2 || row.location.length < 3 || row.paraphrase.length < 5 || row.reasoning.length < 5) {
      if (status) status.textContent = 'Question reference, evidence location, paraphrase link va reasoning maydonlarini to‘ldir.';
      return false;
    }
    writeDay(dayNow(), session => {session.evidence = Array.isArray(session.evidence) ? session.evidence : []; if (session.evidence.length >= 100) session.evidence.shift(); session.evidence.push(row);});
    return true;
  }
  function onClick(event) {
    const clockBtn = event.target.closest?.('[data-s70-clock]');
    if (clockBtn) {
      const action = clockBtn.dataset.s70Clock;
      if (action === 'start' && clockStatus !== 'running' && clockRemaining > 0) {
        clockStatus = 'running';
        clearInterval(clockInterval);
        clockInterval = setInterval(() => {clockRemaining=Math.max(0,clockRemaining-1);updateClock();if(clockRemaining===0){clearInterval(clockInterval);clockInterval=null;clockStatus='done';updateClock();}},1000);
      } else if (action === 'pause') { clearInterval(clockInterval);clockInterval=null;if(clockRemaining>0)clockStatus='paused'; }
      else if (action === 'reset') { clearInterval(clockInterval);clockInterval=null;clockRemaining=3600;clockStatus='idle'; }
      updateClock();return;
    }
    const button = event.target.closest?.('[data-s70-action]');
    if (!button) return;
    const panel = button.closest('[data-s70-panel]'); if (!panel) return;
    const action = button.dataset.s70Action;
    if (action === 'add-evidence') { if (addEvidence(panel)) rerender(); return; }
    if (action === 'delete-evidence') {
      const id = button.dataset.s70Id;
      writeDay(dayNow(), session => {session.evidence=(session.evidence||[]).filter(x=>x.id!==id);});
      rerender();return;
    }
    if (action === 'save-ratings') {
      const ratings={}; panel.querySelectorAll('[data-s70-rating]').forEach(n=>{ratings[n.dataset.s70Rating]=Math.max(1,Math.min(5,Number(n.value)||3));});
      writeDay(dayNow(),session=>{session.ratings={...(session.ratings||{}),...ratings};session.calibratedAt=new Date().toISOString();});
      const s=panel.querySelector('[data-s70-rating-status]');if(s)s.textContent='Calibration saved. Reading weakness recommendations have been refreshed.';
      rerender();return;
    }
  }
  function onChange(event) {
    const select = event.target;
    if (select.matches?.('[data-s70-strategy-type]')) {
      const type = getType(select.value); const panel=select.closest('[data-s70-panel]');
      if(type && panel){writeDay(dayNow(),session=>{session.strategyType=type.id;});const host=panel.querySelector('[data-s70-type-detail]');if(host)host.innerHTML=renderTypeDetail(type);}
    }
  }
  function updateClock() {
    const panel=document.querySelector('#app [data-s70-panel]');if(!panel)return;
    const value=panel.querySelector('[data-s70-clock-value]');if(value)value.textContent=clockText(clockRemaining);
    const bar=panel.querySelector('[data-s70-clock-bar]');if(bar)bar.style.width=`${Math.max(0,Math.min(100,clockRemaining/3600*100))}%`;
    const status=panel.querySelector('[data-s70-clock-status]');if(status)status.textContent=clockStatus==='running'?'Timer is running':clockStatus==='paused'?'Timer paused':clockStatus==='done'?'Time is up. Review your evidence.':'Start when you begin a full timed practice.';
  }
  async function loadRegistry() {
    const response = await fetch(DATA_URL,{cache:'no-cache',credentials:'same-origin'});
    if(!response.ok)throw new Error(`Stage 70 data: HTTP ${response.status}`);
    const data=await response.json();
    if(data.schema_version!==1 || data.stage!==70 || data.question_types?.length!==11 || data.skill_ratings?.length!==6) throw new Error('Stage 70 Reading Intelligence data schema is invalid.');
    registry=data;return data;
  }
  async function init() {
    if(initialized)return {ready:true,questionTypes:registry?.question_types?.length||11};
    if(!CORE?.updateState || !CORE?.getStateSnapshot || !CORE?.getPage) throw new Error('Stage 70 requires Reading state APIs.');
    await loadRegistry();
    initialized=true;
    document.addEventListener('click',onClick);
    document.addEventListener('change',onChange);
    observer=new MutationObserver(()=>{if(CORE.getPage()==='reading')mount();});
    const app=document.getElementById('app');if(app)observer.observe(app,{childList:true,subtree:true});
    global.addEventListener('ielts-boost:day-change',mount);
    global.addEventListener('pagehide',()=>{clearInterval(clockInterval);clockInterval=null;});
    mount();
    return {ready:true,questionTypes:registry.question_types.length,adaptiveMetrics:6,evidenceLedger:true,practiceClockMinutes:60};
  }
  global.IELTSBoostStage70Reading = Object.freeze({version:VERSION,init,getProfile,renderPanel,getQuestionType:getType,clockText});
})(window,document);
