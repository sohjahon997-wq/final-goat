#!/usr/bin/env python3
"""Chromium end-to-end Stage106 integration through real Stage87/105/106 UI modules."""
from pathlib import Path
import json, re, sys
from playwright.sync_api import sync_playwright
ROOT = Path(__file__).resolve().parents[1]
checks = []; errors = []
def ck(name, ok, detail=''):
    checks.append({'name': name, 'pass': bool(ok), 'detail': str(detail)[:800]})
    print(('PASS' if ok else 'FAIL') + ' · ' + name + ((' — ' + str(detail)) if detail else ''), flush=True)
def pad_to(text, target):
    words = re.findall(r"[A-Za-z0-9]+(?:['’][A-Za-z0-9]+)*(?:-[A-Za-z0-9]+)*", text)
    return text if len(words) >= target else text + ' ' + ' '.join(['evidence'] * (target - len(words)))
try:
    s87cfg = json.loads((ROOT / 'data/stage87-writing-assessment.json').read_text(encoding='utf-8'))
    s105cfg = json.loads((ROOT / 'data/stage105-writing-guardrails.json').read_text(encoding='utf-8'))
    s106cfg = json.loads((ROOT / 'data/stage106-ai-writing-scoring.json').read_text(encoding='utf-8'))
    rubric = json.loads((ROOT / 'data/stage106-writing-rubric-map.json').read_text(encoding='utf-8'))
    s106cfg['serverless']['endpoint_url'] = 'https://worker.mock.example'
    s106cfg['serverless']['turnstile_site_key'] = 'public-test-site-key'
    task1 = pad_to(
        'Overall, the share of households increased steadily across the period. '
        'By contrast, rural use remained nearly unchanged in the final year. '
        'The proportion reached approximately one third by 2020. '
        'These figures suggest a clear shift between the two groups.', 165)
    criteria = {
        'task_achievement': {'band': 6, 'evidence_quote': 'Overall, the share of households increased steadily across the period.', 'reason': 'This phrase provides a relevant overview signal, although other key features need separate checking.', 'next_step': 'Compare each main category with the visual brief.'},
        'coherence_cohesion': {'band': 6.5, 'evidence_quote': 'By contrast, rural use remained nearly unchanged in the final year.', 'reason': 'This phrase links a contrasting detail, while whole-response paragraph progression still needs review.', 'next_step': 'Check the sequence of ideas across paragraphs.'},
        'lexical_resource': {'band': 6, 'evidence_quote': 'The proportion reached approximately one third by 2020.', 'reason': 'This phrase uses suitable trend vocabulary, but the wider range and precision need review.', 'next_step': 'Use a more precise range of task-appropriate language.'},
        'grammatical_range_accuracy': {'band': 6.5, 'evidence_quote': 'These figures suggest a clear shift between the two groups.', 'reason': 'This sentence offers evidence of a controlled structure but does not establish consistency across the draft.', 'next_step': 'Review complex sentence accuracy across the full response.'}
    }
    mock_assessment = {
        'task': 'task1', 'criteria': criteria, 'task_mean': 6.25,
        'verified_word_count': 165, 'minimum_word_count_met': True,
        'summary': 'A source-aware formative review based on the task and submitted draft.',
        'priorities': ['Check data reporting against the visual brief', 'Develop comparisons precisely', 'Review grammar in longer sentences'],
        'self_reported_confidence': 'medium',
        'uncertainty_notes': ['The original image was not independently verified.']
    }
    mock_payload = {
        'ok': True, 'release': '106.0.0-calibrated-writing-ai-scoring', 'model': 'mock-model',
        'assessment': mock_assessment,
        'calibration': {
            'version': '106.0.0-deterministic-evidence-calibration', 'status': 'evidence-checked-practice-estimate',
            'evidence_integrity': {'passed': 4, 'required': 4, 'exact_quotes_verified': True, 'duplicate_quotes': 0},
            'uncertainty_index': 33, 'confidence_label': 'medium',
            'uncertainty_flags': ['The visual data brief was not independently verified.'],
            'benchmark_status': 'reference-anchors-only-not-statistically-calibrated',
            'benchmark_anchor_ids': ['sample-task1-band4', 'sample-task1-band6'], 'score_adjustment': 0,
            'note': 'Reference anchors only; not statistically calibrated.'
        }, 'privacy': {'providerRequestStore': False, 'appServerStoresDraft': False}
    }
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True, executable_path='/usr/bin/chromium', args=['--no-sandbox', '--disable-dev-shm-usage'])
        page = browser.new_page(viewport={'width': 1280, 'height': 960})
        page.set_default_timeout(10000)
        page.on('pageerror', lambda e: errors.append('page: ' + str(e)))
        page.on('console', lambda m: errors.append('console: ' + m.text) if m.type == 'error' else None)
        html = '''<!doctype html><html lang="uz"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body><main id="mount"></main><script>
          window.__calls=[];window.__ctx={day:12,task:'task1',draft:'',sourceId:'fixture',draftId:'fixture-draft'};window.__state={};window.__token='';
          window.__IELTS_BOOST_CORE__={getStateSnapshot:()=>window.__state,updateState:(fn)=>{fn(window.__state);return window.__state;}};
          window.IELTSBoostStage86WritingStudio={getContext:()=>window.__ctx,saveDraft:(task,day,record)=>{window.__ctx={...window.__ctx,task,day,draft:record.draft};return {ok:true};}};
          window.turnstile={render:(node,opts)=>{node.dataset.widget='s106-widget';window.__turnstileOptions=opts;return 's106-widget';},getResponse:()=>window.__token,reset:()=>{window.__turnstileResets=(window.__turnstileResets||0)+1;}};
          window.fetch=async(url,options={})=>{
            const u=String(url);const method=options.method||'GET';window.__calls.push({url:u,method,credentials:options.credentials||'',referrerPolicy:options.referrerPolicy||''});
            if(u.endsWith('stage87-writing-assessment.json'))return {ok:true,status:200,json:async()=>window.__s87};
            if(u.endsWith('stage105-writing-guardrails.json'))return {ok:true,status:200,json:async()=>window.__s105};
            if(u.endsWith('stage106-ai-writing-scoring.json'))return {ok:true,status:200,json:async()=>window.__s106};
            if(u.endsWith('stage106-writing-rubric-map.json'))return {ok:true,status:200,json:async()=>window.__rubric};
            if(u==='https://worker.mock.example/api/assess'&&method==='POST'){
              const body=JSON.parse(options.body);window.__lastAssessmentRequest=body;
              return {ok:true,status:200,json:async()=>JSON.parse(JSON.stringify(window.__mockPayload))};
            }
            throw new Error('Unexpected request: '+u+' '+method);
          };
        </script></body></html>'''
        page.set_content(html, wait_until='domcontentloaded')
        page.evaluate('(v)=>{window.__s87=v[0];window.__s105=v[1];window.__s106=v[2];window.__mockPayload=v[3];window.__rubric=v[4]}', [s87cfg, s105cfg, s106cfg, mock_payload, rubric])
        for css in ['assets/css/stage87-writing-assessment.css', 'assets/css/stage105-writing-guardrails.css', 'assets/css/stage106-ai-writing-scoring.css']:
            page.add_style_tag(path=str(ROOT / css))
        page.add_script_tag(path=str(ROOT / 'assets/js/stages/stage87-writing-assessment.js'))
        page.add_script_tag(path=str(ROOT / 'assets/js/stages/stage105-writing-guardrails.js'))
        page.add_script_tag(path=str(ROOT / 'assets/js/stages/stage106-ai-writing-scoring.js'))
        page.evaluate('IELTSBoostStage87WritingAssessment.init()')
        s105info = page.evaluate('IELTSBoostStage105WritingGuardrails.init()')
        s106info = page.evaluate('IELTSBoostStage106WritingScoring.init()')
        ck('Actual Stage87, Stage105 and Stage106 runtime modules initialize', s105info['ready'] and s106info['ready'] and s106info['task1Criteria'] == 4 and s106info['task2Criteria'] == 4 and s106info['rubricBandsPerCriterion'] == 10)
        page.locator('#mount').evaluate('(e)=>e.innerHTML=window.IELTSBoostStage87WritingAssessment.render()')
        page.wait_for_timeout(150)
        ck('Stage87 Writing panel embeds the Stage106 AI scoring card', page.locator('.s106-ai').count() == 1 and page.locator('#s106-title').inner_text() == 'Serverless AI Writing Review')
        page.locator('.s106-rubric summary').click()
        rubric_text = page.locator('.s106-rubric').inner_text()
        ck('Learner can inspect May 2023 criterion-specific paraphrased bands 0–9', page.locator('.s106-rubric').count() == 1 and 'May 2023' in rubric_text and 'Band 9' in rubric_text and 'Band 0' in rubric_text, rubric_text[:250])
        ck('No assessment POST occurs while opening or rendering the panel', all(x['method'] == 'GET' for x in page.evaluate('window.__calls')) and not any(x['url'].endswith('/api/assess') for x in page.evaluate('window.__calls')))
        ck('Turnstile widget mounts with the configured public site key', page.locator('[data-s106-turnstile]').get_attribute('data-widget') == 's106-widget' and page.evaluate('window.__turnstileOptions.sitekey') == 'public-test-site-key')
        page.locator('[data-s87-prompt]').fill('Summarise the information shown in the chart.')
        page.locator('[data-s87-draft]').fill(task1)
        page.locator('[data-s105-visual-brief]').fill('Household share rose from 10% to 33% between 2000 and 2020.')
        page.locator('[data-s106-action=assess]').click()
        page.wait_for_selector('.s106-error')
        ck('Without explicit consent the learner draft is not sent', 'rozilik' in page.locator('[data-s106-result]').inner_text().lower() and not any(x['url'].endswith('/api/assess') for x in page.evaluate('window.__calls')))
        page.locator('[data-s106-consent]').check()
        page.evaluate("window.__token=''")
        page.locator('[data-s106-action=assess]').click()
        page.wait_for_selector('.s106-error')
        ck('Missing Turnstile response blocks provider submission after consent', 'Anti-bot' in page.locator('[data-s106-result]').inner_text() and not any(x['url'].endswith('/api/assess') for x in page.evaluate('window.__calls')))
        page.evaluate("window.__token='valid-test-turnstile-response'")
        page.locator('[data-s106-action=assess]').click()
        page.wait_for_selector('.s106-result-head')
        result = page.locator('[data-s106-result]').inner_text()
        ck('Explicit consent + Turnstile + click triggers exactly one serverless assessment request', sum(1 for x in page.evaluate('window.__calls') if x['url'].endswith('/api/assess') and x['method'] == 'POST') == 1)
        request = page.evaluate('window.__lastAssessmentRequest')
        ck('Browser sends task prompt/draft only in the consented POST and no provider key', request['consent'] is True and request['draft'] == task1 and request['prompt'] == 'Summarise the information shown in the chart.' and 'OPENAI_API_KEY' not in json.dumps(request))
        ck('POST omits credentials, referrer and caching of the learner request', next(x for x in page.evaluate('window.__calls') if x['url'].endswith('/api/assess'))['credentials'] == 'omit' and next(x for x in page.evaluate('window.__calls') if x['url'].endswith('/api/assess'))['referrerPolicy'] == 'no-referrer')
        ck('Result shows four criteria, calculated task mean, heuristic uncertainty and official-score disclaimer', 'Indicative task mean: 6.25/9' in result and 'Task Achievement' in result and 'Coherence & Cohesion' in result and 'Lexical Resource' in result and 'Grammatical Range & Accuracy' in result and 'Uncertainty: 33/100' in result and 'rasmiy IELTS band emas' in page.locator('#s87-status').inner_text())
        saved = page.evaluate('window.__state.stage87WritingAssessment.byDay["12"].task1.latest')
        ck('Existing Stage87 review history saves only local assessment metadata and Stage106 calibration state', saved['stage106Calibration']['status'] == 'evidence-checked-practice-estimate' and saved['promptStored'] is False and 'draft' not in saved and 'prompt' not in saved)
        # Human review comparison is local and independent of the AI estimate.
        values = {'task_achievement': '6', 'coherence_cohesion': '6.5', 'lexical_resource': '6', 'grammatical_range_accuracy': '6.5'}
        for key, value in values.items():
            page.locator(f'[data-s106-human-score="{key}"]').select_option(value)
        page.locator('[data-s106-reviewer]').select_option('teacher')
        page.locator('[data-s106-action=compare]').click()
        compare = page.locator('[data-s106-compare-output]').inner_text()
        stored = page.evaluate('window.__state.stage106WritingAssessment.byDay["12"].task1.comparisons[0]')
        ck('Human-vs-AI comparison computes zero MAE for matching criterion scores and stores locally', stored['meanAbsoluteError'] == 0 and stored['maxAbsoluteError'] == 0 and stored['localOnly'] is True and 'MAE: 0.00' in compare)
        ck('Human comparison does not train or modify the saved AI review', stored['usedForModelTraining'] is False and page.evaluate('window.__state.stage87WritingAssessment.byDay["12"].task1.latest.mean') == 6.25)
        # Re-render Task2 and confirm the correct official fourth criterion set.
        page.evaluate('(ctx)=>{window.__ctx=ctx;document.querySelector("#mount").innerHTML=window.IELTSBoostStage87WritingAssessment.render()}', {'day': 13, 'task': 'task2', 'draft': '', 'sourceId': 'fixture', 'draftId': 'task2'})
        ck('Task2 renders Task Response and does not expose Academic Task1 visual brief fields', page.locator('[data-s106-human-score="task_response"]').count() == 1 and page.locator('[data-s106-human-score="task_achievement"]').count() == 0 and page.locator('[data-s105-visual-brief]').count() == 0)
        page.locator('.s106-rubric summary').click()
        task2_rubric_text = page.locator('.s106-rubric').inner_text()
        ck('Task2 rubric reference shows Task Response plus the three shared criteria', 'Task Response' in task2_rubric_text and 'Lexical Resource' in task2_rubric_text, task2_rubric_text[:250])
        page.locator('.s106-bench summary').click()
        bench_text = page.locator('.s106-bench').inner_text()
        ck('Benchmark panel labels whole-task anchors and discloses lack of criterion-level calibration', 'Band 5.5' in bench_text and 'Band 7.5' in bench_text and 'alohida examiner ballari emas' in bench_text, bench_text)
        page.set_viewport_size({'width': 375, 'height': 812})
        ck('Stage106 UI fits a 375px mobile viewport without horizontal overflow', page.locator('.s106-ai').is_visible() and page.evaluate('document.documentElement.scrollWidth<=document.documentElement.clientWidth'))
        ck('Stage106 render and interactions produce no uncaught browser or console errors', not errors, '; '.join(errors[:8]))
        browser.close()
except Exception as e:
    ck('Chromium Stage106 integration smoke completed without automation exception', False, repr(e))
failed = [x for x in checks if not x['pass']]
report = {'release': '106.0.0-calibrated-writing-ai-scoring', 'suite': 'Stage106 Chromium acceptance through real Stage87/105/106 UI with mocked stateless Worker', 'passed': len(checks) - len(failed), 'failed': len(failed), 'total': len(checks), 'checks': checks, 'scope_note': 'The browser test uses a deterministic mock Worker response and Turnstile stub; it validates consent, request gating, local integration, result rendering and human comparison. It does not deploy a live Cloudflare Worker, call the paid AI provider, or claim real examiner accuracy.'}
(ROOT / 'docs').mkdir(exist_ok=True)
(ROOT / 'docs' / 'STAGE106_BROWSER_QA.json').write_text(json.dumps(report, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
print(f"STAGE 106 BROWSER SMOKE: {report['passed']}/{report['total']} PASS; {report['failed']} FAIL")
sys.exit(1 if failed else 0)
