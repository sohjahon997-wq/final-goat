/* Stage 113 · Writing source index and evidence calibration contract.
   Stores only source metadata and page locators; learner PDFs remain local. */
(function (global, document) {
  'use strict';
  const VERSION = '113.0.0-writing-evidence-calibration';
  const DATA_URL = './data/stage113-writing-reference-index.json';
  let index = null;
  let initPromise = null;
  const localFiles = new Map();
  const objectUrls = [];
  const $ = (selector, root = document) => root.querySelector(selector);
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[c]);
  const clone = value => value == null ? null : JSON.parse(JSON.stringify(value));

  function validate(data) {
    if (!data || data.stage !== 113 || data.release !== VERSION) throw new Error('Stage113 release mismatch.');
    const methods = data.simon_task2?.method_sections;
    const ideas = data.simon_task2?.idea_sections;
    const task1 = data.simon_task1?.examples;
    if (!Array.isArray(methods) || methods.length !== 36) throw new Error('Simon Task 2 method index must contain 36 entries.');
    if (!Array.isArray(ideas) || ideas.length !== 60) throw new Error('Simon Task 2 idea index must contain 60 entries.');
    if (!Array.isArray(task1) || task1.length !== 22) throw new Error('Simon Task 1 visual index must contain 22 entries.');
    if (!Array.isArray(data.simon_task1.visual_types) || data.simon_task1.visual_types.length !== 6) throw new Error('Task 1 visual-type index incomplete.');
    const anchors = data.official_marking_sources?.find(x => x.id === 'IELTS_OFFICIAL_CANDIDATE_EXAMPLES');
    if (!anchors || anchors.whole_task_anchors !== 4 || anchors.criterion_gold_labels !== 0 || anchors.candidate_examples?.length !== 4) {
      throw new Error('Official whole-task benchmark metadata invalid.');
    }
    if (data.calibration_contract?.status !== 'reference-anchored-not-statistically-calibrated' || data.calibration_contract.criterion_level_gold_scripts !== 0) {
      throw new Error('Stage113 must not overstate statistical calibration.');
    }
    if (data.rights_policy?.publisher_payload_included !== false || data.rights_policy?.prompt_text_included !== false ||
        data.rights_policy?.charts_or_visuals_included !== false || data.rights_policy?.candidate_essays_included !== false ||
        data.rights_policy?.answer_keys_included !== false) throw new Error('Stage113 source payload policy failed.');
    const all = [...methods, ...ideas, ...task1];
    const ids = new Set();
    for (const row of all) {
      if (!row.id || ids.has(row.id)) throw new Error('Stage113 resource ID missing or duplicated.');
      ids.add(row.id);
      if (!Number.isInteger(row.pdf_page) || row.pdf_page < 1 || !Number.isInteger(row.printed_page) || row.printed_page < 1) {
        throw new Error(`Invalid PDF page locator for ${row.id}.`);
      }
      if (row.content_included !== false) throw new Error(`Publisher content must not be bundled: ${row.id}.`);
    }
    for (const row of methods.concat(ideas)) {
      if (row.file_name !== data.simon_task2.file_name || row.pdf_page > data.simon_task2.pdf_pages) throw new Error(`Simon locator outside source PDF: ${row.id}.`);
    }
    for (const row of task1) {
      if (row.file_name !== data.simon_task1.file_name || row.pdf_page > data.simon_task1.pdf_pages) throw new Error(`Task 1 locator outside source PDF: ${row.id}.`);
    }
    for (const row of anchors.candidate_examples) {
      if (!Number.isInteger(row.pdf_page) || row.pdf_page < 2 || row.pdf_page > 5) throw new Error(`Official sample locator invalid: ${row.id}.`);
    }
    const visualTotal = data.simon_task1.visual_types.reduce((sum, row) => sum + Number(row.example_count || 0), 0);
    if (visualTotal !== task1.length) throw new Error('Visual type subtotals do not match Task 1 example count.');
    return Object.freeze({
      ready: true, version: VERSION, simonMethods: methods.length, simonTask2Ideas: ideas.length,
      task1Examples: task1.length, visualTypes: data.simon_task1.visual_types.length,
      officialWholeTaskAnchors: anchors.whole_task_anchors, criterionGoldLabels: anchors.criterion_gold_labels,
      statisticalCalibration: false, sourcePayloadIncluded: false
    });
  }

  async function init() {
    if (initPromise) return initPromise;
    initPromise = (async () => {
      const response = await fetch(DATA_URL, { cache: 'no-cache', credentials: 'same-origin' });
      if (!response.ok) throw new Error(`Stage113 data HTTP ${response.status}.`);
      const data = await response.json();
      const info = validate(data);
      index = data;
      document.addEventListener('change', handleFileChange, true);
      document.addEventListener('click', handleOpenClick, true);
      global.addEventListener?.('pagehide', revokeUrls, { once: true });
      return info;
    })();
    try { return await initPromise; }
    catch (error) { initPromise = null; throw error; }
  }

  function getIndex() { return clone(index); }
  function getResource(id) {
    if (!index) return null;
    const rows = [...index.simon_task2.method_sections, ...index.simon_task2.idea_sections, ...index.simon_task1.examples];
    const officialRows = index.official_marking_sources.flatMap(row => [row, ...(row.candidate_examples || [])]);
    return clone(rows.find(row => row.id === id) || officialRows.find(row => row.id === id) || null);
  }
  function status(message, tone = 'info') {
    const node = $('#s113-status');
    if (node) { node.textContent = message; node.dataset.tone = tone; }
  }
  async function handleFileChange(event) {
    const input = event.target?.closest?.('[data-s113-file]');
    if (!input || !index) return;
    const key = input.dataset.s113File;
    const file = input.files?.[0];
    if (!file) { localFiles.delete(key); status('Fayl tanlanmadi.', 'info'); return; }
    const expected = {
      simonT2: index.simon_task2.file_name,
      simonT1: index.simon_task1.file_name,
      officialSamples: 'ielts-academic-writing-example-responses-to-parts-1-and-2-with-band-scores-and-examiner-comments.pdf'
    }[key];
    if (!expected || file.name.toLowerCase() !== expected.toLowerCase()) {
      localFiles.delete(key);
      status(`Fayl nomi mos emas. Kutilgani: ${expected || "tanlangan manba PDF’i"}. Fayl hech qayerga yuborilmadi.`, 'warning');
      return;
    }
    if (!(file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf'))) {
      localFiles.delete(key); status('Faqat PDF fayl tanlang.', 'warning'); return;
    }
    try {
      const header = new TextDecoder().decode(await file.slice(0, 8).arrayBuffer());
      if (!header.includes('%PDF-')) throw new Error('PDF header topilmadi.');
      localFiles.set(key, file);
      status(`${file.name} tekshirildi · ${(file.size / 1024 / 1024).toFixed(2)} MB · faqat shu qurilmada.`, 'success');
    } catch (error) {
      localFiles.delete(key); status(`PDF tekshirilmadi: ${error.message}`, 'warning');
    }
  }
  function openPage(fileKey, resource) {
    const file = localFiles.get(fileKey);
    if (!file) { status('Avval shu manbaga tegishli PDF’ni tanlang.', 'warning'); return false; }
    if (!resource || !Number.isInteger(resource.pdf_page) || resource.pdf_page < 1) {
      status('Manbaning PDF sahifasi topilmadi.', 'warning'); return false;
    }
    const url = global.URL.createObjectURL(file);
    objectUrls.push(url);
    const target = `${url}#page=${resource.pdf_page}`;
    const anchor = document.createElement('a');
    anchor.href = target; anchor.target = '_blank'; anchor.rel = 'noopener noreferrer';
    anchor.style.display = 'none'; document.body.appendChild(anchor); anchor.click(); anchor.remove();
    status(`Lokal PDF ochildi · PDF p.${resource.pdf_page} (bosma p.${resource.printed_page || '—'}). Upload qilinmadi.`, 'success');
    return true;
  }
  function handleOpenClick(event) {
    const button = event.target?.closest?.('[data-s113-open]');
    if (!button || !index) return;
    const kind = button.dataset.s113Open;
    const select = $(button.dataset.s113Select);
    const resource = getResource(select?.value || '');
    if (kind === 'simonT2') openPage('simonT2', resource);
    else if (kind === 'simonT1') openPage('simonT1', resource);
    else if (kind === 'officialSamples') openPage('officialSamples', resource);
  }
  function options(rows, selectedId) {
    return rows.map(row => `<option value="${esc(row.id)}" ${row.id === selectedId ? 'selected' : ''}>${esc(row.title)} · PDF p.${row.pdf_page}</option>`).join('');
  }
  function renderPanel() {
    if (!index) return '';
    const methods = index.simon_task2.method_sections;
    const ideas = index.simon_task2.idea_sections;
    const task1 = index.simon_task1.examples;
    const anchors = index.official_marking_sources.find(x => x.id === 'IELTS_OFFICIAL_CANDIDATE_EXAMPLES');
    return `<section class="s113-library s86-card" aria-labelledby="s113-title">
      <header class="s113-head"><div><span class="s86-kicker">STAGE 113 · WRITING REFERENCE & CALIBRATION</span><h3 id="s113-title">Manbali Writing kutubxonasi</h3><p>Kitobning o‘zidan sahifa ochiladi. Prompt, grafik, essay yoki javob kaliti ilovaga ko‘chirilmaydi.</p></div><span class="s113-status-pill">LOCAL PDF</span></header>
      <div class="s113-counts"><div><b>36</b><span>Simon · metodik bo‘lim</span></div><div><b>60</b><span>Simon · Task 2 idea/topic bo‘limi</span></div><div><b>22</b><span>Task 1 visual misoli</span></div><div><b>4</b><span>Official whole-task anchor</span></div></div>
      <div class="s113-grid">
        <article class="s113-resource"><div><b>Task 2 · Simon metodikasi</b><small>36 ta mundarija bo‘limi · PDF ${esc(index.simon_task2.file_name)}</small></div>
          <label>Metodik bo‘lim<select id="s113-method-select">${options(methods, methods[0]?.id)}</select></label>
          <label class="s113-file">O‘z PDF’ingni tanla<input type="file" accept="application/pdf,.pdf" data-s113-file="simonT2"><small>Fayl faqat qurilmada ochiladi; serverga yuklanmaydi.</small></label>
          <button type="button" data-s113-open="simonT2" data-s113-select="#s113-method-select">Metodik bo‘limni och</button>
        </article>
        <article class="s113-resource"><div><b>Task 2 · 60 ta idea/topic bo‘limi</b><small>Simon PDF’ining “Ideas for IELTS Writing Task 2” qismi · 60 locator</small></div>
          <label>Mavzu / bo‘lim<select id="s113-idea-select">${options(ideas, ideas[0]?.id)}</select></label>
          <label class="s113-file">Simon PDF’ni tanla<input type="file" accept="application/pdf,.pdf" data-s113-file="simonT2"><small>Yuqoridagi tanlov bilan bir fayl ishlatiladi.</small></label>
          <button type="button" data-s113-open="simonT2" data-s113-select="#s113-idea-select">Idea/topic bo‘limini och</button>
        </article>
        <article class="s113-resource"><div><b>Task 1 · Simon visual reference</b><small>22 ta misol · 6 visual turi · ${esc(index.simon_task1.file_name)}</small></div>
          <label>Visual tur / misol<select id="s113-task1-select">${options(task1, task1[0]?.id)}</select></label>
          <label class="s113-file">O‘z PDF’ingni tanla<input type="file" accept="application/pdf,.pdf" data-s113-file="simonT1"><small>Band 9 — fayl nomidagi collection label; alohida examiner verification taqdim etilmagan.</small></label>
          <button type="button" data-s113-open="simonT1" data-s113-select="#s113-task1-select">Task 1 misolini och</button>
        </article>
        <article class="s113-resource"><div><b>Official candidate benchmark</b><small>Task 1: Band 6/4 · Task 2: Band 5.5/7.5 · examiner izohlari</small></div>
          <label>Namuna<select id="s113-official-select">${options(anchors.candidate_examples, anchors.candidate_examples[0]?.id)}</select></label>
          <label class="s113-file">Rasmiy sample PDF’ni tanla<input type="file" accept="application/pdf,.pdf" data-s113-file="officialSamples"><small>To‘rt sample-ning whole-task band label sahifalari.</small></label>
          <button type="button" data-s113-open="officialSamples" data-s113-select="#s113-official-select">Official sample’ni och</button>
        </article>
      </div>
      <div class="s113-calibration"><b>Baholash kalibrlashi — shaffof holat</b><p><strong>4</strong> ta rasmiy whole-task anchor mavjud, lekin <strong>0</strong> ta criterion-level numerical gold label mavjud. Simon’dagi 60 ta bo‘lim essay bahosi emas. Shu sababli AI baholash <strong>statistik kalibrlangan emas</strong>; u descriptor’ga tayangan formative feedback beradi.</p><p>Task 1 collection’dagi “Band 9” nomi alohida examiner tasdig‘i degani emas. Author tavsiyasi kontekstli qo‘llanadi; u IELTS’ning majburiy qoidasi sifatida ko‘rsatilmaydi.</p></div>
      <div class="s113-official-links"><a href="${esc(index.official_marking_sources[0].url)}" target="_blank" rel="noopener noreferrer">Official Writing Band Descriptors ↗</a><a href="${esc(index.official_marking_sources[1].url)}" target="_blank" rel="noopener noreferrer">Writing Key Assessment Criteria ↗</a></div>
      <p class="s113-status" id="s113-status" role="status" aria-live="polite">PDF tanlang. Fayllar qurilmangizdan tashqariga yuborilmaydi.</p>
      <p class="s113-rights">Eslatma: RAR arxivini brauzer ochmaydi. PDF avval qurilmangizda saqlangan bo‘lishi kerak. Stage 113 faqat sahifani ochadi; publisher materialini app ZIP’iga nusxalamaydi.</p>
    </section>`;
  }
  function revokeUrls() { while (objectUrls.length) global.URL.revokeObjectURL(objectUrls.pop()); }
  function info() { return index ? validate(index) : { ready: false, version: VERSION }; }

  global.IELTSBoostStage113WritingCalibration = Object.freeze({
    version: VERSION, init, validate, info, getIndex, getResource, renderPanel
  });
})(window, document);
