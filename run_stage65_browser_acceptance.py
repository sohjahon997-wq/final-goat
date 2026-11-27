#!/usr/bin/env python3
"""Headless Chromium acceptance smoke for Stage 65 UI (not physical-device acceptance)."""
from pathlib import Path
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread
from urllib.parse import urlsplit
import json, sys, traceback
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
def record(name, ok, detail=''):
    results.append({'name':name,'status':'PASS' if ok else 'FAIL','detail':str(detail)})
try:
  with sync_playwright() as p:
    browser=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
    context=browser.new_context(viewport={'width':390,'height':844},service_workers='allow')
    page=context.new_page()
    page.on('console',lambda msg: console_errors.append(msg.text) if msg.type=='error' else None)
    page.on('pageerror',lambda err: page_errors.append(str(err)))
    response=page.goto(base+'index.html',wait_until='domcontentloaded',timeout=30000)
    page.wait_for_function("window.__IELTS_BOOST_BOOT__ && window.__IELTS_BOOST_BOOT__.ready === true",timeout=30000)
    page.wait_for_timeout(1500)
    record('Stage 65 page loads',response and response.status==200,page.title())
    boot=page.evaluate('window.__IELTS_BOOST_BOOT__')
    record('Stage 65 modules ready',boot.get('stage65Reading')=='ready' and boot.get('stage60Listening')=='ready',boot)
    record('Stage65 API exposed',page.evaluate("!!window.IELTSBoostStage65Reading"))
    # Read current navigation labels, then navigate to Reading using visible nav item.
    labels=page.locator('#nav button, #mobileBottom button').all_text_contents()
    record('Navigation populated',len(labels)>0,labels)
    reading=page.locator('#nav button, #mobileBottom button').filter(has_text='Reading').first
    if reading.count()==0:
      reading=page.get_by_text('Reading',exact=True).first
    reading.click(timeout=10000)
    page.wait_for_timeout(800)
    record('Reading page reached',page.locator('.stage65-reading-studio').count()>0 or page.locator('[data-stage65-reading]').count()>0, page.locator('main').inner_text()[:500])
    # Find the Reading Studio heading and first article exercise markers.
    main_text=page.locator('main').inner_text()
    record('Reading Studio UI populated','Reading Intelligence Studio' in main_text or 'Reading Studio' in main_text,main_text[:500])
    record('Reading source article visible','Sleeping on the job' in main_text,main_text[:500])
    # Take screenshot for audit.
    page.screenshot(path=str(ROOT/'docs'/'STAGE65_CHROMIUM_MOBILE.png'),full_page=True)
    record('No uncaught page errors',len(page_errors)==0,page_errors[:5])
    record('No console errors',len(console_errors)==0,console_errors[:5])
    browser.close()
except Exception as exc:
    detail=repr(exc)+'\n'+traceback.format_exc()[-3000:]
    if 'ERR_BLOCKED_BY_ADMINISTRATOR' in detail or "Executable doesn't exist" in detail:
        results.append({'name':'Chromium browser acceptance execution','status':'NOT TESTED','detail':detail})
    else:
        record('Chromium browser acceptance execution',False,detail)
finally:
    server.shutdown()
passed=sum(x['status']=='PASS' for x in results); failed=sum(x['status']=='FAIL' for x in results); not_tested=sum(x['status']=='NOT TESTED' for x in results)
report={'release':'65.0.0-reading-intelligence-studio','suite':'Headless Chromium UI smoke at mobile viewport','passed':passed,'failed':failed,'not_tested':not_tested,'total':len(results),'note':'This is a local headless Chromium UI smoke, not a physical Android/iOS acceptance test or public GitHub Pages deployment.','checks':results,'console_errors':console_errors[:30],'page_errors':page_errors[:30]}
(ROOT/'docs'/'STAGE65_BROWSER_ACCEPTANCE.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print(f'Stage 65 Chromium UI smoke: {passed} PASS; {failed} FAIL; {not_tested} NOT TESTED')
for x in results:
 if x['status']=='FAIL':print('FAIL',x['name'],x['detail'][:1000])
sys.exit(1 if failed else 0)
