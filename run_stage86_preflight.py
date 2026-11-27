#!/usr/bin/env python3
"""Stage 85–86 Writing production preflight for IELTS Boost Finally."""
from __future__ import annotations
import hashlib, json, re, subprocess, sys
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
RELEASE='86.0.0-writing-studio'
checks=[]
def add(name,ok,detail=''): checks.append((name,bool(ok),str(detail)))
def read(rel): return (ROOT/rel).read_text(encoding='utf-8')
def sha(rel): return hashlib.sha256((ROOT/rel).read_bytes()).hexdigest()

contract=read('assets/js/core/contract.js');boot=read('assets/js/core/boot.js');sw=read('sw.js');index=read('index.html');registry=read('assets/js/core/module-registry.js')
manifest=json.loads(read('manifest.webmanifest'))
s85=json.loads(read('data/stage85-writing-source-bridge.json'))
s86=json.loads(read('data/stage86-writing-studio.json'))

# Release metadata and immutable core data.
add('Root HTML and release-check pages exist',(ROOT/'index.html').is_file() and (ROOT/'release-check.html').is_file())
add('Global contract is Stage86',f"release: '{RELEASE}'" in contract)
add('Index title and Stage86 launcher metadata','IELTS Boost · Stage 86 · Writing Studio' in index and 'IELTS BOOST · STAGE 86' in index)
add('Manifest identity uses relative GitHub Pages paths',manifest.get('name','').endswith('Stage 86 Writing Studio') and manifest.get('short_name')=='IELTS Boost' and manifest.get('start_url')=='./' and manifest.get('scope')=='./')
add('Architecture registry and SW use Stage86 release',"release: '86.0.0'" in registry and "const SHELL_CACHE = 'ielts-boost-final-goat86-shell-v1'" in sw and f"const RELEASE_VERSION = '{RELEASE}'" in sw)
cm=re.search(r"dataSha256: '([a-f0-9]{64})'",contract);vm=re.search(r"vocabularySha256: '([a-f0-9]{64})'",contract)
add('app-data SHA-256 remains canonical',bool(cm and cm.group(1)==sha('data/app-data.json')),sha('data/app-data.json'))
add('19K vocabulary-index SHA-256 remains canonical',bool(vm and vm.group(1)==sha('data/vocabulary-index.json')),sha('data/vocabulary-index.json'))

# Stage85 source bridge.
add('Stage85 release and 84-day sequential map',s85.get('stage')==85 and s85.get('release')=='85.0.0-writing-source-bridge' and len(s85.get('days',[]))==84 and [x.get('day') for x in s85['days']]==list(range(1,85)))
add('Task 1 has 14 locators, all visually verified',len(s85.get('task1_publisher_sources',[]))==14 and all(x.get('verification',{}).get('status')=='visually_verified' for x in s85['task1_publisher_sources']))
add('Task 2 has 14 traceable locators with prior verification disclosed',len(s85.get('task2_publisher_sources',[]))==14 and s85.get('source_counts',{}).get('task2_visually_verified')==10 and s85.get('source_counts',{}).get('task2_carried_forward')==4)
add('Task1/Task2 schedule counts and first attempts match inherited Stage73/74 maps',s85.get('source_counts',{}).get('task1_scheduled_days')==48 and s85.get('source_counts',{}).get('task2_scheduled_days')==60 and s85.get('source_counts',{}).get('task1_first_attempts')==12 and s85.get('source_counts',{}).get('task2_friday_first_attempts')==10)
add('Official samples have 3 Task1 and 2 Task2 page locators',[x.get('pdf_page') for x in s85.get('official_task1_samples',[])]==[3,4,5] and [x.get('pdf_page') for x in s85.get('official_task2_samples',[])]==[6,7])
add('Official candidate-response benchmarks remain page locators only',len(s85.get('official_task2_candidate_benchmarks',[]))==2 and all(x.get('content_included') is False for x in s85['official_task2_candidate_benchmarks']))
rights=s85.get('verification',{})
add('Copyright payload contract excludes prompts/images/essays/keys',all(rights.get(k) is False for k in ['copyright_payload_included','prompt_text_included','prompt_images_included','candidate_essays_included','answer_keys_included']))
add('All scheduled first-attempt publisher pages have an explicit positive locator',all((not d[t].get('scheduled')) or d[t].get('use_type')!='first_attempt' or d[t].get('source_id','').startswith('LEARNER_') or int(d[t].get('pdf_page') or 0)>0 for d in s85['days'] for t in ['task1','task2']))
add('Unseen learner-supplied rows are not falsely assigned publisher page numbers',all(d[t].get('pdf_page') is None for d in s85['days'] for t in ['task1','task2'] if d[t].get('exposure_status') in ['requires_learner_confirmation','learner_supplied_unverified']))

