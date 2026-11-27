#!/usr/bin/env python3
"""Stage103 source, privacy, preservation, boot and offline-shell static QA."""
from pathlib import Path
import json, re, subprocess, sys
ROOT=Path(__file__).resolve().parents[1]
checks=[]
def ck(name, ok, detail=''):
    checks.append({'name':name,'pass':bool(ok),'detail':str(detail)[:800]})
def read(p): return (ROOT/p).read_text(encoding='utf-8')
def jscheck(p): return subprocess.run(['node','--check',str(ROOT/p)],capture_output=True,text=True)
try:
    manifest=json.loads(read('data/stage103-acl-manifest.json'))
    seed=json.loads(read('data/stage103-original-practice.json'))
    s103=read('assets/js/stages/stage103-acl-collocation.js')
    s88=read('assets/js/stages/stage88-vocabulary-master.js')
    boot=read('assets/js/core/boot.js')
    sw=read('sw.js')
    rel=json.loads(read('data/stage92-final-release.json'))
    ck('Manifest: ACL target is exactly 2,469 across eight POS patterns',manifest['source']['expected_entries']==2469 and len(manifest['categories'])==8 and sum(x['source_count'] for x in manifest['categories'])==2469)
    ck('Manifest POS distribution matches the supplied ACL infographic',[x['source_count'] for x in manifest['categories']]==[1773,310,124,124,62,30,29,17])
    ck('Publisher full-list content is not bundled; user imports their own copy locally',manifest['privacy']['local_only'] and manifest['privacy']['no_automatic_upload'] and 'learner-imported' in s103 and 'Pearson ACL PDF’ni o‘zingning qonuniy nusxangdan' in s103)
    ck('Original practice examples are separated from the Pearson ACL source',len(seed['entries'])==16 and 'not extracted from the Pearson ACL' in seed['source'] and all(x.get('sourceKind')!='pearson' for x in seed['entries']))
    ck('Import supports layout text, CSV and JSON with strict IDs, duplicates and category gates',all(x in s103 for x in ['parseLayoutText','parseCSV','parseJSON','validateEntries','missingCount','Takrorlangan ID']))
    ck('Recognition/application evidence and FSRS review cards are separate; application history is not silently truncated',all(x in s103 for x in ['recognitionCount','applications','learnerConfirmed','evidenceComplete',"grade(entry,level,dimension='recognition')",'acl:${entry.id}:application','data-s103-app-grade']) and 'p.applications.length>20' not in s103)
    ck('Stage103 uses one Stage89 FSRS-6 scheduler with separate recognition and application card IDs',"IELTSBoostStage89FSRS" in s103 and 'acl:${entry.id}' in s103 and 'acl:${entry.id}:application' in s103 and 'single-stage89-fsrs6-stage104-policy' in s103 and 'new Scheduler' not in s103)
    ck('Application checker does not claim semantic or grammar validation',"It does not prove semantic or grammatical correctness" in s103 and 'learner-self-check-not-independent-assessment' in s103)
    ck('Application text length and minimum-sentence checks are enforced',"length>1200" in s103 and 'body.length>=6' in s103)
    ck('Vocabulary Master launcher is present and existing Stage88 namespace is not mutated by Stage103','data-s103-open' in s88 and 'state.stage103Acl=cur' in s103 and 'state.stage88VocabularyMaster' not in s103 and 'state.words' not in s103)
    ck('Stage103 is a required module in the final release gate','stage103-acl-collocation' in rel['required_modules'] and "ARCH.setModuleStatus('stage103-acl-collocation', 'ready')" in boot)
    ck('Offline shell caches Stage103 JS, CSS, manifest and original practice seed',all(x in sw for x in ['stage103-acl-collocation.js','stage103-acl-collocation.css','stage103-acl-manifest.json','stage103-original-practice.json']) and 'ielts-boost-final-goat-120-shell-v1' in sw)
    ck('Stage103 does not replace or edit the 12-day Reading source data',all((ROOT/x).is_file() for x in ['data/stage79-reading-source-bridge.json','data/stage80-reading-studio.json','data/stage88-vocabulary-master.json','data/vocabulary-index.json']) and 'readingSourcePacks' not in s103 and 'article_word_sets' not in s103)
    ck('Manifest and seed are JSON-valid and starter pack has minimum count',len(seed['entries'])>=12 and manifest['stage']==103 and seed['stage']==103)
    syntax=[]
    for f in ['assets/js/stages/stage103-acl-collocation.js','assets/js/stages/stage104-fsrs-study-plan.js','assets/js/core/boot.js','assets/js/stages/stage88-vocabulary-master.js','sw.js']:
        r=jscheck(f)
        if r.returncode: syntax.append((f,r.stderr[:300]))
    ck('All modified JavaScript files pass Node syntax validation',not syntax,syntax)
except Exception as e:
    ck('Static QA completed without fatal exception',False,repr(e))
passed=sum(x['pass'] for x in checks);failed=len(checks)-passed
report={'release':'103.0.0-academic-collocation-lab','suite':'Stage103 ACL Collocation static QA','passed':passed,'failed':failed,'total':len(checks),'checks':checks,'scope_note':'Publisher full-list content is intentionally not included in the public package. A lawful personal ACL copy can be imported locally and verified for all 2,469 IDs and category counts.'}
(ROOT/'docs').mkdir(exist_ok=True)
(ROOT/'docs'/'STAGE103_STATIC_QA.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print(f"STAGE 103 STATIC QA: {passed}/{len(checks)} PASS; {failed} FAIL")
for x in checks:
    if not x['pass']: print('FAIL',x['name'],x['detail'])
sys.exit(1 if failed else 0)
