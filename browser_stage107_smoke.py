#!/usr/bin/env python3
"""Chromium acceptance for Stage107 through the actual Stage87 Writing UI and local revision flow."""
from pathlib import Path
import json, sys
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
checks=[]
def ck(name, ok, detail=''): checks.append({'name':name,'pass':bool(ok),'detail':str(detail)[:800]})
stage58=json.loads((ROOT/'data/stage58-vocabulary.json').read_text(encoding='utf-8'))
s87cfg=json.loads((ROOT/'data/stage87-writing-assessment.json').read_text(encoding='utf-8'))
html='''<!doctype html><html lang="uz"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body><div id="s86-body"><div id="mount"></div></div></body></html>'''
try:
    with sync_playwright() as p:
        browser=p.chromium.launch(headless=True, executable_path='/usr/bin/chromium', args=['--no-sandbox'])
        page=browser.new_page(viewport={'width':1280,'height':1000})
        errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.on('console',lambda m:errors.append(m.text) if m.type=='error' else None)
        page.set_content(html,wait_until='domcontentloaded')
        page.evaluate('''(cfg)=>{
          window.__state={};
          window.__calls=[];
          window.__saved=[];
          window.__current={day:18,task:'task2',draft:'',sourceId:'fixture-18'};
          window.__IELTS_BOOST_CORE__={getStateSnapshot:()=>window.__state,updateState:(fn)=>fn(window.__state),getDay:()=>18};
          window.IELTSBoostStage86WritingStudio={getContext:()=>({...window.__current}),saveDraft:(task,day,values)=>{window.__saved.push({task,day,...values});window.__current={...window.__current,draft:values.draft};return {ok:true,record:{id:'w86-'+window.__saved.length}};}};
          window.IELTSBoostStage103ACL={allEntries:()=>[
            {id:17,component1:'reduce',component2:'waste',pos1:'v',pos2:'n',category:'verb+noun',sourceKind:'fixture'},
            {id:18,component1:'carry out',component2:'research',pos1:'v',pos2:'n',category:'verb+noun',sourceKind:'fixture'}
          ],info:()=>({sourceImported:2,fullImport:false,starterEntries:2})};
          window.IELTSBoostStage105WritingGuardrails={};
          window.IELTSBoostStage106WritingScoring={renderUI:()=>'<div class="s106-ai">Stage106 scoring card remains integrated</div>'};
          window.fetch=async (url,options={})=>{window.__calls.push({url:String(url),method:options.method||'GET'});if(String(url).endsWith('stage87-writing-assessment.json'))return {ok:true,status:200,json:async()=>cfg};if(String(url).endsWith('stage58-vocabulary.json'))return {ok:true,status:200,json:async()=>window.__stage58};throw new Error('Unexpected network access: '+url);};
          window.__s87cfg=cfg;
        }''',s87cfg)
        page.evaluate('(v)=>window.__stage58=v',stage58)
        for css in ['assets/css/stage87-writing-assessment.css','assets/css/stage105-writing-guardrails.css','assets/css/stage106-ai-writing-scoring.css','assets/css/stage107-writing-revision.css']:
            if (ROOT/css).exists(): page.add_style_tag(path=str(ROOT/css))
        page.add_script_tag(path=str(ROOT/'assets/js/stages/stage87-writing-assessment.js'))
        page.add_script_tag(path=str(ROOT/'assets/js/stages/stage107-writing-revision.js'))
        s87=page.evaluate('IELTSBoostStage87WritingAssessment.init()')
        s107=page.evaluate('IELTSBoostStage107WritingRevision.init()')
        ck('Real Stage87 and Stage107 modules initialise with Stage86/ACL/105/106 dependencies',s87['ready'] and s107['ready'] and s107['contextualParaphrase']==50)
        page.locator('#mount').evaluate('(e)=>e.innerHTML=window.IELTSBoostStage87WritingAssessment.render()')
        ck('Stage87 Writing Assessment embeds both existing Stage106 AI card and new Stage107 revision panel',page.locator('.s106-ai').count()==1 and page.locator('.s107-revision').count()==1)
        draft=('Public authorities should support practical recycling programmes. These programmes can help local communities build useful habits. Citizens can also support local action.\n\n'
          'Many people is worried about this important issue. The government should discuss about the important situation because people people people need a solution. Citizens should reduce household waste and schools can carry out research. The policy is important for everyone.')
        prompt='What measures should governments take to reduce household waste and encourage communities to recycle?'
        page.locator('[data-s87-prompt]').fill(prompt)
        page.locator('[data-s87-draft]').fill(draft)
        page.locator('[data-s107-action=analyse]').click()
        page.wait_for_selector('.s107-weakest')
        output=page.locator('[data-s107-output]').inner_text()
        ck('Analysis shows the weakest paragraph, word/paragraph stats and honest heuristic disclaimer', 'ENG USTUVOR QAYTA ISHLASH' in output and 'Paragraf 2' in output and 'bu ielts band emas' in output.lower(), output[:1200])
        ck('Prompt echo, repeated terms and grammar signals render', 'Prompt repetition' in output and 'people ×' in output and 'discuss about' in output.lower())
        page.locator('.s107-detail summary').filter(has_text='ACL collocation evidence').click()
        output=page.locator('[data-s107-output]').inner_text()
        ck('ACL exact matches and near-match manual review are separated', 'carry out research' in output and 'reduce waste' in output and 'manual check only' in output.lower(), output[-1200:])
        page.locator('.s107-detail summary').filter(has_text='Possible synonym replacement review').click()
        synonym_text=page.locator('.s107-detail').filter(has=page.locator('summary').filter(has_text='Possible synonym replacement review')).inner_text()
        ck('Potential synonym substitution is cautionary and never automatically replaced', 'citizens' in synonym_text.lower() and 'human review' in synonym_text.lower() and page.locator('[data-s87-draft]').input_value()==draft)
        # Weakest paragraph selection and guided edit.
        page.locator('[data-s107-select="1"]').first.click()
        editor=page.locator('[data-s107-revised]')
        ck('Weakest paragraph opens a before/after revision workspace with targeted coaching',editor.count()==1 and 'Qayta yozish yo‘riqnomasi' in page.locator('.s107-editor').inner_text())
        revised='Many residents are concerned about the issue. Local authorities should explain practical steps and support community recycling through clear public information.'
        editor.fill(revised)
        page.locator('[data-s107-action="save-revision"]').click()
        ck('Save revision stores before/after history locally and leaves the live essay unchanged',page.locator('.s107-history').count()==1 and page.locator('[data-s87-draft]').input_value()==draft and page.evaluate("window.__state.stage107WritingRevision.revisions.length")>=1)
        # Apply after a fresh textarea render (history update re-renders panel).
        editor=page.locator('[data-s107-revised]');editor.fill(revised+' A further example illustrates the result.')
        page.locator('[data-s107-action="apply-revision"]').click()
        ck('Apply revision updates only the selected paragraph and saves a Stage86 draft revision',len(page.evaluate('window.__saved'))==1 and page.locator('[data-s87-draft]').input_value().split('\n\n')[0]==draft.split('\n\n')[0] and 'Many residents' in page.locator('[data-s87-draft]').input_value())
        page.locator('details.s107-history-wrap summary').click(); history_texts=page.locator('.s107-history').all_inner_texts(); history_records=page.evaluate('window.__state.stage107WritingRevision.revisions.map(x=>({applied:x.applied,task:x.task,day:x.day}))'); ck('Revision history identifies locally applied and unapplied revisions and updates visible count',sum(x.count('Before') for x in history_texts)>=2 and len(history_records)>=2 and any(x['applied'] for x in history_records) and any(not x['applied'] for x in history_records) and '· 2' in page.locator('details.s107-history-wrap summary').inner_text(),str({'history_texts':history_texts,'records':history_records,'summary':page.locator('details.s107-history-wrap summary').inner_text()}))
        # Full-shape AWL fixture validates importer but is not shipped as source data.
        lines=['headword,forms,sublist']
        for sub in range(1,10):
            for i in range(60): lines.append(f'family{sub}_{i},form{sub}_{i},{sub}')
        for i in range(30): lines.append(f'family10_{i},form10_{i},10')
        csv='\n'.join(lines)+'\n'
        page.locator('details.s107-import summary').click()
        page.locator('[data-s107-awl-file]').set_input_files({'name':'learner-awl.csv','mimeType':'text/csv','buffer':csv.encode()})
        page.wait_for_function("document.querySelector('[data-s107-import-status]').textContent.includes('570-family structure checked')")
        ck('Learner-provided AWL CSV import verifies all 570 family/sublist counts without bundling source data', '570-family structure checked' in page.locator('[data-s107-import-status]').inner_text() and '570' in page.locator('.s107-source-status').inner_text())
        ck('Only same-origin contextual-bank GET is made; essay and AWL import cause no outbound POST',all(x['method']=='GET' for x in page.evaluate('window.__calls')) and len(page.evaluate('window.__calls'))==2)
        page.set_viewport_size({'width':375,'height':812})
        ck('375px Android-sized viewport has no horizontal overflow and uses a one-column paragraph grid',page.locator('.s107-revision').is_visible() and page.evaluate('document.documentElement.scrollWidth<=document.documentElement.clientWidth') and page.locator('.s107-grid').evaluate('(e)=>getComputedStyle(e).gridTemplateColumns.split(" ").length===1'))
        ck('No uncaught browser or console errors occurred',not errors,'; '.join(errors[:8]))
        # Verify XSS resistance in output using current state.
        page.locator('[data-s87-draft]').fill('<script>alert(1)</script>\n\nPeople can take action. A useful response is needed.')
        page.locator('[data-s107-action=analyse]').click()
        ck('Learner-controlled HTML remains escaped in Stage107 report output',page.locator('.s107-paragraph script').count()==0)
        browser.close()
except Exception as e:
    ck('Chromium Stage107 integration smoke completed without automation exception',False,repr(e))
failed=[x for x in checks if not x['pass']]
report={'release':'108.0.0-speaking-exam-recording-mode','suite':'Stage107 Chromium acceptance through actual Stage87 Writing UI and mocked local dependencies', 'passed':len(checks)-len(failed),'failed':len(failed),'total':len(checks),'checks':checks,
        'scope_note':'Uses real Stage87 and Stage107 modules, with deterministic local Core/ACL/Stage86 fixtures. It verifies UI, revision persistence and AWL import shape; no live cloud AI, semantic examiner, or physical Android acceptance is claimed.'}
(ROOT/'docs').mkdir(exist_ok=True);(ROOT/'docs/STAGE107_BROWSER_QA.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print(f"STAGE 107 BROWSER SMOKE: {report['passed']}/{report['total']} PASS; {report['failed']} FAIL")
for x in failed: print('FAIL',x['name'],x['detail'])
sys.exit(1 if failed else 0)