# Stage86 Studio pedagogy and score semantics.
add('Stage86 release and 84-day Writing crosswalk',s86.get('stage')==86 and s86.get('release')==RELEASE and len(s86.get('day_crosswalk',[]))==84)
add('Weekly Writing pattern is Monday through Sunday',len(s86.get('weekly_pattern',[]))==7 and [x.get('weekday') for x in s86['weekly_pattern']]==['Dushanba','Seshanba','Chorshanba','Payshanba','Juma','Shanba','Yakshanba'])
add('User-approved Writing weekly rotation is preserved',all(token in s86['weekly_pattern'][0].get('task1','') for token in ['line/bar chart','overview']) and 'body paragraphs' in s86['weekly_pattern'][1].get('task2','') and all(token in s86['weekly_pattern'][2].get('task1','') for token in ['Table','process','map']) and 'discussion essay' in s86['weekly_pattern'][3].get('task2','').lower() and 'full essay' in s86['weekly_pattern'][4].get('task2','').lower() and 'rewrite' in s86['weekly_pattern'][5].get('routine','').lower() and 'Full Writing mock' in s86['weekly_pattern'][6].get('routine',''))
add('Task1 and Task2 have separate six-step workflows',len(s86.get('task1_workflow',[]))==6 and len(s86.get('task2_workflow',[]))==6)
add('Each daily Writing learning design totals 70 minutes without forced timers',s86.get('daily_study_design',{}).get('minutes')==70 and s86.get('daily_study_design',{}).get('task1_minutes')==70 and s86.get('daily_study_design',{}).get('task2_minutes')==70 and 'do not force a timer' in s86.get('daily_study_design',{}).get('display_policy',''))
add('Official exam timing and minimum words are exact',s86.get('official_timing',{}).get('task1_minutes')==20 and s86.get('official_timing',{}).get('task2_minutes')==40 and s86.get('official_timing',{}).get('task1_minimum_words')==150 and s86.get('official_timing',{}).get('task2_minimum_words')==250)
add('Task 1 Task Achievement and Task 2 Task Response stay distinct',s86.get('task1_rubric',[{}])[0].get('id')=='task_achievement' and s86.get('task2_rubric',[{}])[0].get('id')=='task_response')
add('Each task uses four separate equally weighted criteria',all(len(s86.get(k,[]))==4 and [x.get('weight_percent') for x in s86[k]]==[25,25,25,25] for k in ['task1_rubric','task2_rubric']))
add('Each task has a distinct 10-item readiness checklist',len(s86.get('task1_readiness_checklist',[]))==10 and len(s86.get('task2_readiness_checklist',[]))==10)
add('Task2 double weight is separate from criterion equal weighting',s86.get('official_timing',{}).get('task2_weight')==2 and 'Task 1 + 2 × Task 2' in s86.get('combined_score_policy',''))
add('Internal readiness gate and 0–9 formative scale are not IELTS bands','not an IELTS band' in s86.get('policy',{}).get('readiness_scale','') and '0–9 formative' in s86.get('policy',{}).get('criterion_scale',''))
add('No auto examiner or AI marking claim',s86.get('policy',{}).get('no_automatic_examiner_score') is True and s86.get('policy',{}).get('no_automatic_ai_marking') is True and s86.get('policy',{}).get('no_generated_ielts_prompts') is True)
add('Draft storage is local core state and source PDFs remain local',s86.get('policy',{}).get('publisher_pdf_local_only') is True and 'local core state' in s86.get('policy',{}).get('draft_storage',''))
add('Stage86 Error Lab integration and task-specific criterion keys exist',all(x in read('assets/js/stages/stage86-writing-studio.js') for x in ['stage86WritingStudio','CORE.updateState','criterionKeys','saveReview','saveRepair']))

