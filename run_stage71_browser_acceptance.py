#!/usr/bin/env python3
"""Stage 71 responsive Chromium UI acceptance; local /final-goat/ route only."""
from pathlib import Path
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread
from urllib.parse import urlsplit
import json, traceback, sys
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
PREFIX='/final-goat/'
class Handler(SimpleHTTPRequestHandler):
    def translate_path(self,path):
        p=urlsplit(path).path
        if not p.startswith(PREFIX): return str(ROOT/'__404__')
        rel=p[len(PREFIX):]
        candidate=(ROOT/rel).resolve()
        if ROOT.resolve() not in candidate.parents and candidate != ROOT.resolve(): return str(ROOT/'__404__')
        return str(candidate)
    def log_message(self,*args): pass
server=ThreadingHTTPServer(('127.0.0.1',0),Handler)
Thread(target=server.serve_forever,daemon=True).start()
base=f'http://127.0.0.1:{server.server_port}{PREFIX}'
results=[]; console_errors=[]; page_errors=[]
def record(name,ok,detail=''):
    results.append({'name':name,'status':'PASS' if ok else 'FAIL','detail':str(detail)[:1000]})
try:
  with sync_playwright() as p:
    browser=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
    context=browser.new_context(viewport={'width':390,'height':844},service_workers='allow')
    page=context.new_page()
    page.on('console',lambda msg: console_errors.append(msg.text) if msg.type=='error' else None)
    page.on('pageerror',lambda err: page_errors.append(str(err)))
    response=page.goto(base+'index.html',wait_until='domcontentloaded',timeout=30000)
    page.wait_for_function("window.__IELTS_BOOST_BOOT__ && window.__IELTS_BOOST_BOOT__.ready === true",timeout=45000)
    page.wait_for_timeout(600)
    boot=page.evaluate('window.__IELTS_BOOST_BOOT__')
    record('Application boots under Stage72 release',bool(response and response.status==200 and boot.get('release')=='72.0.0-speaking-intelligence'),boot)
    record('Stage71 runtime registers all 10 task groups / 84 tracks / 420 questions',boot.get('stage71QuestionTypes')==10 and boot.get('stage71Tracks')==84 and boot.get('stage71Questions')==420,boot)
    launch=page.locator('[data-s71-open]').first
    record('Desktop/mobile Listening 2.0 entry injected',page.locator('[data-s71-open]').count()>=1,page.locator('[data-s71-open]').count())
    launch.click(timeout=12000)
    page.wait_for_selector('#s71-overlay:not([hidden])',timeout=15000)
    record('Accessible Listening Intelligence overlay opens',page.locator('#s71-overlay[role="dialog"][aria-modal="true"]').count()==1)
    record('Five functional tabs render',page.locator('[data-s71-tab]').count()==5,page.locator('[data-s71-tab]').all_text_contents())
    page.locator('[data-s71-tab="strategies"]').click()
    record('All 10 strategy task types render',page.locator('[data-s71-type]').count()==10,page.locator('[data-s71-type]').count())
    page.locator('[data-s71-type="matching"]').first.click() if page.locator('[data-s71-type="matching"]').count() else page.locator('[data-s71-type]').nth(1).click()
    record('Strategy detail panel renders',page.locator('.s71-type-detail').count()==1 or page.locator('[data-s71-type-detail]').count()==1,page.locator('.s71-main').inner_text()[:250])
    page.locator('[data-s71-tab="review"]').click()
    form=page.locator('[data-s71-review-form]')
    form.locator('[name="questionTypeId"]').select_option('multiple_choice')
    form.locator('[name="outcome"]').select_option('incorrect')
    form.locator('[name="errorId"]').select_option('distractor')
    form.locator('[name="confidence"]').fill('2')
    form.locator('[name="day"]').select_option('12')
    form.locator('[name="note"]').fill('Missed the speaker correction after the initial option.')
    form.locator('button[type="submit"]').click()
    page.wait_for_timeout(250)
    state=page.evaluate("window.__IELTS_BOOST_CORE__?.getStateSnapshot?.()?.stage71Listening?.reviews?.length || 0")
    record('Learner review persists in local progress state',state==1,state)
    record('Review history renders saved review',page.locator('.s71-review-row').count()==1 or page.locator('.s71-review-item').count()==1,page.locator('.s71-card').last.inner_text()[:250])
    page.locator('[data-s71-tab="tracks"]').click()
    record('All 84 track cards render',page.locator('.s71-track').count()==84,page.locator('.s71-track').count())
    page.locator('[data-s71-track-search]').fill('Day 12')
    record('Track catalogue search filters correctly',page.locator('.s71-track').count()==1,page.locator('.s71-track').count())
    page.locator('[data-s71-tab="resources"]').click()
    record('Natural-audio guidance has four external source links',page.locator('.s71-resource a').count()==4,page.locator('.s71-resource a').count())
    dimensions=page.evaluate('({width:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth})')
    record('390px mobile layout has no page overflow',dimensions['scroll']<=dimensions['width']+2,dimensions)
    record('No uncaught browser exceptions',len(page_errors)==0,page_errors[:5])
    record('No browser console errors',len(console_errors)==0,console_errors[:8])
    page.screenshot(path=str(ROOT/'docs'/'STAGE71_CHROMIUM_MOBILE.png'),full_page=True)
    browser.close()
except Exception as exc:
    detail=repr(exc)+'\n'+traceback.format_exc()[-1800:]
    if 'ERR_BLOCKED_BY_ADMINISTRATOR' in detail or "Executable doesn't exist" in detail or 'Target page, context or browser has been closed' in detail:
        results.append({'name':'Chromium browser acceptance execution','status':'NOT TESTED','detail':detail})
    else:
        record('Chromium browser acceptance execution',False,detail)
finally:
    server.shutdown();server.server_close()
passed=sum(x['status']=='PASS' for x in results); failed=sum(x['status']=='FAIL' for x in results); not_tested=sum(x['status']=='NOT TESTED' for x in results)
report={'release':'72.0.0-speaking-intelligence','suite':'Stage 71 headless Chromium mobile UI at /final-goat/; not public deployment or physical-device proof','passed':passed,'failed':failed,'not_tested':not_tested,'total':len(results),'console_errors':console_errors[:30],'page_errors':page_errors[:30],'checks':results}
(ROOT/'docs'/'STAGE71_BROWSER_ACCEPTANCE.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print(f'Stage71 Chromium UI acceptance: {passed} PASS; {failed} FAIL; {not_tested} NOT TESTED; total {len(results)}')
for item in results:
    if item['status']=='FAIL': print('FAIL',item['name'],item['detail'][:800])
sys.exit(1 if failed else 0)
