#!/usr/bin/env python3
"""Stage102 Chromium timeline/comparison smoke with deterministic Stage100/101 fixtures."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json,sys,tempfile
BASE=Path(__file__).resolve().parents[1]
checks=[]
def ck(name,ok,detail=''):
    checks.append({'name':name,'pass':bool(ok),'detail':str(detail)[:700]})
    print(('PASS' if ok else 'FAIL')+' · '+name+((' — '+str(detail)) if detail else ''),flush=True)
fixture=(BASE/'tests/fixtures/stage102-progress-shell.html').read_text(encoding='utf-8')
config=json.loads((BASE/'data/stage102-mock-progress.json').read_text(encoding='utf-8'))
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
  page.add_style_tag(path=str(BASE/'assets/css/stage102-mock-progress.css'))
  page.add_script_tag(path=str(BASE/'assets/js/stages/stage102-mock-progress-timeline.js'))
  page.evaluate('window.IELTSBoostStage102Progress.init()')
  card=page.locator('#s102-launch-card');card.wait_for()
  ck('Stage102 launcher mounts once after Stage101 without replacing dashboard',card.count()==1 and page.locator('#s101-launch-card').evaluate('(e)=>e.nextElementSibling?.id')=='s102-launch-card' and page.locator('#app').count()==1)
  card.locator('[data-s102-action=open]').click();page.wait_for_selector('.s102-intro')
  ck('Accessible modal opens and filters out partial Full Mock history',page.locator('.s102-dialog[role=dialog][aria-modal=true]').count()==1 and page.locator('.s102-table tbody tr').count()==3)
  ck('Timeline displays four skill metrics in separate columns',all(x in page.locator('.s102-table').inner_text() for x in ['LISTENING','READING','WRITING','SPEAKING']) and '32/40' in page.locator('.s102-table').inner_text())
  comp=page.locator('.s102-content').inner_text()
  ck('Default comparison selects two distinct sessions and displays separate deltas','Listening raw score' in comp and 'Reading answered coverage' in comp and 'Task 1 word count' in comp and 'Speaking · Lexical Resource' in comp and '+3' in comp)
  ck('Same form ID enables raw Listening delta with retake caveat','Same form ID' in comp and 'eslab qolish' in comp)
  page.locator('[data-s102-select=baseline]').select_option('mock-one')
  comp=page.locator('.s102-content').inner_text()
  ck('Changing baseline recomputes comparison with valid form evidence','mock-one' in comp and 'Listening raw score' in comp)
  # A different test form must withhold the raw score delta.
  page.locator('[data-s102-select=target]').select_option('mock-two')
  ck('Changing target updates metric values without inventing composite progress','No composite band' in page.locator('.s102-intro').inner_text() and page.locator('.s102-metric').count()>8)
  # Pick oldest form-B as baseline and newest form-A as target.
  page.locator('[data-s102-select=baseline]').select_option('mock-one')
  page.locator('[data-s102-select=target]').select_option('mock-three')
  state=page.locator('.s102-content').inner_text()
  ck('Different Listening form IDs explicitly show Not comparable and no score delta','Not comparable' in state and 'Turli testlar qiyinligi' in state)
  ck('Repeated process signals are visible without labelling them official skill weaknesses',page.locator('.s102-signal').count()>=2 and 'examiner bahosi emas' in state)
  page.locator('[data-s102-note]').fill('Mock paytida internet uzilib qoldi; keyingi safar offline tayyorlayman.')
  page.locator('[data-s102-note]').dispatch_event('change')
  saved=page.evaluate("window.__fixtureState.stage102MockProgress.notes['mock-three']")
  ck('Learner context note persists only under Stage102 local metadata',saved.startswith('Mock paytida internet'))
  with tempfile.TemporaryDirectory(prefix='final-goat-stage102-export-') as export_dir:
   export_root=Path(export_dir)
   with page.expect_download() as dlinfo: page.locator('[data-s102-action=export-json]').click()
   json_export=export_root/'STAGE102_BROWSER_EXPORT.json'
   dlinfo.value.save_as(str(json_export))
   exported=json.loads(json_export.read_text(encoding='utf-8'))
   ck('JSON export includes history, comparison and method rules but no private essay/audio',len(exported['sessions'])==3 and exported['comparison']['valid'] and 'methodology' in exported and 'drafts' not in json.dumps(exported) and 'clips' not in json.dumps(exported))
   with page.expect_download() as csvinfo: page.locator('[data-s102-action=export-csv]').click()
   csv_export=export_root/'STAGE102_BROWSER_EXPORT.csv'
   csvinfo.value.save_as(str(csv_export))
   csv=csv_export.read_text(encoding='utf-8-sig')
   ck('CSV export is UTF-8 and includes one row per complete session',csv.count('mock-')==3 and 'listening_test_id' in csv)
  page.set_viewport_size({'width':375,'height':812})
  ck('Mobile view remains within 375px viewport with stacked compare controls',page.locator('.s102-dialog').evaluate('(e)=>e.getBoundingClientRect().width')<=375 and page.locator('.s102-select-field').count()==2)
  page.keyboard.press('Escape')
  ck('Escape closes dialog and restores launcher focus',page.locator('#s102-overlay').is_hidden() and card.locator('[data-s102-action=open]').evaluate('(e)=>document.activeElement===e'))
  ck('No browser console or uncaught JavaScript errors',not errors,'; '.join(errors[:6]))
  browser.close()
except Exception as exc:
 ck('Browser smoke completed without uncaught automation error',False,repr(exc))
failed=[x for x in checks if not x['pass']]
report={'release':'103.0.0-academic-collocation-lab','suite':'Stage102 Chromium longitudinal mock timeline and evidence comparison smoke','passed':len(checks)-len(failed),'failed':len(failed),'total':len(checks),'checks':checks,'scope_note':'Uses deterministic fixture sessions and a stubbed local Stage95 adapter; it does not imply official IELTS score prediction, physical Android acceptance or public GitHub Pages deployment.'}
(BASE/'docs').mkdir(exist_ok=True);(BASE/'docs'/'STAGE102_BROWSER_QA.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print(f"\nSTAGE 102 BROWSER SMOKE: {report['passed']}/{report['total']} PASS")
if failed: sys.exit(1)
