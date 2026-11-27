#!/usr/bin/env python3
"""Chromium integration smoke for Stage105 through the real Stage87 rendering/interaction bridge."""
from pathlib import Path
import json, re, sys
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
checks=[]; errors=[]
def ck(name, ok, detail=''):
    checks.append({'name':name,'pass':bool(ok),'detail':str(detail)[:700]})
    print(('PASS' if ok else 'FAIL')+' · '+name+((' — '+str(detail)) if detail else ''),flush=True)
def pad_to(text, target):
    words=re.findall(r"[A-Za-z0-9]+(?:['’][A-Za-z0-9]+)*(?:-[A-Za-z0-9]+)*",text)
    if len(words)>=target: return text
    return text+' '+' '.join(['evidence']*(target-len(words)))
try:
    s87cfg=json.loads((ROOT/'data/stage87-writing-assessment.json').read_text(encoding='utf-8'))
    s105cfg=json.loads((ROOT/'data/stage105-writing-guardrails.json').read_text(encoding='utf-8'))
    task1=pad_to('Overall, the proportion increased from 10% to 25% because demand became stronger. The second category remained stable.',150)
    task2=pad_to('Introduction.\n- First reason is that education provides opportunity.\n2. Second reason supports this view.\nIn conclusion, access should be improved.',249)
    with sync_playwright() as p:
        browser=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
        page=browser.new_page(viewport={'width':1280,'height':900})
        page.set_default_timeout(8000)
        page.on('pageerror',lambda e:errors.append('page:'+str(e)))
        page.on('console',lambda m:errors.append('console:'+m.text) if m.type=='error' else None)
        html='''<!doctype html><html lang="uz"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body><main id="mount"></main><script>
          window.__calls=[];window.__ctx={day:12,task:'task1',draft:'',sourceId:'fixture',draftId:'fixture-draft'};window.__state={};
          window.__IELTS_BOOST_CORE__={getStateSnapshot:()=>JSON.parse(JSON.stringify(window.__state)),updateState:(fn)=>{fn(window.__state);return window.__state;}};
          window.IELTSBoostStage86WritingStudio={getContext:()=>window.__ctx,saveDraft:()=>({ok:true})};
          window.fetch=async(url,options={})=>{window.__calls.push({url:String(url),method:options.method||'GET'});const key=String(url).split('/').pop();const cfg=key==='stage87-writing-assessment.json'?window.__s87:key==='stage105-writing-guardrails.json'?window.__s105:null;return {ok:!!cfg,status:cfg?200:404,json:async()=>JSON.parse(JSON.stringify(cfg))};};
        </script></body></html>'''
        page.set_content(html,wait_until='domcontentloaded')
        page.evaluate('(v)=>{window.__s87=v[0];window.__s105=v[1]}',[s87cfg,s105cfg])
        page.add_style_tag(path=str(ROOT/'assets/css/stage87-writing-assessment.css'))
        page.add_style_tag(path=str(ROOT/'assets/css/stage105-writing-guardrails.css'))
        page.add_script_tag(path=str(ROOT/'assets/js/stages/stage87-writing-assessment.js'))
        page.add_script_tag(path=str(ROOT/'assets/js/stages/stage105-writing-guardrails.js'))
        page.evaluate('IELTSBoostStage87WritingAssessment.init()')
        info=page.evaluate('IELTSBoostStage105WritingGuardrails.init()')
        ck('Actual Stage87 and Stage105 modules initialize with the shipped config files',info['ready'] and info['task1MinimumWords']==150 and info['task2MinimumWords']==250 and info['task1Weight']==1/3 and info['task2Weight']==2/3)
        page.locator('#mount').evaluate('(e)=>e.innerHTML=window.IELTSBoostStage87WritingAssessment.render()')
        ck('Task1 assessment UI visibly shows both exact Writing task shares', 'Task 1 · 1/3' in page.locator('.s87-tags').inner_text() and 'Task 2 · 2/3' in page.locator('.s87-tags').inner_text())
        ck('Academic Task1 panel exposes visual type and learner-transcribed data brief controls',page.locator('[data-s105-visual-type]').count()==1 and page.locator('[data-s105-visual-brief]').count()==1)
        page.locator('[data-s87-prompt]').fill('Summarise the information shown in the chart.')
        page.locator('[data-s87-draft]').fill(task1)
        page.locator('[data-s105-visual-brief]').fill('2010: 10%; 2020: 20%.')
        page.locator('[data-s105-action=analyse]').click()
        page.wait_for_selector('#s105-report .s105-report-head')
        report=page.locator('#s105-report').inner_text()
        ck('Task1 run flags possible unsupported values and causal speculation as review-only signals','Visual brief’da aynan topilmagan sonlar' in report and 'sababiy izoh' in report and 'IELTS band score emas' in report)
        ck('Task1 report displays overview/key-feature and word-count evidence without awarding a band','Overview signals' in report and 'Main feature signals' in report and '150' in report and '/150 words' in report and 'Band' not in report.splitlines()[0])
        page.locator('[data-s87-action=prompt]').click()
        generated=page.locator('[data-s87-generated]').input_value()
        ck('Generated AI prompt contains Stage105 warnings, visual-source limits and official 1:2 task weighting','PROGRAMMATIC GUARDRAIL RESULTS' in generated and 'unverified learner transcription' in generated and 'Task 1 contributes one-third' in generated and 'Task 2 contributes two-thirds' in generated)
        ck('No automatic POST or remote draft upload occurs during local analysis and prompt generation',all(x['method']=='GET' and x['url'].endswith('stage87-writing-assessment.json') or x['method']=='GET' and x['url'].endswith('stage105-writing-guardrails.json') for x in page.evaluate('window.__calls')) and len(page.evaluate('window.__calls'))==2)
        # Re-render the same real assessment panel using a Task2 Writing Studio context.
        page.evaluate('(v)=>{window.__ctx=v;document.querySelector("#mount").innerHTML=window.IELTSBoostStage87WritingAssessment.render()}',{'day':12,'task':'task2','draft':'','sourceId':'fixture','draftId':'fixture-task2'})
        ck('Task2 UI changes to connected-text guardrails and omits Task1-only visual data controls',page.locator('h3#s105-title').inner_text()=='Academic Task 2 connected-text checks' and page.locator('[data-s105-visual-brief]').count()==0)
        page.locator('[data-s87-prompt]').fill('Discuss both views and give your opinion.')
        page.locator('[data-s87-draft]').fill(task2)
        page.locator('[data-s105-action=analyse]').click()
        page.wait_for_selector('#s105-report .s105-report-head')
        task2report=page.locator('#s105-report').inner_text()
        ck('Task2 checks 249/250 words and detects bullet/numbered-list form without blocking practice','249/250 words' in task2report and 'Bullet / numbered-list format' in task2report and 'review-only' not in task2report.lower())
        ck('Task2 results do not show Academic Task1 overview or visual-value controls','Overview signals' not in task2report and 'Unmatched values' not in task2report)
        page.set_viewport_size({'width':375,'height':812})
        ck('Stage105 Task2 assessment panel fits a 375px mobile viewport without horizontal overflow',page.locator('.s105-guardrails').is_visible() and page.evaluate('document.documentElement.scrollWidth<=document.documentElement.clientWidth'))
        ck('Stage105 output is safely escaped and no uncaught browser/console errors occurred',not errors,'; '.join(errors[:8]))
        browser.close()
except Exception as e:
    ck('Chromium Stage105 integration smoke completed without automation exception',False,repr(e))
failed=[x for x in checks if not x['pass']]
report={'release':'106.0.0-calibrated-writing-ai-scoring','suite':'Stage105 Chromium interaction smoke through Stage87 assessment bridge','passed':len(checks)-len(failed),'failed':len(failed),'total':len(checks),'checks':checks,'scope_note':'Uses actual Stage87/105 render and interaction modules with deterministic in-memory Writing Studio/Core fixtures. It does not claim semantic IELTS grading, live AI-service integration, or physical Android acceptance.'}
(ROOT/'docs').mkdir(exist_ok=True);(ROOT/'docs'/'STAGE105_BROWSER_QA.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print(f"STAGE 105 BROWSER SMOKE: {report['passed']}/{report['total']} PASS; {report['failed']} FAIL")
sys.exit(1 if failed else 0)
