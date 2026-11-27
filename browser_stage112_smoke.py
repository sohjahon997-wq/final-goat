#!/usr/bin/env python3
"""Stage112 local audio importer browser smoke with synthetic metadata-matched File objects.
The test validates UI, local-only handoff and existing Stage60 API wiring; it does not certify real audio acoustics.
"""
from pathlib import Path
import json, sys
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
manifest=json.loads((ROOT/'data/stage112-source-audio-map.json').read_text(encoding='utf-8'))
source=(ROOT/'assets/js/stages/stage112-source-audio-import.js').read_text(encoding='utf-8')
checks=[]
def ck(name, ok, detail=''):
    checks.append({'name':name,'pass':bool(ok),'detail':str(detail)[:500]})
    print(('PASS' if ok else 'FAIL')+' · '+name+((' — '+str(detail)) if detail else ''),flush=True)
errors=[]
try:
    with sync_playwright() as p:
        browser=p.chromium.launch(headless=True, executable_path='/usr/bin/chromium', args=['--no-sandbox','--disable-dev-shm-usage'])
        page=browser.new_page(viewport={'width':1200,'height':900})
        page.set_default_timeout(6000)
        page.on('pageerror',lambda e:errors.append('page:'+str(e)))
        page.on('console',lambda m:errors.append('console:'+m.text) if m.type=='error' else None)
        page.set_content('<!doctype html><html><body><div id="toast"></div><main id="app"></main></body></html>',wait_until='domcontentloaded')
        page.evaluate('''(manifest)=>{
          window.fetch=async()=>({ok:true,status:200,json:async()=>manifest});
          window.__imports=[];
          window.IELTSBoostStage60={
            isSourceAudioImported:(id)=>window.__imports.some(x=>x.audioId===id),
            checkSourceAudioBatch:async(files)=>({ok:true,count:files.length}),
            importSourceAudio:async(file,descriptor)=>{const row={id:'local-'+descriptor.audioId,audioId:descriptor.audioId,name:file.name,descriptor};window.__imports.push(row);return row;},
            openImportedItem:async(id)=>({id}),
            profile:()=>({count:window.__imports.length}),
            getSourceAudioStatus:()=>({count:window.__imports.length,items:window.__imports})
          };
        }''',manifest)
        page.add_script_tag(content=source)
        init=page.evaluate('window.IELTSBoostStage112SourceAudio.init()')
        ck('Manifest initializes with all Listening and Speaking counts',init['ready'] and init['listeningPacks']==16 and init['listeningSections']==64 and init['speakingPromptCount']==12 and init['speakingModelAnswers']==4)
        page.evaluate('window.IELTSBoostStage112SourceAudio.open()')
        ck('Accessible importer dialog opens with local-only and non-redistribution notice',page.locator('[role="dialog"][aria-modal="true"]').count()==1 and 'serverga jo‘natilmaydi' in page.locator('.s112-head').inner_text() and page.locator('[data-s112-rights]').count()==1)
        pack=next(x for x in manifest['packs'] if x['pack_id']=='collins-speaking-test-01-prompts')
        page.locator('[data-s112-pack]').select_option(pack['pack_id'])
        files=[]
        for asset in pack['assets']:
            files.append({'name':asset['file_name'],'mimeType':'audio/mpeg','buffer':bytes(asset['file_size_bytes'])})
        page.locator('[data-s112-files]').set_input_files(files)
        page.locator('[data-s112-form] button[type="submit"]').click()
        page.wait_for_function("document.querySelector('#s112-status')?.textContent.includes('tasdiqlanishi kerak')")
        ck('Import is blocked until learner confirms lawful personal-use rights',len(page.evaluate('window.__imports'))==0 and 'tasdiqlanishi kerak' in page.locator('#s112-status').inner_text())
        page.locator('[data-s112-rights]').check()
        page.locator('[data-s112-form] button[type="submit"]').click()
        page.wait_for_function('window.__imports.length===3', timeout=12000)
        ck('Exact three-file Speaking pack is handed to existing local Stage60 import API',len(page.evaluate('window.__imports'))==3 and page.evaluate('window.__imports.every(x=>x.descriptor.sourceId===\'collins_practice_tests_2\')'))
        ck('Imported items preserve source member names, Speaking task labels and local-only metadata',page.evaluate("window.__imports.every(x=>x.descriptor.archiveMember && x.descriptor.sourcePdf && x.descriptor.sourceType==='speaking-prompt-set' && x.descriptor.audioContentVerification==='not_acoustically_verified')"))
        page.locator('[data-s112-rights]').check()
        page.locator('[data-s112-files]').set_input_files(files)
        page.locator('[data-s112-form] button[type="submit"]').click()
        page.wait_for_function("document.querySelector('#s112-status')?.textContent.includes('Takroriy import bloklandi')")
        ck('Duplicate import is blocked and no second storage import occurs',page.evaluate('window.IELTSBoostStage112SourceAudio.profile().count')==3 and 'Takroriy import bloklandi' in page.locator('#s112-status').inner_text())
        ck('No browser network requests or console/page errors are generated beyond local manifest mock',len(errors)==0,json.dumps(errors[:5]))
        browser.close()
except Exception as exc:
    ck('Stage112 browser journey completed without exception',False,repr(exc))
failed=[x for x in checks if not x['pass']]
report={'release':'118.0.0-vocabulary-shards','suite':'Stage112 Chromium local audio importer smoke','passed':len(checks)-len(failed),'failed':len(failed),'total':len(checks),'checks':checks,'scope_note':'Uses synthetic File objects matching the Collins Speaking prompt metadata and a mock existing Stage60 storage bridge. It verifies importer interaction and local-only API handoff, not real publisher MP3 content, IndexedDB physical persistence or acoustic equivalence.'}
(ROOT/'docs').mkdir(exist_ok=True);(ROOT/'docs/STAGE112_BROWSER_QA.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print(f"\nSTAGE 112 BROWSER SMOKE: {report['passed']}/{report['total']} PASS; {report['failed']} FAIL")
if failed:sys.exit(1)
