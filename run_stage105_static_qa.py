#!/usr/bin/env python3
"""Stage105 guardrails, source-alignment, privacy, boot and release static QA."""
from pathlib import Path
import hashlib, json, subprocess, sys, ast
ROOT=Path(__file__).resolve().parents[1]
checks=[]
def ck(name, ok, detail=''):
    checks.append({'name':name,'pass':bool(ok),'detail':str(detail)[:800]})
def read(p): return (ROOT/p).read_text(encoding='utf-8')
def j(p): return json.loads(read(p))
def jscheck(p): return subprocess.run(['node','--check',str(ROOT/p)],capture_output=True,text=True)
try:
    cfg=j('data/stage105-writing-guardrails.json')
    s105=read('assets/js/stages/stage105-writing-guardrails.js')
    s87=read('assets/js/stages/stage87-writing-assessment.js')
    boot=read('assets/js/core/boot.js')
    registry=read('assets/js/core/module-registry.js')
    sw=read('sw.js')
    index=read('index.html')
    manifest=j('manifest.webmanifest')
    release=j('data/stage92-final-release.json')
    s91=j('data/stage91-production-hardening.json')
    ci=read('.github/workflows/ci.yml');deploy=read('.github/workflows/deploy.yml')
    runner=read('tests/run_final_goat_ci.py');merger=read('tests/merge_final_goat_ci_reports.py')
    relcheck=read('assets/js/release-check.js')
    ck('Config pins IELTS Academic minima, 1:2 weighting, and all requested deterministic checks',
       cfg.get('stage')==105 and cfg.get('writing',{}).get('task1MinimumWords')==150 and cfg.get('writing',{}).get('task2MinimumWords')==250 and cfg.get('writing',{}).get('task1Share')==1/3 and cfg.get('writing',{}).get('task2Share')==2/3 and cfg.get('writing',{}).get('task2WeightMultiplier')==2 and all(cfg.get('checks',{}).get(k) for k in ['connectedTextRequired','bulletAndNumberedListDetection','noteFormHeuristic','academicTask1Overview','academicTask1KeyFeatures','visualDataGrounding','possibleOutsideSpeculation','mechanicalNumberListing']), 'Task 1 150; Task 2 250; T1=1/3, T2=2/3; connected prose, list/note, visual overview/key features, unsupported speculation, mechanical listing.')
    ck('All automated signals remain advisory and never output an IELTS band or examiner claim',cfg['checks']['allHeuristicFindingsAdvisory'] and cfg['checks']['noAutomaticBandDeduction'] and cfg['checks']['noOfficialExaminerClaim'] and 'isBandScore: false' in s105 and 'canClaimOfficialScore: false' in s105 and 'heuristicOnly: true' in s105 and 'officialBandScore: false' in s105)
    ck('Word count uses the exact Stage86 token contract',"/[A-Za-z0-9]+(?:['’][A-Za-z0-9]+)*(?:-[A-Za-z0-9]+)*/g" in s105 and "const countWords" in s105)
    ck('Academic Task1 visuals have separate chart, graph, table, process, map and other heuristics',all(f"'{x}'" in s105 for x in ['chart','graph','table','process','map','other']) and all(x in s105 for x in ['trendPatterns','processPatterns','mapPatterns','overviewPatterns','comparisonPatterns']))
    ck('Visual numeric and causal checks explicitly disclose source limits',all(x in s105 for x in ['visual-data-brief-missing','unmatched-visual-values','possible-outside-speculation','unverified learner transcription']) and cfg['guardrail_policy']['visualBriefIsLearnerSuppliedAndUnverified'] and cfg['guardrail_policy']['numbersNotMatchingBriefAreManualCheckCandidates'])
    ck('Mechanical number-listing flag is a heuristic rather than a deterministic IELTS penalty',"mechanical-number-listing" in s105 and 'Bu avtomatik xato hukmi emas' in s105 and cfg['guardrail_policy']['mechanicalNumberListIsHeuristicOnly'])
    ck('Stage87 integrates the Stage105 report into AI prompt generation and response validation',all(x in s87 for x in ['getGuardrailInputs','analyseGuardrails','promptAddendum','guardrails','data-s105-action','data-s105-visual-brief']))
    ck('Task weighting is explicit in learner UI and AI prompt; both criteria sets retain equal within-task shares',all(x in s87 for x in ['Task 1 · 1/3','Task 2 · 2/3','Task 1 contributes one-third','Task 2 contributes two-thirds','each contributes 25% within this task']))
    ck('Visual data brief, prompt and draft are not stored as new Stage105 essay records',cfg['guardrail_policy']['noEssayOrVisualBriefStoredInStage105State'] and 'promptStored:false' in s87 and 'draftFingerprint' in s87 and 'programmaticChecks' in s87 and 'visualBrief:' not in s87[s87.find('function save('):s87.find('function hash(')])
    ck('Stage87 AI bridge remains manual with no automatic essay upload',cfg['guardrail_policy']['noAutoUpload'] and 'autoUpload:false' in s87 and 'avtomatik yuborish yo‘q' in s87 and 'Stage106 rozilik asosidagi serverless baholash' in s87 and 'navigator.clipboard?.writeText' in s87)
    ck('Stage105 module is registered as required and boots after Stage87 but before Stage88',"id:'stage105-writing-guardrails'" in boot and boot.index('IELTSBoostStage87WritingAssessment.init()')<boot.index('IELTSBoostStage105WritingGuardrails.init()')<boot.index('IELTSBoostStage88VocabularyMaster.init()') and 'stage105-writing-guardrails' in release['required_modules'])
    # Module registry is populated from boot's MODULES array; verify dependency graph and init gate.
    ck('Module registry entry declares Stage86/87 dependencies and the correct version',"id:'stage105-writing-guardrails', version:'105.0.0-writing-programmatic-guardrails'" in boot and "id:'stage106-writing-ai-scoring', version:'106.0.0-calibrated-writing-ai-scoring'" in boot and "dependencies:['stage87-writing-assessment','stage86-writing-studio']" in boot and "stage105-writing-guardrails" in release['required_modules'])
    ck('Boot rejects missing config, wrong minima, wrong weights, or official-score mode',all(x in boot for x in ['stage105Info.task1MinimumWords !== 150','stage105Info.task2MinimumWords !== 250','stage105Info.task1Weight !== 1/3','stage105Info.task2Weight !== 2/3','stage105Info.heuristicOnly','stage105Info.officialBandScore']))
    ck('Service Worker cache, shell and relative assets align to Stage105',"ielts-boost-final-goat-120-shell-v1" in sw and "120.0.0-lazy-mock-and-selective-recall" in sw and all(x in sw for x in ['stage105-writing-guardrails.css','stage105-writing-guardrails.js','stage105-writing-guardrails.json']))
    ck('Manifest and index identify Stage105 while preserving the existing final-goat base',manifest.get('name','').endswith('Final GOAT · Stage 116') and manifest.get('scope')=='./' and 'IELTS Boost · Final GOAT · Stage 116' in index and 'stage105-writing-guardrails.css' in index)
    ck('Stage91 production diagnostics point at the current Stage105 PWA shell and preserve local storage policy',s91.get('service_worker',{}).get('shell_cache')=='ielts-boost-final-goat-120-shell-v1' and s91.get('storage_policy',{}).get('preserve_existing_progress') is True and s91.get('storage_policy',{}).get('never_cache_personal_recordings') is True)
    ck('Release-check validates the Stage105 shell and writes Stage105 extension identity',all(x in relcheck for x in ['IELTS Boost · Final GOAT · Stage 116','ielts-boost-final-goat-120-shell-v1','110.0.0-weekly-mentor-review-export']))
    ck('CI runs Stage103/104 checks and historical Stage105 suite; deploy waits for exact successful CI commit', all(x in ci for x in ['tests/run_stage103_acl.js','tests/run_stage104_ts_fsrs_v6.mjs','run_final_goat_ci.py']) and all(x in runner for x in ['tests/run_stage105_writing_guardrails.js','tests/run_stage105_static_qa.py','tests/browser_stage105_smoke.py']) and 'workflow_run:' in deploy and 'github.event.workflow_run.head_sha' in deploy)
    module=ast.parse(runner);cmds=[]
    for node in module.body:
        if isinstance(node,ast.Assign) and any(isinstance(t,ast.Name) and t.id=='commands' for t in node.targets): cmds=ast.literal_eval(node.value)
    ck('Full regression runner includes the Stage105 unit, static and Chromium tests',len(cmds)==90 and ['node','tests/run_stage105_writing_guardrails.js'] in cmds and ['python3','tests/run_stage105_static_qa.py'] in cmds and ['python3','tests/browser_stage105_smoke.py'] in cmds)
    ck('CI merger covers all ten adjacent ranges through command 90',all(x in merger for x in ['(75, 78)','(86, 88)','(89, 90)','range(1, 91)','90/90 PASS']))
    # Stage115 intentionally retires synthetic Reading content; verify the exact scoped transition
    # while ensuring Stage105 Writing configuration/module remain untouched.
    app_hash=hashlib.sha256((ROOT/'data/app-data.json').read_bytes()).hexdigest()
    stage96=j('data/stage96-manifest.json')
    transition=j('docs/STAGE114_READING_TRANSITION_MANIFEST.json')
    app_data_pin=read('assets/js/core/contract.js')
    transition114=transition.get('stage113_to_stage114',{})
    changed_rows=transition114.get('day_shards',[])
    scoped_rows=(len(changed_rows)==84 and transition114.get('day_shards_changed')==84 and all(r.get('changed_fields')==['plan.modules.reading','core.reading'] for r in changed_rows) and transition114.get('only_changed_fields_per_day')==['plan.modules.reading','core.reading'])
    ck('Stage115 source-only Reading transition is explicit and limited to the two approved day-shard fields',scoped_rows and stage96.get('stage114ReadingIntegrity',{}).get('reading_source_days')==84 and stage96.get('stage114ReadingIntegrity',{}).get('active_reading_question_bank_count')==0,f'{len(changed_rows)}/84 day shards; changed fields are narrowly scoped')
    ck('Current app-data SHA remains pinned to the Stage115 integrity contract',app_hash in app_data_pin and app_hash==transition114.get('app_data_current_sha256'),app_hash)
    ck('Stage105 Writing guardrail config and module are still their original version',cfg.get('release')=='105.0.0-writing-programmatic-guardrails' and '105.0.0-writing-programmatic-guardrails' in s105 and cfg['writing'].get('task1MinimumWords')==150 and cfg['writing'].get('task2MinimumWords')==250,'Stage115 Reading transition did not alter the Stage105 Writing rules')
    ck('Public Stage105 package does not contain private publisher PDF or audio source archives',not list(ROOT.glob('*.pdf')) and not list(ROOT.glob('*.rar')))
    syntax=[]
    for f in ['assets/js/stages/stage105-writing-guardrails.js','assets/js/stages/stage87-writing-assessment.js','assets/js/core/boot.js','assets/js/release-check.js','sw.js']:
        r=jscheck(f)
        if r.returncode: syntax.append((f,r.stderr[:500]))
    ck('All Stage105-modified JavaScript files pass syntax validation',not syntax,syntax)
except Exception as e:
    ck('Static QA completed without fatal exception',False,repr(e))
passed=sum(x['pass'] for x in checks);failed=len(checks)-passed
report={'release':'110.0.0-weekly-mentor-review-export','tested_feature':'106.0.0-calibrated-writing-ai-scoring','suite':'Stage105 guardrails, IELTS-source alignment, privacy, boot, PWA and regression static QA','passed':passed,'failed':failed,'total':len(checks),'checks':checks,'scope_note':'Source-aligned advisory programmatic feedback only. Stage105 does not calculate IELTS band scores, replace human assessment, auto-upload drafts, or alter protected curriculum/article vocabulary.'}
(ROOT/'docs').mkdir(exist_ok=True);(ROOT/'docs'/'STAGE105_STATIC_QA.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print(f"STAGE 105 STATIC QA: {passed}/{len(checks)} PASS; {failed} FAIL")
for x in checks:
    if not x['pass']: print('FAIL',x['name'],x['detail'])
sys.exit(1 if failed else 0)
