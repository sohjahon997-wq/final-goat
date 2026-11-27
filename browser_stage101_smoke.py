#!/usr/bin/env python3
"""Stage101 diagnostic/7-day planner browser smoke with deterministic Stage100 history."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json,sys,tempfile
BASE=Path(__file__).resolve().parents[1]
checks=[]
def ck(name,ok,detail=''):
 checks.append({'name':name,'pass':bool(ok),'detail':str(detail)[:700]})
 print(('PASS' if ok else 'FAIL')+' · '+name+((' — '+str(detail)) if detail else ''),flush=True)
fixture=(BASE/'tests/fixtures/stage101-diagnostic-shell.html').read_text(encoding='utf-8')
config=json.loads((BASE/'data/stage101-mock-diagnostic.json').read_text(encoding='utf-8'))
errors=[]
try:
 with sync_playwright() as p:
  browser=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
  page=browser.new_page(viewport={'width':1440,'height':1050},accept_downloads=True)
  page.set_default_timeout(7000)
  page.on('pageerror',lambda e:errors.append('page:'+str(e)))
  page.on('console',lambda m:errors.append('console:'+m.text) if m.type=='error' else None)
  page.set_content(fixture,wait_until='domcontentloaded')
  page.evaluate('(cfg)=>{window.fetch=async()=>({ok:true,status:200,json:async()=>cfg});}',config)
  page.add_style_tag(path=str(BASE/'assets/css/stage101-mock-diagnostic.css'))
  page.add_script_tag(path=str(BASE/'assets/js/stages/stage101-mock-diagnostic.js'))
  page.evaluate('window.IELTSBoostStage101Diagnostic.init()')
  card=page.locator('#s101-launch-card');card.wait_for()
  ck('Stage101 launcher mounts once immediately after Stage100 card slot and preserves dashboard',card.count()==1 and page.locator('#s100-launch-card').evaluate('(e)=>e.nextElementSibling?.id')=='s101-launch-card' and page.locator('.hero').count()==1)
  card.locator('[data-s101-action=open]').click()
  page.wait_for_selector('.s101-intro')
  ck('Accessible Diagnostic Lab opens and completed-only history excludes partial session',page.locator('.s101-dialog[role=dialog][aria-modal=true]').count()==1 and page.locator('#s101-session option').count()==1 and 's100-complete-fixture' in page.locator('#s101-session').input_value())
  text=page.locator('.s101-content').inner_text()
  ck('Four skill-specific diagnostics use actual raw evidence and show interpretation limits', '31/40' in text and '37/40' in text and '132 / 278' in text and '5/9' in text and 'javob qamrovi' in text.lower() and 'umumiy band' in text.lower())
  ck('Lowest Listening part and Speaking self-reflection are labelled as relative/self-report evidence','Part 2' in text and 'Lexical Resource' in text and 'learner self-rating' in text)
  page.locator('[data-s101-action=create-plan]').click()
  page.wait_for_selector('.s101-day')
  ck('Seven-day personalized plan creates exactly seven actions with rationale and source evidence',page.locator('.s101-day').count()==7 and page.locator('.s101-rationale').count()==7 and page.locator('.s101-proof').count()==7)
  page.locator('[data-s101-note=day-1]').fill('Bugun Part 2 transcriptini tekshirdim.')
  page.locator('[data-s101-note=day-1]').press('Tab')
  saved=page.evaluate("window.__IELTS_BOOST_CORE__.getStateSnapshot().stage101Diagnostic.plans[0].actions[0].note")
  ck('Learner reflection note persists through Stage95 local-state adapter',saved=='Bugun Part 2 transcriptini tekshirdim.')
  page.locator('[data-s101-action=toggle-task][data-s101-task=day-1]').click()
  ck('Task completion updates persistent progress from 0/7 to 1/7', '1/7' in page.locator('.s101-progress').inner_text() and page.evaluate("window.__IELTS_BOOST_CORE__.getStateSnapshot().stage101Diagnostic.plans[0].actions[0].status")=='done')
  with page.expect_download() as dlinfo: page.locator('[data-s101-action=export]').click()
  with tempfile.TemporaryDirectory(prefix='final-goat-stage101-export-') as export_dir:
   target=Path(export_dir)/'STAGE101_BROWSER_EXPORTED_PLAN.json'
   dlinfo.value.save_as(str(target))
   exported=json.loads(target.read_text(encoding='utf-8'))
   ck('Plan JSON export includes source session and seven editable action rows without private clips/drafts',exported['plan']['sourceSessionId']=='s100-complete-fixture' and len(exported['plan']['actions'])==7 and 'clips' not in json.dumps(exported) and 'drafts' not in json.dumps(exported))
  page.set_viewport_size({'width':375,'height':812})
  ck('Mobile layout keeps diagnostic and plan usable within viewport',page.locator('.s101-dialog').evaluate('(e)=>e.getBoundingClientRect().width')<=375 and page.locator('.s101-day').count()==7)
  page.keyboard.press('Escape')
  ck('Escape closes dialog and restores launcher focus',page.locator('#s101-overlay').is_hidden() and card.locator('[data-s101-action=open]').evaluate('(e)=>document.activeElement===e'))
  ck('No browser console or uncaught JS errors',not errors,'; '.join(errors[:5]))
  browser.close()
except Exception as exc:
 ck('Browser smoke completed without uncaught automation error',False,repr(exc))
failed=[x for x in checks if not x['pass']]
report={'release':'101.0.0-mock-diagnostic-action-plan','suite':'Stage101 Chromium full mock diagnostic and 7-day action plan smoke','passed':len(checks)-len(failed),'failed':len(failed),'total':len(checks),'checks':checks,'scope_note':'Uses deterministic completed Stage100 section evidence and a stubbed Stage95 local storage adapter; this does not imply official IELTS scoring or real Android/GitHub Pages acceptance.'}
(BASE/'docs').mkdir(exist_ok=True);(BASE/'docs'/'STAGE101_BROWSER_QA.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print(f"\nSTAGE 101 BROWSER SMOKE: {report['passed']}/{report['total']} PASS")
if failed: sys.exit(1)
