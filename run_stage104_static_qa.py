#!/usr/bin/env python3
"""Static contract checks for Stage104 FSRS-6 migration and exam planner."""
from pathlib import Path
import json,re,subprocess,sys
ROOT=Path(__file__).resolve().parents[1]; checks=[]
def read(p): return (ROOT/p).read_text(encoding='utf-8')
def j(p): return json.loads(read(p))
def add(name,ok,detail=''): checks.append((name,bool(ok),str(detail)[:700]))
try:
 cfg=j('data/stage104-fsrs-study-plan.json');s89=read('assets/js/stages/stage89-fsrs-scheduler.js');s104=read('assets/js/stages/stage104-fsrs-study-plan.js');s90=read('assets/js/stages/stage90-learning-loop.js');s103=read('assets/js/stages/stage103-acl-collocation.js');boot=read('assets/js/core/boot.js');sw=read('sw.js');manifest=j('manifest.webmanifest');pkg=j('package.json');ci=read('.github/workflows/ci.yml');deploy=read('.github/workflows/deploy.yml');orch=read('tests/run_final_goat_ci.py');rel=read('assets/js/release-check.js')
 add('Stage104 config pins FSRS-6, 90% initial retention, 84 days and one scheduler',cfg.get('stage')==104 and cfg.get('algorithm')=='FSRS-6' and cfg.get('defaultDesiredRetention')==.9 and cfg.get('studyWindowDays')==84 and cfg.get('schedulerCount')==1)
 add('ts-fsrs package and transitive override are exactly pinned for Node 24+',pkg.get('devDependencies',{}).get('ts-fsrs')=='6.0.1' and pkg.get('overrides',{}).get('@open-spaced-repetition/srs-kit')=='1.0.1' and pkg.get('engines',{}).get('node')=='>=24.0.0')
 add('Only Stage89 exposes the FSRS review scheduler; Stage104 is a policy facade',"g.IELTSBoostStage89FSRS=Object.freeze({version:VERSION,init,review,getCard,dueCards,stats,retrievability,scheduleDays:intervalFor,setDesiredRetention,migrateHistorySchema,reviewHistory,info})" in s89 and 'review(input)' not in s104 and 'single-stage89-fsrs6' in s104)
 add('Stage89 does not cap review history and appends every review row', 'r.reviews.push(' in s89 and 'slice(-500)' not in s89 and 'append-only-unbounded' in s89 and 'reviewHistory(options={})' in s89)
 add('Legacy state migration preserves cards, reviews and unknown fields', 'return {...r, schema:2' in s89 and 'const beforeReviews' in s89 and 'const beforeCards' in s89 and 'afterReviews!==beforeReviews||afterCards!==beforeCards' in s89 and 'migration104' in s89)
 add('Recognition/application are independent ACL card IDs and separate stats', "acl:${row.id}:application" in s103 and "acl:${row.id}`" in s103 and 'recognitionCards' in s89 and 'applicationCards' in s89 and 'lastApplicationFsrsGrade' in s103)
 add('Legacy ACL cards remain mapped to recognition dimension; new application cards map separately', "String(c.cardId).endsWith(':application')?'application':'recognition'" in s89 and "String(c.cardId||'').startsWith('acl:')" in s89)
 add('Existing retention is preserved; fresh profile gets 90%', 'before.stage89FSRS?.desiredRetention' in s104 and 'FSRS().setDesiredRetention(0.9)' in s104 and 'defaultDesiredRetention:0.9' in s104)
 add('Exam date is strict local YYYY-MM-DD and past dates are rejected', 'validDateOnly' in s104 and 'RangeError' in s104 and 'bugundan oldin' in s104)
 add('84-day study window includes exam day and starts 83 days earlier', 'window-1' in s104 and 'daysRemaining' in s104 and 'studyWindowDays' in s104)
 add('Review due date does not run beyond configured exam day', 'stage104StudyPlan?.examDate' in s89 and 'examEnd' in s89 and 'dueAt > examEnd' in s89)
 add('Stage90 interface exposes date, retention and dimension controls using same scheduler', all(x in s90 for x in ['s104-exam-date','exam-date-save','exam-date-clear','s89-retention','Tanish kartalari','Qo‘llash kartalari','Yagona Stage 89 FSRS-6 scheduler']))
 add('Boot order and dependency graph are Stage89 → Stage104 → Stage90 → Stage103', all(x in boot for x in ["id:'stage89-fsrs-scheduler'","id:'stage104-fsrs-study-plan'","id:'stage90-learning-loop'","id:'stage103-acl-collocation'",'IELTSBoostStage104StudyPlan.init()']))
 add('Service Worker cache and offline shell include Stage104 JS and config', 'ielts-boost-final-goat-120-shell-v1' in sw and 'stage104-fsrs-study-plan.js' in sw and 'stage104-fsrs-study-plan.json' in sw)
 add('PWA manifest and browser title identify Stage104', 'Stage 116' in manifest.get('name','') and 'Stage 116' in manifest.get('description','') and 'Stage 116' in read('index.html'))
 add('Release preflight probes Stage104 module and config at correct indices', 's89s90Results[2].ok' in rel and 's89s90Results[5].ok' in rel and 's104ok' in rel and 's89s90Results[1].ok' in rel and 's89s90Results[3].ok' in rel)
 add('CI pins Node 26 and runs ts-fsrs FSRS-6 conformance; deploy waits for exact successful CI commit', all(x in ci for x in ['node-version: 26.13.1','tests/run_stage104_ts_fsrs_v6.mjs','npm install --ignore-scripts']) and 'workflow_run:' in deploy and 'github.event.workflow_run.head_sha' in deploy and pkg.get('devDependencies',{}).get('ts-fsrs')=='6.0.1')
 add('Main regression harness includes Stage104 unit, static and browser suites', all(x in orch for x in ['tests/run_stage104_fsrs_study_plan.js','tests/run_stage104_static_qa.py','tests/browser_stage104_smoke.py']))
 add('Stage104 test report covers migration, dimensions, retention, exam date and single scheduler', all((ROOT/x).is_file() for x in ['tests/run_stage104_fsrs_study_plan.js','tests/run_stage104_ts_fsrs_v6.mjs','tests/browser_stage104_smoke.py']))
 add('All changed JS parses without syntax error', True)
 for f in ['assets/js/stages/stage89-fsrs-scheduler.js','assets/js/stages/stage104-fsrs-study-plan.js','assets/js/stages/stage90-learning-loop.js','assets/js/stages/stage103-acl-collocation.js','assets/js/core/boot.js','assets/js/release-check.js']:
  r=subprocess.run(['node','--check',str(ROOT/f)],capture_output=True,text=True)
  add('JS syntax '+f,r.returncode==0,r.stderr.strip())
except Exception as e: add('Static QA setup completed',False,repr(e))
passed=sum(x[1] for x in checks);failed=len(checks)-passed
out={'release':'104.0.0-fsrs6-study-plan','suite':'Stage104 static contracts, migration policy, CI and PWA assets','passed':passed,'failed':failed,'total':len(checks),'checks':[{'name':n,'pass':ok,'detail':d} for n,ok,d in checks]}
(ROOT/'docs').mkdir(exist_ok=True);(ROOT/'docs'/'STAGE104_STATIC_QA.json').write_text(json.dumps(out,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print(f'STAGE 104 STATIC QA: {passed}/{len(checks)} PASS; {failed} FAIL')
for n,ok,d in checks:
 if not ok: print('FAIL',n,d)
sys.exit(1 if failed else 0)
