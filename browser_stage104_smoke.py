#!/usr/bin/env python3
"""Chromium end-to-end acceptance for Stage104 over the one Stage89 scheduler."""
from pathlib import Path
import json, sys
from datetime import date, timedelta
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
checks=[]; errors=[]
def ck(name, ok, detail=''):
    checks.append({'name':name,'pass':bool(ok),'detail':str(detail)[:600]})
    print(('PASS' if ok else 'FAIL')+' · '+name+((' — '+str(detail)) if detail else ''),flush=True)
try:
  with sync_playwright() as p:
    browser=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
    page=browser.new_page(viewport={'width':1280,'height':900})
    page.set_default_timeout(8000)
    page.on('pageerror',lambda e:errors.append('page:'+str(e)))
    page.on('console',lambda m:errors.append('console:'+m.text) if m.type=='error' else None)
    configs={name:json.loads((ROOT/'data'/name).read_text(encoding='utf-8')) for name in ['stage89-fsrs.json','stage104-fsrs-study-plan.json','stage90-learning-loop.json']}
    html='''<!doctype html><html><head><meta charset="utf-8"></head><body><main id="app"></main><div id="toast"></div><script>
      window.__configs=__CONFIGS__;window.fetch=async(url)=>{const key=String(url).split('/').pop();return {ok:!!window.__configs[key],status:window.__configs[key]?200:404,json:async()=>JSON.parse(JSON.stringify(window.__configs[key]))};};
      const now=Date.now();window.__state={stage89FSRS:{schema:1,desiredRetention:.9,cards:{'acl:501':{cardId:'acl:501',state:'review',stability:10,difficulty:5,lastReviewAt:new Date(now-10*86400000).toISOString(),dueAt:now-1000,scheduledDays:10,elapsedDays:10,lastGrade:'Good',reps:5,lapses:0,createdAt:new Date(now-30*86400000).toISOString(),algorithm:'FSRS-6'}},reviews:[{cardId:'acl:501',rating:'Good',at:new Date(now-10*86400000).toISOString(),algorithm:'FSRS-6'}]}};
      window.__IELTS_BOOST_CORE__={getStateSnapshot:()=>JSON.parse(JSON.stringify(window.__state)),updateState:(fn)=>{fn(window.__state);return JSON.parse(JSON.stringify(window.__state));}};
      window.IELTSBoostStage75Focus={getErrors:()=>[],getProfile:()=>({}),markResolved:()=>true};
    </script></body></html>'''.replace('__CONFIGS__',json.dumps(configs,ensure_ascii=False))
    page.set_content(html,wait_until='domcontentloaded')
    page.add_style_tag(path=str(ROOT/'assets/css/stage89-90-learning-loop.css'))
    # Mirror production boot dependency order: Stage118's pure learning-policy contract precedes Stage104.
    page.add_script_tag(path=str(ROOT/'assets/js/core/learning-intelligence-contract.js'))
    page.evaluate('IELTSBoostLearningIntelligenceContract.init()')
    page.add_script_tag(path=str(ROOT/'assets/js/stages/stage89-fsrs-scheduler.js'))
    page.add_script_tag(path=str(ROOT/'assets/js/stages/stage104-fsrs-study-plan.js'))
    page.add_script_tag(path=str(ROOT/'assets/js/stages/stage90-learning-loop.js'))
    page.evaluate('IELTSBoostStage89FSRS.init()')
    page.evaluate('IELTSBoostStage104StudyPlan.init()')
    page.evaluate('IELTSBoostStage90LearningLoop.init()')
    ck('Stage104 runtime initializes over the existing Stage89 scheduler, not a second scheduler',page.evaluate("IELTSBoostStage104StudyPlan.info().schedulerCount===1 && IELTSBoostStage104StudyPlan.info().algorithm==='FSRS-6' && window.IELTSBoostStage89FSRS.info().algorithm==='FSRS-6'"))
    page.locator('[data-s89-open]').click()
    page.wait_for_selector('#s89-fsrs-overlay:not([hidden])')
    ck('FSRS screen opens and shows the existing due card',page.locator('[data-s90-rate="acl:501"]').count()==4 and '1' in page.locator('.s90-panel').first.inner_text())
    ck('Fresh learner retention starts at 90 percent',page.locator('#s89-retention').input_value()=='90' and page.locator('#s89-retention-value').inner_text()=='90%')
    ck('Recognition and application counts are visibly separated', 'Tanish kartalari: 1' in page.locator('.s90-panel').first.inner_text() and 'Qo‘llash kartalari: 0' in page.locator('.s90-panel').first.inner_text())
    exam=(date.today()+timedelta(days=60)).isoformat()
    page.locator('#s104-exam-date').fill(exam)
    page.locator('[data-s90-action="exam-date-save"]').click()
    plan=page.evaluate('IELTSBoostStage104StudyPlan.getExamPlan()')
    ck('84-day exam window and local date are saved and correctly classified',plan['configured'] and plan['examDate']==exam and plan['windowDays']==84 and plan['status']=='active' and plan['dayNumber']==24)
    ck('Existing review card remains present after setting the exam date',page.evaluate("!!IELTSBoostStage89FSRS.getCard('acl:501') && IELTSBoostStage89FSRS.stats().reviews===1"))
    page.locator('#s89-retention').fill('95')
    page.locator('[data-s90-action="retention"]').click()
    ck('Learner can change retention without changing scheduler identity',page.evaluate("IELTSBoostStage89FSRS.stats().desiredRetention===.95 && IELTSBoostStage104StudyPlan.info().schedulerCount===1"))
    page.locator('[data-s90-rate="acl:501"][data-grade="again"]').click()
    ck('Again rating updates the existing recognition card and append-only history',page.evaluate("IELTSBoostStage89FSRS.getCard('acl:501').lastGrade==='Again' && IELTSBoostStage89FSRS.stats().reviews===2 && IELTSBoostStage89FSRS.stats().applicationCards===0"))
    page.locator('[data-s90-action="exam-date-clear"]').click()
    ck('Clearing exam date removes deadline policy but preserves cards and all review rows',page.evaluate("IELTSBoostStage104StudyPlan.getExamPlan().status==='no-date' && IELTSBoostStage89FSRS.stats().cards===1 && IELTSBoostStage89FSRS.stats().reviews===2"))
    page.set_viewport_size({'width':375,'height':812})
    ck('Stage104 exam planning screen remains usable on mobile',page.locator('#s104-exam-date').is_visible() and page.evaluate('document.documentElement.scrollWidth<=document.documentElement.clientWidth'))
    ck('No uncaught browser or console errors during the Stage104 user journey',not errors,'; '.join(errors[:10]))
    browser.close()
except Exception as e:
  ck('Chromium Stage104 acceptance completed without automation exception',False,repr(e))
failed=[x for x in checks if not x['pass']]
report={'release':'104.0.0-fsrs6-study-plan','suite':'Stage104 Chromium user-journey smoke','passed':len(checks)-len(failed),'failed':len(failed),'total':len(checks),'checks':checks,'scope_note':'Uses actual Stage89, Stage104 and Stage90 browser modules, deterministic in-memory Core storage and a legacy due card fixture. Does not claim physical Android or Node24 ts-fsrs package execution.'}
(ROOT/'docs').mkdir(exist_ok=True);(ROOT/'docs'/'STAGE104_BROWSER_QA.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print(f"STAGE 104 BROWSER SMOKE: {report['passed']}/{report['total']} PASS; {report['failed']} FAIL")
sys.exit(1 if failed else 0)
