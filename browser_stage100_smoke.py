#!/usr/bin/env python3
"""Stage100 four-skill conductor browser smoke with deterministic module adapters."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json, sys, tempfile
BASE=Path(__file__).resolve().parents[1]
checks=[]
def ck(name,ok,detail=''):
    checks.append({'name':name,'pass':bool(ok),'detail':str(detail)[:700]})
    print(('PASS' if ok else 'FAIL')+' · '+name+((' — '+str(detail)) if detail else ''),flush=True)
fixture=(BASE/'tests/fixtures/stage100-full-mock-shell.html').read_text(encoding='utf-8')
config=json.loads((BASE/'data/stage100-full-mock.json').read_text(encoding='utf-8'))
errors=[]
try:
  with sync_playwright() as p:
    browser=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
    page=browser.new_page(viewport={'width':1440,'height':1000},accept_downloads=True)
    page.set_default_timeout(7000)
    page.on('pageerror',lambda e:errors.append('page:'+str(e)))
    page.on('console',lambda m:errors.append('console:'+m.text) if m.type=='error' else None)
    page.set_content(fixture,wait_until='domcontentloaded')
    page.evaluate('(cfg)=>{window.fetch=async()=>({ok:true,status:200,json:async()=>cfg});}',config)
    page.add_style_tag(path=str(BASE/'assets/css/stage100-full-mock.css'))
    page.add_script_tag(path=str(BASE/'assets/js/stages/stage100-full-mock.js'))
    page.evaluate('window.IELTSBoostStage100FullMock.init()')
    card=page.locator('#s100-launch-card');card.wait_for()
    ck('Dashboard launcher mounts once and leaves the old dashboard content intact',card.count()==1 and page.locator('.section-title').count()==1)
    card.locator('[data-s100-action="open"]').click()
    page.wait_for_selector('.s100-intro')
    ck('Four-section ordered flow and 164-minute duration guidance render in the dialog',page.locator('.s100-order > div').count()==4 and '30 + 60 + 60 + 14 = 164' in page.locator('.s100-duration').inner_text() and page.locator('[data-s100-mode=timed]').count()==1 and page.locator('[data-s100-mode=untimed]').count()==1)
    close=page.locator('.s100-close')
    ck('Full Mock dialog uses accessible modal semantics',page.locator('.s100-dialog[role="dialog"][aria-modal="true"]').count()==1 and close.count()==1)
    page.locator('[data-s100-action="start"][data-s100-mode="timed"]').click()
    page.wait_for_selector('[data-s100-card="listening"]')
    ck('Starting a new session saves a timed 164-minute session and global timer',page.locator('[data-s100-card]').count()==4 and page.evaluate("window.__testState.stage100FullMock.activeSession.status")=='active' and page.evaluate("window.__testState.stage100FullMock.activeSession.remainingMs")==164*60000 and page.locator('#s100-global-timer').is_visible())
    ck('Strict section order locks Reading, Writing and Speaking until Listening is submitted',page.locator('[data-s100-open-section=reading]').is_disabled() and page.locator('[data-s100-open-section=writing]').is_disabled() and page.locator('[data-s100-open-section=speaking]').is_disabled())
    page.locator('[data-s100-action=pause]').click()
    ck('Global timer can be manually paused and future sections remain locked',page.evaluate("window.__testState.stage100FullMock.activeSession.paused") and page.locator('[data-s100-open-section=listening]').is_disabled())
    page.locator('[data-s100-action=resume]').click()
    ck('Global timer resumes without resetting its remaining budget',not page.evaluate("window.__testState.stage100FullMock.activeSession.paused") and page.evaluate("window.__testState.stage100FullMock.activeSession.remainingMs")<=164*60000 and page.evaluate("window.__testState.stage100FullMock.activeSession.remainingMs")>164*60000-10000)
    session_start=page.evaluate('window.__testState.stage100FullMock.activeSession.startedAt')

    page.locator('[data-s100-open-section="listening"]').click()
    page.wait_for_function("window.__openedModules.includes('stage98:listening')")
    ck('Listening action invokes existing Stage98 module, not a duplicate mock',page.evaluate("window.__openedModules.slice(-1)[0]")=='stage98:listening')
    listening_start=page.evaluate("window.__testState.stage100FullMock.activeSession.sections.listening.firstStartedAt")
    page.evaluate("(t)=>window.__testState.stage98Listening.history.push({id:'new-listening-1',title:'Listening Mock 01',submittedAt:t+1000,score:32,sectionScores:[8,8,7,9],engine:'native'})",listening_start)
    page.locator('[data-s100-action="refresh"]').click()
    ck('Listening becomes complete only after fresh submitted /40 record and unlocks Reading',page.locator('[data-s100-card="listening"] .s100-status.completed').count()==1 and '32/40' in page.locator('[data-s100-card="listening"]').inner_text() and not page.locator('[data-s100-open-section=reading]').is_disabled() and page.locator('[data-s100-open-section=writing]').is_disabled())

    page.locator('[data-s100-open-section="reading"]').click()
    page.wait_for_function("window.__openedModules.includes('stage97:reading')")
    reading_start=page.evaluate("window.__testState.stage100FullMock.activeSession.sections.reading.firstStartedAt")
    page.evaluate("(t)=>{const r=window.__testState.stage97Computer.reading;r.passages=['Passage A','Passage B','Passage C'];r.questions=Array.from({length:40},(_,i)=>({prompt:'Question '+(i+1),answer:i<36?'answer':''}));r.submittedAt=t+1000;r.timer={status:'finished'};}",reading_start)
    page.locator('[data-s100-action="refresh"]').click()
    ck('Reading reports answers and passages, not key-based accuracy, and unlocks Writing',page.locator('[data-s100-card="reading"] .s100-status.completed').count()==1 and '36/40' in page.locator('[data-s100-card="reading"]').inner_text() and '3/3 passage' in page.locator('[data-s100-card="reading"]').inner_text() and not page.locator('[data-s100-open-section=writing]').is_disabled() and page.locator('[data-s100-open-section=speaking]').is_disabled())

    page.locator('[data-s100-open-section="writing"]').click()
    page.wait_for_function("window.__openedModules.includes('stage97:writing')")
    writing_start=page.evaluate("window.__testState.stage100FullMock.activeSession.sections.writing.firstStartedAt")
    page.evaluate("(t)=>{const w=window.__testState.stage97Computer.writing;w.prompts={task1:'chart prompt',task2:'essay prompt'};w.drafts={task1:'word '.repeat(151),task2:'idea '.repeat(260)};w.submittedAt=t+1000;w.timer={status:'finished'};}",writing_start)
    page.locator('[data-s100-action="refresh"]').click()
    ck('Writing report distinguishes Task1 and Task2 word counts and unlocks Speaking',page.locator('[data-s100-card="writing"] .s100-status.completed').count()==1 and 'Task 1: 151' in page.locator('[data-s100-card="writing"]').inner_text() and 'Task 2: 260' in page.locator('[data-s100-card="writing"]').inner_text() and not page.locator('[data-s100-open-section=speaking]').is_disabled())

    page.locator('[data-s100-open-section="speaking"]').click()
    page.wait_for_function("window.__openedModules.includes('stage99:speaking')")
    speaking_start=page.evaluate("window.__testState.stage100FullMock.activeSession.sections.speaking.firstStartedAt")
    page.evaluate("(t)=>window.__testState.stage99SpeakingMock.history.push({id:'new-speaking-1',status:'complete',title:'Speaking Mock 01',startedAt:t,completedAt:t+1000,clips:{part1:{},part2:{},part3:{}},review:{ratings:{fluency:6,lexical:7,grammar:6,pronunciation:7}}})",speaking_start)
    page.locator('[data-s100-action="refresh"]').click()
    page.wait_for_selector('.s100-report-hero.complete')
    ck('Four completed native engines produce a single 4/4 Full Mock report', '4/4' in page.locator('.s100-report-hero h2').inner_text() and page.locator('.s100-report-grid article').count()==4)
    report_text=page.locator('.s100-policy').inner_text()
    ck('Report explains no overall band and preserves section-specific scales','no overall band' in report_text.lower() and 'cross-skill average' in report_text.lower())
    with page.expect_download() as download_info:
      page.locator('[data-s100-export]').click()
    download=download_info.value
    with tempfile.TemporaryDirectory(prefix='final-goat-stage100-export-') as export_dir:
      report_path=Path(export_dir)/'STAGE100_BROWSER_EXPORTED_REPORT.json'
      download.save_as(str(report_path))
      exported=json.loads(report_path.read_text(encoding='utf-8'))
      ck('JSON report export includes all four section result records',len(exported.get('sections',{}))==4 and exported['sections']['listening']['result']['score']==32 and exported.get('status')=='completed')

    page.locator('[data-s100-action="start-new"]').click()
    page.wait_for_selector('.s100-active-hero')
    page.locator('[data-s100-action="archive"]').click()
    page.wait_for_function("window.__testState.stage100FullMock.history.some(x=>x.status==='partial') && !window.__testState.stage100FullMock.activeSession")
    ck('Incomplete sessions archive as partial without marking missing sections complete',page.locator('.s100-report-hero').count()==1 and page.locator('.s100-report-grid article').filter(has_text='Not started').count()==4)
    page.locator('[data-s100-action=start-new]').click()
    page.wait_for_selector('.s100-active-hero')
    page.evaluate("()=>{const s=window.__testState.stage100FullMock.activeSession;s.lastResumedAt=Date.now()-164*60000-1000;}")
    page.locator('[data-s100-action=refresh]').click()
    page.wait_for_function("window.__testState.stage100FullMock.history.some(x=>x.status==='timed_out') && !window.__testState.stage100FullMock.activeSession")
    ck('Global timer expiry archives an honest timed_out partial session',page.locator('.s100-report-hero').count()==1 and 'TIME EXPIRED' in page.locator('.s100-report-hero').inner_text())
    page.set_viewport_size({'width':390,'height':844})
    page.locator('[data-s100-action="start-new"]').click()
    page.wait_for_selector('.s100-active-hero')
    columns=page.locator('.s100-order').evaluate('(e)=>getComputedStyle(e).gridTemplateColumns') if page.locator('.s100-order').count() else 'report-view'
    ck('Mobile viewport keeps Full Mock dialog and sticky countdown usable',page.locator('.s100-dialog').evaluate('(e)=>e.getBoundingClientRect().width')<=390 and page.locator('.s100-section-card').count()==4 and page.locator('#s100-global-timer').is_visible())
    page.keyboard.press('Escape')
    ck('Escape closes Full Mock, restores focus and auto-pauses the active test timer',page.locator('#s100-overlay').is_hidden() and card.locator('[data-s100-action="open"]').evaluate('(e)=>document.activeElement===e') and page.evaluate("window.__testState.stage100FullMock.activeSession.paused"))
    ck('No JavaScript console or page errors in complete flow',not errors,'; '.join(errors[:5]))
    browser.close()
except Exception as exc:
  ck('Browser smoke completed without uncaught automation error',False,repr(exc))
failed=[x for x in checks if not x['pass']]
report={'release':'100.1.0-full-mock-timed-sequence','suite':'Stage100 Chromium four-skill Full Mock conductor smoke with deterministic engine adapters','passed':len(checks)-len(failed),'failed':len(failed),'total':len(checks),'checks':checks,'scope_note':'Existing Stage97/98/99 engines are represented by deterministic browser adapters for orchestration coverage. This does not simulate official IELTS content, actual microphone/speaker fidelity, or live GitHub Pages acceptance.'}
(BASE/'docs').mkdir(exist_ok=True)
(BASE/'docs'/'STAGE100_BROWSER_QA.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print(f"\nSTAGE 100 BROWSER SMOKE: {report['passed']}/{report['total']} PASS")
if failed: sys.exit(1)
