#!/usr/bin/env python3
"""Stage 73 Writing Task 1 Ultimate static, provenance, schedule, privacy and integration QA."""
from pathlib import Path
import json, hashlib, re, subprocess, sys
ROOT=Path(__file__).resolve().parents[1]
def read(p): return (ROOT/p).read_text(encoding='utf-8')
def js(p):
    r=subprocess.run(['node','--check',str(ROOT/p)],capture_output=True,text=True)
    return r.returncode==0, (r.stderr or r.stdout).strip()
checks=[]
def check(name,ok,detail=''):
    checks.append({'name':name,'pass':bool(ok),'detail':str(detail)})
data=json.loads(read('data/stage73-task1-ultimate.json'))
sources=data.get('publisher_sources',[]);days=data.get('day_map',{}).get('days',[]);weeks=data.get('weekly_rotation',[])
boot=read('assets/js/core/boot.js');sw=read('sw.js');index=read('index.html');studio=read('assets/js/modules/advanced-studio.js');module=read('assets/js/stages/stage73-writing-task1.js');contract=read('assets/js/core/contract.js');registry=read('assets/js/core/module-registry.js');release=read('assets/js/release-check.js');manifest=json.loads(read('manifest.webmanifest'))
check('Stage 73 data schema and release identity',data.get('stage')=='73' and data.get('release')=='73.0.0-writing-task1-ultimate' and data.get('schema_version')=='1.0.0')
check('14 uploaded PDF source locators are unique and visually verified',len(sources)==14 and len({x['id'] for x in sources})==14 and all(x.get('verification',{}).get('status')=='visually_verified' and x.get('verified') is True for x in sources))
check('Page number pairs remain explicit and positive',all(isinstance(x.get('pdf_page'),int) and x['pdf_page']>0 and isinstance(x.get('printed_page'),int) and x['printed_page']>0 for x in sources))
check('Three real user-uploaded PDF titles only',set(x['source'] for x in sources)=={'Cambridge IELTS 10','Cambridge IELTS 18 Academic',"Barron's IELTS 2nd Edition"})
check('Every PDF preview uses the matching original filename',all(x.get('expected_file_name') in {'Cambridge IELTS 10.pdf','@IELTS_CAMBRIDGE1-IELTS-18-Academic.pdf','uwe9rwvaaP6Pynp5XF0qAXYhF0oC9IrIqMZWMhMe(1)(2).PDF'} for x in sources))
check('No publisher prompt, chart image or answer key republished',data.get('source_policy',{}).get('publisher_content_republished') is False and all(x.get('prompt_text_included') is False and x.get('chart_image_included') is False and x.get('answer_key_included') is False for x in sources))
check('Missing Collins PDF is disclosed, not invented',data.get('source_policy',{}).get('collins_pdf_available') is False and 'Collins' in data.get('source_policy',{}).get('note',''))
check('Official IELTS sources and criteria included',all(k in data.get('official_sources',{}) for k in ['academic_format','writing_preparation','band_descriptors','sample_tasks']) and data.get('official_rules',{}).get('four_equal_criteria')==['Task Achievement','Coherence & Cohesion','Lexical Resource','Grammatical Range & Accuracy'] and data['official_sources']['band_descriptors']['url']=='https://ielts.org/cdn/ielts-guides/ielts-writing-band-descriptors.pdf')
check('IELTS Task1 150-word and 20-minute exam facts shown separately from learning flow',data.get('official_rules',{}).get('task1_minimum_words')==150 and data.get('official_rules',{}).get('exam_time_minutes')==20 and data.get('daily_lesson_minutes')==70)
check('The 70-minute learning workflow is internally consistent',sum(int(x['minutes']) for x in data.get('daily_workflow',[]))==70 and [x['id'] for x in data['daily_workflow']]==['recall','visual','overview','draft','feedback','rewrite'])
check('84-day calendar and 12-week rotation complete',len(days)==84 and len(weeks)==12 and [x['day'] for x in days]==list(range(1,85)))
mon=[x for x in days if x['weekday']=='Dushanba' and x['use_type']=='first_attempt'];wed=[x for x in days if x['weekday']=='Chorshanba' and x['use_type']=='first_attempt']
check('Monday uses six real line/bar source attempts',len(mon)==6 and all(x['visual_type'] in {'line_graph','bar_chart','bar_chart_pair'} for x in mon))
check('Wednesday uses six real table/process/map attempts',len(wed)==6 and all(x['visual_type'] in {'table','table_pair','process_diagram','map_plan'} for x in wed))
check('First-attempt tasks are distinct and not mislabeled as unseen later',len(mon+wed)==12 and len({x['source_id'] for x in mon+wed})==12 and all(x['exposure_status']=='first_seen' for x in mon+wed))
check('Weeks 7–8 are adaptive review/retest only',all(x['exposure_status']=='reused_or_review' and x['source_id'].startswith('ADAPTIVE_') for x in days if x['week'] in (7,8) and x['task1_scheduled']))
check('Weeks 9–12 rely on student-provided unseen tasks, never generated questions',len([x for x in days if x['use_type']=='learner_supplied_unseen'])>=8 and all(x['source_id']=='LEARNER_UNSEEN_TASK' for x in days if x['use_type']=='learner_supplied_unseen'))
check('Saturday weakest-paragraph rewrite and Sunday full Writing mock are preserved',all(any(x['weekday']=='Shanba' and x['use_type']=='weakest_paragraph_rewrite' and x['week']==w for x in days) and any(x['weekday']=='Yakshanba' and x['use_type']=='full_mock' and x['week']==w for x in days) for w in range(1,13)))
check('9/10 is an internal readiness gate, not IELTS band prediction',data.get('quality_gate',{}).get('target')==9 and data.get('quality_gate',{}).get('out_of')==10 and 'not an ielts band' in data.get('quality_gate',{}).get('meaning','').lower() and 'not an ielts examiner result' in studio.lower())
check('AI feedback helper prohibits fabricated chart details and does not auto-send', 'Do not invent chart values' in studio and 'platforma javobni o‘zi AI serveriga yubormaydi' in studio and 'navigator.clipboard' in studio)
check('Local PDF preview is device-only and filename mismatch is blocked', 'URL.createObjectURL(f)' in studio and 'URL.revokeObjectURL' in studio and 'PDF mos emas' in studio and 'expected_file_name' in studio)
check('Learner-supplied source registry stores only metadata and local state', 'stage73LearnerSources' in studio and 'learnerSupplied:true' in studio and 'not independently verified' in studio)
check('Four criterion descriptor review and 150-word gate retained',all(x in studio for x in ['Task Achievement','Coherence & Cohesion','Lexical Resource','Grammatical Range & Accuracy','wordCount<150']))
check('Rewrite and Error Lab remain integrated',all(x in studio for x in ['s67SaveRewrite','s67SaveError',"skill:'Writing Task 1'",'stage73:true']))
check('Task2 and existing multi-skill Studio entry points remain intact','function task2View()' in studio and "showTab('task2')" in studio and "id:'stage72-speaking-intelligence'" in boot)
check('Boot registers Stage73 after Stage72 and validates source counts',"id:'stage73-writing-task1-ultimate'" in boot and 'IELTSBoostStage73Task1.init()' in boot and 'stage73Info.sources !== 14' in boot and 'stage73Info.coreFirstAttempts !== 12' in boot)
check('Contract, architecture registry and service-worker release align with Stage92',"92.0.0-final-goat" in contract and "release: '92.0.0-final-goat'" in registry and 'ielts-boost-final-goat-120-shell-v1' in sw)
check('Stage73 JS/CSS/JSON are linked and cached for GitHub Pages',all(x in index and x in sw for x in ['stage73-task1-ultimate.css']) and all(x in sw for x in ['stage73-writing-task1.js','stage73-task1-ultimate.json']))
check('PWA manifest reflects current Stage92 release',manifest.get('short_name')=='IELTS Boost' and 'Final GOAT · Stage 116' in manifest.get('name',''))
check('Production release-check preserves Stage73 gates and current Stage92 export filename',"contract?.release==='92.0.0-final-goat'" in release and 'Stage 73 14 visually verified PDF locators' in release and 'Stage 73 84-day source rotation' in release and 'total=100' in release and 'IELTS_Boost_Stage92_Final_GOAT_Preflight_' in release)
s66=json.loads(read('data/stage66-speaking-source-registry.json'))
check('Stage72 Speaking Cambridge10 Test1 printed page remains accurate',next(x for x in s66['user_uploaded_sources'] if x['id']=='cam10_test1')['printed_page']==32)
check('Service worker caches all current Stage69–73 feature assets',all(x in sw for x in ['stage69-resource-intelligence.js','stage70-reading-intelligence.js','stage71-listening-intelligence.js','stage72-speaking-intelligence.js','stage73-writing-task1.js','stage73-task1-ultimate.json']))
check('Repository base remains final-goat', 'final-goat' in read('GITHUB_UPLOAD_GUIDE_UZ.md') and 'final-goat' in release)
check('Publisher PDF files do not ship in public tree',not any(p.is_file() and p.suffix.lower()=='.pdf' for p in ROOT.rglob('*')))
app_sha=hashlib.sha256((ROOT/'data/app-data.json').read_bytes()).hexdigest()
check('Canonical app-data digest matches Stage92 contract after voice metadata update',app_sha==re.search(r"dataSha256: '([0-9a-f]{64})'",contract).group(1) and json.loads((ROOT/'data/stage96-manifest.json').read_text()).get('sourceIntegrity',{}).get('originalAppDataSha256')=='2439b9a8eada6629d8c277ccd04b6be7d00dc89b146c8a38d41a76604dc72bf3' and json.loads((ROOT/'data/stage96-manifest.json').read_text()).get('sourceIntegrity',{}).get('originalCanonicalSha256')=='dd8279c060dcd158866d588f6977ffa57fc6957dd913e4528313e3cfde4ef962')
check('Stage65 Reading source-only workflows and typed PDF bridge preserved',all(x in (ROOT/'assets/js/stages/stage65-reading-studio.js').read_text() for x in ['sourceWords','matchingDone','summaryDone','getPdfState','openPdfPage','activePdfType']))
# Keep legacy source bank available for rollback/compatibility; Stage73 is the primary source map now.
legacy_bank=json.loads(read('data/stage67-task1-source-bank.json'))
check('Legacy Stage67 bank remains backward-compatible and unchanged in shape',len(legacy_bank.get('publisher_sources',[]))==4 and len(json.loads(read('data/stage67-task1-day-map.json')).get('days',[]))==84)
# Ensure official Task2 features stay present; don't hash all advanced studio because Task1 is purposefully enhanced.
check('Stage68 Task2 source bank, map and studio remain present',len(json.loads(read('data/stage68-task2-source-bank.json')).get('publisher_sources',[]))==4 and len(json.loads(read('data/stage68-task2-day-map.json')).get('days',[]))==84 and 'function task2View()' in studio)
# Runtime JS syntax on touched files
syntax_files=['assets/js/modules/advanced-studio.js','assets/js/stages/stage73-writing-task1.js','assets/js/core/boot.js','assets/js/core/contract.js','assets/js/core/module-registry.js','assets/js/release-check.js','sw.js']
syntax=[]
for f in syntax_files:
    ok,detail=js(f);syntax.append((f,ok,detail))
check('Touched JavaScript syntax passes',all(x[1] for x in syntax),', '.join(f'{f}={"PASS" if ok else detail}' for f,ok,detail in syntax))
failed=[x for x in checks if not x['pass']]
out={'release':'92.0.0-final-goat','suite':'Stage73 source provenance, 14 PDF locators, 84-day plan, 9/10 gate, workflow, privacy, PWA and regression contracts','passed':len(checks)-len(failed),'failed':len(failed),'total':len(checks),'checks':checks}
(ROOT/'docs/STAGE73_STATIC_QA.json').write_text(json.dumps(out,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print(f'Stage73 static QA: {out["passed"]}/{out["total"]} PASS')
for item in failed: print('FAIL',item['name'],'—',item['detail'])
if failed: sys.exit(1)
