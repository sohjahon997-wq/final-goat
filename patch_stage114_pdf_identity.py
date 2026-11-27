from pathlib import Path
import json, re
root=Path(__file__).resolve().parent
curr_path=root/'data/stage64-curriculum.json'
curr=json.loads(curr_path.read_text(encoding='utf-8'))
files={
 'USER_61_ARTICLES': {
  'file_name':'61_Articles_for_IELTS.pdf',
  'bytes':2488675,
  'sha256':'67caf4adbc63db49f0581c56028cab24ea6b127f23068df62acae09fc76a43bc',
  'verification':'Exact SHA-256 and byte-size match of the uploaded source PDF; file remains user-local.'
 },
 'USER_NATIONAL_GEOGRAPHIC_JAN_2026': {
  'file_name':'National Geographic UK_Jan 2026.pdf',
  'bytes':58555214,
  'sha256':'91ba52e544ea4d20cb6f3b7f1a29c2ffbd11bad5c6b0436384252c8a1fba8972',
  'verification':'Exact SHA-256 and byte-size match of the uploaded source PDF; file remains user-local.'
 }
}
policy=curr.setdefault('reading_source_policy',{})
policy['source_file_identity']={
 'algorithm':'SHA-256',
 'verification_mode':'Browser WebCrypto over the user-selected local PDF; exact byte size and SHA-256 must match the source file used for the page map.',
 'secure_context_required':True,
 'no_upload':True,
 'sources':files,
 'mismatch_policy':'Do not mark source as verified or allow Reading completion when file identity does not match. Filenames may differ if exact bytes match.'
}
curr_path.write_text(json.dumps(curr,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')

js_path=root/'assets/js/stages/stage65-reading-studio.js'
s=js_path.read_text(encoding='utf-8')
s=s.replace("const CURRICULUM = DATA?.stage64Curriculum?.days || [];", "const CURRICULUM = DATA?.stage64Curriculum?.days || [];\n  const SOURCE_FILES = DATA?.stage64Curriculum?.reading_source_policy?.source_file_identity?.sources || {};")
s=s.replace("  let activePdfPage = null;", "  let activePdfPage = null;\n  let activePdfVerified = false;\n  let activePdfSourceId = null;\n  let activePdfSha256 = null;\n  let activePdfBytes = null;")
s=s.replace('data-s65-source-file data-pdf-page="${pdfPage}"', 'data-s65-source-file data-s65-source-id="${esc(rd?.source_id||\'USER_61_ARTICLES\')}" data-pdf-page="${pdfPage}"')
s=s.replace('data-s65-source-file data-pdf-page="${Number(reading.pdf_pages?.[0]||1)}"', 'data-s65-source-file data-s65-source-id="${esc(reading.source_id||\'USER_NATIONAL_GEOGRAPHIC_JAN_2026\')}" data-pdf-page="${Number(reading.pdf_pages?.[0]||1)}"')
s=s.replace('data-s65-panel data-s65-type="article"', 'data-s65-panel data-s65-type="article" data-s65-source-id="${esc(rd.source_id||\'USER_61_ARTICLES\')}"')
s=s.replace('data-s65-panel data-s65-type="national-geographic"', 'data-s65-panel data-s65-type="national-geographic" data-s65-source-id="${esc(reading.source_id||\'USER_NATIONAL_GEOGRAPHIC_JAN_2026\')}"')
old="""  function validateLocalPdfForDay(dayNumber,pdfState){const n=Number(dayNumber),rd=CURRICULUM[n-1]?.reading||{},article=articleForDay(n),expectedType=article?'article':'national-geographic';return !!pdfState?.selected&&pdfState.type===expectedType&&Number(pdfState.day)===n&&allowedPdfPagesForDay(n).includes(Number(pdfState.page));}
  function localPdfReadyForDay(dayNumber=getDay()){return validateLocalPdfForDay(dayNumber,{...(getPdfState()||{}),selected:!!pdfObjectUrl});}
  function openPdfPage(page,expectedType){const panel=document.querySelector('#app [data-s65-panel]');if(!pdfObjectUrl||!panel||!panel.querySelector('[data-s65-pdf-preview]')||(expectedType&&activePdfType!==expectedType)||panel.dataset.s65Type!==activePdfType)return false;const target=Math.floor(Number(page)||0),dayNumber=getDay();if(!allowedPdfPagesForDay(dayNumber).includes(target))return false;const frame=panel.querySelector('[data-s65-pdf-preview]');frame.src=`${pdfObjectUrl}#page=${target}`;frame.hidden=false;activePdfDay=dayNumber;activePdfPage=target;const status=panel.querySelector('[data-s65-pdf-status]');if(status)status.textContent=`Local PDF preview · ${activePdfName} · page ${target}. File remains on this device.`;frame.scrollIntoView?.({behavior:'smooth',block:'nearest'});return true;}
"""
new="""  function sourceIdentityForDay(dayNumber){const rd=CURRICULUM[Number(dayNumber)-1]?.reading||{};return SOURCE_FILES[rd.source_id]||null;}
  function validateLocalPdfForDay(dayNumber,pdfState){const n=Number(dayNumber),rd=CURRICULUM[n-1]?.reading||{},article=articleForDay(n),expectedType=article?'article':'national-geographic',identity=sourceIdentityForDay(n);return !!identity&&!!pdfState?.selected&&pdfState.verified===true&&pdfState.type===expectedType&&Number(pdfState.day)===n&&pdfState.sourceId===rd.source_id&&Number(pdfState.bytes)===Number(identity.bytes)&&String(pdfState.sha256||'').toLowerCase()===String(identity.sha256).toLowerCase()&&allowedPdfPagesForDay(n).includes(Number(pdfState.page));}
  function localPdfReadyForDay(dayNumber=getDay()){return validateLocalPdfForDay(dayNumber,{...(getPdfState()||{}),selected:!!pdfObjectUrl});}
  function clearActivePdf(){if(pdfObjectUrl&&typeof URL!=='undefined')URL.revokeObjectURL(pdfObjectUrl);pdfObjectUrl=null;activePdfType=null;activePdfName='';activePdfDay=null;activePdfPage=null;activePdfVerified=false;activePdfSourceId=null;activePdfSha256=null;activePdfBytes=null;}
  async function verifySourcePdf(file,sourceId){const identity=SOURCE_FILES[sourceId];if(!identity)throw new Error('Ushbu PDF uchun tasdiqlangan manba fingerprint’i topilmadi.');if(Number(file.size)!==Number(identity.bytes))throw new Error(`Fayl hajmi mos emas: ${file.size} bytes; kutilgani ${identity.bytes} bytes.`);if(!global.isSecureContext||!global.crypto?.subtle?.digest)throw new Error('Aniq PDF SHA-256 tekshiruvi uchun GitHub Pages HTTPS kabi secure context kerak. Bu holatda source completion tasdiqlanmaydi.');if(typeof file.arrayBuffer!=='function')throw new Error('Brauzer lokal PDF bytes’ini tekshira olmadi.');const buffer=await file.arrayBuffer();const digest=await global.crypto.subtle.digest('SHA-256',buffer);const actual=Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,'0')).join('');if(actual!==identity.sha256)throw new Error('PDF SHA-256 mos kelmadi. Bu boshqa nashr/nusxa yoki o‘zgartirilgan fayl. Tayinlangan aynan shu manba PDF’ini tanla.');return {identity,sha256:actual,bytes:file.size};}
  function openPdfPage(page,expectedType){const panel=document.querySelector('#app [data-s65-panel]');if(!pdfObjectUrl||!activePdfVerified||!panel||!panel.querySelector('[data-s65-pdf-preview]')||(expectedType&&activePdfType!==expectedType)||panel.dataset.s65Type!==activePdfType||panel.dataset.s65SourceId!==activePdfSourceId)return false;const target=Math.floor(Number(page)||0),dayNumber=getDay();if(!allowedPdfPagesForDay(dayNumber).includes(target))return false;const frame=panel.querySelector('[data-s65-pdf-preview]');frame.src=`${pdfObjectUrl}#page=${target}`;frame.hidden=false;activePdfDay=dayNumber;activePdfPage=target;const status=panel.querySelector('[data-s65-pdf-status]');if(status)status.textContent=`Verified local PDF · ${activePdfName} · page ${target} · SHA-256 matched. File remains on this device.`;frame.scrollIntoView?.({behavior:'smooth',block:'nearest'});return true;}
"""
assert old in s, 'validator block not found'
s=s.replace(old,new)
old="""  function onChange(event){const node=event.target;if(node.matches?.('[data-s65-field],[data-s65-paragraph],[data-s65-word-term],[data-s65-word-meaning],[data-s65-word-example],[data-s65-extra-word],[data-s65-extra-page],[data-s65-srs]')){const panel=node.closest?.('[data-s65-panel]');if(panel)persistSnapshot(getDay(),panel);return;}if(node.matches?.('[data-s65-source-file]')){
      const panel=node.closest('[data-s65-panel]');const file=node.files?.[0];const status=panel?.querySelector('[data-s65-pdf-status]');const frame=panel?.querySelector('[data-s65-pdf-preview]');
      if(!file)return;if(file.type!=='application/pdf'&&!/\\.pdf$/i.test(file.name)){if(status)status.textContent='Please select a PDF file.';node.value='';return;}
      if(typeof URL==='undefined'||!URL.createObjectURL){if(status)status.textContent='This browser cannot preview local PDFs. Open the same PDF page in your own viewer.';return;}
      if(pdfObjectUrl){URL.revokeObjectURL(pdfObjectUrl);pdfObjectUrl=null;}pdfObjectUrl=URL.createObjectURL(file);activePdfType=panel?.dataset.s65Type||null;activePdfName=file.name;activePdfDay=getDay();const page=Math.max(1,Number(node.dataset.pdfPage)||1);activePdfPage=page;if(frame){frame.src=`${pdfObjectUrl}#page=${page}`;frame.hidden=false;}if(status)status.textContent=`Local PDF preview · ${file.name} · page ${page}. The file stays on this device and is not included in backups.`;global.dispatchEvent(new CustomEvent('ielts-boost:source-pdf-selected',{detail:{type:activePdfType,name:activePdfName,page,day:activePdfDay}}));
    }}
"""
new="""  async function onChange(event){const node=event.target;if(node.matches?.('[data-s65-field],[data-s65-paragraph],[data-s65-word-term],[data-s65-word-meaning],[data-s65-word-example],[data-s65-extra-word],[data-s65-extra-page],[data-s65-srs]')){const panel=node.closest?.('[data-s65-panel]');if(panel)persistSnapshot(getDay(),panel);return;}if(node.matches?.('[data-s65-source-file]')){
      const panel=node.closest('[data-s65-panel]');const file=node.files?.[0];const status=panel?.querySelector('[data-s65-pdf-status]');const frame=panel?.querySelector('[data-s65-pdf-preview]');
      clearActivePdf();if(frame){frame.removeAttribute('src');frame.hidden=true;}if(!file)return;if(file.type!=='application/pdf'&&!/\\.pdf$/i.test(file.name)){if(status)status.textContent='PDF fayl tanla.';node.value='';return;}
      const sourceId=node.dataset.s65SourceId||panel?.dataset.s65SourceId||'';const identity=SOURCE_FILES[sourceId];if(!identity){if(status)status.textContent='Bu kun uchun source fingerprint topilmadi. Save bloklandi.';node.value='';return;}
      if(typeof URL==='undefined'||!URL.createObjectURL){if(status)status.textContent='Bu brauzer PDF preview’ni qo‘llamaydi. Source identity baribir tasdiqlanishi kerak.';return;}
      if(status)status.textContent=`Local-only source check · ${file.name} · ${(file.size/1048576).toFixed(1)} MB. Exact SHA-256 tekshirilmoqda; upload qilinmaydi.`;
      try{const verified=await verifySourcePdf(file,sourceId);if(!panel?.isConnected&&panel?.isConnected!==undefined)throw new Error('Reading panel o‘zgardi; PDF’ni qayta tanla.');pdfObjectUrl=URL.createObjectURL(file);activePdfType=panel?.dataset.s65Type||null;activePdfName=file.name;activePdfDay=getDay();activePdfPage=Math.max(1,Number(node.dataset.pdfPage)||1);activePdfVerified=true;activePdfSourceId=sourceId;activePdfSha256=verified.sha256;activePdfBytes=verified.bytes;if(frame){frame.src=`${pdfObjectUrl}#page=${activePdfPage}`;frame.hidden=false;}if(status)status.textContent=`Verified source PDF · ${file.name} · ${verified.bytes} bytes · SHA-256 matched. File stays on this device.`;global.dispatchEvent(new CustomEvent('ielts-boost:source-pdf-selected',{detail:{type:activePdfType,name:activePdfName,page:activePdfPage,day:activePdfDay,sourceId:activePdfSourceId,verified:true,sha256:activePdfSha256,bytes:activePdfBytes}}));}
      catch(error){clearActivePdf();if(status)status.textContent=`Source PDF verification failed · ${error.message}`;node.value='';}
    }}
"""
assert old in s, 'onChange block not found'
s=s.replace(old,new)
s=s.replace("function getPdfState(){return pdfObjectUrl?Object.freeze({type:activePdfType,name:activePdfName,day:activePdfDay,page:activePdfPage}):null;}", "function getPdfState(){return pdfObjectUrl?Object.freeze({type:activePdfType,name:activePdfName,day:activePdfDay,page:activePdfPage,selected:true,verified:activePdfVerified,sourceId:activePdfSourceId,sha256:activePdfSha256,bytes:activePdfBytes}):null;}")
s=s.replace("activePdfType=null;activePdfName='';activePdfDay=null;activePdfPage=null;", "activePdfType=null;activePdfName='';activePdfDay=null;activePdfPage=null;activePdfVerified=false;activePdfSourceId=null;activePdfSha256=null;activePdfBytes=null;")
s=s.replace("allowedPdfPagesForDay,validateLocalPdfForDay,localPdfReadyForDay,openPdfPage", "allowedPdfPagesForDay,sourceIdentityForDay,verifySourcePdf,validateLocalPdfForDay,localPdfReadyForDay,openPdfPage")
js_path.write_text(s,encoding='utf-8')
print('Patched canonical reading source file identity and local SHA-256 verification.')
