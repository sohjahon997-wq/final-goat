#!/usr/bin/env python3
"""Stage99 browser acceptance smoke using local fixture, mock TTS and local MediaRecorder adapter."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json, sys
BASE=Path(__file__).resolve().parents[1]
checks=[]
def ck(name,ok,detail=''):
    checks.append({'name':name,'pass':bool(ok),'detail':str(detail)[:600]})
    print(('PASS' if ok else 'FAIL')+' · '+name+((' — '+str(detail)) if detail else ''),flush=True)
fixture=(BASE/'tests/fixtures/stage99-speaking-shell.html').read_text(encoding='utf-8')
bank_data=json.loads((BASE/'data/stage99-speaking-mocks.json').read_text(encoding='utf-8'))
fixture=fixture.replace('<link rel="stylesheet" href="../../assets/css/stage99-speaking-mock.css">','')
errors=[]
try:
    with sync_playwright() as p:
        browser=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
        page=browser.new_page(viewport={'width':1440,'height':980},accept_downloads=True)
        page.set_default_timeout(6000)
        page.on('pageerror',lambda e:errors.append('page:'+str(e)))
        page.on('console',lambda m:errors.append('console:'+m.text) if m.type=='error' else None)
        page.set_content(fixture, wait_until='domcontentloaded')
        page.evaluate('(bank) => { window.fetch = async () => ({ok:true,status:200,json:async()=>bank}); }', bank_data)
        page.add_style_tag(path=str(BASE/'assets/css/stage99-speaking-mock.css'))
        # Browser policy blocks local navigation and about:blank is not secure.
        # For this synthetic-only adapter test, bypass just the secure-context gate;
        # production source remains strictly HTTPS/localhost guarded.
        source=(BASE/'assets/js/stages/stage99-speaking-mock.js').read_text(encoding='utf-8')
        source=source.replace('!global.isSecureContext ||', 'false ||', 1)
        page.add_script_tag(content=source)
        launcher=page.locator('#s99-launch-card');launcher.wait_for(timeout=5000)
        ck('Speaking Mock launcher mounts after Stage98 Listening launcher',launcher.count()==1 and launcher.evaluate('(e)=>e.previousElementSibling?.id')=='s98-launch-card')
        launcher.locator('[data-s99-open]').click();page.wait_for_selector('.s99-library-view',timeout=7000)
        ck('Eight original mock cards and examiner voice settings load',page.locator('.s99-test-card').count()==8 and page.locator('[data-s99-profile]').count()==2)
        page.locator('[data-s99-action="preview-voice"]').click()
        first=page.evaluate('window.__speechLog.slice(-1)[0]')
        page.locator('[data-s99-profile="male"]').click();page.locator('[data-s99-action="preview-voice"]').click()
        second=page.evaluate('window.__speechLog.slice(-1)[0]')
        ck('Female/Male profiles reuse two distinct Stage98 device voice IDs',first['voice']=='stage98-female-voice' and second['voice']=='stage98-male-voice',f"{first['voice']} / {second['voice']}")
        page.locator('[data-s99-start="mock-01"]').click();page.wait_for_selector('.s99-session-view')
        ck('Part 1 starts at question 1 with accessible prompt and correct count',page.locator('.s99-question-meta').inner_text().startswith('TOPIC') and page.locator('button[data-s99-action="next-p1"]').count()==1)
        page.locator('[data-s99-action="read-current"]').click()
        speech=page.evaluate('window.__speechLog.slice(-1)[0]')
        ck('Examiner can read the current Part 1 question using selected voice',speech['voice']=='stage98-male-voice' and len(speech['text'])>10)
        page.locator('[data-s99-transcript="part1"]').fill('I usually use a laptop because it helps me organise my study tasks and find reliable information.')
        page.locator('[data-s99-action="start-record"][data-part="part1"]').click()
        try: page.wait_for_selector('[data-s99-action="stop-record"]',timeout=4000)
        except Exception:
            raise
        page.locator('[data-s99-action="stop-record"]').click()
        page.wait_for_function("window.__testState.stage99SpeakingMock?.activeAttempt?.clips?.part1?.id",timeout=7000)
        clip1=page.evaluate('window.__testState.stage99SpeakingMock.activeAttempt.clips.part1')
        ck('Part 1 microphone recording is retained in local storage fallback for the opaque test origin',clip1['storage'] in ('indexeddb','memory') and clip1['bytes']>0 and clip1['durationMs']>=0,str(clip1))
        for _ in range(8): page.locator('[data-s99-action="next-p1"]').click()
        page.wait_for_selector('.s99-cue-card')
        ck('Part 1 completes after 8 questions and advances to Part 2 cue card',page.locator('.s99-cue-card h3').count()==1 and page.locator('button[data-s99-action="start-prep"]').count()==1)
        page.locator('[data-s99-action="start-prep"]').click()
        ck('Part 2 starts a one-minute preparation clock',page.locator('#s99-prep-clock').inner_text()=='1:00' and page.locator('.s99-record-locked').count()==1)
        page.locator('[data-s99-notes]').fill('skill → practise weekly → feedback → use in real situations')
        page.evaluate('window.__clock += 61000; window.__s99Interval?.()')
        page.wait_for_selector('.s99-record-card')
        ck('Part 2 timer unlocks recording exactly after preparation completes',page.locator('.s99-prep-complete').count()==1 and page.locator('[data-s99-action="start-record"][data-part="part2"]').count()==1)
        page.locator('[data-s99-action="start-record"][data-part="part2"]').click();page.wait_for_selector('[data-s99-action="stop-record"]')
        page.locator('[data-s99-action="stop-record"]').click()
        page.wait_for_function("window.__testState.stage99SpeakingMock.activeAttempt.clips.part2?.id",timeout=7000)
        page.locator('[data-s99-action="next-part3"]').click();page.wait_for_selector('.s99-discussion-card')
        ck('Part 2 completes and Part 3 discussion opens in sequence','ABSTRACT DISCUSSION' in page.locator('.s99-question-meta').inner_text())
        page.locator('[data-s99-action="start-record"][data-part="part3"]').click();page.wait_for_selector('[data-s99-action="stop-record"]')
        page.locator('[data-s99-action="stop-record"]').click()
        page.wait_for_function("window.__testState.stage99SpeakingMock.activeAttempt.clips.part3?.id",timeout=7000)
        for _ in range(5): page.locator('[data-s99-action="next-p3"]').click()
        page.locator('[data-s99-action="next-p3"]').click();page.wait_for_selector('.s99-review-view')
        ck('Part 3 contains six discussion questions and reaches self-review',page.locator('[data-s99-rating]').count()==4)
        for key,value in [('fluency','7'),('lexical','8'),('grammar','7'),('pronunciation','8')]: page.locator(f'[data-s99-rating="{key}"]').select_option(value)
        page.locator('[data-s99-strengths]').fill('I developed answers with relevant examples and clear sequencing.')
        page.locator('[data-s99-targets]').fill('Give more precise examples and vary complex sentence structures.')
        page.locator('[data-s99-action="save-review"]').click()
        page.wait_for_function("window.__testState.stage99SpeakingMock?.history?.length===1",timeout=7000)
        ck('Four criterion self-reflection saves a completed history attempt',page.evaluate('window.__testState.stage99SpeakingMock.history[0].status')=='complete' and page.locator('.s99-reflection-score strong').inner_text()=='7.5')
        page.locator('[data-s99-action="play-clip"][data-part="part1"]').click()
        page.wait_for_function("document.querySelector('#s99-audio-player')?.src.startsWith('blob:')")
        ck('Saved recording can be played back locally from review',page.locator('#s99-audio-player').get_attribute('src').startswith('blob:'))
        with page.expect_download(timeout=7000) as download_info:
            page.locator('[data-s99-action="download-clip"][data-part="part1"]').click()
        download=download_info.value
        ck('Audio file export is triggered with a local filename',download.suggested_filename.startswith('ielts-boost-s99-clip-') and download.suggested_filename.endswith('.webm'),download.suggested_filename)
        page.locator('[data-s99-action="back-library"]').click();page.wait_for_selector('.s99-library-view')
        page.locator('[data-s99-review-history]').click();page.wait_for_selector('.s99-review-view')
        ck('Completed attempt reopens from history in read-only review',page.locator('[data-s99-rating]:disabled').count()==4 and page.locator('[data-s99-action="export-attempt"]').count()==1)
        page.locator('[data-s99-action="back-library"]').click();page.wait_for_selector('.s99-library-view')
        page.set_viewport_size({'width':390,'height':844})
        columns=page.locator('.s99-test-list').evaluate('(e)=>getComputedStyle(e).gridTemplateColumns')
        ck('Mobile layout collapses mock list into one column',len(columns.split())==1,columns)
        page.keyboard.press('Escape')
        ck('Escape closes modal and restores focus to launcher',page.locator('#s99-overlay').is_hidden() and page.evaluate("document.activeElement?.matches('[data-s99-open]')"))
        ck('Browser console and page errors stay clean',len(errors)==0,json.dumps(errors[:5]))
        browser.close()
finally:
    pass
failed=[x for x in checks if not x['pass']]
report={'release':'99.0.0-speaking-mock-engine','suite':'Stage99 Chromium browser smoke with synthetic TTS and MediaRecorder adapters','passed':len(checks)-len(failed),'failed':len(failed),'total':len(checks),'checks':checks,'scope_note':'TTS and MediaRecorder are simulated. Browser navigation is blocked by policy, so the test uses an opaque about:blank origin and validates the in-memory fallback; production HTTPS/localhost uses IndexedDB. This does not measure real microphone fidelity or device voice naturalness.'}
(BASE/'docs').mkdir(exist_ok=True);(BASE/'docs'/'STAGE99_BROWSER_QA.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print(f"\nSTAGE99 BROWSER SMOKE: {report['passed']}/{report['total']} PASS")
if failed:sys.exit(1)
