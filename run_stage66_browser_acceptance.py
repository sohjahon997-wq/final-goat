#!/usr/bin/env python3
from pathlib import Path
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
import json, time, sys
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
class Handler(SimpleHTTPRequestHandler):
    def __init__(self,*args,**kwargs): super().__init__(*args,directory=str(ROOT),**kwargs)
    def translate_path(self,path):
        path=path.split('?',1)[0].split('#',1)[0]
        if path.startswith('/final-goat/'): path=path[len('/final-goat'):]
        elif path=='/final-goat': path='/'
        return super().translate_path(path)
    def log_message(self,*args): pass
server=ThreadingHTTPServer(('127.0.0.1',0),Handler)
Thread(target=server.serve_forever,daemon=True).start()
base=f'http://127.0.0.1:{server.server_port}/final-goat/'
checks=[];console_errors=[];page_errors=[]
def add(name,ok,detail=''):
    checks.append({'name':name,'status':'PASS' if ok else 'FAIL','detail':str(detail)})
try:
    with sync_playwright() as p:
        browser=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
        context=browser.new_context(viewport={'width':1440,'height':960},permissions=[])
        page=context.new_page()
        page.on('console',lambda msg: console_errors.append(msg.text) if msg.type=='error' else None)
        page.on('pageerror',lambda err: page_errors.append(str(err)))
        response=page.goto(base,wait_until='domcontentloaded',timeout=60000)
        page.wait_for_function("window.__IELTS_BOOST_BOOT__ && window.__IELTS_BOOST_BOOT__.ready === true",timeout=90000)
        add('PWA app shell loads under /final-goat/',bool(response and response.status==200),f'HTTP={response.status if response else None}; url={page.url}')
        boot=page.evaluate('window.__IELTS_BOOST_BOOT__')
        add('Stage66 boot reports ready',boot.get('release')=='66.0.0-speaking-intelligence-studio',boot)
        add('Stage66 Speaking module initialized',page.evaluate("window.IELTSBoostStage66Speaking?.version === '66.0.0' && window.IELTSBoostStage66Speaking.initState === 'ready'"))
        page.evaluate("window.__IELTS_BOOST_CORE__.navigate('speaking')")
        page.wait_for_selector('#s66-source-navigator',timeout=20000)
        page.wait_for_selector('#s66-phrase-list .s66-phrase-item',timeout=20000)
        add('Source navigator visible',page.locator('#s66-source-navigator').count()==1)
        add('Monday second Part2 card visible',page.locator('[data-speak-field="sourceCueCard2"]').count()==1)
        add('Second transcript field visible',page.locator('[data-speak-field="part2Transcript2"]').count()==1)
        add('100 phrase cards rendered',page.locator('#s66-phrase-list .s66-phrase-item').count()==100,page.locator('#s66-phrase-list .s66-phrase-item').count())
        add('Four criterion descriptors rendered',page.locator('.s66-criterion').count()==4,page.locator('.s66-criterion').count())
        add('Band 5–9 descriptor details present',page.locator('.s66-criterion-detail').count()==4)
        add('Microphone/ASR privacy notice visible',page.get_by_text('online recognition xizmatiga yuborishi mumkin').count()==1)
        add('Cambridge PDF/printed page distinction shown',page.get_by_text('PDF sahifasi 33').count()==1 and page.get_by_text('bosma sahifa 12').count()==1)
        # User-entered second attempt transcript is persisted by the old Main state handler.
        transcript=page.locator('[data-speak-field="part2Transcript2"]')
        transcript.fill('This is a browser acceptance test transcript for the second long turn attempt.')
        saved=page.evaluate("window.__IELTS_BOOST_CORE__.getStateSnapshot().speaking['1'].part2Transcript2")
        add('Part2 attempt 2 transcript auto-saves',saved== 'This is a browser acceptance test transcript for the second long turn attempt.',saved)
        # Source selector persists and updates locators.
        page.locator('[data-s66-source-select]').select_option('cam10_test3')
        current_source=page.evaluate("window.__IELTS_BOOST_CORE__.getStateSnapshot().speaking['1'].stage66SourceSet")
        add('Source selector persists selected Cambridge test',current_source=='cam10_test3',current_source)
        add('Selected Cambridge Test 3 page shown',page.locator('#s66-source-navigator').get_by_text('PDF sahifasi 80').count()==1)
        # Phrase search and progress.
        page.locator('[data-s66-phrase-search]').fill('perspective')
        page.wait_for_timeout(150)
        add('Phrase search filters list',page.locator('#s66-phrase-list .s66-phrase-item').count()==1)
        page.locator('[data-s66-phrase-search]').fill('')
        page.locator('[data-s66-phrase-category]').select_option(label='Natural thinking time and hesitation')
        page.wait_for_timeout(100)
        add('Phrase category filter returns ten items',page.locator('#s66-phrase-list .s66-phrase-item').count()==10)
        first=page.locator('#s66-phrase-list [data-s66-phrase-select]').first
        phrase_id=first.get_attribute('data-s66-phrase-select')
        first.click()
        page.locator(f'[data-s66-phrase-toggle="{phrase_id}"]').click()
        practised=page.evaluate("window.__IELTS_BOOST_CORE__.getStateSnapshot().speaking['1'].stage66PhraseUse.practised")
        add('Phrase practised marker persists',int(phrase_id) in practised,practised)
        # Timer controls.
        page.locator('[data-s66-timer="prep"]').click()
        timer_text=page.locator('#s66-timer-output').inner_text()
        add('One-minute prep timer starts',timer_text=='01:00',timer_text)
        page.locator('[data-s66-timer-stop]').click()
        add('Timer stop control visible and responsive',page.locator('#s66-timer-label').inner_text().startswith('Timer to‘xtatildi'))
        # Source-only prompt fields remain empty unless learner enters their own prompt.
        no_generated=page.locator('[data-speak-field="sourcePart1Questions"]').input_value()=='' and page.locator('[data-speak-field="sourceCueCard"]').input_value()==''
        add('No generated question text auto-filled',no_generated)
        add('No uncaught page errors',not page_errors,page_errors)
        add('No console errors',not console_errors,console_errors)
        browser.close()
except Exception as e:
    err=repr(e)
    if "ERR_BLOCKED_BY_ADMINISTRATOR" in err or "Executable doesn't exist" in err:
        checks.append({'name':'Chromium visual acceptance','status':'NOT TESTED','detail':err})
    else:
        add('Chromium browser session',False,err)
finally:
    server.shutdown();server.server_close()
passed=sum(x['status']=='PASS' for x in checks);failed=sum(x['status']=='FAIL' for x in checks);not_tested=sum(x['status']=='NOT TESTED' for x in checks)
out={'release':'66.0.0-speaking-intelligence-studio','suite':'Chromium headless UI acceptance on local /final-goat/ path; local test deployment only','passed':passed,'failed':failed,'not_tested':not_tested,'total':len(checks),'checks':checks,'console_errors':console_errors,'page_errors':page_errors}
(ROOT/'docs/STAGE66_BROWSER_ACCEPTANCE.json').write_text(json.dumps(out,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print(f'Stage 66 Chromium acceptance: {passed} PASS; {failed} FAIL; {not_tested} NOT TESTED')
if failed:
    for c in checks:
        if c['status']=='FAIL': print('FAIL:',c['name'],c['detail'])
    raise SystemExit(1)
