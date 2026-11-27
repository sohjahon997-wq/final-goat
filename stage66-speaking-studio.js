/* IELTS Boost Stage 66 · Speaking Intelligence Studio
 * Source-led navigator, rehearsal timers, two-card Part 2 workflow,
 * source-indexed phrase notebook, and evidence-aware self-review.
 * No copyrighted test prompts are embedded or generated here.
 */
(function (global, document) {
  'use strict';
  const VERSION = '66.0.0';
  const CORE = global.__IELTS_BOOST_CORE__;
  if (!CORE || CORE.contractVersion !== '1.0.0') throw new Error('Stage 66 requires IELTS Boost Core API 1.0.0.');
  const REGISTRY_URL = './data/stage66-speaking-source-registry.json';
  let registry = null;
  let phraseBank = null;
  let activeTimer = null;
  let timerEnd = 0;
  let timerLabel = '';
  let currentPhraseList = [];
  let sourcePdfObjectUrl = null;
  let sourcePdfFileName = '';
  const TIMER_PRESETS = {
    part1: {seconds: 4 * 60, label: 'Part 1 rehearsal · 4:00'},
    prep: {seconds: 60, label: 'Part 2 preparation · 1:00'},
    talk: {seconds: 120, label: 'Part 2 long turn · 2:00'},
    part3: {seconds: 4 * 60, label: 'Part 3 discussion · 4:00'},
    full: {seconds: 12 * 60, label: 'Full Speaking rehearsal · 12:00'}
  };
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const esc = value => String(value ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const safeHref = value => {
    if (typeof value !== 'string' || !value.trim()) return '';
    try { const u = new URL(value, global.location.href); return ['https:'].includes(u.protocol) ? u.href : ''; }
    catch (_) { return ''; }
  };
  const dayState = (day) => {
    const snapshot = CORE.getStateSnapshot();
    return snapshot.speaking?.[String(day)] || {};
  };
  function updateDay(day, updater, rerender = false) {
    return CORE.updateState(state => {
      state.speaking = state.speaking || {};
      const row = state.speaking[String(day)] || (state.speaking[String(day)] = {});
      updater(row, state);
    }, rerender);
  }
  const weekdayIndex = day => (Number(day) - 1) % 7;
  const weekNumber = day => Math.ceil(Number(day) / 7);
  function getDailyPattern(day) {
    return registry?.daily_pattern?.[weekdayIndex(day)] || registry?.daily_pattern?.[0] || null;
  }
  function getRotation(day) {
    const week = weekNumber(day);
    return registry?.weekly_source_rotation?.find(x => Number(x.week) === week) || registry?.weekly_source_rotation?.[0] || null;
  }
  function currentSourceChoice(day) {
    const saved = dayState(day).stage66SourceSet;
    if (saved) return saved;
    const rotation = getRotation(day);
    return rotation?.source_id === 'ielts_sample_p1' ? 'official_ielts_sample' : (rotation?.source_id || 'cam10_test1');
  }
  function sourceById(id) { return registry?.user_uploaded_sources?.find(x => x.id === id) || null; }
  function officialById(id) { return registry?.official_sources?.find(x => x.id === id) || null; }
  function sourceSetForDay(day) {
    const choice = currentSourceChoice(day);
    if (choice === 'official_ielts_sample') {
      return {
        id: choice,
        label: 'IELTS.org official Speaking sample tasks',
        mode: 'Official public sample',
        parts: [
          {part:'Part 1', ref:officialById('ielts_sample_p1')},
          {part:'Part 2', ref:officialById('ielts_sample_p2')},
          {part:'Part 3', ref:officialById('ielts_sample_p3')}
        ]
      };
    }
    const ref = sourceById(choice) || sourceById(getRotation(day)?.source_id) || sourceById('cam10_test1');
    return {id:ref?.id || 'cam10_test1',label:ref?.title || 'Cambridge IELTS 10',mode:getRotation(day)?.mode || 'Source practice',parts:[
      {part:'Part 1',ref},{part:'Part 2',ref},{part:'Part 3',ref}
    ]};
  }
  function sourceLocator(ref) {
    if (!ref) return 'Manba locatori topilmadi.';
    const p = ref.pdf_page ? `PDF sahifasi ${ref.pdf_page}` : '';
    const printed = ref.printed_page ? `bosma sahifa ${ref.printed_page}` : '';
    const page = [p, printed].filter(Boolean).join(' · ');
    const url = safeHref(ref.document_url);
    return `${esc(page || ref.locator || 'Sahifa ko‘rsatilmagan')}${url ? ` · <a href="${esc(url)}" target="_blank" rel="noopener">Rasmiy PDF’ni och ↗</a>` : ' · Siz yuklagan Cambridge IELTS 10 PDF nusxasini oching.'}`;
  }
  function renderSourcePanel(day) {
    const d = Number(day), rotation = getRotation(d), pattern = getDailyPattern(d), src = sourceSetForDay(d);
    const s = dayState(d);
    const selected = currentSourceChoice(d);
    const partRefs = src.parts.map(x => `<div class="s66-source-part"><b>${esc(x.part)}</b><span>${sourceLocator(x.ref)}</span></div>`).join('');
    const weekly = rotation ? `${rotation.mode} · ${rotation.focus}` : 'Source practice';
    const dayTask = pattern?.task || 'Manbadan savol tanlang va nutqni yozib oling.';
    const focus = (pattern?.part_focus || []).map(x => x.toUpperCase()).join(' + ');
    return `<section class="card s66-card" id="s66-source-navigator">
      <div class="s66-head"><div><div class="eyebrow">STAGE 66 · SOURCE NAVIGATOR</div><h2>Bugungi Speaking manbasi</h2><p class="muted small">Savol matnlari platformaga ko‘chirilmagan. O‘zingizdagi litsenziyali kitob yoki rasmiy sample PDF’dan aynan promptni oching.</p></div><span class="pill info">Week ${weekNumber(d)} · Day ${d}</span></div>
      <div class="s66-source-controls"><label class="field"><span class="label">Manba to‘plami</span><select class="select" data-s66-source-select>
        ${[1,2,3,4].map(n=>`<option value="cam10_test${n}" ${selected===`cam10_test${n}`?'selected':''}>Cambridge IELTS 10 · Test ${n}</option>`).join('')}
        <option value="official_ielts_sample" ${selected==='official_ielts_sample'?'selected':''}>IELTS.org · Official Speaking Sample Tasks</option>
      </select></label><div class="s66-rotation"><b>${esc(weekly)}</b><small>${esc(rotation?.source_id || 'Source not specified')} · ${rotation?.mode==='revision'?'Revision — yangi savol to‘plami emas':''}</small></div></div>
      <div class="s66-source-parts">${partRefs}</div>
      ${selected==='official_ielts_sample' ? `<div class="s66-callout"><b>Rasmiy sample PDF</b><p>Yuqoridagi Part 1, Part 2 va Part 3 havolalari IELTS.org PDF’ning tegishli sahifalarini ochadi. Yuklab olingan PDF’ni o‘zingizning viewer’ingizda ham ochishingiz mumkin.</p></div>` : `<div class="s66-source-pdf"><div class="between"><b>Cambridge IELTS 10 · legacy local PDF preview</b><span class="pill info">Only on this device</span></div><label class="field"><span class="label">Cambridge IELTS 10 PDF nusxangizni tanlang (yangi ko‘p-manbali navigator pastda)</span><input class="input" type="file" accept="application/pdf,.pdf" data-s66-cambridge-file></label><p class="s66-note" data-s66-pdf-status role="status">${sourcePdfFileName ? `Local PDF selected: ${esc(sourcePdfFileName)}. Sahifa almashtirish uchun source testini tanlang.` : 'PDF serverga yuklanmaydi. Faylni tanlagach, bugungi test sahifasi shu oynada ochiladi.'}</p><iframe id="s66-pdf-preview" class="s66-pdf-preview" data-s66-pdf-preview title="Cambridge IELTS 10 local PDF page preview" loading="lazy" ${sourcePdfObjectUrl?'':'hidden'}></iframe></div>`}
      <div class="s66-callout"><b>Bugungi format · ${esc(focus)}</b><p>${esc(dayTask)}</p></div>
      <div class="s66-source-actions"><a class="btn outline small" href="https://ielts.org/cdn/ielts-sample-tests/ielts-speaking-sample-tasks-2023.pdf" target="_blank" rel="noopener">Official sample tasks ↗</a><a class="btn outline small" href="https://ielts.org/cdn/ielts-guides/ielts-speaking-band-descriptors.pdf" target="_blank" rel="noopener">Official band descriptors ↗</a></div>
      <p class="s66-note">Cambridge IELTS 10 savol matnlari bu ZIP’ga qayta ko‘chirilmagan. PDF sahifasi ko‘rsatiladi; promptni o‘zingizdagi nusxadan kiriting. Stage 72 quyida Cambridge IELTS 10/18 va Barron’s uchun tekshirilgan ko‘p-manbali local PDF navigatorni taqdim etadi. Collins PDF bu loyihada yo‘q.</p>
      <div class="s66-callout"><b>Recording va maxfiylik</b><p>Mikrofon faqat siz ruxsat berganingizda ishlaydi. Browser SpeechRecognition ayrim qurilmalarda ishlamasligi yoki audioni online recognition xizmatiga yuborishi mumkin. ASR ishlatishni xohlamasangiz, transcriptni qo‘lda kiriting. Audio fayllar browser IndexedDB’da saqlanadi va JSON progress backup’iga kirmaydi; muhim yozuvlarni alohida yuklab oling.</p></div>
      <div class="s66-source-input-grid">
        <button class="btn outline small" data-s66-focus="sourcePart1Questions">Part 1 savollariga o‘tish</button>
        <button class="btn outline small" data-s66-focus="sourceCueCard">Part 2 cue card’ga o‘tish</button>
        <button class="btn outline small" data-s66-focus="sourcePart3Questions">Part 3 savollariga o‘tish</button>
      </div>
    </section>
    <section class="card s66-card" id="s66-daily-route"><div class="eyebrow">DAILY EXECUTION · USER CURRICULUM</div><h2>Haftalik Speaking tartibi</h2><div class="s66-week-grid">
      ${registry.daily_pattern.map((x,i)=>`<article class="s66-day ${i===weekdayIndex(d)?'is-current':''}"><b>${esc(x.weekday)}</b><span>${esc(x.part_focus.map(v=>v.toUpperCase()).join(' + '))}</span><p>${esc(x.task)}</p></article>`).join('')}
    </div></section>`;
  }
  function renderPart2SecondAttempt(day) {
    if (weekdayIndex(day) !== 0) return '';
    const s = dayState(day);
    return `<section class="speaking28-part s66-second-attempt" id="s66-part2-second"><div class="speaking28-parthead"><div><div class="speaking28-partbadge">MONDAY · PART 2 · SECOND SOURCE CARD</div><h2>Ikkinchi cue card — alohida urinish</h2><p class="muted">Dushanbadagi rejangiz bo‘yicha ikkinchi haqiqiy manba kartochkasini ishlang. Birinchi va ikkinchi kartochka transcriptlarini aralashtirmang.</p></div><span class="pill info">1 min prep · 1–2 min talk</span></div>
      <div class="field"><label class="label">Second source cue card · exact prompt</label><textarea class="textarea" data-speak-field="sourceCueCard2" placeholder="O‘zingizdagi Cambridge / rasmiy / litsenziyali manbadan aynan ikkinchi cue cardni kiriting…">${esc(s.sourceCueCard2||'')}</textarea></div>
      <div class="grid two"><div class="field"><label class="label">Second card plan · 4–5 keywords</label><textarea class="textarea" data-speak-field="part2notes2" placeholder="Faqat kalit so‘zlar…">${esc(s.part2notes2||'')}</textarea></div><div class="field"><label class="label">Second attempt reflection</label><textarea class="textarea" data-speak-field="part2Reflection2" placeholder="What improved? What still needs repair?">${esc(s.part2Reflection2||'')}</textarea></div></div>
      <div class="field"><label class="label">Second Part 2 raw transcript</label><textarea class="textarea" data-speak-field="part2Transcript2" placeholder="Ikkinchi urinishda aynan aytgan so‘zlaringiz…">${esc(s.part2Transcript2||'')}</textarea></div>
      <div class="row"><button class="btn outline small" data-s66-asr="part2Transcript2">🎙 Start transcript for attempt 2</button><button class="btn outline small" data-s66-asr-stop>Stop ASR</button></div>
      <div class="s66-second-audio"><div class="between"><b>Part 2 · attempt 2 audio</b><span class="pill info" id="clipStatus-part2b">${s.part2bClipName?'Audio saved':'Audio not recorded'}</span></div><div class="row"><button class="btn primary small" data-action="speaking-clip-start" data-slot="part2b">● Ikkinchi urinishni yozish</button><button class="btn outline small" data-action="speaking-clip-stop" data-slot="part2b">To‘xtatish va saqlash</button><button class="btn outline small" data-action="speaking-clip-download" data-slot="part2b">Audio yuklab olish</button><label class="btn outline small" for="clipUpload-part2b">Audio yuklash</label><input id="clipUpload-part2b" type="file" accept="audio/*" data-speaking-audio="part2b" hidden></div><audio controls class="audio-player" data-speaking-player="part2b" preload="none"></audio></div>
      <p class="s66-note">Ikkinchi cue card uchun audio, transcript, reja va reflection mustaqil saqlanadi. Birinchi urinish bilan aralashmaydi.</p>
    </section>`;
  }
  function renderTimers() {
    return `<section class="card s66-card" id="s66-timers"><div class="eyebrow">TIMED REHEARSAL · NOT A BAND SCORE</div><h2>Speaking rehearsal timers</h2><p class="muted small">Timerlar rasmiy formatga mos mashq intervallaridir. Rasmiy Speaking odatda 11–14 daqiqa; quyidagi 12 daqiqalik timer faqat bitta rehearsal presetidir.</p>
      <div class="s66-timer-grid">${Object.entries(TIMER_PRESETS).map(([id,x])=>`<button class="s66-timer-btn" data-s66-timer="${id}"><b>${esc(x.label)}</b><small>${id==='prep'?'Note-taking only':id==='talk'?'Long turn':id==='full'?'12-minute practice run':'Timed practice segment'}</small></button>`).join('')}</div>
      <div class="s66-timer-display"><output id="s66-timer-output" aria-live="polite">00:00</output><span id="s66-timer-label">Timer tayyor</span><div class="row"><button class="btn small outline" data-s66-timer-stop>Stop</button><button class="btn small outline" data-s66-timer-reset>Reset</button></div></div>
    </section>`;
  }
  function flatPhrases() {
    if (!phraseBank?.groups) return [];
    return phraseBank.groups.flatMap(group => (group.items || []).map(item => ({
      ...item,
      category:item.category || group.category,
      sourcePage:item.source_pdf_page || registry?.phrase_source?.category_pages?.find(x=>x.category===(item.category || group.category))?.pdf_page || '—'
    })));
  }
  function phraseState() {
    const snapshot = CORE.getStateSnapshot();
    const saved = snapshot.stage66PhraseNotebook || {};
    return {
      practised:Array.isArray(saved.practised)?saved.practised:[],
      examples:saved.examples || {},
      entries:saved.entries || {},
      selected:Number(saved.selected)||1
    };
  }
  function updatePhraseNotebook(mutator) {
    return CORE.updateState(state => {
      state.stage66PhraseNotebook = state.stage66PhraseNotebook || {practised:[],examples:{},entries:{},selected:1};
      mutator(state.stage66PhraseNotebook, state);
    }, false);
  }
  function migratePhraseNotebook() {
    CORE.updateState(state => {
      if (state.stage66PhraseNotebook) return;
      const merged = {practised:new Set(),examples:{},entries:{},selected:1};
      Object.values(state.speaking || {}).forEach(row => {
        const legacy = row?.stage66PhraseUse || {};
        (legacy.practised || []).forEach(id => merged.practised.add(Number(id)));
        Object.assign(merged.examples, legacy.examples || {});
        Object.assign(merged.entries, legacy.entries || {});
        if (legacy.selected) merged.selected = Number(legacy.selected);
      });
      state.stage66PhraseNotebook = {practised:Array.from(merged.practised).filter(Number.isFinite).sort((a,b)=>a-b),examples:merged.examples,entries:merged.entries,selected:merged.selected};
    }, false);
  }
  function renderPhraseExplorer(day) {
    const all = flatPhrases();
    const prog = phraseState();
    const categories = phraseBank?.groups?.map(g=>g.category) || [];
    const selected = all.find(x=>Number(x.id)===Number(prog.selected)) || all[0];
    const example = selected ? (prog.examples?.[selected.id] || '') : '';
    const learnerPhrase = selected ? (prog.entries?.[selected.id] || '') : '';
    const phrasePage = selected ? selected.sourcePage : '—';
    return `<section class="card s66-card" id="s66-phrase-explorer"><div class="s66-head"><div><div class="eyebrow">USER-UPLOADED PDF · 100 ESSENTIAL PHRASES</div><h2>100 ta manba kartochkasi</h2><p class="muted small">Qo‘llanmaning 10 kategoriyasi va 100 ta raqamlangan joyi xaritalangan. To‘liq iboralar o‘z PDF nusxangizda; tanlagan iborani quyida shaxsiy daftar uchun kiriting.</p></div><span class="pill good">${prog.practised.length}/100 practised</span></div>
      <div class="s66-callout"><b>Manba bilan ishlash</b><p>PDF matnining to‘liq ro‘yxati ommaviy paketda qayta chop etilmaydi. Kategoriya va sahifa ko‘rsatkichidan foydalanib, o‘zingizdagi qo‘llanmadan iborani kiriting. Uni yodlangan javob sifatida emas, ma’noga mos kelganda tabiiy ishlating.</p></div>
      <div class="s66-phrase-tools"><label class="field"><span class="label">Search category or your saved phrase</span><input class="input" data-s66-phrase-search placeholder="Search category, ID or your own entry…" value=""></label><label class="field"><span class="label">Category</span><select class="select" data-s66-phrase-category><option value="all">All 10 categories</option>${categories.map(c=>`<option value="${esc(c)}">${esc(c)}</option>`).join('')}</select></label></div>
      <div id="s66-phrase-list" class="s66-phrase-list"></div>
      <div class="s66-phrase-selected" id="s66-phrase-selected"><div class="between"><div><div class="eyebrow">SELECTED SOURCE SLOT</div><h3>${selected?`Phrase reference #${String(selected.id).padStart(3,'0')}`:'Phrase reference unavailable'}</h3><p class="muted tiny">${selected?esc(selected.category):''}</p></div>${selected?`<button class="btn small ${prog.practised.includes(selected.id)?'teal':'outline'}" data-s66-phrase-toggle="${selected.id}">${prog.practised.includes(selected.id)?'✓ Practised':'Mark practised'}</button>`:''}</div>
       ${selected?`<div class="s66-source-locator">O‘z PDF nusxangiz: <b>100 Essential Words and Phrases for Band 7–9 Success</b> · kategoriya sahifasi PDF p.${esc(phrasePage)}</div><div class="field"><label class="label">Iborani o‘z PDF nusxangizdan kiriting</label><input class="input" data-s66-phrase-entry="${selected.id}" maxlength="180" value="${esc(learnerPhrase)}" placeholder="Type the selected expression from your own copy…"></div><div class="field"><label class="label">Your own natural example (do not copy a model answer)</label><textarea class="textarea" rows="2" data-s66-phrase-example="${selected.id}" placeholder="Write a sentence of your own…">${esc(example)}</textarea></div><p class="s66-note">The entry is saved locally in your progress. Use it only when it fits your intended meaning. Forced or memorised language can sound unnatural.</p>`:''}
      </div>
    </section>`;
  }
  function renderDescriptorReview() {
    const a = registry.assessment;
    const anchors = a.criterion_anchors || {};
    const bands = ['5','6','7','8','9'];
    const cards = a.criteria.map(name => {
      const row = anchors[name] || {};
      return `<article class="s66-criterion"><b>${esc(name)}</b><span>IELTS criterion · equal contribution</span><p>${esc(row['7'] || 'Official descriptor reference available in the linked source.')}</p></article>`;
    }).join('');
    const tables = a.criteria.map(name => {
      const row = anchors[name] || {};
      return `<details class="s66-criterion-detail"><summary>${esc(name)} · Band 5–9</summary><div class="s66-anchor-rows">${bands.map(b=>`<div><b>Band ${b}</b><p>${esc(row[b] || 'Descriptor summary unavailable.')}</p></div>`).join('')}</div></details>`;
    }).join('');
    return `<section class="card s66-card" id="s66-descriptors"><div class="eyebrow">OFFICIAL SPEAKING ASSESSMENT · FOUR CRITERIA</div><h2>Evidence-based criterion review</h2><p class="muted small">IELTS Speaking to‘rtta mezon bilan baholanadi. Quyidagi Band 5–9 izohlari IELTS rasmiy deskriptorlarining o‘zbekcha mazmuniy bayoni; bu avtomatik band bahosi emas.</p><div class="s66-criteria-grid">${cards}</div><h3>Band descriptor reference</h3><div class="s66-criterion-details">${tables}</div><div class="s66-callout"><b>Pronunciation guard</b><p>${esc(a.pronunciation_guard)}</p></div><p class="s66-note">Manba: <a href="https://ielts.org/cdn/ielts-guides/ielts-speaking-band-descriptors.pdf" target="_blank" rel="noopener">IELTS Speaking Band Descriptors ↗</a> · <a href="https://ielts.org/take-a-test/test-types/ielts-academic-test/ielts-academic-format-speaking" target="_blank" rel="noopener">Speaking test format ↗</a></p></section>`;
  }
  function renderTopPanel(day) {
    if (!registry || !phraseBank) return '<section class="card"><p class="muted">Stage 66 Speaking manba banki yuklanmoqda…</p></section>';
    return renderPart2SecondAttempt(day) + renderTimers();
  }
  function renderBottomPanel(day) {
    if (!registry || !phraseBank) return '';
    global.setTimeout(renderPhraseList, 0);
    return renderPhraseExplorer(day) + renderDescriptorReview();
  }
  function renderPanel(day) { return renderTopPanel(day) + renderBottomPanel(day); }
  function renderPhraseList() {
    const host = $('#s66-phrase-list');
    if (!host) return;
    const query = ($('#s66-phrase-search')?.value || '').trim().toLowerCase();
    const category = $('#s66-phrase-category')?.value || 'all';
    const day = CORE.getDay();
    const progress = phraseState();
    currentPhraseList = flatPhrases().filter(item => {
      const saved = progress.entries?.[item.id] || '';
      return (category==='all'||item.category===category) && (!query||`${item.id} ${saved} ${item.category}`.toLowerCase().includes(query));
    });
    host.innerHTML = currentPhraseList.length ? currentPhraseList.map(item=>`<article class="s66-phrase-item ${Number(progress.selected)===Number(item.id)?'is-selected':''}"><button class="s66-phrase-select" data-s66-phrase-select="${item.id}"><span class="s66-phrase-id">${String(item.id).padStart(3,'0')}</span><b>${esc(progress.entries?.[item.id] || 'Open source reference')}</b><small>${esc(item.category)} · PDF p.${esc(item.sourcePage)}</small></button><span class="s66-practised-indicator">${progress.practised?.includes(item.id)?'✓ Practised':'Not practised'}</span></article>`).join('') : '<p class="muted">Mos manba kartochkasi topilmadi.</p>';
  }
  function updateSelectedPhrase(id) {
    updatePhraseNotebook(saved => { saved.selected=Number(id); });
    const full = renderPhraseExplorer(CORE.getDay());
    const current = $('#s66-phrase-selected');
    if(current){ const temp=document.createElement('div'); temp.innerHTML=full; const next=temp.querySelector('#s66-phrase-selected'); if(next)current.replaceWith(next); }
    renderPhraseList();
    const prog=phraseState(),counter=$('#s66-phrase-explorer .pill.good'); if(counter)counter.textContent=`${prog.practised.length}/100 practised`;
  }
  function togglePhrase(id) {
    updatePhraseNotebook(saved=>{const set=new Set(saved.practised||[]);set.has(Number(id))?set.delete(Number(id)):set.add(Number(id));saved.practised=Array.from(set).sort((a,b)=>a-b);saved.selected=Number(id);});
    const selected=$('#s66-phrase-selected'); if(selected){const tmp=document.createElement('div');tmp.innerHTML=renderPhraseExplorer(CORE.getDay());selected.replaceWith(tmp.querySelector('#s66-phrase-selected'));}
    renderPhraseList();
    const counter=$('#s66-phrase-explorer .pill.good');if(counter)counter.textContent=`${phraseState().practised.length}/100 practised`;
  }
  function startTimer(id) {
    const preset=TIMER_PRESETS[id]; if(!preset)return;
    stopTimer(); timerLabel=preset.label; timerEnd=Date.now()+preset.seconds*1000;
    const label=$('#s66-timer-label'); if(label)label.textContent=timerLabel;
    updateTimerDisplay(); activeTimer=global.setInterval(updateTimerDisplay,250);
  }
  function stopTimer(){if(activeTimer){global.clearInterval(activeTimer);activeTimer=null;} }
  function updateTimerDisplay(){const out=$('#s66-timer-output');if(!out){stopTimer();return;}const remaining=Math.max(0,Math.ceil((timerEnd-Date.now())/1000));out.textContent=`${String(Math.floor(remaining/60)).padStart(2,'0')}:${String(remaining%60).padStart(2,'0')}`;if(remaining===0){stopTimer();const label=$('#s66-timer-label');if(label)label.textContent='Vaqt tugadi · recordingni to‘xtatib, transcriptni tekshiring.';}}
  function restoreSourcePdfPreview() {
    const frame=$('#s66-pdf-preview');
    const page=Number($('#s66-source-navigator [data-s66-cambridge-file]')?.dataset.pdfPage || sourceById(currentSourceChoice(CORE.getDay()))?.pdf_page || 1);
    if(frame && sourcePdfObjectUrl && currentSourceChoice(CORE.getDay())!=='official_ielts_sample'){
      frame.src=`${sourcePdfObjectUrl}#page=${page}`;frame.hidden=false;
      const status=$('#s66-pdf-status');if(status)status.textContent=`Local PDF preview · ${sourcePdfFileName} · PDF page ${page}. File remains on this device.`;
    }
  }
  function onClick(event) {
    const focus=event.target.closest('[data-s66-focus]');if(focus){const field=$(`[data-speak-field="${focus.dataset.s66Focus}"]`);field?.focus();field?.scrollIntoView({behavior:'smooth',block:'center'});return;}
    const timer=event.target.closest('[data-s66-timer]');if(timer){startTimer(timer.dataset.s66Timer);return;}
    if(event.target.closest('[data-s66-timer-stop]')){stopTimer();const lbl=$('#s66-timer-label');if(lbl)lbl.textContent='Timer to‘xtatildi.';return;}
    if(event.target.closest('[data-s66-timer-reset]')){stopTimer();$('#s66-timer-output').textContent='00:00';$('#s66-timer-label').textContent='Timer tayyor';return;}
    const phrase=event.target.closest('[data-s66-phrase-select]');if(phrase){updateSelectedPhrase(phrase.dataset.s66PhraseSelect);return;}
    const toggle=event.target.closest('[data-s66-phrase-toggle]');if(toggle){togglePhrase(toggle.dataset.s66PhraseToggle);return;}
    const asr=event.target.closest('[data-s66-asr]');if(asr){const target=asr.dataset.s66Asr;const bridge=global.__IELTS_BOOST_SPEAKING__;if(bridge?.startASR)bridge.startASR(target);else global.alert('SpeechRecognition hozir mavjud emas. Transcriptni qo‘lda kiriting.');return;}
    if(event.target.closest('[data-s66-asr-stop]')){global.__IELTS_BOOST_SPEAKING__?.stopASR?.();return;}
  }
  function onInput(event) {
    const search=event.target.closest('[data-s66-phrase-search]');if(search){renderPhraseList();return;}
    const entry=event.target.closest('[data-s66-phrase-entry]');if(entry){const id=Number(entry.dataset.s66PhraseEntry);updatePhraseNotebook(saved=>{saved.entries=saved.entries||{};saved.entries[id]=entry.value;});renderPhraseList();return;}
    const example=event.target.closest('[data-s66-phrase-example]');if(example){const id=Number(example.dataset.s66PhraseExample);updatePhraseNotebook(saved=>{saved.examples=saved.examples||{};saved.examples[id]=example.value;});}
  }
  function onChange(event) {
    const source=event.target.closest('[data-s66-source-select]');
    if(source){const day=CORE.getDay();updateDay(day,row=>{row.stage66SourceSet=source.value;});const panel=$('#s66-source-navigator');if(panel){const temp=document.createElement('div');temp.innerHTML=renderSourcePanel(day);const next=temp.querySelector('#s66-source-navigator');if(next)panel.replaceWith(next);}restoreSourcePdfPreview();return;}
    const pdf=event.target.closest('[data-s66-cambridge-file]');
    if(pdf){const file=pdf.files?.[0];const status=$('#s66-pdf-status');if(!file)return;if(file.type!=='application/pdf'&&!/\.pdf$/i.test(file.name)){if(status)status.textContent='PDF fayl tanlang.';pdf.value='';return;}if(typeof URL==='undefined'||!URL.createObjectURL){if(status)status.textContent='Bu brauzer local PDF preview’ni qo‘llamaydi; o‘z PDF viewer’ingizda kerakli sahifani oching.';return;}if(sourcePdfObjectUrl&&URL.revokeObjectURL)URL.revokeObjectURL(sourcePdfObjectUrl);sourcePdfObjectUrl=URL.createObjectURL(file);sourcePdfFileName=file.name;restoreSourcePdfPreview();return;}
    if(event.target.matches('[data-s66-phrase-category]'))renderPhraseList();
  }
  async function init() {
    const [r,p] = await Promise.all([
      fetch(REGISTRY_URL,{cache:'no-cache',credentials:'same-origin'}),
      fetch('./data/stage63-speaking-phrase-bank.json',{cache:'no-cache',credentials:'same-origin'})
    ]);
    if(!r.ok)throw new Error('Stage 66 source registry HTTP '+r.status);
    if(!p.ok)throw new Error('Speaking phrase bank HTTP '+p.status);
    registry=await r.json(); phraseBank=await p.json();
    if(registry.release!== '66.0.0-speaking-intelligence-studio')throw new Error('Stage 66 source registry release mismatch.');
    const count=flatPhrases().length;
    if(count!==100)throw new Error('Speaking phrase reference index must contain exactly 100 slots; got '+count+'.');
    if(flatPhrases().some(item=>typeof item.phrase==='string'))throw new Error("Phrase source text must remain in the learner's own PDF, not in the public package.");
    if(registry.user_uploaded_sources?.filter(x=>x.id.startsWith('cam10_')).length!==4)throw new Error('Expected four visually verified Cambridge IELTS 10 Speaking locators.');
    migratePhraseNotebook();
    document.addEventListener('click',onClick);
    document.addEventListener('input',onInput);
    document.addEventListener('change',onChange);
    global.addEventListener('pagehide',()=>{stopTimer();if(sourcePdfObjectUrl&&typeof URL!=='undefined'&&URL.revokeObjectURL)URL.revokeObjectURL(sourcePdfObjectUrl);});
    global.IELTSBoostStage66Speaking=Object.freeze({version:VERSION,initState:'ready',renderPanel,renderTopPanel,renderBottomPanel,sourceCount:registry.user_uploaded_sources.length,phraseCount:count,registry});
    return {version:VERSION,ready:true,sourceCount:registry.user_uploaded_sources.length,phraseCount:count};
  }
  global.IELTSBoostStage66Speaking=Object.freeze({version:VERSION,init,renderPanel:()=>'',renderTopPanel:()=>'',renderBottomPanel:()=>''});
})(window, document);
