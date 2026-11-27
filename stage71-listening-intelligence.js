/* IELTS Boost Stage 71 · Listening Authentic Intelligence 2.0
 * Adds official-format guidance, task-specific strategy coaching, an adaptive review log,
 * and an evidence-labelled 84-day audio index on top of Stage 60. Bundled audio remains
 * original synthetic-voice practice material, never presented as official IELTS audio.
 */
(function (global, document) {
  'use strict';
  const VERSION = '71.0.0-listening-intelligence';
  const CORE = global.__IELTS_BOOST_CORE__;
  const DATA_URL = './data/stage71-listening-intelligence.json';
  const MAX_REVIEWS = 500;
  const ERROR_LABELS = {
    paraphrase:'Paraphrase missed', distractor:'Distractor / correction', number_name:'Numbers / names / spelling',
    word_form:'Word form / plural / ending', connected_speech:'Connected speech / reduced sounds',
    accent:'Accent / unfamiliar pronunciation', attention:'Attention / next-question tracking',
    memory:'Working memory / note-taking', other:'Other / not yet identified'
  };
  const ERROR_BRIDGE = {
    'number-name':'number_name', 'word-form':'word_form', 'connected-speech':'connected_speech',
    'paraphrase':'paraphrase', 'distractor':'distractor', 'accent':'accent', 'attention':'attention', 'memory':'memory', other:'other'
  };
  let registry = null;
  let initialized = false;
  let observer = null;
  let overlay = null;
  let opened = false;
  let lastTrigger = null;
  let activeTab = 'overview';
  let selectedType = 'multiple_choice';
  let trackSearch = '';

  const $ = (selector, root=document) => root.querySelector(selector);
  const $$ = (selector, root=document) => Array.from(root.querySelectorAll(selector));
  const esc = value => String(value == null ? '' : value).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const clamp = (value, min, max) => Math.max(min, Math.min(max, Number(value) || 0));
  const uid = () => `s71-${Date.now().toString(36)}-${global.crypto?.randomUUID?.() || Math.random().toString(36).slice(2,10)}`;
  const dateLabel = value => { const date = new Date(value); return Number.isNaN(date.getTime()) ? 'Date unavailable' : date.toLocaleString(); };

  function snapshot() { return CORE?.getStateSnapshot?.() || {}; }
  function savedState() {
    const state = snapshot().stage71Listening || {};
    return {
      reviews: Array.isArray(state.reviews) ? state.reviews.filter(x => x && typeof x === 'object').slice(-MAX_REVIEWS) : [],
      createdAt: state.createdAt || null,
      updatedAt: state.updatedAt || null
    };
  }
  function writeState(mutator) {
    if (!CORE?.updateState) return false;
    CORE.updateState(state => {
      if (!state.stage71Listening || typeof state.stage71Listening !== 'object') state.stage71Listening = {reviews:[], createdAt:new Date().toISOString()};
      if (!Array.isArray(state.stage71Listening.reviews)) state.stage71Listening.reviews = [];
      mutator(state.stage71Listening);
      state.stage71Listening.reviews = state.stage71Listening.reviews.slice(-MAX_REVIEWS);
      state.stage71Listening.updatedAt = new Date().toISOString();
    }, false);
    return true;
  }
  function listeningState() {
    try { return global.IELTSBoostStage60?.getState?.() || {}; }
    catch (error) { console.warn('Stage 71 could not read Stage 60 state:', error); return {}; }
  }
  function getType(id) { return registry?.question_types?.find(item => item.id === id) || registry?.question_types?.[0] || null; }
  function getTrack(day) { return registry?.track_index?.find(item => Number(item.day) === Number(day)) || null; }

  function getProfile() {
    const s60 = listeningState();
    const stage = savedState();
    const attempts = Array.isArray(s60.attempts) ? s60.attempts : [];
    const dictations = Array.isArray(s60.dictations) ? s60.dictations : [];
    const errors = Array.isArray(s60.errors) ? s60.errors : [];
    const reviews = stage.reviews;
    const validAttempts = attempts.filter(x => Number.isFinite(Number(x.accuracyPct)) && Number.isFinite(Number(x.totalMarks)) && Number(x.totalMarks) > 0);
    const rawMarks = validAttempts.reduce((sum, item) => sum + Number(item.correctMarks || 0), 0);
    const maxMarks = validAttempts.reduce((sum, item) => sum + Number(item.totalMarks || 0), 0);
    const rawAccuracy = maxMarks ? Math.round(rawMarks / maxMarks * 1000) / 10 : null;
    const werRows = dictations.filter(x => Number.isFinite(Number(x.werRate)));
    const meanWer = werRows.length ? Math.round(werRows.reduce((sum,x)=>sum+Number(x.werRate),0) / werRows.length * 1000) / 1000 : null;
    const errorCounts = {};
    errors.forEach(item => {
      const key = ERROR_BRIDGE[item.kind] || 'other';
      errorCounts[key] = (errorCounts[key] || 0) + 1;
    });
    const typeStats = {};
    registry.question_types.forEach(type => { typeStats[type.id] = {id:type.id,name:type.name,logged:0,incorrect:0,unsure:0,correct:0,confidenceTotal:0,confidenceCount:0,pressure:0}; });
    reviews.forEach(item => {
      const row = typeStats[item.questionTypeId];
      if (!row) return;
      row.logged++;
      if (item.outcome === 'incorrect') { row.incorrect++; row.pressure += 3; }
      else if (item.outcome === 'unsure') { row.unsure++; row.pressure += 1.6; }
      else if (item.outcome === 'correct') row.correct++;
      if (Number.isFinite(Number(item.confidence))) { row.confidenceTotal += Number(item.confidence); row.confidenceCount++; row.pressure += Math.max(0, 3 - Number(item.confidence)) * 0.25; }
      if (item.errorId && item.errorId !== 'none') row.pressure += item.errorId === 'distractor' || item.errorId === 'paraphrase' ? 1.2 : 0.75;
    });
    const errorPriority = Object.entries(errorCounts).sort((a,b)=>b[1]-a[1]).slice(0,3);
    const typePriority = Object.values(typeStats).sort((a,b)=>b.pressure-a.pressure || b.logged-a.logged).filter(x=>x.pressure>0).slice(0,3);
    const imported = (Array.isArray(s60.items) ? s60.items : []).filter(x => x && x.accent && !/synthetic|unknown/i.test(String(x.accent)));
    const labelledAccents = [...new Set(imported.map(x=>String(x.accent).trim()).filter(Boolean))];
    return {
      attempts:attempts.length, scoredAttempts:validAttempts.length, rawMarks, maxMarks, rawAccuracy,
      dictations:dictations.length, meanWer, errors:errors.length, errorCounts, errorPriority,
      reviews:reviews.length, typeStats, typePriority, labelledImportedAudio:imported.length,
      labelledAccents, recentReviews:reviews.slice(-6).reverse(), recentAttempts:attempts.slice(-5).reverse()
    };
  }
  function buildRecommendations(profile=getProfile()) {
    const primary = profile.typePriority[0];
    const nextType = getType(primary?.id || 'multiple_choice');
    const error = profile.errorPriority[0];
    const repair = registry.error_categories.find(x => x.id === error?.[0]) || registry.error_categories.find(x => x.id === 'paraphrase');
    const actions = [
      {title:`${nextType.name} bo‘yicha target drill`,detail:nextType.steps[0],typeId:nextType.id},
      {title:repair.label,detail:repair.repair,errorId:repair.id},
      {title:'One-play + transcript review',detail:'Avval Stage 60’da Strict one-play mode bilan tingla; audio tugagach transcriptni ochib, xato joyini dalil bilan tekshir.'}
    ];
    return {primaryType:nextType,primaryError:repair,actions};
  }
  function recordReview(input) {
    const type = getType(input?.questionTypeId);
    const outcome = ['correct','incorrect','unsure'].includes(input?.outcome) ? input.outcome : '';
    const errorId = String(input?.errorId || 'none');
    const confidence = clamp(input?.confidence,1,5);
    const note = String(input?.note || '').trim().slice(0,240);
    const day = Number(input?.day || 0);
    if (!type || !outcome) throw new Error('Savol turi va natijani tanlang.');
    if (!['none',...Object.keys(ERROR_LABELS)].includes(errorId)) throw new Error('Xato turi noto‘g‘ri.');
    if (day && (!Number.isInteger(day) || day < 1 || day > 84)) throw new Error('Kun 1–84 oralig‘ida bo‘lishi kerak.');
    const row = {id:uid(),questionTypeId:type.id,outcome,errorId,confidence,note,day:day||null,createdAt:new Date().toISOString()};
    const ok = writeState(state => { state.reviews.push(row); });
    if (!ok) throw new Error('Local progress storage mavjud emas. Natija saqlanmadi.');
    return row;
  }
  function formatDuration(seconds) {
    const n = Math.max(0,Number(seconds)||0);
    return `${Math.floor(n/60)}m ${Math.round(n%60)}s`;
  }
  function renderOfficialFormat() {
    return `<section class="s71-section"><div class="s71-section-head"><div><span class="s71-kicker">OFFICIAL IELTS LISTENING BLUEPRINT</span><h3>4 parts · 40 questions · approximately 30 minutes</h3><p>Rasmiy format. Kundalik IELTS Boost mashqlari bilan tenglashtirilmaydi.</p></div><span class="s71-pill">IELTS format</span></div>
      <div class="s71-parts">${registry.official_test_format.parts.map(item=>`<article class="s71-part"><span>PART ${item.part}</span><b>${esc(item.context)}</b><small>${esc(item.speakers)}</small><p>${esc(item.focus)}</p></article>`).join('')}</div>
      <div class="s71-note"><b>Exam rules:</b> recordings are played once · questions follow the recording order · 1 mark per correct answer · British, Australian, New Zealand and North American accents may be used.</div>
      <p class="s71-source-note">Test kuni qog‘oz/kompyuter topshirish turi va markaz ko‘rsatmalariga qarab yakuniy review/transfer ko‘rsatmalarini o‘zing tekshir.</p></section>`;
  }
  function renderMetric(value,label,sub='') { return `<article class="s71-metric"><b>${esc(value)}</b><span>${esc(label)}</span>${sub?`<small>${esc(sub)}</small>`:''}</article>`; }
  function renderOverview() {
    const p=getProfile(),r=buildRecommendations(p),track=registry.track_index;
    const totalSeconds=track.reduce((sum,x)=>sum+(Number(x.duration_seconds)||0),0);
    const average= p.rawAccuracy == null ? '—' : `${p.rawAccuracy}%`;
    const priority = p.typePriority.length ? p.typePriority.map(x=>`<div class="s71-priority"><span>${esc(x.name)}</span><b>${x.incorrect} incorrect · ${x.unsure} unsure</b></div>`).join('') : '<p class="s71-muted">Hali savol turi bo‘yicha alohida review kiritilmagan. Natijadan keyin “Review log” orqali qaysi task turida qiynalganingni belgila.</p>';
    const errors = p.errorPriority.length ? p.errorPriority.map(([id,count])=>`<div class="s71-priority"><span>${esc(ERROR_LABELS[id]||id)}</span><b>${count} logged</b></div>`).join('') : '<p class="s71-muted">Stage 60 error log hozircha bo‘sh.</p>';
    return `<section class="s71-hero"><div><span class="s71-kicker">STAGE 71 · LISTENING INTELLIGENCE 2.0</span><h2>Tinglaganingni tahlil qil. Zaif joyni aniqlab, keyingi urinishni maqsadli qil.</h2><p>Stage 60 player, dictation va error history ma’lumotlari hamda sen kiritgan task review’lar asosida.</p><div class="s71-actions"><button type="button" class="s71-btn primary" data-s71-tab="review">+ Review natijasini qayd et</button><button type="button" class="s71-btn" data-s71-tab="strategies">Task strategies</button></div></div><div class="s71-hero-stat"><strong>${track.length}</strong><span>original practice tracks</span><small>${registry.track_policy.bundled_question_count} savol · ${formatDuration(totalSeconds)} audio</small></div></section>
      <section class="s71-metrics">${renderMetric(p.attempts,'Quiz attempts','Stage 60')} ${renderMetric(average,'Raw practice accuracy','Band score emas')} ${renderMetric(p.errors,'Logged listening errors','Stage 60')} ${renderMetric(p.reviews,'Task-type reviews','Stage 71')} ${renderMetric(p.dictations,'Dictation checks',p.meanWer==null?'WER: —':`Mean WER ${Math.round(p.meanWer*100)}%`)}</section>
      <section class="s71-grid two"><article class="s71-card"><div class="s71-card-head"><div><span class="s71-kicker">ADAPTIVE PRIORITIES</span><h3>Hozir ko‘proq mashq qilish kerak bo‘lgan yo‘nalishlar</h3></div></div>${priority}<button type="button" class="s71-btn small" data-s71-tab="review">Review log’ni to‘ldirish ↗</button></article><article class="s71-card"><span class="s71-kicker">ERROR REPAIR</span><h3>Takrorlanayotgan xatolar</h3>${errors}<button type="button" class="s71-btn small" data-s71-action="open-listening">Stage 60 Error Intelligence ↗</button></article></section>
      <section class="s71-card"><div class="s71-card-head"><div><span class="s71-kicker">NEXT BEST ACTION</span><h3>${esc(r.actions[0].title)}</h3></div><span class="s71-pill">Adaptive suggestion</span></div><p>${esc(r.actions[0].detail)}</p><div class="s71-actions"><button type="button" class="s71-btn primary" data-s71-tab="strategies" data-s71-type="${esc(r.actions[0].typeId)}">Ushbu strategiyani ochish</button><button type="button" class="s71-btn" data-s71-tab="tracks">84-day track map</button></div></section>
      ${renderOfficialFormat()}
      <section class="s71-disclaimer"><b>Audio authenticity haqida:</b> 84 ta bundled MP3 — IELTS Boost original synthetic-voice mashqlari. Ular rasmiy IELTS yozuvlari yoki tabiiy aksentlar namunasini anglatmaydi. Tabiiy aksent uchun ruxsatli va aksenti tekshirilgan tashqi audio manbadan foydalan.</section>`;
  }
  function renderTypeDetail(type) {
    if (!type) return '<p class="s71-muted">Strategy data topilmadi.</p>';
    return `<article class="s71-strategy-detail"><div class="s71-card-head"><div><span class="s71-kicker">TASK PLAYBOOK · ${esc(type.group)}</span><h3>${esc(type.name)}</h3></div><span class="s71-pill">Official task type</span></div><ol>${type.steps.map(step=>`<li>${esc(step)}</li>`).join('')}</ol><div class="s71-trap"><b>Common trap:</b> ${esc(type.trap)}</div><div class="s71-proof"><b>Quality check:</b> ${esc(type.proof)}</div></article>`;
  }
  function renderStrategies() {
    const type = getType(selectedType);
    return `<section class="s71-section-head"><div><span class="s71-kicker">10 OFFICIAL QUESTION TYPES</span><h2>Question-type strategy playbook</h2><p>Har bir savol turi uchun oldindan tayyorgarlik, tinglash paytidagi harakat va yakuniy tekshiruv.</p></div></section>
      <div class="s71-strategy-layout"><nav class="s71-type-list" aria-label="Listening question types">${registry.question_types.map(item=>`<button type="button" data-s71-type="${esc(item.id)}" class="${selectedType===item.id?'active':''}" aria-pressed="${selectedType===item.id}"><span>${String(registry.question_types.indexOf(item)+1).padStart(2,'0')}</span>${esc(item.name)}</button>`).join('')}</nav>${renderTypeDetail(type)}</div>
      <section class="s71-card"><span class="s71-kicker">CROSS-CUTTING SKILLS</span><h3>IELTS Listening’da task turidan tashqari nazorat qilinadigan ko‘nikmalar</h3><div class="s71-skill-grid">${registry.cross_cutting_skills.map(x=>`<article><b>${esc(x.label)}</b><p>${esc(x.look_for)}</p></article>`).join('')}</div></section>`;
  }
  function renderRecentReviews() {
    const rows=savedState().reviews.slice().reverse().slice(0,8);
    if(!rows.length)return '<div class="s71-empty">Review hali kiritilmagan. Stage 60’dagi quiz yoki practice’dan keyin o‘zing kuzatgan natijani shu yerda qayd et.</div>';
    return `<div class="s71-history">${rows.map(row=>`<article><div><b>${esc(getType(row.questionTypeId)?.name||'Unknown task')}</b><small>${dateLabel(row.createdAt)} · ${row.day?`Day ${row.day} · `:''}${esc(row.errorId==='none'?'No error selected':ERROR_LABELS[row.errorId]||row.errorId)}</small></div><span class="s71-outcome ${esc(row.outcome)}">${row.outcome==='correct'?'Correct':row.outcome==='incorrect'?'Incorrect':'Unsure'}</span></article>${row.note?`<p class="s71-review-note">${esc(row.note)}</p>`:''}`).join('')}</div>`;
  }
  function renderReview() {
    const p=getProfile();
    return `<section class="s71-section-head"><div><span class="s71-kicker">MANUAL EVIDENCE LOG</span><h2>Practice review</h2><p>Stage 60 umumiy natijani saqlaydi. Bu qo‘shimcha jurnal esa aynan qaysi savol turida xato bo‘lganini faqat sen belgilaganingda qayd qiladi — avtomatik taxmin qilmaydi.</p></div></section>
      <div class="s71-grid two"><form class="s71-card s71-form" data-s71-review-form><label>Question type<select name="questionTypeId" required>${registry.question_types.map(x=>`<option value="${esc(x.id)}" ${selectedType===x.id?'selected':''}>${esc(x.name)}</option>`).join('')}</select></label><label>Natija<select name="outcome" required><option value="incorrect">Incorrect — xato</option><option value="unsure">Unsure — taxmin / ishonchsiz</option><option value="correct">Correct — to‘g‘ri</option></select></label><label>Xato sababi<select name="errorId"><option value="none">Hozircha aniqlanmagan / xato yo‘q</option>${Object.entries(ERROR_LABELS).map(([id,label])=>`<option value="${id}">${esc(label)}</option>`).join('')}</select></label><label>Ishonch darajasi <output data-s71-confidence-label>3 / 5</output><input name="confidence" type="range" min="1" max="5" value="3" data-s71-confidence></label><label>Qaysi kun/audio? (ixtiyoriy)<select name="day"><option value="0">Tanlanmagan</option>${registry.track_index.map(x=>`<option value="${x.day}">Day ${x.day} · ${esc(x.title)}</option>`).join('')}</select></label><label>Qisqa tahlil (ixtiyoriy, 240 belgi)<textarea name="note" maxlength="240" rows="3" placeholder="Masalan: correction marker’ni eshitmadim; javobni oldingi variant deb belgiladim."></textarea></label><button type="submit" class="s71-btn primary">Save review to this device</button><p class="s71-form-status" role="status" aria-live="polite">Kiritilgan qaydlar local progress/backup tizimida saqlanadi.</p></form>
      <article class="s71-card"><span class="s71-kicker">YOUR REVIEW HISTORY</span><h3>${p.reviews} ta qayd</h3>${renderRecentReviews()}<p class="s71-muted">Stage 71 qaydlari avtomatik IELTS band score hosil qilmaydi. Natijalarni o‘qish va xato sababini belgilash o‘quvchining nazoratida.</p></article></div>`;
  }
  function renderTracks() {
    const rows=registry.track_index.filter(x=>!trackSearch || `${x.title} ${x.format_label} ${x.question_types.join(' ')}`.toLowerCase().includes(trackSearch.toLowerCase()));
    return `<section class="s71-section-head"><div><span class="s71-kicker">84-DAY ORIGINAL AUDIO INDEX</span><h2>Daily practice track map</h2><p>Har bir audio va savol soni app-data bilan mos. Savol matni yoki answer key bu indeksda qayta ko‘chirilmagan.</p></div><span class="s71-pill">${rows.length} / 84 tracks</span></section>
      <label class="s71-search">Search track, format or task type<input type="search" data-s71-track-search value="${esc(trackSearch)}" placeholder="Masalan: Day 12, seminar, form completion"></label>
      <div class="s71-track-grid">${rows.map(item=>`<article class="s71-track"><div class="s71-track-top"><span>DAY ${item.day}</span><small>${formatDuration(item.duration_seconds)}</small></div><b>${esc(item.title)}</b><p>${esc(item.format_label)} · ${item.question_count} questions</p><div class="s71-tag-list">${item.question_types.map(type=>`<span>${esc(type)}</span>`).join('')}</div><small class="s71-track-note">Synthetic voice · Original IELTS Boost practice · not official IELTS audio</small><button type="button" class="s71-btn small primary" data-s71-action="open-day" data-day="${item.day}">Open in Listening Hub ↗</button></article>`).join('') || '<div class="s71-empty">Search bo‘yicha audio topilmadi.</div>'}</div>`;
  }
  function renderResources() {
    return `<section class="s71-section-head"><div><span class="s71-kicker">NATURAL ACCENT EXPOSURE</span><h2>Rasmiy sample va tabiiy nutq manbalari</h2><p>Bundled synthetic audio’ni aksent mashqi deb hisoblamaymiz. Quyidagi manbalar rasmiy IELTS yoki ta’lim resurslariga olib boradi.</p></div></section>
      <div class="s71-resource-grid">${[
        ['IELTS.org · Listening format','Rasmiy test tuzilishi va savol turlari.','https://ielts.org/take-a-test/test-types/ielts-academic-test/ielts-academic-format-listening','Official format'],
        ['British Council · Free practice tests','Rasmiy sample materiallar; test formatiga o‘xshash timed practice.','https://takeielts.britishcouncil.org/prepare/ielts-free-practice-mock-tests/academic/listening','Practice tests'],
        ['British Council · Audio zone','Tabiiy nutq, transcript va comprehension practice. IELTS test emas.','https://learnenglish.britishcouncil.org/free-resources/general/audio-zone','Natural audio'],
        ['British Council · Listening skills','A2–C1 oralig‘ida bosqichma-bosqich listening mashqlari.','https://learnenglish.britishcouncil.org/skills/listening','Guided listening']
      ].map(item=>`<article class="s71-resource"><span>${esc(item[3])}</span><b>${esc(item[0])}</b><p>${esc(item[1])}</p><a href="${esc(item[2])}" target="_blank" rel="noopener noreferrer">Open official resource ↗</a></article>`).join('')}</div>
      <section class="s71-card"><span class="s71-kicker">ACCENT LABEL QUALITY</span><h3>Imported audio uchun aksent metama’lumoti</h3><p>Stage 60 audio import paytida kiritilgan accent nomlari foydalanuvchi bergan metadata hisoblanadi, mustaqil tekshiruv natijasi emas. Stage 71 ularni “labelled” deb sanaydi, “verified” deb emas.</p><div class="s71-metrics compact">${renderMetric(getProfile().labelledImportedAudio,'labelled imported clips')}${renderMetric(getProfile().labelledAccents.length,'distinct learner labels')}${renderMetric('0','auto-verified accents')}</div></section>`;
  }
  function currentView() {
    if(activeTab==='strategies')return renderStrategies();
    if(activeTab==='review')return renderReview();
    if(activeTab==='tracks')return renderTracks();
    if(activeTab==='resources')return renderResources();
    return renderOverview();
  }
  function panel() {
    return `<div class="s71-shell"><header class="s71-header"><div><span class="s71-kicker">IELTS BOOST · STAGE 71</span><h1>Listening Authentic Intelligence 2.0</h1><p>Adaptive review · task strategies · source-aware audio map</p></div><button type="button" class="s71-close" data-s71-close aria-label="Close Listening Intelligence">×</button></header>
      <nav class="s71-tabs" aria-label="Listening Intelligence sections">${[['overview','Overview'],['strategies','Strategies'],['review','Review log'],['tracks','84-day tracks'],['resources','Natural audio']].map(([id,label])=>`<button type="button" data-s71-tab="${id}" aria-selected="${activeTab===id}">${label}</button>`).join('')}</nav>
      <main class="s71-main">${currentView()}</main><footer class="s71-footer"><span>Stage 71 · local-first · no microphone required</span><span>Raw practice metrics ≠ official IELTS band</span></footer></div>`;
  }
  function createOverlay() {
    if(overlay)return overlay;
    overlay=document.createElement('div');overlay.id='s71-overlay';overlay.className='s71-overlay';overlay.hidden=true;overlay.setAttribute('role','dialog');overlay.setAttribute('aria-modal','true');overlay.setAttribute('aria-label','IELTS Boost Stage 71 Listening Intelligence');
    document.body.appendChild(overlay);return overlay;
  }
  function render() { if(overlay && opened){overlay.innerHTML=panel();bindFocus();} }
  function bindFocus() { const close=$('[data-s71-close]',overlay); if(close)close.focus(); }
  function open(trigger) {
    if(trigger?.matches?.('[data-s71-open]'))lastTrigger=trigger;
    const node=createOverlay();opened=true;node.hidden=false;document.body.classList.add('s71-open');render();
  }
  function close() {
    if(!overlay||!opened)return;
    opened=false;overlay.hidden=true;document.body.classList.remove('s71-open');
    const focus=lastTrigger?.isConnected?lastTrigger:$('[data-s71-open]');if(focus)focus.focus();
  }
  function setTab(tab) {
    if(!['overview','strategies','review','tracks','resources'].includes(tab))return;
    activeTab=tab;render();
  }
  function openDay(day) {
    const row=getTrack(day);
    if(!row)throw new Error('Day 1–84 oralig‘idagi audio track topilmadi.');
    const api=global.IELTSBoostStage60;
    if(typeof api?.openDay!=='function')throw new Error('Stage 60 audio player API topilmadi.');
    close();
    api.openDay(Number(day),{examMode:true});
    return true;
  }
  function ensureEntry() {
    const nav=$('#nav');
    if(nav&&!nav.querySelector('[data-s71-open]')){
      const button=document.createElement('button');button.type='button';button.className='s51-nav-item s71-nav-entry';button.dataset.s71Open='1';button.setAttribute('aria-haspopup','dialog');button.innerHTML='<span class="nav-icon">◉</span><span>Listening 2.0</span>';
      const prior=nav.querySelector('[data-s60-open]');if(prior)prior.insertAdjacentElement('afterend',button);else nav.appendChild(button);
    }
    const mobile=$('#mobileBottom');
    if(mobile&&!mobile.querySelector('[data-s71-open]')){
      const button=document.createElement('button');button.type='button';button.dataset.s71Open='1';button.setAttribute('aria-haspopup','dialog');button.innerHTML='<b>◉</b>Listen+';mobile.appendChild(button);
    }
    const app=$('#app');
    const listeningActive=!!app?.querySelector('.s51-hub-tabs[aria-label="practice"] [data-value="listening"][aria-selected="true"]');
    const priorCta=app?.querySelector('[data-s71-listening-cta]');
    if(!listeningActive){priorCta?.remove();return;}
    if(app&&!priorCta){
      const card=document.createElement('section');card.className='s71-practice-cta';card.dataset.s71ListeningCta='1';card.innerHTML='<div><span>STAGE 71 · LISTENING INTELLIGENCE 2.0</span><b>Adaptive Listening Review & Strategy</b><small>10 official task playbooks · adaptive error review · 84-day audio index</small></div><button type="button" data-s71-open aria-haspopup="dialog">Open Listening 2.0 ↗</button>';
      const intro=app.querySelector('.s51-section-intro');if(intro)intro.insertAdjacentElement('afterend',card);else app.prepend(card);
    }
  }
  function onClick(event) {
    const trigger=event.target.closest?.('[data-s71-open]');
    if(trigger){event.preventDefault();event.stopImmediatePropagation();open(trigger);return;}
    if(!opened)return;
    if(event.target.closest?.('[data-s71-close]')){close();return;}
    const tab=event.target.closest?.('[data-s71-tab]');
    if(tab){const type=tab.dataset.s71Type;if(type&&getType(type))selectedType=type;setTab(tab.dataset.s71Tab);return;}
    const typeButton=event.target.closest?.('[data-s71-type]');
    if(typeButton){selectedType=typeButton.dataset.s71Type;render();return;}
    const action=event.target.closest?.('[data-s71-action]');
    if(action){try{if(action.dataset.s71Action==='open-day')openDay(Number(action.dataset.day));else if(action.dataset.s71Action==='open-listening'){close();global.IELTSBoostStage60?.open?.();}}catch(error){notify(error.message||String(error));}}
  }
  function onSubmit(event) {
    const form=event.target.closest?.('[data-s71-review-form]');if(!form)return;
    event.preventDefault();
    try {
      const fd=new FormData(form);
      const row=recordReview({questionTypeId:fd.get('questionTypeId'),outcome:fd.get('outcome'),errorId:fd.get('errorId'),confidence:fd.get('confidence'),day:fd.get('day'),note:fd.get('note')});
      selectedType=row.questionTypeId;activeTab='review';render();notify('Review qaydi qurilmada saqlandi. Keyingi strategiya yangilandi.');
    } catch(error) { const status=$('.s71-form-status',form);if(status)status.textContent=error.message||String(error); }
  }
  function onInput(event) {
    if(event.target.matches?.('[data-s71-track-search]')){trackSearch=String(event.target.value||'').slice(0,80);const pos=event.target.selectionStart;render();const input=$('[data-s71-track-search]',overlay);if(input){input.focus();try{input.setSelectionRange(pos,pos);}catch(_){}}}
    if(event.target.matches?.('[data-s71-confidence]')){const output=$('[data-s71-confidence-label]',overlay);if(output)output.textContent=`${event.target.value} / 5`;}
  }
  function notify(message) {
    let node=$('#s71-toast');if(!node){node=document.createElement('div');node.id='s71-toast';node.className='s71-toast';node.setAttribute('role','status');node.setAttribute('aria-live','polite');document.body.appendChild(node);}node.textContent=String(message);node.classList.add('show');global.setTimeout(()=>node.classList.remove('show'),3500);
  }
  async function init() {
    if(initialized)return {ready:true,questionTypes:registry.question_types.length,tracks:registry.track_index.length,questionCount:registry.track_policy.bundled_question_count,profile:getProfile()};
    if(!CORE?.getStateSnapshot||!CORE?.updateState)throw new Error('Stage 71 requires the local-first progress storage API.');
    const response=await fetch(DATA_URL,{cache:'no-cache',credentials:'same-origin'});
    if(!response.ok)throw new Error(`Stage 71 data: HTTP ${response.status}`);
    registry=await response.json();
    const ids=new Set((registry.question_types||[]).map(x=>x.id));
    if(registry.schema_version!==1||registry.stage!==71||registry.release!==VERSION||ids.size!==10||registry.track_index?.length!==84||registry.track_policy?.bundled_question_count!==420)throw new Error('Stage 71 Listening Intelligence data schema is invalid.');
    if(!global.IELTSBoostStage60?.getState||!global.IELTSBoostStage60?.openDay)throw new Error('Stage 71 requires the Stage 60 Listening Hub API and day launcher.');
    initialized=true;ensureEntry();
    if(typeof global.render==='function'&&!global.render.__s71Wrapped){const old=global.render;const wrapped=function(){const result=old.apply(this,arguments);global.requestAnimationFrame?.(ensureEntry);return result;};wrapped.__s71Wrapped=true;global.render=wrapped;}
    if(typeof global.MutationObserver==='function'){observer=new global.MutationObserver(ensureEntry);if(document.body)observer.observe(document.body,{childList:true,subtree:true});}
    document.addEventListener('click',onClick,true);document.addEventListener('submit',onSubmit);document.addEventListener('input',onInput);
    document.addEventListener('keydown',event=>{if(!opened)return;if(event.key==='Escape'){close();return;}if(event.key==='Tab'&&overlay){const nodes=$$('button:not([disabled]),a[href],input:not([disabled]),select:not([disabled]),textarea:not([disabled])',overlay).filter(x=>x.offsetParent!==null);if(!nodes.length)return;const first=nodes[0],last=nodes[nodes.length-1];if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus();}else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}}});
    return {ready:true,questionTypes:registry.question_types.length,tracks:registry.track_index.length,questionCount:registry.track_policy.bundled_question_count,officialParts:registry.official_test_format.parts.length,adaptiveReview:true,profile:getProfile()};
  }

  global.IELTSBoostStage71Listening=Object.freeze({version:VERSION,init,open,close,getProfile,getQuestionType:getType,getTrack,recordReview,buildRecommendations,renderPanel:panel,renderStrategies,renderReview,renderTracks,renderResources,getData:()=>registry,formatDuration,openDay});
})(window,document);
