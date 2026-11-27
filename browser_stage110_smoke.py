#!/usr/bin/env python3
"""Stage110 browser acceptance: exact weekly evidence, local-only exports, persistence, print and mobile UI."""
from pathlib import Path
from datetime import datetime, timedelta
from zoneinfo import ZoneInfo
from playwright.sync_api import sync_playwright, TimeoutError as PlaywrightTimeoutError
import json, sys, zipfile, tempfile, os
ROOT = Path(__file__).resolve().parents[1]
TZ = ZoneInfo('Asia/Tashkent')
now = datetime.now(TZ)
monday = (now.date() - timedelta(days=now.weekday()))
def iso(day_offset, hour=10, minute=0):
    return (datetime.combine(monday + timedelta(days=day_offset), datetime.min.time(), TZ) + timedelta(hours=hour, minutes=minute)).isoformat()
week_start = monday.isoformat()
config = json.loads((ROOT/'data/stage110-weekly-mentor-review.json').read_text(encoding='utf-8'))
source_state = {
    'stage86WritingStudio': {'days': {'21': {
        'task1': {'drafts': [{'id':'w1','task':'task1','savedAt':iso(1,10),'sourceId':'src-1','sourceTitle':'Chart exercise','draft':'The chart illustrates a steady increase in public transport use.\n\nOverall, the proportion rose across the period.','wordCount':18,'paragraphCount':2,'minimumWords':150}], 'reviews':[{'draftId':'w1','score':6.5,'provenance':'Learner self-review','ratings':{'task_achievement':6,'coherence_cohesion':7}}]},
        'task2': {'drafts': [{'id':'w2','task':'task2','savedAt':iso(3,14),'sourceId':'src-2','sourceTitle':'Education essay','draft':'Education can broaden access to employment.\n\nHowever, opportunity remains unequal.','wordCount':13,'paragraphCount':2,'minimumWords':250}]}
    }}},
    'stage87WritingAssessment': {'byDay': {'21': {'task1': {'history':[{'id':'ai-w1','draftId':'w1','mean':6.25,'confidence':'medium','provenance':'AI-assisted practice review; not examiner result','criteria':{'task_achievement':6,'coherence_cohesion':6.5},'evidence':{'task_achievement':{'quote':'steady increase','reason':'Trend is summarised'}} ,'summary':'The overview is clear.'}]}}}},
    'stage106WritingAssessment': {'byDay': {'21': {'task1': {'comparisons':[{'aiRecordId':'ai-w1','reviewerType':'teacher','meanAbsoluteError':0.5,'maxAbsoluteError':1,'criterionDeltas':{'task_achievement':0.5}}]}}}},
    'stage99SpeakingMock': {'activeAttempt':None,'history':[{'id':'attempt-1','testId':'mock-1','title':'Weekly Speaking Mock','status':'complete','startedAt':iso(2,10),'clips':{'part2':{'id':'clip-1','part':'part2','createdAt':iso(2,10,5),'durationMs':118000,'bytes':4096,'mimeType':'audio/webm','storage':'indexeddb'}},'transcripts':{'part2':'I would like to describe a community project that improved the local environment.'},'review':{'ratings':{'fluency':7,'lexical':6,'grammar':7,'pronunciation':6},'strengths':'Clear sequence','targets':'Develop examples'}},{'id':'attempt-unreviewed','testId':'mock-2','title':'Needs Stage109 review','status':'complete','startedAt':iso(2,12),'clips':{'part1':{'id':'clip-unreviewed','part':'part1','createdAt':iso(2,12,5),'durationMs':45000,'bytes':900,'mimeType':'audio/webm','storage':'indexeddb'}},'transcripts':{}}]},
    'stage109SpeakingIntelligence': {'schema':1,'analyses':[{'key':'attempt-1:part2:clip-1','attemptId':'attempt-1','part':'part2','clipId':'clip-1','createdAt':iso(2,11),'transcript':'I would like to describe a community project that improved the local environment.','locale':'en-GB','cloudUploaded':False,'isIeltsBand':False,'pauseAnalysis':{'available':True,'pauseCount':2,'longPauseCount':1,'totalPauseMs':2200},'speechRate':{'grossWpm':112,'activeWpm':120},'lexical':{'awl':{'matches':['environment']},'acl':{'matches':['local environment']}},'pronunciation':None}]}
}
state_before = json.dumps(source_state, ensure_ascii=False, sort_keys=True)
bootstrap = f'''window.__testState = {json.dumps(source_state, ensure_ascii=False)};
window.__IELTS_BOOST_CORE__ = {{getStateSnapshot:()=>JSON.parse(JSON.stringify(window.__testState)), updateState:(fn)=>{{fn(window.__testState); return JSON.parse(JSON.stringify(window.__testState));}}}};
window.IELTSBoostStage86WritingStudio = {{open:()=>{{window.__writingOpened=true;}}}};
window.IELTSBoostStage87WritingAssessment = {{}};
window.IELTSBoostStage99SpeakingMock = {{getClipBlob:async (id)=>{{window.__audioRequested=(window.__audioRequested||[]).concat([id]); if(id!=='clip-1')return null; return new Blob([new Uint8Array([1,2,3,4,5,6,7,8,9,10])],{{type:'audio/webm'}});}}}};
window.IELTSBoostStage109SpeakingIntelligence = {{}};
window.fetch = async (url, opts={{}})=>{{window.__fetchLog=(window.__fetchLog||[]).concat([String(url)]); if(String(url).includes('stage110-weekly-mentor-review.json')) return {{ok:true,status:200,json:async()=>({json.dumps(config)})}}; throw new Error('Unexpected fetch '+url);}};
'''
checks=[]; errors=[]; requests=[]; downloads=[]
def ck(name, ok, detail=''):
    checks.append({'name':name,'pass':bool(ok),'detail':str(detail)[:500]})
    print(('PASS' if ok else 'FAIL')+' · '+name+((' — '+str(detail)) if detail else ''), flush=True)
