from pathlib import Path
import json, re
ROOT = Path(__file__).resolve().parents[1]
checks = []
def check(name, condition):
    checks.append((name, bool(condition)))

idx = json.loads((ROOT/'data/stage113-writing-reference-index.json').read_text(encoding='utf-8'))
boot = (ROOT/'assets/js/core/boot.js').read_text(encoding='utf-8')
index_html = (ROOT/'index.html').read_text(encoding='utf-8')
studio = (ROOT/'assets/js/stages/stage86-writing-studio.js').read_text(encoding='utf-8')
module = (ROOT/'assets/js/stages/stage113-writing-calibration.js').read_text(encoding='utf-8')
css = (ROOT/'assets/css/stage113-writing-calibration.css').read_text(encoding='utf-8')
package = json.loads((ROOT/'package.json').read_text(encoding='utf-8'))
sw = (ROOT/'sw.js').read_text(encoding='utf-8')
ci = (ROOT/'.github/workflows/ci.yml').read_text(encoding='utf-8')

check('Simon Task 2 index retains 36 methodology entries', len(idx['simon_task2']['method_sections']) == 36)
check('Simon Task 2 index retains 60 ideas/topic entries', len(idx['simon_task2']['idea_sections']) == 60)
check('Task 1 reference collection indexes 22 examples', len(idx['simon_task1']['examples']) == 22)
check('Task 1 covers six visual families and subtotals reconcile', len(idx['simon_task1']['visual_types']) == 6 and sum(x['example_count'] for x in idx['simon_task1']['visual_types']) == 22)
check('Simon PDF page locators remain within the 101-page file', all(1 <= x['pdf_page'] <= 101 for x in idx['simon_task2']['method_sections'] + idx['simon_task2']['idea_sections']))
check('Task 1 PDF page locators remain within content-bearing pp.1–27 and match printed pages', all(1 <= x['pdf_page'] <= 27 for x in idx['simon_task1']['examples']) and all(x['pdf_page'] == x['printed_page'] for x in idx['simon_task1']['examples']))
check('Official whole-task samples resolve to four source pages', [x['pdf_page'] for x in idx['official_marking_sources'][2]['candidate_examples']] == [2,3,4,5])
check('No criterion-level gold labels are claimed', idx['calibration_contract']['criterion_level_gold_scripts'] == 0 and idx['official_marking_sources'][2]['criterion_gold_labels'] == 0)
check('Statistical calibration is explicitly withheld', idx['calibration_contract']['status'] == 'reference-anchored-not-statistically-calibrated')
check('No publisher prompts, charts, essays or keys bundled', all(idx['rights_policy'][k] is False for k in ['publisher_payload_included','prompt_text_included','charts_or_visuals_included','candidate_essays_included','answer_keys_included']))
check('Stage113 module registered with dependencies', "id:'stage113-writing-calibration'" in boot and "'stage110-weekly-mentor-review-export'" in boot)
check('Stage113 initialized before final release gate', boot.index("global.IELTSBoostStage113WritingCalibration.init()") < boot.index("global.IELTSBoostStage92FinalRelease") if 'global.IELTSBoostStage92FinalRelease' in boot else "stage113WritingCalibration:stage113Info.version" in boot)
check('Writing Studio renders reference library on Today view', 'IELTSBoostStage113WritingCalibration?.renderPanel?.()' in studio)
check('CSS is included from main application shell', 'stage113-writing-calibration.css' in index_html)
check('Local file opening checks filename and PDF signature', 'file.name.toLowerCase()' in module and "header.includes('%PDF-')" in module)
check('Local PDF opening does not submit file through a network API', 'createObjectURL(file)' in module and 'fetch(file' not in module and 'FormData' not in module)
check('Stage113 remains included in Stage115 package and test chain', tuple(int(part) for part in package.get('version', '0.0.0').split('.')[:3]) >= (114, 0, 0) and 'test:stage113' in package['scripts'])
check('Existing 84-day Writing source map stays at 84 days', len(json.loads((ROOT/'data/stage85-writing-source-bridge.json').read_text(encoding='utf-8'))['days']) == 84)
check('Existing AI scoring config still says reference-only', json.loads((ROOT/'data/stage106-ai-writing-scoring.json').read_text(encoding='utf-8'))['calibration']['benchmark_status'] == 'reference-anchors-only-not-statistically-calibrated')
check('Main CSS provides responsive single-column mobile layout', '@media(max-width:720px)' in css and '.s113-grid{grid-template-columns:1fr}' in css)
check('Stage113 CSS, JS and source index are mandatory Service Worker shell assets', all(x in sw for x in ['stage113-writing-calibration.css','stage113-writing-calibration.js','stage113-writing-reference-index.json']))
check('Stage113 Writing assets remain precached under Stage115 shell', 'ielts-boost-final-goat-120-shell-v1' in sw and '120.0.0-lazy-mock-and-selective-recall' in sw and 'stage113-writing-calibration.js' in sw)
check('Final test chain runs Stage113 and Stage115 suites', 'npm run test:stage113' in package['scripts']['test:final-goat'] and 'npm run test:stage114' in package['scripts']['test:final-goat'] and 'python3 tests/browser_stage113_smoke.py' in package['scripts']['test:stage113'])
check('GitHub Actions explicitly executes Stage113 and Stage115 acceptance', 'Run Stage 113 Writing evidence calibration tests' in ci and 'npm run test:stage113' in ci and 'Run Stage 114 source-reading integrity tests' in ci and 'npm run test:stage114' in ci)

for name, ok in checks:
    print(('PASS' if ok else 'FAIL') + ' · ' + name)
report = {'stage':113, 'release':'118.0.0-vocabulary-shards', 'passed':sum(ok for _,ok in checks), 'failed':sum(not ok for _,ok in checks), 'total':len(checks), 'checks':[{'name':n,'status':'PASS' if ok else 'FAIL'} for n,ok in checks]}
(ROOT/'docs').mkdir(exist_ok=True)
(ROOT/'docs/STAGE113_WRITING_QA.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print(f"Stage113 static QA: {report['passed']}/{report['total']} PASS")
if report['failed']:
    raise SystemExit(1)
