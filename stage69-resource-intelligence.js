/* IELTS Boost Stage 69 · Resource Intelligence & Local Source Navigator
 * Stores bibliographic data and page locators only. User PDFs stay on the user's device.
 */
(function (global, document) {
  'use strict';
  const VERSION = '69.0.0';
  const DATA_URL = './data/stage69-resource-intelligence.json';
  const FILTERS = ['Barchasi','Reading','Listening','Writing','Speaking','Vocabulary','Official'];
  const openedFiles = new Map();
  let registry = null;
  let activeFilter = 'Barchasi';
  let searchTerm = '';

  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  }
  function formatSkills(skills) { return (skills || []).map(esc).join(' · '); }
  function statusText(id, text, isError) {
    const node = document.querySelector(`[data-s69-status="${CSS.escape(id)}"]`);
    if (node) { node.textContent = text; node.classList.toggle('is-error', !!isError); }
  }
  function pageButton(id, page, label) {
    return `<button type="button" class="s69-page-button" data-s69-open="${esc(id)}" data-s69-page="${Number(page)}">${esc(label || `PDF ${page}`)} ↗</button>`;
  }
  function resourceCard(r) {
    const local = !!r.local_pdf;
    const sourceLink = r.url ? `<a class="s69-external-link" href="${esc(r.url)}" target="_blank" rel="noopener noreferrer">Rasmiy manbani ochish ↗</a>` : '';
    const dataStatus = `<p class="s69-file-status" data-s69-status="${esc(r.id)}">${openedFiles.has(r.id) ? 'PDF tanlangan — sahifalar ochishga tayyor.' : (local ? 'PDFni bir marta qurilmangizdan tanlang. Fayl serverga yuborilmaydi.' : 'Rasmiy tashqi havola.')}</p>`;
    const pick = local ? `<div class="s69-source-actions"><button type="button" class="btn small primary" data-s69-pick="${esc(r.id)}">PDF tanlash</button><input class="s69-hidden-file" type="file" accept="application/pdf,.pdf" data-s69-file="${esc(r.id)}" aria-label="${esc(r.title)} PDF faylini tanlash" hidden></div>` : sourceLink;
    const detail = `<details class="s69-source-detail"><summary>Manba tafsilotlari</summary><p>${esc(r.detail || '')}</p>${r.data_ref ? `<p class="s69-muted">Strukturali ma’lumot: <code>${esc(r.data_ref)}</code></p>` : ''}${r.map_ref ? `<p class="s69-muted">Sahifa xaritasi quyidagi bo‘limda mavjud: <b>${esc(r.map_ref)}</b>.</p>` : ''}</details>`;
    return `<article class="s69-source-card" data-s69-card data-s69-id="${esc(r.id)}" data-s69-skills="${esc((r.skills||[]).join('|'))}" data-s69-search="${esc([r.title,r.file_name,r.type,r.detail,r.availability,(r.skills||[]).join(' ')].join(' ').toLowerCase())}"><div class="s69-card-top"><div><span class="s69-kind">${esc(r.type || 'Resource')}</span><h3>${esc(r.title)}</h3></div><span class="s69-count">${esc(r.verified_quantity || r.availability || 'Reference')}</span></div><p class="s69-card-detail">${esc(r.detail || '')}</p><p class="s69-skillline">${formatSkills(r.skills)}</p><p class="s69-access">${esc(r.availability || '')}</p>${pick}${dataStatus}${detail}</article>`;
  }
  function tableRows(rows, fields) {
    return (rows || []).map(row => `<tr>${fields.map(f => `<td>${esc(typeof f === 'function' ? f(row) : row[f])}</td>`).join('')}</tr>`).join('');
  }
  function articleMap() {
    const rows = registry.reading_61_articles || [];
    return `<details class="s69-map-section"><summary><span>61 Articles for IELTS — 1–61-kun</span><b>${rows.length} maqola</b></summary><div class="s69-map-toolbar"><span>Har maqolada 12 ta source word-list item, Match, Summary va answer key bor; matnlar ZIPga ko‘chirilmagan.</span></div><div class="s69-table-wrap"><table><thead><tr><th>Kun</th><th>Maqola</th><th>Bosma p.</th><th>PDF p.</th><th>So‘z</th></tr></thead><tbody>${rows.map(r=>`<tr><td>${r.day}</td><td>${esc(r.title)}</td><td>${r.printed_page}</td><td>${pageButton('USER_61_ARTICLES',r.pdf_page)}</td><td>${r.vocabulary_items}</td></tr>`).join('')}</tbody></table></div></details>`;
  }
  function challengeMap() {
    const rows = registry.reading_30_day_challenge || [];
    return `<details class="s69-map-section"><summary><span>30-Day Reading Challenge — qo‘shimcha</span><b>${rows.length} passage</b></summary><div class="s69-map-toolbar"><span>Kitobdagi murakkablik ketma-ketligini saqlang. Javob izohlari bosma p.128, word list p.248 dan boshlanadi.</span></div><div class="s69-table-wrap"><table><thead><tr><th>Kun</th><th>Passage</th><th>Bosma p.</th><th>PDF p.</th></tr></thead><tbody>${rows.map(r=>`<tr><td>${r.day}</td><td>${esc(r.title)}</td><td>${r.printed_page}</td><td>${pageButton('USER_READING_CHALLENGE_30',r.pdf_page)}</td></tr>`).join('')}</tbody></table></div></details>`;
  }
  function natgeoMap() {
    const rows = registry.national_geographic_sessions || [];
    return `<details class="s69-map-section"><summary><span>National Geographic — 62–84-kun</span><b>${rows.length} session</b></summary><div class="s69-map-toolbar"><span>23 session / 8 maqola. Vocabulary — o‘quvchi uchun tanlangan yordamchi birliklar, publisher glossary emas.</span></div><div class="s69-table-wrap"><table><thead><tr><th>Kun</th><th>Maqola / mavzu</th><th>PDF sahifalari</th><th>Fokus</th><th>Vocabulary</th><th>Ochish</th></tr></thead><tbody>${rows.map(r=>`<tr><td>${r.day}</td><td>${esc(r.title)}</td><td>${r.pdf_pages.join('–')}</td><td>${esc(r.focus)}</td><td>${r.vocabulary.length}</td><td>${pageButton('USER_NATIONAL_GEOGRAPHIC_JAN_2026',r.pdf_pages[0])}</td></tr>`).join('')}</tbody></table></div></details>`;
  }
  function cambridge10Map() {
    const x = registry.cambridge_10;
    const t1 = x.task1_locators || [], t2 = x.task2_locators || [], sp = x.speaking_locators || [];
    return `<details class="s69-map-section"><summary><span>Cambridge IELTS 10 — manba lokatorlari</span><b>4 test</b></summary><div class="s69-table-wrap"><table><thead><tr><th>Test</th><th>Task 1</th><th>Task 2</th><th>Speaking</th></tr></thead><tbody>${Array.from({length:4},(_,i)=>`<tr><td>${i+1}</td><td>${t1[i] ? `Bosma ${t1[i].printed_page} · ${pageButton('USER_CAMBRIDGE_IELTS_10',t1[i].pdf_page)}` : '—'}</td><td>${t2[i] ? `Bosma ${t2[i].printed_page} · ${pageButton('USER_CAMBRIDGE_IELTS_10',t2[i].pdf_page)}` : '—'}</td><td>${sp[i] ? `Bosma ${sp[i].printed_page} · ${pageButton('USER_CAMBRIDGE_IELTS_10',sp[i].pdf_page)}` : '—'}</td></tr>`).join('')}</tbody></table></div><p class="s69-muted">Task 1, Task 2 va Speaking lokatorlari avvalgi bosqichlarda vizual tekshirilgan. Reading/Listening uchun test-start sahifalari mundarijada ko‘rsatilgan, lekin bu reyestrda yangi savol matni ko‘chirilmagan.</p></details>`;
  }
  function cambridge18Map() {
    const rows=registry.cambridge_18.academic_tests||[];
    return `<details class="s69-map-section"><summary><span>Cambridge IELTS 18 Academic</span><b>${rows.length} test</b></summary><div class="s69-table-wrap"><table><thead><tr><th>Test</th><th>Test boshlanishi (bosma p.)</th><th>Alohida tekshirilgan PDF sahifalari</th></tr></thead><tbody>${rows.map(r=>`<tr><td>${r.test}</td><td>${r.printed_test_start_page}</td><td>${Object.entries(r.verified_pdf_pages||{}).map(([k,v])=>`${esc(k)}: ${v.map(n=>pageButton('USER_CAMBRIDGE_IELTS_18',n)).join(' ')}`).join(' · ') || 'Hozircha qo‘shimcha PDF lokatori kiritilmagan'}</td></tr>`).join('')}</tbody></table></div><p class="s69-muted">Test start sahifalari mundarijadan olindi. Faqat ko‘rsatilgan PDF sahifalari alohida vizual tekshirildi; universal page offset taxmin qilinmaydi.</p></details>`;
  }
  function barronsMap() {
    const rows=registry.barrons.academic_tests||[];
    return `<details class="s69-map-section"><summary><span>Barron’s IELTS Practice Exams</span><b>${rows.length} Academic test</b></summary><div class="s69-table-wrap"><table><thead><tr><th>Test</th><th>Listening PDF</th><th>Reading PDF</th><th>Writing PDF</th><th>Speaking PDF</th><th>Key / explanations PDF</th></tr></thead><tbody>${rows.map(r=>`<tr><td>${r.test}</td><td>${r.pdf_pages.listening.join('–')} ${pageButton('USER_BARRONS_IELTS_PRACTICE_EXAMS',r.pdf_pages.listening[0])}</td><td>${r.pdf_pages.reading.join('–')} ${pageButton('USER_BARRONS_IELTS_PRACTICE_EXAMS',r.pdf_pages.reading[0])}</td><td>${r.pdf_pages.writing.join('–')} ${pageButton('USER_BARRONS_IELTS_PRACTICE_EXAMS',r.pdf_pages.writing[0])}</td><td>${r.pdf_pages.speaking[0]} ${pageButton('USER_BARRONS_IELTS_PRACTICE_EXAMS',r.pdf_pages.speaking[0])}</td><td>${r.pdf_pages.answer_key[0]} ${pageButton('USER_BARRONS_IELTS_PRACTICE_EXAMS',r.pdf_pages.answer_key[0])} / ${r.pdf_pages.answer_explanations[0]} ${pageButton('USER_BARRONS_IELTS_PRACTICE_EXAMS',r.pdf_pages.answer_explanations[0])}</td></tr>`).join('')}</tbody></table></div><p class="s69-muted">PDF lokatorlari bosma mundarija sahifasi +9 offset asosida; Test 1 Speaking physical PDF p.32 vizual tekshirilgan. PDF versiyangizda printed-page label bilan solishtiring. Edition/yil aniqlanmagan.</p><p class="s69-muted">Audio CD kitob qadoq tavsifida tilga olingan, lekin alohida audio fayl bu upload tarkibida yo‘q.</p></details>`;
  }
  function mapPanel() {
    return `<section class="s69-panel"><div class="s69-section-head"><div><span class="s69-eyebrow">SOURCE MAP</span><h2>84 kunlik Reading xaritasi va qo‘shimcha kitoblar</h2><p>Asosiy yo‘l o‘zgarmaydi: 1–61-kun — 61 Articles, 62–84-kun — National Geographic. 30-Day kitob qo‘shimcha challenge.</p></div><span class="s69-total">84 kun</span></div><div class="s69-map-stack">${articleMap()}${natgeoMap()}${challengeMap()}${cambridge10Map()}${cambridge18Map()}${barronsMap()}</div></section>`;
  }
  function officialStandards() {
    const list=(registry.official_sources||[]).map(x=>`<li><a href="${esc(x.url)}" target="_blank" rel="noopener noreferrer">${esc(x.title || x.id.replaceAll('_',' '))} ↗</a><span>${esc(x.purpose)}</span></li>`).join('');
    return `<section class="s69-panel"><div class="s69-section-head"><div><span class="s69-eyebrow">OFFICIAL IELTS</span><h2>Rasmiy standartlar va namuna resurslar</h2><p>Format va baholash faktlari IELTS.org dan olinadi; tayyorlov kitoblari rasmiy imtihon standardi o‘rniga qo‘yilmaydi.</p></div></div><ul class="s69-official-list">${list}</ul></section>`;
  }
  function auditPanel() {
    const items=registry.corrections||[];
    return `<section class="s69-panel"><div class="s69-section-head"><div><span class="s69-eyebrow">AUDIT LOG</span><h2>Topilgan va tuzatilgan nomuvofiqliklar</h2><p>Registry avvalgi xato yozuvlarni yashirmaydi; har bir tuzatishning asosini ko‘rsatadi.</p></div><span class="s69-total">${items.length} tuzatish</span></div><div class="s69-correction-list">${items.map(x=>`<article><span class="s69-severity">${esc(x.severity)}</span><h3>${esc(x.id.replaceAll('_',' '))}</h3><p><b>Oldingi yozuv:</b> ${esc(x.old_claim)}</p><p><b>To‘g‘rilangan holat:</b> ${esc(x.corrected)}</p></article>`).join('')}</div><div class="s69-rights-note"><b>Huquq va maxfiylik:</b> PDF sahifalarini ochish uchun o‘zingizning qonuniy nusxangizni qurilmadan tanlang. Platforma faylni serverga yubormaydi. ZIP tarkibida kitob matni, savollar, answer key yoki skanlar ko‘chirilmagan.</div></section>`;
  }
  function render() {
    if (!registry) return `<section class="card"><h2>Resource Intelligence yuklanmoqda…</h2><p>Manba reyestri tekshirilmoqda.</p></section>`;
    const chips=FILTERS.map(f=>`<button type="button" class="s69-filter ${activeFilter===f?'is-active':''}" data-s69-filter="${esc(f)}" aria-pressed="${activeFilter===f}">${esc(f)}</button>`).join('');
    const cards=registry.resources.map(resourceCard).join('');
    return `<section class="s69-resource-page"><header class="s69-hero"><div><span class="s69-eyebrow">STAGE 69 · SOURCE AUDIT COMPLETE</span><h1>Resource Intelligence</h1><p>Yuklangan IELTS kitoblari, rasmiy IELTS havolalari va 84 kunlik manba xaritasining yagona katalogi. Savollar o‘ylab topilmaydi; sahifa lokatorlari ko‘rsatiladi.</p></div><div class="s69-hero-stats"><div><b>${registry.resources.length}</b><span>Manbalar</span></div><div><b>84</b><span>Asosiy kun</span></div><div><b>30</b><span>Qo‘shimcha passage</span></div></div></header>
      <section class="s69-panel"><div class="s69-section-head"><div><span class="s69-eyebrow">RESOURCE CATALOGUE</span><h2>Manba katalogi</h2><p>Skill bo‘yicha filtrlang yoki kitob nomi / fayl nomi bilan qidiring.</p></div></div><label class="s69-search-label" for="s69Search">Manba qidirish</label><input id="s69Search" class="s69-search" type="search" placeholder="Masalan: Barron's, 61 Articles, Task 1…" value="${esc(searchTerm)}"><div class="s69-filters" role="group" aria-label="Skill bo‘yicha filtr">${chips}</div><div class="s69-resource-grid" id="s69ResourceGrid">${cards}</div><p class="s69-empty" id="s69Empty" hidden>Bu filtr bo‘yicha manba topilmadi.</p></section>
      ${mapPanel()}${officialStandards()}${auditPanel()}<footer class="s69-footer"><b>Source integrity:</b> 61 Articles ichidagi maqola matnlari va lug‘at ZIPga ko‘chirilmagan; National Geographic glossariysi deb ko‘rsatilmagan; Barron’s audio track mavjud deb da’vo qilinmagan; Collins fayli kelgan deb ko‘rsatilmagan.</footer></section>`;
  }
  function applyFilter() {
    const cards=Array.from(document.querySelectorAll('[data-s69-card]'));
    let visible=0;
    cards.forEach(card=>{
      const matchSkill=activeFilter==='Barchasi'||(card.dataset.s69Skills||'').split('|').includes(activeFilter);
      const matchText=(card.dataset.s69Search||'').includes(searchTerm);
      const show=matchSkill&&matchText;
      card.hidden=!show;
      if(show)visible++;
    });
    const empty=document.getElementById('s69Empty'); if(empty)empty.hidden=visible>0;
    document.querySelectorAll('[data-s69-filter]').forEach(btn=>{const on=btn.dataset.s69Filter===activeFilter;btn.classList.toggle('is-active',on);btn.setAttribute('aria-pressed',String(on));});
  }
  function selectFile(id, file) {
    if (!file) return;
    const isPdf=file.type==='application/pdf'||file.name.toLowerCase().endsWith('.pdf');
    if(!isPdf){statusText(id,'Faqat PDF fayl tanlang.',true);return;}
    const prior=openedFiles.get(id); if(prior?.url)URL.revokeObjectURL(prior.url);
    const url=URL.createObjectURL(file);
    openedFiles.set(id,{url,name:file.name,size:file.size});
    statusText(id,`Tanlandi: ${file.name} · ${(file.size/1024/1024).toFixed(1)} MB. Fayl faqat shu brauzer sessiyasida.`,false);
  }
  function openPage(id,page) {
    const entry=openedFiles.get(id);
    if(!entry){statusText(id,'Avval PDF tanlang. Fayl serverga yuklanmaydi.',true);const input=document.querySelector(`[data-s69-file="${CSS.escape(id)}"]`);if(input)input.click();return;}
    const n=Math.max(1,Number(page)||1);
    const link=document.createElement('a'); link.href=`${entry.url}#page=${n}`; link.target='_blank'; link.rel='noopener noreferrer'; link.hidden=true; document.body.appendChild(link); link.click(); link.remove();
  }
  async function init() {
    const response=await fetch(DATA_URL,{cache:'no-cache',credentials:'same-origin'});
    if(!response.ok)throw new Error(`Stage 69 resource registry HTTP ${response.status}`);
    const data=await response.json();
    if(data.stage!==69||!Array.isArray(data.resources)||data.resources.length<10||data.reading_84_day_map?.length!==84||data.reading_61_articles?.length!==61||data.reading_30_day_challenge?.length!==30||data.national_geographic_sessions?.length!==23||data.barrons?.academic_tests?.length!==6)throw new Error('Stage 69 resource registry integrity check failed.');
    registry=data;
    document.addEventListener('click',event=>{
      const filter=event.target.closest('[data-s69-filter]');
      if(filter){activeFilter=filter.dataset.s69Filter;applyFilter();return;}
      const pick=event.target.closest('[data-s69-pick]');
      if(pick){document.querySelector(`[data-s69-file="${CSS.escape(pick.dataset.s69Pick)}"]`)?.click();return;}
      const open=event.target.closest('[data-s69-open]');
      if(open){event.preventDefault();openPage(open.dataset.s69Open,open.dataset.s69Page);}
    });
    document.addEventListener('change',event=>{const input=event.target.closest('[data-s69-file]');if(input){selectFile(input.dataset.s69File,input.files?.[0]);input.value='';}});
    document.addEventListener('input',event=>{if(event.target?.id==='s69Search'){searchTerm=event.target.value.trim().toLowerCase();applyFilter();}});
    global.addEventListener('beforeunload',()=>{openedFiles.forEach(x=>URL.revokeObjectURL(x.url));});
    global.__IELTS_BOOST_STAGE69_READY__=true;
    return {ready:true,resourceCount:data.resources.length,readingDays:data.reading_84_day_map.length,articles:data.reading_61_articles.length,challenge:data.reading_30_day_challenge.length,nationalGeographicSessions:data.national_geographic_sessions.length,barronsTests:data.barrons.academic_tests.length};
  }
  global.IELTSBoostStage69ResourceIntelligence=Object.freeze({version:VERSION,init,render,getRegistry:()=>registry,getStats:()=>registry?{resources:registry.resources.length,days:registry.reading_84_day_map.length}:null});
})(window, document);