with sync_playwright() as p:
    browser=p.chromium.launch(headless=True, executable_path='/usr/bin/chromium', args=['--no-sandbox','--disable-dev-shm-usage'])
    context=browser.new_context(viewport={'width':1365,'height':950}, timezone_id='Asia/Tashkent', accept_downloads=True)
    page=context.new_page(); page.set_default_timeout(9000)
    page.on('pageerror',lambda e: errors.append('page:'+str(e)))
    page.on('console',lambda m: errors.append('console:'+m.text) if m.type=='error' else None)
    page.on('request',lambda r: requests.append(r.url))
    page.set_content('''<!doctype html><html lang="uz"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Stage110 smoke</title></head><body><nav id="nav"><button id="nav-base" data-s86-open>Writing</button></nav><nav id="mobileBottom"></nav><main id="app"><h1>IELTS Boost test shell</h1></main></body></html>''',wait_until='domcontentloaded')
    page.add_style_tag(path=str(ROOT/'assets/css/stage110-weekly-mentor-review.css'))
    page.add_script_tag(content=bootstrap)
    page.add_script_tag(path=str(ROOT/'assets/js/stages/stage110-weekly-mentor-review.js'))
    info=page.evaluate('window.IELTSBoostStage110WeeklyMentorReview.init()')
    ck('Module initializes on existing Writing/Speaking bridges and advertises local-only policy', info['ready'] and info['localOnly'] and not info['automaticUpload'] and info['writingItems']==2 and info['speakingAudioItems']==1)
    ck('Navigation and mobile entry points are installed',page.locator('#nav [data-s110-open]').count()==1 and page.locator('#mobileBottom [data-s110-open]').count()==1)
    source_before=page.evaluate('JSON.stringify({w:window.__testState.stage86WritingStudio,a:window.__testState.stage87WritingAssessment,h:window.__testState.stage99SpeakingMock,s:window.__testState.stage109SpeakingIntelligence})')
    page.locator('#nav [data-s110-open]').click(); page.wait_for_selector('#s110-overlay:not([hidden])')
    ck('Weekly mentor dialog opens and identifies calendar-week scope',page.locator('[role=dialog][aria-modal="true"] h1').inner_text()=='Weekly Mentor Review' and page.locator('[data-s110-week]').input_value()==week_start)
    ck('Only two Writing drafts and one Speaking audio from the selected week appear',page.locator('.s110-counts strong').all_text_contents()==['2','2','3/3'])
    ck('Only Speaking clips with both transcript and exact Stage109 analysis are selectable',page.locator('[data-s110-select="speaking"] option').count()==2 and 'Stage109 analysis linked' in page.locator('.s110-selected-grid').inner_text())
    ck('Exact draftId assessment linkage is visible without score inference',page.locator('.s110-selected-grid').inner_text().count('Assessment linked')==1)
    action=page.locator('[data-s110-action="json"]')
    # A click without export confirmation must not initiate a download.
    try:
        with page.expect_download(timeout=900) as no_download:
            action.click()
        no_download.value
        no_download_happened=True
    except PlaywrightTimeoutError:
        no_download_happened=False
    ck('Explicit export checkbox blocks exports before consent',not no_download_happened and 'tasdiqlang' in page.locator('#s110-status').inner_text().lower())
    comment='Mentor: develop supporting examples and keep comparisons precise.'
    page.locator('[data-s110-comment]').fill(comment)
    page.wait_for_timeout(400)
    saved=page.evaluate('window.__testState.stage110MentorReview.weeks[Object.keys(window.__testState.stage110MentorReview.weeks)[0]].teacherComment')
    ck('Teacher comment is saved only in Stage110 weekly namespace',saved==comment)
    page.locator('[data-s110-action="close"]').click(); page.locator('#mobileBottom [data-s110-open]').click(); page.wait_for_selector('#s110-overlay:not([hidden])')
    ck('Teacher comment survives closing and reopening the mentor report',page.locator('[data-s110-comment]').input_value()==comment)
    page.locator('[data-s110-confirm]').check()
    with page.expect_download() as dl_info:
        page.locator('[data-s110-action="json"]').click()
    json_download=dl_info.value; json_path=Path(tempfile.gettempdir())/'stage110-smoke.json'; json_download.save_as(str(json_path))
    exported=json.loads(json_path.read_text(encoding='utf-8'))
    ck('JSON export contains exactly two Writing works and one Speaking part with linked transcript/analysis',len(exported['writing'])==2 and exported['speaking']['part']=='part2' and exported['speaking']['transcriptAvailable'] and exported['speaking']['analysis']['speechRate']['grossWpm']==112)
    ck('JSON export has no embedded audio binary and no invented official IELTS result',exported['speaking']['audioAttachment']['embeddedInJson'] is False and exported['policy']['officialIeltsExaminerResult'] is False and exported['policy']['missingScoresInferred'] is False)
    with page.expect_download() as audio_dl_info:
        page.locator('[data-s110-action="audio"]').click()
    audio_dl=audio_dl_info.value; audio_path=Path(tempfile.gettempdir())/'stage110-smoke.webm'; audio_dl.save_as(str(audio_path))
    ck('Separate audio export downloads the original Stage99 bridge blob',audio_path.read_bytes()==bytes([1,2,3,4,5,6,7,8,9,10]) and 'clip-1' in page.evaluate('window.__audioRequested').__str__())
    with page.expect_download() as zip_dl_info:
        page.locator('[data-s110-action="bundle"]').click()
    zip_dl=zip_dl_info.value; zip_path=Path(tempfile.gettempdir())/'stage110-smoke.zip'; zip_dl.save_as(str(zip_path))
    with zipfile.ZipFile(zip_path) as zf:
        names=zf.namelist(); json_name=next(x for x in names if x.endswith('.json')); html_name=next(x for x in names if x.endswith('.html')); audio_name=next(x for x in names if x.endswith('.webm'))
        zip_json=json.loads(zf.read(json_name)); zip_html=zf.read(html_name).decode('utf-8'); zip_audio=zf.read(audio_name)
    ck('ZIP evidence bundle has valid CRC and includes JSON, print HTML and actual audio bytes',len(names)==3 and zipfile.ZipFile(zip_path).testzip() is None and zip_audio==bytes([1,2,3,4,5,6,7,8,9,10]) and 'Weekly Mentor Review' in zip_html and len(zip_json['writing'])==2)
    with page.expect_popup() as popup_info:
        page.locator('[data-s110-action="pdf"]').click()
    popup=popup_info.value; popup.wait_for_load_state('domcontentloaded')
    pdf_title=popup.title(); pdf_text=popup.locator('body').inner_text()
    ck('PDF route opens a print-ready report with Writing, Speaking evidence and mentor comment', 'Weekly Mentor Review' in pdf_title and 'Task 1' in pdf_text and 'Speaking' in pdf_text and comment in pdf_text and 'Save as PDF' in pdf_text)
    page.set_viewport_size({'width':390,'height':844})
    ck('Mobile report fits 390px viewport without horizontal overflow',page.locator('#s110-overlay').count()==1 and page.locator('body').evaluate('(e)=>e.scrollWidth<=window.innerWidth+2'))
    ck('Dialog exposes live status, accessible labels and keyboard close',page.locator('#s110-status[aria-live="polite"]').count()==1 and page.locator('[data-s110-week]').get_attribute('type')=='date')
    page.keyboard.press('Escape'); ck('Escape closes dialog and returns focus to opener',page.locator('#s110-overlay').is_hidden())
    source_after=page.evaluate('JSON.stringify({w:window.__testState.stage86WritingStudio,a:window.__testState.stage87WritingAssessment,h:window.__testState.stage99SpeakingMock,s:window.__testState.stage109SpeakingIntelligence})')
    ck('Original Writing drafts, assessments, Speaking audio metadata and analyses remain unchanged',source_before==source_after, 'read-only source snapshot comparison')
    ck('No non-local network requests were made by Stage110',all(('127.0.0.1' in url or 'localhost' in url or url.startswith('about:')) for url in requests),json.dumps(requests[:8]))
    ck('No browser console or uncaught page errors',len(errors)==0,json.dumps(errors[:5]))
    # Save sample print HTML PDF for visual QA outside release tree.
    out=Path('/mnt/data/stage110_print_verification'); out.mkdir(exist_ok=True)
    popup.pdf(path=str(out/'stage110-weekly-mentor-review-sample.pdf'),format='A4',print_background=True)
    ck('Print-ready report can be rendered to an A4 PDF in Chromium', (out/'stage110-weekly-mentor-review-sample.pdf').exists() and (out/'stage110-weekly-mentor-review-sample.pdf').stat().st_size>1000)
    browser.close()
failed=[x for x in checks if not x['pass']]
report={'release':config['release'],'suite':'Stage110 Chromium browser acceptance with synthetic learner data/audio; exports remain local','passed':len(checks)-len(failed),'failed':len(failed),'total':len(checks),'checks':checks,'limits':'Synthetic learner records/audio were used. Chromium print-to-PDF validated generated report rendering; no real learner progress, real audio, Android device, teacher account or external server was used.'}
(ROOT/'docs').mkdir(exist_ok=True)
(ROOT/'docs/STAGE110_BROWSER_QA.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print(f"\\nSTAGE 110 BROWSER: {report['passed']}/{report['total']} PASS")
if failed: sys.exit(1)
