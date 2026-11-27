#!/usr/bin/env python3
"""Stage101 evidence-based diagnostics, 7-day plan, integration and PWA static QA."""
from pathlib import Path
import json, subprocess, sys
ROOT=Path(__file__).resolve().parents[1]
checks=[]
def ck(name, ok, detail=''):
 checks.append({'name':name,'pass':bool(ok),'detail':str(detail)[:600]})
 print(('PASS' if ok else 'FAIL')+' · '+name+((' — '+str(detail)) if detail else ''),flush=True)
def read(path): return (ROOT/path).read_text(encoding='utf-8')
js=read('assets/js/stages/stage101-mock-diagnostic.js'); css=read('assets/css/stage101-mock-diagnostic.css')
index=read('index.html'); sw=read('sw.js'); manifest=json.loads(read('manifest.webmanifest'))
config=json.loads(read('data/stage101-mock-diagnostic.json')); s91=json.loads(read('data/stage91-production-hardening.json'))
release=read('assets/js/release-check.js'); ci=read('tests/run_final_goat_ci.py'); workflow=read('.github/workflows/ci.yml')+read('.github/workflows/deploy.yml')
checklist=['./assets/js/stages/stage101-mock-diagnostic.js','./assets/css/stage101-mock-diagnostic.css','./data/stage101-mock-diagnostic.json']
feature_loader=read('assets/js/core/stage119-feature-loader.js')
ck('Stage101 public module, CSS and config identity', '101.0.0-mock-diagnostic-action-plan' in js and all(x in feature_loader for x in ['stage101-mock-diagnostic.js','stage101-mock-diagnostic.css']) and 'stage101-mock-diagnostic.js' not in index)
ck('Stage101 diagnostic config schema and guardrails',config.get('stage')==101 and config.get('schema_version')==1 and config.get('source_stage')==100 and config.get('completed_sessions_only') is True and config.get('plan_days')==7 and config.get('official_band_prediction') is False and config.get('cross_skill_average') is False and len(config.get('evidence_rules',[]))==4)
ck('Stage101 loads after the completed Stage100 engine through registry dependencies', feature_loader.index('stage100-full-mock') < feature_loader.index('stage101-mock-diagnostic') and "dependencies:['stage100-full-mock']" in read('assets/js/core/boot.js'))
ck('Stage101 style and runtime are both loaded on demand exactly once',feature_loader.count('stage101-mock-diagnostic.css')==1 and feature_loader.count('stage101-mock-diagnostic.js')==1)
ck('Stage101 resources are runtime-cached on demand', 'stage(?:97|98|100|101|102)-[^/]+\\.js' in sw and 'stage(?:97|98|100|101|102)-[^/]+\\.css' in sw and 'stage(?:98-listening-mocks|100-full-mock|101-mock-diagnostic|102-mock-progress)\\.json' in sw and './assets/js/stages/stage101-mock-diagnostic.js' not in sw.split('const SHELL = [',1)[1].split('];',1)[0])
ck('PWA cache and release advance to Stage101 while stable shared caches remain',"const SHELL_CACHE = 'ielts-boost-final-goat-120-shell-v1'" in sw and "const RELEASE_VERSION = '120.0.0-lazy-mock-and-selective-recall'" in sw and 'ielts-boost-final-stage-audio' in sw and 'ielts-boost-final-stage-96-day-data-v1' in sw)
ck('Stage91 production diagnostics use Stage101 cache without changing base release',s91.get('app_release')=='92.0.0-final-goat' and s91.get('service_worker',{}).get('shell_cache')=='ielts-boost-final-goat-120-shell-v1')
ck('Manifest and index identify Stage101 while keeping Final GOAT repository identity', 'IELTS Boost · Final GOAT · Stage 116' in index and manifest.get('name','').endswith('Final GOAT · Stage 116') and manifest.get('start_url')=='./' and manifest.get('scope')=='./')
ck('Diagnostic source is Stage100 completed history only', 'IELTSBoostStage100FullMock' in js and 'filter(isCompletedMock)' in js and 'completed' in js and 'timed_out' not in js.split('function fullMockHistory')[1].split('function currentPlan')[0])
ck('All four skills have explicit evidence-specific interpretation', all(x in js for x in ['raw-and-relative-section','answer-coverage-only','word-count-process-only','learner-self-report-only']) and all(x in config['evidence_rules'][i]['interpretation'] for i,x in enumerate(['raw result','answer coverage','150/250','learner reflections'])))
ck('No composite band, cross-skill average, automatic examiner or speech analysis is claimed', config['official_band_prediction'] is False and config['cross_skill_average'] is False and 'examiner bahosi' in js.lower() and 'overallBand' not in js)
ck('Seven-day plan has seven action templates with rationale and evidence fields', 'function buildActions' in js and 'return tasks.map((task, index)' in js and all(k in js for k in ['instruction','rationale','evidence']))
ck('Plans are editable and persisted through Stage95 core state adapter', 'core.updateState' in js and 'data-s101-note' in js and 'data-s101-task' in js and 'stage101Diagnostic' in js)
ck('Plan storage avoids storing essay drafts and audio clips', 'drafts' not in js.split('function createPlan')[1].split('function progress')[0] and 'clips' not in js.split('function createPlan')[1].split('function progress')[0] and config.get('stores_full_essays') is False and config.get('stores_audio_clips') is False)
ck('Only completed 4/4 sessions can create a plan; partial history is excluded', 'SECTION_KEYS.every(key => session.sections?.[key]?.status === \'completed\')' in js and 'if (!diagnostic) throw new Error' in js)
ck('Reading displays coverage only; it never derives correctness from answer count', 'correctness not checked' in js and 'answer coverage only' in config['evidence_rules'][1]['interpretation'])
ck('Writing word minima are process checks and kept per task', 'task1MinimumMet' in js and 'task2MinimumMet' in js and 'not a band score' in config['evidence_rules'][2]['interpretation'])
ck('Speaking self-ratings validate 1–9 and are clearly labelled learner reflection', 'n >= 1 && n <= 9' in js and 'learner self-rating' in js and 'examiner' in js)
ck('Diagnostic source history bounded to last 10 completed mocks and plan retention bounded to 20', '.slice(0, 10)' in js and '.slice(-20)' in js and config.get('max_completed_sources')==10 and config.get('max_saved_plans')==20)
ck('Launcher appears only on dashboard and after Stage100 Full Mock card', "core.getPage?.() !== 'dashboard'" in js and "$('#s100-launch-card', host)" in js and "insertAdjacentElement('afterend', card)" in js)
ck('Dialog includes accessibility semantics, focus trap and Escape restore', 'aria-modal="true"' in js and "event.key === 'Escape'" in js and "event.key !== 'Tab'" in js and 'focusBeforeOpen' in js)
ck('User text is escaped before HTML rendering', 'const esc =' in js and 'esc(task.note)' in js and 'esc(row.label)' in js and 'esc(task.instruction)' in js)
ck('Responsive and reduced-motion rules are present', '@media(max-width:760px)' in css and '@media(max-width:420px)' in css and 'prefers-reduced-motion:reduce' in css)
ck('Release diagnostic validates Stage101 module and configuration', 'stage101-mock-diagnostic.js' in release and 'stage101-mock-diagnostic.css' in release and '101.0.0-mock-diagnostic-action-plan' in release)
ck('Stage101 unit, static and browser suites are part of full CI', 'run_stage101_mock_diagnostic.js' in ci and 'run_stage101_static_qa.py' in ci and 'browser_stage101_smoke.py' in ci)
ck('CI full regression boundaries and workflow ranges cover all 90 groups', '90 command groups' in ci and all(x in ci for x in ['1 22','23 43','44 52','53 58','59 64','65 70','71 74','75 78','79 81','82 85','86 88','89 90']) and 'run_final_goat_ci.py 75 78' in workflow and 'run_final_goat_ci.py 89 90' in workflow)
syntax=subprocess.run(['node','--check',str(ROOT/'assets/js/stages/stage101-mock-diagnostic.js')],capture_output=True,text=True)
ck('Stage101 JavaScript syntax passes Node check',syntax.returncode==0,syntax.stderr[:300])
report={'release':'101.0.0-mock-diagnostic-action-plan','suite':'Stage101 evidence-based Full Mock diagnostic and 7-day plan static QA','passed':sum(x['pass'] for x in checks),'failed':sum(not x['pass'] for x in checks),'total':len(checks),'checks':checks}
(ROOT/'docs').mkdir(exist_ok=True);(ROOT/'docs'/'STAGE101_STATIC_QA.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print(f"\nSTAGE 101 STATIC QA: {report['passed']}/{report['total']} PASS")
if report['failed']: sys.exit(1)
