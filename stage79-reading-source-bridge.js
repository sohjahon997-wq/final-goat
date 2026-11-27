/* IELTS Boost Stage 79 · Reading Source Bridge
 * Source metadata only. Learners open their own PDFs in the Stage 65 local viewer.
 */
(function(global,document){
  'use strict';
  const VERSION='79.0.0-reading-source-bridge';
  const DATA_URL='./data/stage79-reading-source-bridge.json';
  const CORE=global.__IELTS_BOOST_CORE__;
  let data=null,observer=null,initialized=false;
  function esc(v){return String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
  function dayNow(){return Math.max(1,Math.min(84,Number(CORE?.getDay?.())||1));}
  function getDaySource(day=dayNow()){return data?.sessions?.[Math.max(0,Math.min(83,Number(day)-1))]||null;}
  function auditData(d){
    if(!d||d.stage!==79||d.schema_version!==1||!Array.isArray(d.sessions)||d.sessions.length!==84) return {valid:false,reason:'84-day source map missing'};
    const articles=d.sessions.filter(x=>x.source_type==='article');
    const ng=d.sessions.filter(x=>x.source_type==='national_geographic');
    const ordered=d.sessions.every((x,i)=>x.day===i+1&&x.week===Math.floor(i/7)+1&&typeof x.title==='string'&&x.title.length>2);
    const articlePages=articles.every(x=>Number.isInteger(x.article_id)&&x.article_id>=1&&x.article_id<=61&&Number.isInteger(x.pdf_page)&&x.pdf_page>=1&&Number.isInteger(x.printed_page)&&x.vocabulary_items===12);
    const ngPages=ng.every(x=>Array.isArray(x.pdf_pages)&&x.pdf_pages.length===2&&x.pdf_pages[0]>=1&&x.pdf_pages[1]>=x.pdf_pages[0]&&x.pdf_pages[1]<=126&&x.vocabulary_items===5);
    const ids=new Set(articles.map(x=>x.article_id));
    const pagesOk=articles.length===61&&ng.length===23&&ids.size===61&&articlePages&&ngPages;
    return {valid:ordered&&pagesOk,days:d.sessions.length,articles:articles.length,nationalGeographic:ng.length,articleVocabularyReferences:articles.reduce((n,x)=>n+x.vocabulary_items,0),nationalGeographicVocabulary:ng.reduce((n,x)=>n+x.vocabulary_items,0),ordered,articlePages,ngPages,uniqueArticleIds:ids.size,reason:ordered&&pagesOk?'':'source map count, order or locator integrity failed'};
  }
  function pdfState(){return global.IELTSBoostStage65Reading?.getPdfState?.()||null;}
  function renderPanel(day){
    const source=getDaySource(day);if(!source)return '';
    const isArticle=source.source_type==='article';
    const page=isArticle?source.pdf_page:source.pdf_pages[0];
    const pageLabel=isArticle?`PDF p.${source.pdf_page} · printed p.${source.printed_page}`:source.page_label;
    const state=pdfState();const expected=isArticle?'article':'national-geographic';
    const ready=!!state&&state.type===expected;
    const exercise=isArticle?(source.exercise_labels||[]).join(' · '):'Gist · paragraph role · source evidence · editorial vocabulary note';
    return `<section class="card s79-source-bridge" data-stage79-panel data-day="${day}" aria-labelledby="s79-title">
      <div class="s79-head"><div><span class="s79-kicker">STAGE 79 · VERIFIED SOURCE BRIDGE</span><h2 id="s79-title">Bugungi Reading manbasi</h2><p>84 kunlik reja bilan aniq PDF nusxang orasidagi bog‘lanish.</p></div><span class="s79-day">DAY ${day} · WEEK ${source.week}</span></div>
      <div class="s79-source-card"><div class="s79-source-top"><span class="s79-source-type">${isArticle?'61 ARTICLES FOR IELTS':'NATIONAL GEOGRAPHIC UK · JANUARY 2026'}</span><span class="s79-page-tag">${esc(pageLabel)}</span></div>
        <h3>${esc(source.title)}</h3><p class="s79-focus">${esc(source.focus)}</p>
        <div class="s79-meta-grid"><div><span>Source</span><b>${esc(source.source_title)}</b></div><div><span>Vocabulary</span><b>${isArticle?'12 source items':'5 verified learner-aid terms + 0–3 personal terms'}</b></div><div><span>Session focus</span><b>${isArticle?`Article ${source.article_id} · ${source.expected_word_count} words`:esc(source.page_label)}</b></div></div>
        <p class="s79-exercise"><b>Source activity:</b> ${esc(exercise)}</p>
      </div>
      <div class="s79-open-row"><div class="s79-file-state" data-s79-file-state role="status">${ready?`<span class="s79-dot is-ready"></span> ${esc(state.name)} · matching PDF selected`:'<span class="s79-dot"></span> PDF hali tanlanmagan yoki boshqa manba tanlangan.'}</div><button class="btn primary" type="button" data-s79-action="open-source">${ready?'Ushbu sahifani ochish':'PDF nusxamni tanlash / ochish'}</button></div>
      <p class="s79-privacy">PDF shu qurilmada ochiladi. Fayl serverga yuborilmaydi va ZIP ichiga qo‘shilmaydi. National Geographic lug‘ati publisher glossary emas; u sahifa kontekstiga mos learner-aid.</p>
      <details class="s79-catalog"><summary>84 kunlik manba xaritasini ko‘rish · 61 maqola + 23 jurnal sessiyasi</summary><div class="s79-catalog-grid"><div><b>Days 1–61 · 61 Articles for IELTS</b><p>Har maqola uchun alohida printed page va physical PDF page lokatori; 12 ta manba so‘zi o‘zgarishsiz saqlanadi.</p></div><div><b>Days 62–84 · National Geographic</b><p>23 sessiya, 115 learner-aid so‘z birligi va alohida PDF page range. Jurnal sahifasi bilan PDF sahifa raqami bir xil deb olinmaydi.</p></div></div><p class="s79-supplement"><b>Qo‘shimcha resurs:</b> 30-Day Reading Challenge · 30 kunlik mustaqil mashq lokatorlari. Bu asosiy 84 kunlik manba xaritasini almashtirmaydi.</p></details>
    </section>`;
  }
  function mount(){if(!initialized||!data||CORE?.getPage?.()!=='reading')return false;const root=document.querySelector('#app');if(!root)return false;const anchor=root.querySelector('[data-s70-panel]')||root.querySelector('[data-s65-panel]');if(!anchor)return false;const day=dayNow();const current=root.querySelector('[data-stage79-panel]');if(current&&Number(current.dataset.day)===day)return true;if(current)current.remove();anchor.insertAdjacentHTML('afterend',renderPanel(day));return true;}
  function onClick(event){const btn=event.target.closest?.('[data-s79-action="open-source"]');if(!btn)return;const source=getDaySource();if(!source)return;const expected=source.source_type==='article'?'article':'national-geographic';const page=source.source_type==='article'?source.pdf_page:source.pdf_pages[0];const viewer=global.IELTSBoostStage65Reading;const state=pdfState();let opened=false;if(state&&state.type===expected)opened=!!viewer?.openPdfPage?.(page,expected);if(!opened){const input=document.querySelector('#app [data-s65-panel] [data-s65-source-file]');if(input){input.click();const status=document.querySelector('#app [data-s79-file-state]');if(status)status.textContent=`${source.source_title} PDF nusxasini tanla; tanlangach ${page}-sahifa ochiladi.`;}else{const status=document.querySelector('#app [data-s79-file-state]');if(status)status.textContent='Reading Studio PDF tanlash maydoni hozir ko‘rinmayapti. Reading sahifasini qayta och.';}}}
  async function init(){if(initialized)return {ready:true,...auditData(data)};if(!CORE?.getDay||!CORE?.getPage)throw new Error('Stage 79 requires core navigation APIs.');const r=await fetch(DATA_URL,{cache:'no-cache',credentials:'same-origin'});if(!r.ok)throw new Error('Stage 79 source bridge: HTTP '+r.status);const d=await r.json();const audit=auditData(d);if(!audit.valid)throw new Error('Stage 79 source map validation failed: '+audit.reason);data=d;initialized=true;document.addEventListener('click',onClick);global.addEventListener('ielts-boost:day-change',mount);global.addEventListener('ielts-boost:source-pdf-selected',()=>{const status=document.querySelector('#app [data-s79-file-state]');if(status){const s=pdfState();status.textContent=s?`${s.name} · PDF tanlandi. “Ushbu sahifani ochish” tugmasini bos.`:'PDF tanlanmagan.';}});observer=new global.MutationObserver(()=>mount());const root=document.getElementById('app');if(root)observer.observe(root,{childList:true,subtree:true});mount();return {ready:true,...audit};}
  global.IELTSBoostStage79ReadingSource=Object.freeze({version:VERSION,init,auditData,getDaySource,renderPanel,getData:()=>data,mount});
})(window,document);