# Module registration, entrypoints, local/PWA shell.
add('Stage85/86 modules are registered and booted after their dependencies',all(x in boot for x in ['stage85-writing-source-bridge','stage86-writing-studio','stage85Info.task1Sources !== 14','stage86Info.days !== 84']))
add('Index references new CSS assets',all(x in index for x in ['stage85-writing-source-bridge.css','stage86-writing-studio.css']))
add('Service Worker references new JS/CSS/JSON assets',all(x in sw for x in ['stage85-writing-source-bridge.css','stage85-writing-source-bridge.js','stage85-writing-source-bridge.json','stage86-writing-studio.css','stage86-writing-studio.js','stage86-writing-studio.json']))
m=re.search(r'const SHELL = (\[.*?\]);',sw,re.S);shell=re.findall(r"'([^']+)'",m.group(1)) if m else []
missing=[]
for item in shell:
 rel=item.removeprefix('./') or 'index.html'; dest=(ROOT/rel).resolve()
 if ROOT.resolve() not in dest.parents and dest!=ROOT.resolve():missing.append(item+' path traversal')
 elif not dest.is_file():missing.append(item)
add('Every Service Worker precache item exists',len(shell)>=80 and not missing,f'{len(shell)} items; missing={missing[:5]}')
add('No publisher PDFs or scans are bundled',not list(ROOT.rglob('*.pdf')) and not list(ROOT.rglob('*.PDF')) and not [p for p in ROOT.rglob('*') if p.is_file() and p.suffix.lower() in ['.jpg','.jpeg']])
add('GitHub Pages path stays relative and repository-root deploy remains intact',manifest.get('id')=='./' and manifest.get('start_url')=='./' and manifest.get('scope')=='./' and (ROOT/'.nojekyll').is_file())
add('Stage85 and Stage86 runtime tests are present',all((ROOT/x).is_file() for x in ['tests/run_stage85_writing_source_bridge.js','tests/run_stage86_writing_studio.js']))
add('Stage86 release-check harness and HTTP smoke are present',all((ROOT/x).is_file() for x in ['tests/run_stage86_release_check_harness.js','tests/run_stage86_http_smoke.py']))
workflow=read('.github/workflows/deploy.yml')
add('GitHub Actions runs Stage86 preflight, Writing tests and release checks',all(x in workflow for x in ['tests/run_stage86_preflight.py','tests/run_stage85_writing_source_bridge.js','tests/run_stage86_writing_studio.js','tests/run_stage86_release_check_harness.js','tests/run_stage86_http_smoke.py']))

# Syntax and schema sanity.
for rel in ['assets/js/stages/stage85-writing-source-bridge.js','assets/js/stages/stage86-writing-studio.js','assets/js/core/boot.js','assets/js/release-check.js']:
 p=ROOT/rel;result=subprocess.run(['node','--check',str(p)],capture_output=True,text=True)
 add(f'JavaScript syntax: {rel}',result.returncode==0,result.stderr.strip()[:500])
add('Both Writing JSON files parse as valid JSON',True,'Parsed at preflight load.')

passed=sum(ok for _,ok,_ in checks);failed=len(checks)-passed
out={'release':RELEASE,'suite':'Stage85/86 Writing source integration, Academic Task1/Task2 studios, local data, PWA and preservation preflight','passed':passed,'failed':failed,'total':len(checks),'checks':[{'name':n,'pass':ok,'detail':d[:1000]} for n,ok,d in checks]}
(ROOT/'docs').mkdir(exist_ok=True)
(ROOT/'docs'/'STAGE86_PREFLIGHT.json').write_text(json.dumps(out,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print(f'Stage86 production preflight: {passed}/{len(checks)} PASS; {failed} FAIL')
for n,ok,d in checks:
 if not ok:print('FAIL',n,d)
sys.exit(1 if failed else 0)
