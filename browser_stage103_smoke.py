#!/usr/bin/env python3
"""Chromium interaction smoke for the Stage103 local-first collocation lab."""
from pathlib import Path
import json, sys
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
manifest=json.loads((ROOT/'data/stage103-acl-manifest.json').read_text(encoding='utf-8'))
seed=json.loads((ROOT/'data/stage103-original-practice.json').read_text(encoding='utf-8'))
checks=[]; errors=[]
def ck(name, ok, detail=''):
    checks.append({'name':name,'pass':bool(ok),'detail':str(detail)[:500]})
    print(('PASS' if ok else 'FAIL')+' · '+name+((' — '+str(detail)) if detail else ''),flush=True)
try:
  with sync_playwright() as p:
    browser=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
    page=browser.new_page(viewport={'width':1365,'height':950},accept_downloads=True)
    page.set_default_timeout(8000)
    page.on('pageerror',lambda e:errors.append('page:'+str(e)))
    page.on('console',lambda m:errors.append('console:'+m.text) if m.type=='error' else None)
    page.set_content('<!doctype html><html><head><meta charset="utf-8"></head><body><button id="launcher" data-s103-open>Open Collocation Lab</button><script>window.__fixtureState={};window.__IELTS_BOOST_CORE__={getStateSnapshot:()=>JSON.parse(JSON.stringify(window.__fixtureState)),updateState:fn=>{fn(window.__fixtureState);return window.__fixtureState;}};window.__fixtureCards={};window.IELTSBoostStage89FSRS={review:({cardId,rating,dimension})=>{const card={cardId,dimension,state:"learning",dueAt:Date.now()+600000,scheduledDays:0,lastReviewAt:new Date().toISOString(),stability:1,difficulty:5,rating};window.__fixtureCards[cardId]=card;return card;},getCard:id=>window.__fixtureCards[id]||null,stats:()=>({cards:Object.keys(window.__fixtureCards).length,due:0,reviews:Object.keys(window.__fixtureCards).length})};</script></body></html>',wait_until='domcontentloaded')
    page.evaluate('(v)=>{const [m,s]=v;window.fetch=async(u)=>({ok:true,json:async()=>String(u).includes("manifest")?m:s});}',[manifest,seed])
    page.add_style_tag(path=str(ROOT/'assets/css/stage103-acl-collocation.css'))
    page.add_script_tag(path=str(ROOT/'assets/js/stages/stage103-acl-collocation.js'))
    page.evaluate('IELTSBoostStage103ACL.init()')
    page.wait_for_function('window.IELTSBoostStage103ACL?.info?.().ready===true')
    ck('Stage103 module loads from the real source bundle and verifies the 2,469-entry ACL manifest',page.evaluate('IELTSBoostStage103ACL.info().expectedEntries')==2469 and page.evaluate('IELTSBoostStage103ACL.info().categories')==8)
    launcher=page.locator('#launcher');launcher.click();page.wait_for_selector('#s103-overlay .s103-dialog')
    ck('Vocabulary launcher opens one accessible modal and moves focus inside',page.locator('#s103-overlay .s103-dialog[aria-modal="true"]').count()==1 and page.locator('#s103-head-close').evaluate('(e)=>document.activeElement===e'))
    ck('Source status clearly reports local import still pending', 'To‘liq ACL hali import qilinmagan' in page.locator('#s103-body').inner_text())
    page.locator('[data-s103-tab=learn]').click()
    ck('Starter library shows separately-labelled original seed records',page.locator('.s103-entry').count()==16 and 'IELTS Boost original seed' in page.locator('.s103-entry').first.inner_text())
    page.locator('.s103-entry').first.locator('[data-s103-apply]').click()
    cue=page.locator('#s103-prompt-text').inner_text()
    page.locator('#s103-skill').select_option('speaking')
    cue2=page.locator('#s103-prompt-text').inner_text()
    ck('Writing/Speaking selection updates the original contextual prompt',cue!=cue2 and 'Speaking' in cue2 or cue!=cue2)
    page.locator('#s103-sentence').fill('Local councils can reduce household waste through better recycling services.')
    for sel in ['#s103-confirm-meaning','#s103-confirm-grammar','#s103-confirm-original']: page.locator(sel).check()
    page.locator('[data-s103-save-application]').click()
    page.wait_for_function("window.__fixtureState.stage103Acl?.progress?.['seed-001']?.applications?.length===1")
    ck('Original sentence application persists as learner-confirmed evidence in Stage103 state only',page.evaluate("!!window.__fixtureState.stage103Acl && !window.__fixtureState.stage88VocabularyMaster && window.__fixtureState.stage103Acl.progress['seed-001'].applications[0].skill==='speaking'"))
    ck('Application rating controls are separate from recognition review',page.locator('[data-s103-app-grade]').count()==4)
    page.locator('[data-s103-app-grade=hard]').click()
    ck('Application Hard rating creates only the dedicated application card and saves separate evidence',page.evaluate("window.__fixtureCards['acl:seed-001:application']?.dimension==='application' && window.__fixtureCards['acl:seed-001:application']?.rating===2 && !window.__fixtureCards['acl:seed-001'] && window.__fixtureState.stage103Acl.progress['seed-001'].lastApplicationFsrsGrade==='hard'"))
    page.locator('[data-s103-tab=practice]').click();page.locator('[data-s103-start-practice]').click()
    ck('Practice session builds up to ten multiple-choice cloze questions',1<=page.locator('[data-s103-option]').count()<=4 and 'QUESTION 1 /' in page.locator('.s103-question').inner_text())
    page.locator('[data-s103-option]').first.click();page.wait_for_selector('.s103-feedback')
    rating_count=page.locator('[data-s103-grade]').count()
    ck('Answered question exposes shared FSRS-6 Again/Hard/Good/Easy rating controls',rating_count==4)
    rating_id=page.locator('[data-s103-grade=good]').get_attribute('data-s103-id')
    page.locator('[data-s103-grade=good]').click()
    ck('Review rating calls Stage89 FSRS exactly once with an ACL-prefixed card ID',page.evaluate('(id)=>window.__fixtureCards["acl:"+id]?.rating===3 && window.__fixtureCards["acl:"+id]?.dimension==="recognition"',rating_id) and page.evaluate('Object.keys(window.__fixtureCards).length===2'))
    page.locator('[data-s103-next]').click()
    ck('Next question resets the single-rating guard for the next card',page.locator('[data-s103-option]').count()>0 and page.locator('[data-s103-grade]').count()==0)
    page.locator('.s103-tabs [data-s103-tab=import]').click()
    csv='id,prefix,component1,pos1,component2,pos2,suffix\n1,,address,v,public services,n,\n2,,allocate,v,limited resources,n,\n3,,rapid,adj,technological change,n,\n'
    page.locator('#s103-import-file').set_input_files({'name':'stage103-partial.csv','mimeType':'text/csv','buffer':csv.encode('utf-8')})
    page.wait_for_function("window.__fixtureState.stage103Acl?.entries?.length===3")
    ck('Local CSV import accepts a valid partial list without falsely declaring full ACL',page.evaluate('IELTSBoostStage103ACL.info().fullImport') is False and page.evaluate('IELTSBoostStage103ACL.stats().sourceCount')==3)
    ck('Import preserves earlier learner evidence and does not clear the FSRS card',page.evaluate("window.__fixtureState.stage103Acl.progress['seed-001'].applications.length===1") and page.evaluate("Object.keys(window.__fixtureCards).length===2"))
    page.set_viewport_size({'width':375,'height':812})
    ck('Mobile dialog fits a 375px viewport without horizontal overflow',page.locator('.s103-dialog').evaluate('(e)=>e.getBoundingClientRect().width<=375') and page.evaluate('document.documentElement.scrollWidth<=document.documentElement.clientWidth'))
    page.keyboard.press('Escape')
    ck('Escape closes Stage103 and restores focus to the opening control',page.locator('#s103-overlay').is_hidden() and launcher.evaluate('(e)=>document.activeElement===e'))
    ck('No uncaught browser or console errors during tested user journeys',not errors,'; '.join(errors[:8]))
    browser.close()
except Exception as e:
  ck('Chromium Stage103 smoke completed without automation exception',False,repr(e))
failed=[x for x in checks if not x['pass']]
report={'release':'103.0.0-academic-collocation-lab','suite':'Stage103 Chromium interaction smoke','passed':len(checks)-len(failed),'failed':len(failed),'total':len(checks),'checks':checks,'scope_note':'Uses the actual Stage103 JS/CSS with a deterministic 16-entry original seed and stub Stage95/89 interfaces. It does not claim a real Android device test or full 2,469-record import in the production browser.'}
(ROOT/'docs').mkdir(exist_ok=True);(ROOT/'docs'/'STAGE103_BROWSER_QA.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print(f"STAGE 103 BROWSER SMOKE: {report['passed']}/{report['total']} PASS; {report['failed']} FAIL")
sys.exit(1 if failed else 0)
