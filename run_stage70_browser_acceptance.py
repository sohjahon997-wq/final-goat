#!/usr/bin/env python3
"""Stage 70 responsive Chromium acceptance: app boot, Reading integration, ledger, adaptive UI and clock."""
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
    results.append({'name':name,'status':'PASS' if ok else 'FAIL','detail':str(detail)[:1200]})
try:
  with sync_playwright() as p:
    browser=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
    context=browser.new_context(viewport={'width':390,'height':844},service_workers='allow')
    page=context.new_page()
    page.on('console',lambda msg: console_errors.append(msg.text) if msg.type=='error' else None)
    page.on('pageerror',lambda err: page_errors.append(str(err)))
    response=page.goto(base+'index.html',wait_until='domcontentloaded',timeout=30000)
    page.wait_for_function("window.__IELTS_BOOST_BOOT__ && window.__IELTS_BOOST_BOOT__.ready === true",timeout=40000)
    page.wait_for_timeout(1000)
    boot=page.evaluate('window.__IELTS_BOOST_BOOT__')
    record('Application starts under Stage72 release',response and response.status==200 and boot.get('release')=='72.0.0-speaking-intelligence',boot)
    record('Stage65 and Stage69 remain ready',boot.get('stage65Reading')=='ready' and boot.get('stage69ResourceCount',0)>=10,boot)
    record('Stage70 module ready with 11 types',boot.get('stage70QuestionTypes')==11 and boot.get('stage70EvidenceLedger') is True,boot)
    labels=page.locator('#nav button, #mobileBottom button').all_text_contents()
    reading=page.locator('#nav button, #mobileBottom button').filter(has_text='Reading').first
    if reading.count()==0: reading=page.get_by_text('Reading',exact=True).first
    reading.click(timeout=12000)
    page.wait_for_selector('[data-s70-panel]',timeout=15000)
    page.wait_for_timeout(400)
    record('Stage65 Reading Studio preserved',page.locator('[data-s65-panel]').count()==1)
    record('Stage70 panel mounted beside Stage65',page.locator('[data-s70-panel]').count()==1,page.locator('[data-s70-panel]').inner_text()[:260])
    record('All 11 playbook options rendered',page.locator('[data-s70-strategy-type] option').count()==11,page.locator('[data-s70-strategy-type] option').count())
    record('Evidence ledger controls rendered',page.locator('[data-s70-evidence="location"]').count()==1 and page.locator('[data-s70-action="add-evidence"]').count()==1)
    record('Practice clock starts at 60 minutes',page.locator('[data-s70-clock-value]').inner_text()=='60:00',page.locator('[data-s70-clock-value]').inner_text())
    # Dynamic task-type playbook.
    page.locator('[data-s70-strategy-type]').select_option('matching_headings')
    record('Strategy selector swaps playbook', 'paragraph' in page.locator('[data-s70-type-detail]').inner_text().lower() and 'main idea' in page.locator('[data-s70-type-detail]').inner_text().lower(),page.locator('[data-s70-type-detail]').inner_text()[:300])
    # Submit a learner-created evidence row (not a copied test question).
    page.locator('[data-s70-evidence="question"]').fill('Q4 / my practice')
    page.locator('[data-s70-evidence="type"]').select_option('true_false_not_given')
    page.locator('[data-s70-evidence="location"]').fill('Paragraph C, PDF page 8')
    page.locator('[data-s70-evidence="paraphrase"]').fill('The question claim is narrower than the text statement.')
    page.locator('[data-s70-evidence="reasoning"]').fill('I checked the full sentence and adjacent contrast before deciding.')
    page.locator('[data-s70-evidence="outcome"]').select_option('unsure')
    page.locator('[data-s70-action="add-evidence"]').click()
    page.wait_for_timeout(250)
    record('Evidence row saves and renders',page.locator('.s70-evidence-row').count()==1,page.locator('.s70-evidence-list').inner_text()[:300])
    # Save self-calibration and ensure adaptive profile renders a repair action.
    page.locator('[data-s70-rating-details] summary').click() if page.locator('[data-s70-rating-details]').count() else page.locator('.s70-rating-details summary').click()
    page.locator('[data-s70-rating="paraphrase"]').select_option('1')
    page.locator('[data-s70-rating="evidence"]').select_option('2')
    page.locator('[data-s70-action="save-ratings"]').click()
    record('Skill calibration saves',page.locator('[data-s70-rating-status]').inner_text().lower().find('saved')>=0)
    record('Adaptive recommendation visible',page.locator('.s70-repair-card').count()>=1)
    # Clock tick + pause control.
    page.locator('[data-s70-clock="start"]').click()
    page.wait_for_timeout(2200)
    ticked=page.locator('[data-s70-clock-value]').inner_text()
    page.locator('[data-s70-clock="pause"]').click()
    record('60-minute practice clock ticks and pauses',ticked in ['59:59','59:58','59:57'],ticked)
    # Verify mobile viewport does not create an unintended horizontal page overflow.
    dims=page.evaluate('({width:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth})')
    record('Mobile layout has no document-level horizontal overflow',dims['scroll']<=dims['width']+2,dims)
    page.screenshot(path=str(ROOT/'docs'/'STAGE70_CHROMIUM_MOBILE.png'),full_page=True)
    record('No uncaught browser exceptions',len(page_errors)==0,page_errors[:5])
    record('No console errors',len(console_errors)==0,console_errors[:8])
    browser.close()
except Exception as exc:
    detail=repr(exc)+'\n'+traceback.format_exc()[-1800:]
    if 'ERR_BLOCKED_BY_ADMINISTRATOR' in detail or "Executable doesn't exist" in detail:
        results.append({'name':'Chromium browser acceptance execution','status':'NOT TESTED','detail':detail})
    else:
        record('Chromium browser acceptance execution',False,detail)
finally:
    server.shutdown()
passed=sum(x['status']=='PASS' for x in results); failed=sum(x['status']=='FAIL' for x in results); not_tested=sum(x['status']=='NOT TESTED' for x in results)
report={'release':'72.0.0-speaking-intelligence','suite':'Headless Chromium mobile UI acceptance at /final-goat/','passed':passed,'failed':failed,'not_tested':not_tested,'total':len(results),'note':'Local headless Chromium, not physical Android acceptance or a public GitHub Pages deployment.','checks':results,'console_errors':console_errors[:30],'page_errors':page_errors[:30]}
(ROOT/'docs'/'STAGE70_BROWSER_ACCEPTANCE.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print(f'Stage 70 Chromium UI acceptance: {passed} PASS; {failed} FAIL; {not_tested} NOT TESTED; total {len(results)}')
for item in results:
    if item['status']=='FAIL': print('FAIL',item['name'],item['detail'][:900])
sys.exit(1 if failed else 0)
