/* IELTS Boost Stage 65 · Reading Intelligence Studio
 * Public-release-safe source-reference edition.
 * Copyrighted source text, exercise content, and answer keys are not bundled.
 * Learners open their own lawful PDF copy locally and record their own notes.
 */
(function (global, document) {
  'use strict';
  const VERSION = '65.2.0-source-sha-verified';
  const CORE = global.__IELTS_BOOST_CORE__;
  const APP_NODE = document.getElementById('appData');
  const DATA = APP_NODE ? JSON.parse(APP_NODE.textContent) : null;
  const CURRICULUM = DATA?.stage64Curriculum?.days || [];
  const SOURCE_FILES = DATA?.stage64Curriculum?.reading_source_policy?.source_file_identity?.sources || {};
  const ARTICLES = DATA?.library?.articles || [];
  const ERROR_CODES = {
    L: 'Vocabulary / lexical meaning', P: 'Paraphrase recognition',
    T: 'Distractor / trap', V: 'Time management', F: 'Question format',
    X: 'Instruction / word limit'
  };
  let ngBank = null;
  let observer = null;
  let saveTimer = null;
  let initialized = false;
  let pdfObjectUrl = null;
  let activePdfType = null;
  let activePdfName = '';
  let activePdfDay = null;
  let activePdfPage = null;
  let activePdfVerified = false;
  let activePdfSourceId = null;
  let activePdfSha256 = null;
  let activePdfBytes = null;

  function esc(value) { return String(value ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch])); }
  function normalize(value) { return String(value ?? '').toLocaleLowerCase().normalize('NFKC').replace(/[’‘`]/g,"'").replace(/[‐‑‒–—]/g,'-').replace(/[^a-z0-9' -]/g,' ').replace(/\s+/g,' ').trim(); }
  function getDay() { return Math.max(1, Math.min(84, Number(CORE?.getDay?.()) || 1)); }
  function getSessionState(dayNumber = getDay()) { return CORE?.getStateSnapshot?.()?.stage65Reading?.[String(dayNumber)] || {}; }
  function mutateSession(dayNumber, mutator) {
    if (!CORE?.updateState) return false;
    CORE.updateState(state => { state.stage65Reading = state.stage65Reading || {}; const key=String(dayNumber); const current=state.stage65Reading[key]||{}; mutator(current,state); current.updatedAt=new Date().toISOString(); state.stage65Reading[key]=current; }, false);
    return true;
  }
  function articleForDay(dayNumber) {
    const rd=CURRICULUM[dayNumber-1]?.reading;
    if (!rd || rd.type!=='user_pdf_article_reference') return null;
    return ARTICLES.find(item=>Number(item.number)===Number(rd.article_id)) || null;
  }
  function articleSourceDay(articleNumber) { return CURRICULUM.findIndex(d=>d.reading?.type==='user_pdf_article_reference' && Number(d.reading.article_id)===Number(articleNumber))+1; }
  function dueArticleForDay(dayNumber) {
    const i=CURRICULUM.findIndex(d=>d.reading?.type==='user_pdf_article_reference' && Number(d.reading.spaced_review_day)===Number(dayNumber));
    return i>=0 ? articleForDay(i+1) : null;
  }
  function ngForDay(dayNumber) { return (ngBank?.sessions||[]).find(x=>Number(x.day)===Number(dayNumber))||null; }
  function paragraphFields(count, notes={}) {
    const n=Math.max(1,Math.min(24,Number(count)||1));
    return `<div class="s65-paragraph-grid">${Array.from({length:n},(_,i)=>`<label class="s65-paragraph"><span>P${i+1}</span><textarea class="textarea" rows="2" data-s65-paragraph="${i}" placeholder="P${i+1}: paragraph function / one-sentence gist">${esc(notes[i]||'')}</textarea></label>`).join('')}</div>`;
  }
  function vocabFields(session) {
    const words=Array.isArray(session.sourceWords)?session.sourceWords:[];
    return `<div class="s65-source-word-table">${Array.from({length:12},(_,i)=>{const w=words[i]||{};return `<div class="s65-source-word-row"><b class="s65-word-number">${String(i+1).padStart(2,'0')}</b><label class="field"><span class="label">Source word / phrase</span><input class="input" data-s65-word-term="${i}" value="${esc(w.term||'')}" placeholder="Enter from your PDF"></label><label class="field"><span class="label">Meaning / Uzbek note</span><input class="input" data-s65-word-meaning="${i}" value="${esc(w.meaning||'')}" placeholder="Your own definition / translation"></label><label class="field"><span class="label">Your example / collocation</span><input class="input" data-s65-word-example="${i}" value="${esc(w.example||'')}" placeholder="Write your own sentence"></label></div>`;}).join('')}</div>`;
  }
  function sourcePdfPicker(article, rd) {
    const pdfPage=Number(article?.pdf_page||rd?.pdf_page||1);
    return `<section class="s65-section s65-pdf-section"><div class="between"><h3>Open your own PDF copy</h3><span class="pill info">Local only</span></div>
      <p class="muted small">Kitobning o‘zidagi maqola, 12 so‘zli word-list, B · Match the words, C · Complete the summary va Answer key bilan ishlang. Bu materiallar GitHub paketiga ko‘chirilmagan. PDF fayli aniq SHA-256 fingerprint bilan lokal tekshiriladi.</p>
      <p class="s65-page-locator"><b>Printed page:</b> ${esc(article?.printed_page||rd?.printed_page||'—')} · <b>Uploaded PDF page:</b> ${pdfPage} · <b>Expected length:</b> ${esc(article?.expected_word_count||rd?.expected_word_count||'—')} words</p>
      <label class="field"><span class="label">Select your personal 61 Articles PDF</span><input class="input" type="file" accept="application/pdf,.pdf" data-s65-source-file data-s65-source-id="${esc(rd?.source_id||'USER_61_ARTICLES')}" data-pdf-page="${pdfPage}"></label>
      <p class="muted tiny" data-s65-pdf-status role="status">PDF is not uploaded to a server. Choose it again after a page refresh; only your study notes are saved.</p>
      <iframe class="s65-pdf-preview" data-s65-pdf-preview title="Your local source PDF preview" loading="lazy" hidden></iframe>
      <p class="muted tiny">Agar telefon brauzeri ichki PDF preview’ni qo‘llamasa, PDF’ni alohida viewer’da ochib yuqoridagi sahifaga o‘ting. Platforma faylni serverga yubormaydi.</p>
    </section>`;
  }
  function renderSrsReview(dayNumber) {
    const due=dueArticleForDay(dayNumber); if(!due) return '';
    const originalDay=articleSourceDay(due.number); const sourceSession=getSessionState(originalDay);
    const words=(sourceSession.sourceWords||[]).filter(w=>String(w.term||'').trim()).slice(0,5);
    const current=getSessionState(dayNumber); const answers=current.srsAnswers||{};
    return `<section class="s65-subcard s65-review" data-s65-review-day="${dayNumber}">
      <div class="between"><h3>7-day retrieval review</h3><span class="pill info">Article ${due.number}</span></div>
      <p class="muted small">${esc(due.title)} · Avvalgi mashg‘ulotda o‘zing yozgan ta’riflarga qarab so‘zlarni xotiradan esla. Eski qaydlaringni ko‘rmasdan javob ber.</p>
      ${words.length ? `<div class="s65-review-list">${words.map((w,i)=>`<label><span>${i+1}. ${esc(w.meaning||'Your own meaning note')}</span><input class="input" type="text" data-s65-srs="${i}" value="${esc(answers[i]||'')}" placeholder="Recall your source word"></label>`).join('')}</div>` : `<p class="muted small">Article ${due.number} uchun oldingi sessiyada saqlangan so‘zlar topilmadi. PDF’ni ochib, o‘sha 5 ta so‘zni mustaqil qayta esla va quyidagi qayd maydonidan foydalan.</p><textarea class="textarea" rows="3" data-s65-field="srsFallback" placeholder="Write five recalled terms from your previous notes"></textarea>`}
      <label class="check-row"><input type="checkbox" data-s65-field="srsSelfChecked" ${current.srsSelfChecked?'checked':''}> Men javoblarimni avvalgi shaxsiy lug‘at qaydlarim bilan solishtirdim.</label>
      <button class="btn outline small" type="button" data-s65-action="check-srs">Mark retrieval review complete</button>
      ${current.srsResult ? `<p class="s65-result">Review marked complete · ${esc(current.srsResult.reviewedAt||'')}</p>` : ''}
    </section>`;
  }
  function renderErrorLab(dayNumber, session) {
    return `<section class="s65-subcard s65-error-lab"><div class="between"><h3>Error Lab</h3><span class="pill info">L · P · T · V · F · X</span></div>
      <p class="muted small">Bu manba bo‘yicha xato topilsa, aniq sahifa/dalilni va sababini qayd et. Ilova kitobdagi javoblarni ko‘rmaydi va avtomatik answer key bahosi bermaydi.</p>
      <div class="s65-error-form">
        <label class="field"><span class="label">Error category</span><select class="input" data-s65-error="code">${Object.entries(ERROR_CODES).map(([c,l])=>`<option value="${c}">${c} — ${esc(l)}</option>`).join('')}</select></label>
        <label class="field"><span class="label">Question / observed difficulty / PDF page</span><textarea class="textarea" rows="2" data-s65-error="observed" placeholder="e.g. TFNG Q4 · inferred beyond the evidence · PDF p. 5"></textarea></label>
        <label class="field"><span class="label">Why did it happen?</span><textarea class="textarea" rows="2" data-s65-error="cause" placeholder="Write the actual cause, not a guess."></textarea></label>
        <label class="field"><span class="label">Repair action</span><textarea class="textarea" rows="2" data-s65-error="fix" placeholder="One concrete action for the next attempt."></textarea></label>
        <button class="btn outline small" type="button" data-s65-action="add-error">Add to common Error Log</button>
      </div>
      <div class="s65-error-list">${(session.loggedErrors||[]).map(x=>`<div class="s65-error-item"><b>${esc(x.code)} · ${esc(x.label)}</b><small>${esc(x.cause)}</small></div>`).join('')||'<p class="muted tiny">Hozircha Reading xatosi qayd etilmagan.</p>'}</div>
    </section>`;
  }
  function renderArticlePanel(dayNumber, article, reading, session) {
    const rd=reading||CURRICULUM[dayNumber-1]?.reading||{};
    const paragraphCount=Number(article.paragraph_count||1);
    return `<section class="card s65-reading-panel" data-s65-panel data-s65-type="article" data-s65-source-id="${esc(rd.source_id||'USER_61_ARTICLES')}">
      <div class="between s65-heading"><div><div class="eyebrow">STAGE 65 · SOURCE-BASED READING · DAY ${dayNumber}</div><h2>Article practice lab</h2><p class="muted small">Article ${article.number} · ${esc(article.title)} · ${article.expected_word_count} words expected · ${paragraphCount} numbered paragraphs</p></div><span class="pill info">Personal PDF reference</span></div>
      <p class="s65-notice">Manba: <b>61 Articles for IELTS</b>. Maqola matni, mualliflik huquqi bilan himoyalangan 12 so‘zli ro‘yxat, matching variants, summary matni va answer key ushbu GitHub paketida yo‘q. O‘zingiz yuklagan PDF nusxangiz bilan ishlang. Ilova o‘zingiz kiritgan qaydlarni saqlaydi.</p>
      ${sourcePdfPicker(article,rd)}
      <div class="s65-section"><h3>Open exact book section</h3><p class="muted small">Lokatorlar 61 Articles PDF’ining fizik sahifa raqamlariga asoslangan. Kitob matni va answer key paketga ko‘chirilmagan.</p><div class="s65-locator-row">${(()=>{const p=rd.activity_pages||{};const rows=[['Article',p.article_pages?.[0]],['A · Word-list',p.word_list_page],['B · Match the words',p.match_words_page],['C · Complete the summary',p.complete_summary_page],['Answer key',p.answer_key_page]];return rows.map(([label,a])=>`<button type="button" class="btn small outline" data-s65-open-page="${Number(a)||1}" data-s65-open-type="article">${esc(label)} · PDF p.${Number(a)||1}</button>`).join('');})()}</div></div>
      <div class="s65-section"><div class="between"><h3>1. Paragraph map / gist</h3><span class="pill info">${paragraphCount} paragraphs</span></div><p class="muted small">Har bir numbered paragraph uchun bitta jumlada vazifasini yoz. Oxirida umumiy sarlavha va asosiy g‘oyani ifodala.</p>
        ${paragraphFields(paragraphCount,session.paragraphNotes||{})}
        <label class="field"><span class="label">Overall heading / article gist</span><input class="input" data-s65-field="overallHeading" value="${esc(session.overallHeading||'')}" placeholder="Write your own concise heading"></label>
      </div>
      <div class="s65-section"><div class="between"><h3>2. Source vocabulary · 12 items</h3><span class="pill info">Enter from your PDF</span></div><p class="muted small">Kitobdagi A · Word-list bo‘limidan so‘z, ma’no va misolni o‘zing yoz. Har bir so‘zni alohida yodlash emas, kontekst bilan o‘rgan.</p>${vocabFields(session)}</div>
      <div class="s65-section"><h3>3. Original book exercises · progress log</h3><p class="muted small">PDF ichidagi B · Match the words va C · Complete the summary mashqlarini bajargin. Javoblarni kitob oxiridagi answer key bilan o‘zing tekshir. Bu yerda prompt yoki javob kaliti qayta chop etilmaydi.</p>
        <div class="s65-exercise-track"><label class="check-row"><input type="checkbox" data-s65-field="matchingDone" ${session.matchingDone?'checked':''}> B · Match the words completed</label><label class="field"><span class="label">Matching raw correct (0–12)</span><input class="input" type="number" min="0" max="12" step="1" data-s65-field="matchingRaw" value="${esc(session.matchingRaw??'')}" placeholder="Enter after checking the book answer key"></label>
          <label class="check-row"><input type="checkbox" data-s65-field="summaryDone" ${session.summaryDone?'checked':''}> C · Complete the summary completed</label><div class="s65-score-pair"><label class="field"><span class="label">Summary correct</span><input class="input" type="number" min="0" step="1" data-s65-field="summaryRaw" value="${esc(session.summaryRaw??'')}" placeholder="0"></label><label class="field"><span class="label">Summary total blanks</span><input class="input" type="number" min="1" step="1" data-s65-field="summaryTotal" value="${esc(session.summaryTotal??'')}" placeholder="e.g. 8"></label></div><p class="muted tiny">Summary bo‘sh joylari maqolaga qarab farq qiladi. Kitobdagi haqiqiy totalni kirit; platforma oldindan taxmin qilmaydi.</p>
          <label class="field"><span class="label">Answer-key check / mistakes noticed</span><textarea class="textarea" rows="3" data-s65-field="exerciseNotes" placeholder="Record question numbers, paraphrases and why you missed them.">${esc(session.exerciseNotes||'')}</textarea></label>
        </div>
      </div>
      <div class="s65-section"><h3>4. Evidence and paraphrase bank</h3><label class="field"><span class="label">Evidence: paragraph + your paraphrase pair</span><textarea class="textarea" rows="4" data-s65-field="evidenceNotes" placeholder="Question keyword → source paraphrase → paragraph/page evidence. Use your own wording.">${esc(session.evidenceNotes||'')}</textarea></label><label class="field"><span class="label">Time / confidence / format notes</span><textarea class="textarea" rows="2" data-s65-field="strategyNotes" placeholder="Confidence high/medium/low; timing; instruction checks.">${esc(session.strategyNotes||'')}</textarea></label></div>
      ${renderSrsReview(dayNumber)}
      ${renderErrorLab(dayNumber,session)}
      <div class="s65-section s65-save-row"><div><b>Save source-work log</b><p class="muted tiny">Bu bosqich PDF bilan ishlaganing va o‘z qaydlaringni saqlaydi. 0–10 ichki sifat rubrikasi alohida Stage 80 bo‘limida; u faqat shu source log saqlangandan keyin ochiladi.</p></div><button class="btn primary" type="button" data-s65-action="save-session">Save source-work log</button><span class="muted tiny" aria-live="polite" data-s65-save-status>${session.savedAt?'Source log saved locally':'Source log not saved yet'}</span></div>
    </section>`;
  }
  function renderNationalGeographicPanel(dayNumber, reading, session) {
    const source=ngForDay(dayNumber); const extra=session.extraWords||[{term:'',page:''},{term:'',page:''},{term:'',page:''}]; const vocab=source?.vocabulary||[];
    const pageLabel=source?.page_label||`PDF ${reading.pdf_pages?.join('–')||''}`;
    return `<section class="card s65-reading-panel" data-s65-panel data-s65-type="national-geographic" data-s65-source-id="${esc(reading.source_id||'USER_NATIONAL_GEOGRAPHIC_JAN_2026')}">
      <div class="between s65-heading"><div><div class="eyebrow">STAGE 65 · READING INTELLIGENCE STUDIO</div><h2>National Geographic reading lab</h2><p class="muted small">Day ${dayNumber} · ${esc(reading.title)} · ${esc(pageLabel)}</p></div><span class="pill info">Your PDF copy</span></div>
      <div class="s65-notice"><b>Assigned PDF pages:</b> ${esc(pageLabel)}. PDF page numbers are 1-indexed; magazine print page numbers are separate. The issue text is not bundled.</div>
      <div class="s65-section s65-pdf-section"><h3>Open your own National Geographic PDF</h3><label class="field"><span class="label">Select your personal National Geographic PDF</span><input class="input" type="file" accept="application/pdf,.pdf" data-s65-source-file data-s65-source-id="${esc(reading.source_id||'USER_NATIONAL_GEOGRAPHIC_JAN_2026')}" data-pdf-page="${Number(reading.pdf_pages?.[0]||1)}"></label><div class="s65-locator-row">${(reading.pdf_pages||[]).map((pg,i)=>`<button type="button" class="btn small outline" data-s65-open-page="${Number(pg)}" data-s65-open-type="national-geographic">${i?'End':'Start'} · PDF p.${Number(pg)}</button>`).join('')}</div><p class="muted tiny" data-s65-pdf-status role="status">Local file only; choose again after refresh.</p><iframe class="s65-pdf-preview" data-s65-pdf-preview title="Your local National Geographic PDF preview" loading="lazy" hidden></iframe></div>
      <div class="s65-section"><h3>1. Source vocabulary · 5 verified terms</h3><p class="muted small">Quyidagi atamalar tayinlangan PDF sahifalari oralig‘ida tekshirildi. Izohlar tahririy o‘quv yordami, nashriyot glossariysi emas.</p><div class="s65-vocab-grid">${vocab.map((item,i)=>`<article class="s65-word-card is-open"><div><span class="s65-word-number">${i+1}</span><b>${esc(item.term)}</b><small>${esc(item.part_of_speech)}</small></div><div class="s65-word-meaning"><p>${esc(item.meaning_en)}</p><p><b>O‘zbekcha:</b> ${esc(item.uzbek)}</p><p class="muted tiny"><b>Context clue:</b> ${esc(item.context_hint)} · PDF p.${item.pdf_page}</p></div></article>`).join('')}</div><p class="muted tiny">Maqoladan yana 0–3 ta so‘z/collocation kiritib, shaxsiy 5–8 item bankni to‘ldir.</p><div class="s65-extra-words">${extra.map((item,i)=>`<div class="s65-extra-row"><input class="input" type="text" data-s65-extra-word="${i}" value="${esc(item.term)}" placeholder="Additional word / phrase ${i+1}"><input class="input" type="text" data-s65-extra-page="${i}" value="${esc(item.page)}" placeholder="PDF page"></div>`).join('')}</div></div>
      <div class="s65-section"><h3>2. Paragraph map & evidence</h3><label class="field"><span class="label">Paragraph map / main argument</span><textarea class="textarea" rows="5" data-s65-field="paragraphMap" placeholder="P1 — …\nP2 — …\nP3 — …">${esc(session.paragraphMap||'')}</textarea></label><label class="field"><span class="label">Evidence / key detail in your own words</span><textarea class="textarea" rows="3" data-s65-field="evidence" placeholder="Evidence and the exact PDF page.">${esc(session.evidence||'')}</textarea></label><label class="field"><span class="label">Author’s purpose / stance</span><textarea class="textarea" rows="2" data-s65-field="authorStance" placeholder="Explain the writer’s purpose or attitude.">${esc(session.authorStance||'')}</textarea></label><label class="field"><span class="label">One-sentence summary / heading</span><textarea class="textarea" rows="2" data-s65-field="overallHeading" placeholder="Summarise the section in your own words.">${esc(session.overallHeading||'')}</textarea></label></div>
      ${renderSrsReview(dayNumber)}${renderErrorLab(dayNumber,session)}
      <div class="s65-section s65-save-row"><div><b>Save source-work log</b><p class="muted tiny">Bu bosqich jurnal maqolasini o‘qish va shaxsiy dalil/qaydlaringni saqlaydi. 0–10 ichki sifat rubrikasi alohida Stage 80 bo‘limida; u faqat source log saqlangandan keyin ochiladi.</p></div><button class="btn primary" type="button" data-s65-action="save-session">Save source-work log</button><span class="muted tiny" aria-live="polite" data-s65-save-status>${session.savedAt?'Source log saved locally':'Source log not saved yet'}</span></div>
    </section>`;
  }
  function addPanel() {
    if (!CORE || CORE.getPage()!=='reading') return;
    const host=document.querySelector('#app .stage64-reading-source'); if(!host||host.parentNode.querySelector('[data-s65-panel]'))return;
    const dayNumber=getDay(), rd=CURRICULUM[dayNumber-1]?.reading; if(!rd)return;
    const session=getSessionState(dayNumber); const article=articleForDay(dayNumber);
    const html=article?renderArticlePanel(dayNumber,article,rd,session):renderNationalGeographicPanel(dayNumber,rd,session);
    host.insertAdjacentHTML('afterend',html); restoreValues(host.nextElementSibling,session);
  }
  function restoreValues(panel,session){
    if(!panel)return;
    panel.querySelectorAll('[data-s65-field]').forEach(n=>{const k=n.dataset.s65Field;if(session[k]!==undefined&&n.type!=='checkbox'&&n.value==='')n.value=session[k];if(n.type==='checkbox')n.checked=!!session[k];});
    panel.querySelectorAll('[data-s65-paragraph]').forEach(n=>{const k=n.dataset.s65Paragraph;if(session.paragraphNotes?.[k]!==undefined&&n.value==='')n.value=session.paragraphNotes[k];});
    panel.querySelectorAll('[data-s65-word-term],[data-s65-word-meaning],[data-s65-word-example]').forEach(n=>{const i=Number(n.dataset.s65WordTerm??n.dataset.s65WordMeaning??n.dataset.s65WordExample);const f=n.hasAttribute('data-s65-word-term')?'term':n.hasAttribute('data-s65-word-meaning')?'meaning':'example';if(session.sourceWords?.[i]?.[f]!==undefined&&n.value==='')n.value=session.sourceWords[i][f];});
    panel.querySelectorAll('[data-s65-extra-word],[data-s65-extra-page]').forEach(n=>{const i=Number(n.dataset.s65ExtraWord??n.dataset.s65ExtraPage);const f=n.hasAttribute('data-s65-extra-word')?'term':'page';if(session.extraWords?.[i]?.[f]!==undefined&&n.value==='')n.value=session.extraWords[i][f];});
    panel.querySelectorAll('[data-s65-srs]').forEach(n=>{const k=n.dataset.s65Srs;if(session.srsAnswers?.[k]!==undefined)n.value=session.srsAnswers[k];});
  }
  function snapshotPanel(panel){
    const fields={};panel.querySelectorAll('[data-s65-field]').forEach(n=>{fields[n.dataset.s65Field]=n.type==='checkbox'?n.checked:n.value;});
    const paragraphs={};panel.querySelectorAll('[data-s65-paragraph]').forEach(n=>{paragraphs[n.dataset.s65Paragraph]=n.value;});
    const srs={};panel.querySelectorAll('[data-s65-srs]').forEach(n=>{srs[n.dataset.s65Srs]=n.value;});
    const extra={};panel.querySelectorAll('[data-s65-extra-word],[data-s65-extra-page]').forEach(n=>{const i=Number(n.dataset.s65ExtraWord??n.dataset.s65ExtraPage);extra[i]=extra[i]||{term:'',page:''};if(n.hasAttribute('data-s65-extra-word'))extra[i].term=n.value;else extra[i].page=n.value;});
    const words={};panel.querySelectorAll('[data-s65-word-term],[data-s65-word-meaning],[data-s65-word-example]').forEach(n=>{const i=Number(n.dataset.s65WordTerm??n.dataset.s65WordMeaning??n.dataset.s65WordExample);words[i]=words[i]||{term:'',meaning:'',example:''};if(n.hasAttribute('data-s65-word-term'))words[i].term=n.value;else if(n.hasAttribute('data-s65-word-meaning'))words[i].meaning=n.value;else words[i].example=n.value;});
    return {fields,paragraphs,srs,extra,words};
  }
  function persistSnapshot(dayNumber,panel){
    const p=snapshotPanel(panel);
    mutateSession(dayNumber,s=>{Object.assign(s,p.fields);if(Object.keys(p.paragraphs).length)s.paragraphNotes={...(s.paragraphNotes||{}),...p.paragraphs};if(Object.keys(p.srs).length)s.srsAnswers={...(s.srsAnswers||{}),...p.srs};if(Object.keys(p.extra).length){const a=s.extraWords||[];Object.keys(p.extra).forEach(k=>a[Number(k)]={...(a[Number(k)]||{}),...p.extra[k]});s.extraWords=a;}if(Object.keys(p.words).length){const a=s.sourceWords||[];Object.keys(p.words).forEach(k=>a[Number(k)]={...(a[Number(k)]||{}),...p.words[k]});s.sourceWords=a;}});
  }
  function storeError(dayNumber,code,cause,fix,observed){
    if(!ERROR_CODES[code])return {ok:false,message:'Xato kategoriyasini tanla.'};
    if(String(observed||'').trim().length<5||String(cause||'').trim().length<6||String(fix||'').trim().length<6)return {ok:false,message:'Kuzatuv, xato sababi va tuzatish rejasini aniq yoz.'};
    const rd=CURRICULUM[dayNumber-1]?.reading||{}; const now=new Date(); const schedule=[1,3,7,14,30].map(n=>{const d=new Date(now);d.setDate(d.getDate()+n);return d.toISOString().slice(0,10);});
    const item={id:`s65-reading-${dayNumber}-${Date.now()}`,day:dayNumber,skill:'Reading',type:`Stage 65 Reading · ${code} — ${ERROR_CODES[code]}`,what:String(observed).trim(),cause:String(cause).trim(),fix:String(fix).trim(),resolved:false,reviewSchedule:schedule,nextReview:schedule[0],source:rd.source_title||'National Geographic / 61 Articles for IELTS',sourceId:rd.source_id||'USER_PDF_REFERENCE',at:now.toISOString()};
    CORE.updateState(state=>{state.errors=[...(state.errors||[]),item];},false);
    mutateSession(dayNumber,s=>{s.loggedErrors=[...(s.loggedErrors||[]),{code,label:ERROR_CODES[code],cause:String(cause).trim(),fix:String(fix).trim(),count:1,at:now.toISOString()}];});
    return {ok:true,count:1};
  }
  function buildManualNGErrorItem(observed){const t=String(observed||'').trim();return t.length>=5?{group:'Source reading observation',number:'manual',actual:t,expected:'Learner verifies using their personal PDF copy'}:null;}
  function action(event){
    const trigger=event.target.closest('[data-s65-action]');if(!trigger)return;const panel=trigger.closest('[data-s65-panel]');if(!panel)return;
    const dayNumber=getDay();persistSnapshot(dayNumber,panel);const session=getSessionState(dayNumber);const name=trigger.dataset.s65Action;
    if(name==='check-srs'){
      const due=dueArticleForDay(dayNumber);if(!due)return;
      const originalDay=articleSourceDay(due.number);const prior=getSessionState(originalDay);const saved=(prior.sourceWords||[]).filter(w=>String(w.term||'').trim()).slice(0,5);
      const answers=session.srsAnswers||{};const selfChecked=!!session.srsSelfChecked;
      const result={completed:saved.length?Object.keys(answers).filter(k=>String(answers[k]||'').trim()).length===saved.length&&selfChecked:String(session.srsFallback||'').trim().length>=5&&selfChecked,available:saved.length,reviewedAt:new Date().toISOString(),mode:'self-check-against-own-notes'};
      if(!result.completed){const status=panel.querySelector('[data-s65-save-status]');if(status)status.textContent='Reviewni yakunlash uchun barcha recall javoblarini yoz va o‘zing tekshirganingni belgila.';event.preventDefault();return;}
      mutateSession(dayNumber,s=>{s.srsResult=result;s.srsCompleted=true;});event.preventDefault();CORE.render();return;
    }
    if(name==='save-session'){
      if(!localPdfReadyForDay(dayNumber)){alert('Avval bugungi Reading manbasi uchun o‘zingdagi PDF nusxani tanla va tayinlangan PDF sahifasini och. Fayl faqat shu qurilmada qoladi.');return;}
      const summaryCorrect=panel.querySelector('[data-s65-field="summaryRaw"]')?.value??'';const summaryTotal=panel.querySelector('[data-s65-field="summaryTotal"]')?.value??'';const matchingRaw=panel.querySelector('[data-s65-field="matchingRaw"]')?.value??'';
      if(matchingRaw!==''&&(!Number.isInteger(Number(matchingRaw))||Number(matchingRaw)<0||Number(matchingRaw)>12)){alert('Matching raw correct 0–12 oralig‘ida bo‘lishi kerak.');return;}
      if(matchingRaw!==''&&!session.matchingDone){alert('Matching raw natijasini kiritishdan oldin B · Match the words mashqini bajarganingni belgila.');return;}
      if((summaryCorrect!==''||summaryTotal!=='')&&(summaryCorrect===''||summaryTotal===''||!Number.isInteger(Number(summaryCorrect))||!Number.isInteger(Number(summaryTotal))||Number(summaryTotal)<1||Number(summaryCorrect)<0||Number(summaryCorrect)>Number(summaryTotal))){alert('Summary uchun ikkala maydonni ham kiriting: haqiqiy total bilan 0 ≤ correct ≤ total.');return;}
      if((summaryCorrect!==''||summaryTotal!=='')&&!session.summaryDone){alert('Summary raw natijasini kiritishdan oldin C · Complete the summary mashqini bajarganingni belgila.');return;}
      const paragraphText=Object.values(session.paragraphNotes||{}).join(' ').trim();
      const paragraphNoteCount=Object.values(session.paragraphNotes||{}).filter(x=>String(x||'').trim().length>=10).length;const articleEvidence=String(session.overallHeading||'').trim().length>=15||paragraphNoteCount>=2||String(session.evidenceNotes||'').trim().length>=24||String(session.exerciseNotes||'').trim().length>=24||(session.sourceWords||[]).filter(w=>String(w.term||'').trim()&&String(w.meaning||'').trim()).length>=3;
      const ngEvidence=String(session.paragraphMap||'').trim().length>=30||String(session.evidence||'').trim().length>=30||String(session.overallHeading||'').trim().length>=20;
      if(article?!articleEvidence:!ngEvidence){alert(article?'Saqlash uchun kamida bitta mazmunli Reading dalili kiriting: gist, ikki paragraph qaydi, uchta source-word ma’nosi yoki exercise xato izohi.':'Saqlash uchun PDF sahifalaridan olingan kamida 30 belgilik paragraph map, evidence yoki summary yozing.');return;}
      mutateSession(dayNumber,s=>{s.savedAt=new Date().toISOString();s.saved=true;s.sourceId=source.source_id||source.sourceId||source.type||'assigned-reading-pdf';s.sourceType=source.type||'user_pdf_reference';s.sourceTitle=source.source_title||source.sourceTitle||'';s.sourceFileVerified=true;s.sourceFileIdentityVersion=1;s.sourceFileSourceId=activePdfSourceId;s.sourceFileName=activePdfName;s.sourceFileBytes=activePdfBytes;s.sourceFileSha256=activePdfSha256;s.sourceFileVerifiedAt=new Date().toISOString();s.sourcePdfPage=activePdfPage;s.sourceIdentityAlgorithm='SHA-256';});const status=panel.querySelector('[data-s65-save-status]');if(status)status.textContent='Source-work log saved locally · next: Stage 80 evidence rubric';event.preventDefault();return;
    }
    if(name==='add-error'){
      const code=panel.querySelector('[data-s65-error="code"]')?.value||'L';const observed=panel.querySelector('[data-s65-error="observed"]')?.value||'';const cause=panel.querySelector('[data-s65-error="cause"]')?.value||'';const fix=panel.querySelector('[data-s65-error="fix"]')?.value||'';
      const result=storeError(dayNumber,code,cause,fix,observed);const status=panel.querySelector('[data-s65-save-status]');if(status)status.textContent=result.ok?`${result.count} error added to common Error Log`:result.message;if(result.ok)CORE.render();event.preventDefault();
    }
  }
  function onInput(event){const node=event.target;const panel=node.closest?.('[data-s65-panel]');if(!panel)return;if(!(node.matches('[data-s65-field],[data-s65-paragraph],[data-s65-word-term],[data-s65-word-meaning],[data-s65-word-example],[data-s65-extra-word],[data-s65-extra-page],[data-s65-srs]')))return;clearTimeout(saveTimer);saveTimer=setTimeout(()=>persistSnapshot(getDay(),panel),250);}
  async function onChange(event){const node=event.target;if(node.matches?.('[data-s65-field],[data-s65-paragraph],[data-s65-word-term],[data-s65-word-meaning],[data-s65-word-example],[data-s65-extra-word],[data-s65-extra-page],[data-s65-srs]')){const panel=node.closest?.('[data-s65-panel]');if(panel)persistSnapshot(getDay(),panel);return;}if(node.matches?.('[data-s65-source-file]')){
      const panel=node.closest('[data-s65-panel]');const file=node.files?.[0];const status=panel?.querySelector('[data-s65-pdf-status]');const frame=panel?.querySelector('[data-s65-pdf-preview]');
      clearActivePdf();if(frame){frame.removeAttribute('src');frame.hidden=true;}if(!file)return;if(file.type!=='application/pdf'&&!/\.pdf$/i.test(file.name)){if(status)status.textContent='PDF fayl tanla.';node.value='';return;}
      const sourceId=node.dataset.s65SourceId||panel?.dataset.s65SourceId||'';const identity=SOURCE_FILES[sourceId];if(!identity){if(status)status.textContent='Bu kun uchun source fingerprint topilmadi. Save bloklandi.';node.value='';return;}
      if(typeof URL==='undefined'||!URL.createObjectURL){if(status)status.textContent='Bu brauzer PDF preview’ni qo‘llamaydi. Source identity baribir tasdiqlanishi kerak.';return;}
      if(status)status.textContent=`Local-only source check · ${file.name} · ${(file.size/1048576).toFixed(1)} MB. Exact SHA-256 tekshirilmoqda; upload qilinmaydi.`;
      try{const verified=await verifySourcePdf(file,sourceId);if(!panel?.isConnected&&panel?.isConnected!==undefined)throw new Error('Reading panel o‘zgardi; PDF’ni qayta tanla.');pdfObjectUrl=URL.createObjectURL(file);activePdfType=panel?.dataset.s65Type||null;activePdfName=file.name;activePdfDay=getDay();activePdfPage=Math.max(1,Number(node.dataset.pdfPage)||1);activePdfVerified=true;activePdfSourceId=sourceId;activePdfSha256=verified.sha256;activePdfBytes=verified.bytes;if(frame){frame.src=`${pdfObjectUrl}#page=${activePdfPage}`;frame.hidden=false;}if(status)status.textContent=`Verified source PDF · ${file.name} · ${verified.bytes} bytes · SHA-256 matched. File stays on this device.`;global.dispatchEvent(new CustomEvent('ielts-boost:source-pdf-selected',{detail:{type:activePdfType,name:activePdfName,page:activePdfPage,day:activePdfDay,sourceId:activePdfSourceId,verified:true,sha256:activePdfSha256,bytes:activePdfBytes}}));}
      catch(error){clearActivePdf();if(status)status.textContent=`Source PDF verification failed · ${error.message}`;node.value='';}
    }}
  function onClick(event){const jump=event.target.closest?.('[data-s65-open-page]');if(jump){event.preventDefault();const type=jump.dataset.s65OpenType||document.querySelector('#app [data-s65-panel]')?.dataset.s65Type||'article';const ok=openPdfPage(Number(jump.dataset.s65OpenPage),type);const status=document.querySelector('#app [data-s65-pdf-status]');if(!ok&&status)status.textContent=type==='article'?'Avval 61 Articles PDF nusxangni tanla; keyin kerakli fizik PDF sahifasini och.':'Avval National Geographic PDF nusxangni tanla; keyin kerakli fizik PDF sahifasini och.';return;}action(event);}
  async function loadNGGlossary(){try{const r=await fetch('./data/stage65-national-geographic-vocabulary.json',{cache:'no-cache',credentials:'same-origin'});if(!r.ok)throw new Error(`HTTP ${r.status}`);const j=await r.json();if(j.schema_version!==1||!Array.isArray(j.sessions)||j.sessions.length!==23)throw new Error('Stage65 NG vocabulary schema invalid');ngBank=j;}catch(e){console.warn('Stage65 NG vocabulary unavailable; own PDF locator remains usable.',e);ngBank={sessions:[]};}}
  function init(){
    if(initialized)return true;if(!CORE||!DATA||CURRICULUM.length!==84||!CORE.updateState)throw new Error('Stage 65 requires Stage 64 curriculum and state update API.');
    initialized=true;document.addEventListener('input',onInput);document.addEventListener('change',onChange);document.addEventListener('click',onClick);
    loadNGGlossary().finally(()=>{observer=new MutationObserver(()=>{if(CORE.getPage()==='reading')addPanel();});const root=document.getElementById('app');if(root)observer.observe(root,{childList:true,subtree:true});global.addEventListener('ielts-boost:day-change',addPanel);global.addEventListener('pagehide',()=>{if(pdfObjectUrl&&typeof URL!=='undefined'){URL.revokeObjectURL(pdfObjectUrl);pdfObjectUrl=null;}activePdfType=null;activePdfName='';activePdfDay=null;activePdfPage=null;activePdfVerified=false;activePdfSourceId=null;activePdfSha256=null;activePdfBytes=null;});addPanel();});return true;
  }
  function getPdfState(){return pdfObjectUrl?Object.freeze({type:activePdfType,name:activePdfName,day:activePdfDay,page:activePdfPage,selected:true,verified:activePdfVerified,sourceId:activePdfSourceId,sha256:activePdfSha256,bytes:activePdfBytes}):null;}
  function allowedPdfPagesForDay(dayNumber){const n=Number(dayNumber),rd=CURRICULUM[n-1]?.reading||{},article=articleForDay(n);if(article){const a=rd.activity_pages||{},pages=[...(a.article_pages||[article.pdf_page||rd.pdf_page||0]),a.word_list_page,a.match_words_page,a.complete_summary_page,a.answer_key_page];return Array.from(new Set(pages.map(Number).filter(p=>Number.isInteger(p)&&p>0)));}return Array.from(new Set((rd.pdf_pages||[]).map(Number).filter(p=>Number.isInteger(p)&&p>0)));}
  function sourceIdentityForDay(dayNumber){const rd=CURRICULUM[Number(dayNumber)-1]?.reading||{};return SOURCE_FILES[rd.source_id]||null;}
  function validateLocalPdfForDay(dayNumber,pdfState){const n=Number(dayNumber),rd=CURRICULUM[n-1]?.reading||{},article=articleForDay(n),expectedType=article?'article':'national-geographic',identity=sourceIdentityForDay(n);return !!identity&&!!pdfState?.selected&&pdfState.verified===true&&pdfState.type===expectedType&&Number(pdfState.day)===n&&pdfState.sourceId===rd.source_id&&Number(pdfState.bytes)===Number(identity.bytes)&&String(pdfState.sha256||'').toLowerCase()===String(identity.sha256).toLowerCase()&&allowedPdfPagesForDay(n).includes(Number(pdfState.page));}
  function localPdfReadyForDay(dayNumber=getDay()){return validateLocalPdfForDay(dayNumber,{...(getPdfState()||{}),selected:!!pdfObjectUrl});}
  function clearActivePdf(){if(pdfObjectUrl&&typeof URL!=='undefined')URL.revokeObjectURL(pdfObjectUrl);pdfObjectUrl=null;activePdfType=null;activePdfName='';activePdfDay=null;activePdfPage=null;activePdfVerified=false;activePdfSourceId=null;activePdfSha256=null;activePdfBytes=null;}
  async function verifySourcePdf(file,sourceId){const identity=SOURCE_FILES[sourceId];if(!identity)throw new Error('Ushbu PDF uchun tasdiqlangan manba fingerprint’i topilmadi.');if(Number(file.size)!==Number(identity.bytes))throw new Error(`Fayl hajmi mos emas: ${file.size} bytes; kutilgani ${identity.bytes} bytes.`);if(!global.isSecureContext||!global.crypto?.subtle?.digest)throw new Error('Aniq PDF SHA-256 tekshiruvi uchun GitHub Pages HTTPS kabi secure context kerak. Bu holatda source completion tasdiqlanmaydi.');if(typeof file.arrayBuffer!=='function')throw new Error('Brauzer lokal PDF bytes’ini tekshira olmadi.');const buffer=await file.arrayBuffer();const digest=await global.crypto.subtle.digest('SHA-256',buffer);const actual=Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,'0')).join('');if(actual!==identity.sha256)throw new Error('PDF SHA-256 mos kelmadi. Bu boshqa nashr/nusxa yoki o‘zgartirilgan fayl. Tayinlangan aynan shu manba PDF’ini tanla.');return {identity,sha256:actual,bytes:file.size};}
  function openPdfPage(page,expectedType){const panel=document.querySelector('#app [data-s65-panel]');if(!pdfObjectUrl||!activePdfVerified||!panel||!panel.querySelector('[data-s65-pdf-preview]')||(expectedType&&activePdfType!==expectedType)||panel.dataset.s65Type!==activePdfType||panel.dataset.s65SourceId!==activePdfSourceId)return false;const target=Math.floor(Number(page)||0),dayNumber=getDay();if(!allowedPdfPagesForDay(dayNumber).includes(target))return false;const frame=panel.querySelector('[data-s65-pdf-preview]');frame.src=`${pdfObjectUrl}#page=${target}`;frame.hidden=false;activePdfDay=dayNumber;activePdfPage=target;const status=panel.querySelector('[data-s65-pdf-status]');if(status)status.textContent=`Verified local PDF · ${activePdfName} · page ${target} · SHA-256 matched. File remains on this device.`;frame.scrollIntoView?.({behavior:'smooth',block:'nearest'});return true;}
  global.IELTSBoostStage65Reading=Object.freeze({version:VERSION,init,normalize,getDueArticleForDay:dueArticleForDay,getArticleForDay:articleForDay,getNationalGeographicSession:ngForDay,getSessionState,getPdfState,allowedPdfPagesForDay,sourceIdentityForDay,verifySourcePdf,validateLocalPdfForDay,localPdfReadyForDay,openPdfPage,buildManualNGErrorItem,storeError,renderArticlePanel,renderSrsReview});
})(window,document);
