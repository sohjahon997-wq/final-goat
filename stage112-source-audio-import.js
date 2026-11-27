/* IELTS Boost Stage 112 · Source-verified, local-only publisher-audio importer.
 * Metadata is shipped; publisher MP3/PDF bytes are selected by the learner and stay on-device.
 */
(function (global, document) {
  'use strict';
  const VERSION = '112.0.0-source-audio-import';
  const DATA_URL = './data/stage112-source-audio-map.json';
  let data = null, overlay = null, opened = false, busy = false;
  const $ = (s, r=document) => r.querySelector(s);
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const bytes = n => n >= 1048576 ? `${(n/1048576).toFixed(1)} MB` : `${Math.round(n/1024)} KB`;
  const baseName = p => String(p || '').split(/[\\/]/).pop();
  const packList = () => data?.packs || [];
  const getPack = id => packList().find(x => x.pack_id === String(id));
  const notify = message => {
    const node = $('#s112-status');
    if (node) node.textContent = message;
    const globalToast = $('#toast');
    if (globalToast) globalToast.textContent = message;
  };
  function validateData(d) {
    if (!d || d.stage !== 112 || d.schema_version !== '1.0.0' || d.release !== '112.0.0-source-audio-manifest') throw new Error('Stage 112 source audio manifest version mismatch.');
    const listening = d.packs.filter(x => x.kind === 'listening-test');
    const speaking = d.packs.filter(x => x.kind !== 'listening-test');
    if (listening.length !== 16 || listening.reduce((n,p)=>n+p.assets.length,0)!==64) throw new Error('Stage 112 listening test/audio mapping is incomplete.');
    if (speaking.length !== 8 || speaking.reduce((n,p)=>n+p.assets.length,0)!==16) throw new Error('Stage 112 Collins Speaking audio mapping is incomplete.');
    const ids = d.packs.flatMap(p=>p.assets.map(a=>a.audio_id));
    if (new Set(ids).size !== ids.length || ids.some(x=>!x)) throw new Error('Stage 112 audio IDs must be unique and non-empty.');
    for (const pack of listening) {
      if (pack.assets.length !== 4 || pack.assets.some((a,i)=>a.section_number !== i+1 || !a.sha256 || !a.file_name || !Number.isFinite(a.file_size_bytes))) throw new Error(`Invalid Listening test pack: ${pack.pack_id}`);
    }
    for (const pack of speaking) {
      if (!pack.assets.length || pack.assets.some(a=>!a.file_name || !Number.isFinite(a.file_size_bytes))) throw new Error(`Invalid Speaking pack: ${pack.pack_id}`);
    }
    if (d.weekly_rotation?.length !== 12 || d.archives?.length !== 3) throw new Error('Stage 112 source coverage map incomplete.');
    return true;
  }
  async function sha256(file) {
    if (!global.crypto?.subtle?.digest) throw new Error('SHA-256 tekshiruvi uchun HTTPS yoki secure browser origin kerak.');
    const digest = await global.crypto.subtle.digest('SHA-256', await file.arrayBuffer());
    return Array.from(new Uint8Array(digest), x=>x.toString(16).padStart(2,'0')).join('');
  }
  async function validateSelection(pack, fileList) {
    const files = Array.from(fileList || []);
    if (!pack) throw new Error('Audio pack tanlanmagan.');
    if (files.length !== pack.assets.length) throw new Error(`${pack.title}: ${pack.assets.length} ta MP3 kerak; hozir ${files.length} ta tanlangan.`);
    const byName = new Map();
    for (const file of files) {
      const name = baseName(file.name).toLowerCase();
      if (byName.has(name)) throw new Error(`Bir xil nomdagi fayl ikki marta tanlangan: ${file.name}`);
      byName.set(name, file);
    }
    const matched = [];
    for (const asset of pack.assets) {
      const key = baseName(asset.file_name).toLowerCase(), file = byName.get(key);
      if (!file) throw new Error(`Fayl topilmadi: ${asset.file_name}`);
      if (file.size !== asset.file_size_bytes) throw new Error(`${asset.file_name}: hajm mos emas. Kutilgan ${asset.file_size_bytes} B, tanlangan ${file.size} B.`);
      if (!/\.mp3$/i.test(file.name)) throw new Error(`${asset.file_name}: MP3 format talab qilinadi.`);
      if (asset.sha256) {
        const actual = await sha256(file);
        if (actual !== asset.sha256) throw new Error(`${asset.file_name}: SHA-256 mos kelmadi. Fayl buzilgan, o‘zgargan yoki boshqa manbadan.`);
      }
      matched.push({asset,file});
    }
    return matched;
  }
  function packDescription(pack) {
    const total = pack.assets.reduce((n,a)=>n+a.file_size_bytes,0);
    const page = pack.question_pdf_pages ? `PDF pages ${pack.question_pdf_pages}` : 'PDF locator kitobdan ochiladi';
    const verify = pack.assets.every(x=>x.sha256) ? 'member name + exact size + SHA-256' : 'member name + exact size (individual SHA-256 not registered)';
    return `<div class="s112-pack-meta"><b>${pack.assets.length} audio file${pack.assets.length===1?'':'s'} · ${bytes(total)}</b><span>${esc(page)}</span><span>Integrity: ${esc(verify)}</span><span>Source: ${esc(pack.source_title)}</span></div>`;
  }
  function render() {
    if (!overlay || !data) return;
    const packs = packList();
    const selected = getPack($('[data-s112-pack]',overlay)?.value) || packs[0];
    overlay.innerHTML = `<section class="s112-dialog" role="dialog" aria-modal="true" aria-labelledby="s112-title">
      <header class="s112-head"><div><span class="s112-kicker">IELTS BOOST · STAGE 112</span><h2 id="s112-title">Original source audio importer</h2><p>PDF va MP3 fayllari qurilmangda qoladi. GitHub yoki serverga jo‘natilmaydi.</p></div><button type="button" class="s112-close" data-s112-close aria-label="Close">×</button></header>
      <div class="s112-content">
        <div class="s112-callout"><b>Importdan oldin:</b> RAR/ZIP arxivini telefon yoki kompyuteringda extract qil. Bu yerda faqat tanlangan MP3 fayllar lokal IndexedDB’ga import qilinadi. Publisher savollari, transcript va answer key import qilinmaydi.</div>
        <form data-s112-form>
          <label class="s112-label">Source pack<select class="s112-input" data-s112-pack>${packs.map(p=>`<option value="${esc(p.pack_id)}" ${p.pack_id===selected.pack_id?'selected':''}>${esc(p.title)} · ${p.assets.length} file(s)</option>`).join('')}</select></label>
          <div data-s112-pack-description>${packDescription(selected)}</div>
          <label class="s112-label">Extract qilingan MP3 fayllarni tanlang <input class="s112-input" type="file" accept=".mp3,audio/mpeg" multiple data-s112-files required></label>
          <p class="s112-muted">Fayl nomlari va hajmlari aynan tekshiriladi. Listening tracklar uchun SHA-256 ham tekshiriladi. Speaking arxividagi audio uchun individual SHA-256 ro‘yxatda bo‘lmagani sababli faqat nom+hajm mosligi tasdiqlanadi.</p>
          <label class="s112-rights"><input type="checkbox" data-s112-rights> Men bu audio fayllarning shaxsiy, qonuniy nusxasidan foydalanayotganimni tasdiqlayman. Import faqat o‘z qurilmamda shaxsiy o‘quv uchun; public ZIP/GitHub orqali qayta tarqatmayman.</label>
          <button class="s112-primary" type="submit" ${busy?'disabled':''}>${busy?'Importing…':'Verify & import selected pack'}</button>
        </form>
        <div class="s112-note"><b>Audio provenance:</b> member/hash verification is not acoustic verification. First attempt after import: listen to the beginning and end, then compare the recording to the source audioscript. No official IELTS band is inferred.</div>
        <p class="s112-status" id="s112-status" role="status" aria-live="polite">${esc(statusText(selected))}</p>
        <div class="s112-actions"><button type="button" data-s112-open-hub>Open Listening Hub</button><button type="button" data-s112-close>Close</button></div>
      </div>
    </section>`;
    $('[data-s112-pack]',overlay)?.addEventListener('change',()=>{const pack=getPack($('[data-s112-pack]',overlay).value);$('[data-s112-pack-description]',overlay).innerHTML=packDescription(pack);$('[data-s112-files]',overlay).value='';notify(statusText(pack));});
    $('[data-s112-files]',overlay)?.addEventListener('change',e=>{const files=Array.from(e.target.files||[]);notify(files.length?`${files.length} file tanlandi: ${files.map(x=>x.name).join(', ')}`:'Fayllar tanlanmagan.');});
    $('[data-s112-form]',overlay)?.addEventListener('submit',event=>{event.preventDefault();importSelectedPack().catch(e=>{busy=false;notify(e.message||'Import amalga oshmadi.');});});
    overlay.querySelectorAll('[data-s112-close]').forEach(b=>b.addEventListener('click',close));
    $('[data-s112-open-hub]',overlay)?.addEventListener('click',()=>global.IELTSBoostStage60?.open?.());
  }
  function statusText(pack) {
    if (!pack) return 'Pack topilmadi.';
    const imported = pack.assets.filter(a=>global.IELTSBoostStage60?.isSourceAudioImported?.(a.audio_id)).length;
    return imported ? `${imported}/${pack.assets.length} audio avval import qilingan. Takroriy import bloklanadi.` : 'Fayl tanlanmagan. Audio hali qurilmaga import qilinmagan.';
  }
  async function importSelectedPack() {
    if (busy) return;
    const pack = getPack($('[data-s112-pack]',overlay)?.value);
    if (!$('[data-s112-rights]',overlay)?.checked) throw new Error('Shaxsiy foydalanish va qayta tarqatmaslik tasdiqlanishi kerak.');
    const selected = await validateSelection(pack,$('[data-s112-files]',overlay)?.files);
    const stage60=global.IELTSBoostStage60;
    if (!stage60?.checkSourceAudioBatch || !stage60?.importSourceAudio) throw new Error('Stage 60 local audio storage API yuklanmagan.');
    const already=selected.filter(x=>stage60.isSourceAudioImported?.(x.asset.audio_id));
    if (already.length) throw new Error(`Takroriy import bloklandi: ${already.map(x=>x.asset.file_name).join(', ')}`);
    await stage60.checkSourceAudioBatch(selected.map(x=>x.file));
    busy=true;render();
    const imported=[];
    try {
      for (const {asset,file} of selected) {
        const packIsListening=pack.kind==='listening-test';
        const descriptor={
          audioId:asset.audio_id,title:`${pack.title} · ${packIsListening?`Section ${asset.section_number}`:asset.task_type||asset.taskType||'Speaking audio'}`,
          sourceId:pack.source_id,sourceName:pack.source_title,sourceType:pack.kind,
          testNumber:pack.test_number,sectionNumber:asset.section_number||null,
          questionRange:asset.question_range||null,archiveMember:asset.archive_member,
          archiveName:data.archives.find(x=>x.resource_id===pack.resource_id)?.audio_archive?.filename||'',
          sourcePdf:pack.pdf_filename,questionPdfPages:pack.question_pdf_pages,
          audioScriptPdfPages:pack.audio_script_pdf_pages,
          audioRuntimeSeconds:asset.duration_seconds||null,
          audioIntegrity:asset.sha256?'sha256+size+filename':'size+filename',
          mappingStatus:asset.mapping_status||'stage112-manifest-matched',
          audioContentVerification:asset.audio_content_verification||'not_acoustically_verified',
          isModelAnswer:pack.kind==='speaking-model-answer',
          part:asset.part||asset.section_number||'0',
          taskType:asset.task_type||asset.taskType||(packIsListening?`IELTS Listening · Section ${asset.section_number}`:'IELTS Speaking audio reference')
        };
        const result=await stage60.importSourceAudio(file,descriptor,true);
        imported.push(result);
        notify(`Imported ${imported.length}/${selected.length}: ${file.name}`);
      }
      busy=false;render();
      notify(`${pack.title}: ${imported.length}/${selected.length} audio fayl lokal kutubxonaga saqlandi. Transcript va answer key import qilinmadi.`);
      stage60.openImportedItem?.(imported[0].id).catch(()=>{});
    } catch (error) {
      busy=false;render();
      const prefix=imported.length?`${imported.length}/${selected.length} fayl saqlandi. Qolganlarini keyin import qiling. `:'';
      throw new Error(prefix+(error.message||'Import failed.'));
    }
  }
  function open() {
    if (!data) { notify('Stage 112 audio manifest tayyor emas. Sahifani yangilang.'); return; }
    if (!overlay) { overlay=document.createElement('div');overlay.id='s112-overlay';overlay.className='s112-overlay';document.body.appendChild(overlay);overlay.addEventListener('click',e=>{if(e.target===overlay)close();}); }
    opened=true;overlay.hidden=false;render();$('[data-s112-pack]',overlay)?.focus();
  }
  function close() { opened=false;if(overlay)overlay.hidden=true; }
  async function init() {
    if (data) return {ready:true,listeningPacks:16,listeningSections:64,speakingPacks:8,speakingPromptCount:12,speakingModelAnswers:4};
    const response=await fetch(DATA_URL,{cache:'no-cache',credentials:'same-origin'});
    if(!response.ok)throw new Error(`Stage 112 source audio manifest HTTP ${response.status}`);
    const next=await response.json();validateData(next);data=next;
    return {ready:true,listeningPacks:16,listeningSections:64,speakingPacks:8,speakingPromptCount:12,speakingModelAnswers:4,metadataOnly:true,localOnly:true,acousticVerification:'not_completed'};
  }
  global.IELTSBoostStage112SourceAudio=Object.freeze({version:VERSION,init,open,close,validateData,validateSelection,getData:()=>data,getPack,profile:()=>global.IELTSBoostStage60?.getSourceAudioStatus?.()||{count:0,items:[]}});
})(window,document);
