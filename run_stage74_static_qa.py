#!/usr/bin/env python3
"""Stage 74 Task 2 source, UX, rubric, copyright and backward-compatibility QA."""
from pathlib import Path
import hashlib, json, re, subprocess, sys
ROOT=Path(__file__).resolve().parents[1]
def txt(p): return (ROOT/p).read_text(encoding='utf-8')
def jscheck(p):
    r=subprocess.run(['node','--check',str(ROOT/p)],capture_output=True,text=True)
    return r.returncode==0,(r.stderr or r.stdout).strip()
checks=[]
def ck(name,ok,detail=''):
    checks.append({'name':name,'pass':bool(ok),'detail':str(detail)})
D=json.loads(txt('data/stage74-task2-ultimate.json'))
sources=D['publisher_sources'];days=D['day_map']['days'];weeks=D['weekly_rotation'];studio=txt('assets/js/modules/advanced-studio.js')
module=txt('assets/js/stages/stage74-writing-task2.js');boot=txt('assets/js/core/boot.js');sw=txt('sw.js');index=txt('index.html')
contract=txt('assets/js/core/contract.js');registry=txt('assets/js/core/module-registry.js');manifest=json.loads(txt('manifest.webmanifest'));release=txt('assets/js/release-check.js')
ck('Stage 74 data schema and release',D.get('stage')=='74' and D.get('release')=='74.0.0-writing-task2-ultimate')
ck('Fourteen unique Task 2 source records',len(sources)==14 and len({s['id'] for s in sources})==14)
ck('Exactly 4 carried-forward Cambridge 10 records and 10 visually verified new records',sum(s['verification']['status']=='prior_verified_registry' for s in sources)==4 and sum(s['verification']['status']=='visually_verified' for s in sources)==10)
ck('All records retain exact filenames and positive book/PDF page locators',all(s['expected_file_name'] and s['source_file']==s['expected_file_name'] and isinstance(s['pdf_page'],int) and s['pdf_page']>0 and isinstance(s['printed_page'],int) and s['printed_page']>0 for s in sources))
ck('Cambridge 18 locator pairs confirmed',[(s['printed_page'],s['pdf_page']) for s in sources if s['source_family']=='Cambridge IELTS 18']==[(30,32),(53,55),(76,78),(97,99)])
ck('Barron’s six exact PDF locators confirmed',[(s['printed_page'],s['pdf_page']) for s in sources if s['source_family']=='Barron’s IELTS 2nd Edition']==[(22,31),(61,61),(100,93),(140,124),(179,154),(219,185)])
ck('Historical Cambridge 10 source not mislabeled unseen',all(s['historical_exposure']=='previously_used_stage68' and not s['first_attempt_in_stage74'] for s in sources if s['source_family']=='Cambridge IELTS 10'))
ck('New PDF sources still require learner exposure confirmation',all(s['historical_exposure']=='not_in_stage68_source_bank' and s['first_attempt_in_stage74'] for s in sources if s['source_family']!='Cambridge IELTS 10'))
ck('No publisher prompts, prompt images, candidate essays or answer keys embedded',D['rights_audit']['prompt_text_included'] is False and D['rights_audit']['prompt_images_included'] is False and D['rights_audit']['candidate_answers_included'] is False and D['rights_audit']['answer_keys_included'] is False and all(s['prompt_text_included'] is False and s['prompt_image_included'] is False and s['answer_key_included'] is False for s in sources))
ck('84-day map has 60 scheduled sessions and 12 rotations',len(days)==84 and sum(x['task2_scheduled'] for x in days)==60 and len(weeks)==12 and [x['day'] for x in days]==list(range(1,85)))
ck('12 Friday first-attempt policy: 10 publisher sources + 2 learner-supplied',sum(x['use_type']=='timed_unseen_full_essay' for x in days)==10 and sum(x['use_type']=='learner_supplied_unseen_full_essay' for x in days)==2)
ck('Friday first-attempt sources are unique and all present in source bank',len({x['source_id'] for x in days if x['use_type']=='timed_unseen_full_essay'})==10 and all(x['source_id'] in {s['id'] for s in sources} for x in days if x['use_type']=='timed_unseen_full_essay'))
ck('Tuesday quick plan and body paragraph workflow preserved',all(x['use_type']=='three_quick_plans_and_two_body_paragraphs' for x in days if x['weekday']=='Seshanba' and x['task2_scheduled']))
ck('Thursday grammar transformation and two Intro/Conclusion workflow preserved',all(x['use_type']=='grammar_lab_two_intro_conclusion' for x in days if x['weekday']=='Payshanba' and x['task2_scheduled']))
ck('Friday independent full essay and 40-minute exam timer kept distinct',all(x['use_type'] in {'timed_unseen_full_essay','learner_supplied_unseen_full_essay'} for x in days if x['weekday']=='Juma' and x['task2_scheduled']) and "s68TimerRemaining=2400" in studio)
ck('Saturday full rewrite plus weakest Task 1 paragraph repair is functional',"id=\"s74-task1-weak-paragraph\"" in studio and 'r.task1WeakParagraph=task1Weak' in studio and "c.row.weekday==='Shanba'&&s68Words(task1Weak)<20" in studio)
ck('Sunday writing component is 20+40+10 minutes and references full four-skill mock',D['daily_workflows']['Sunday'][0][1]==20 and D['daily_workflows']['Sunday'][1][1]==40 and D['daily_workflows']['Sunday'][2][1]==10 and all('Reading + Task 1 + Task 2 + Speaking' in x['focus'] for x in days if x['weekday']=='Yakshanba' and x['task2_scheduled']))
workflow_totals={k:sum(int(x[1]) for x in v) for k,v in D['daily_workflows'].items()}
ck('Five Task 2 learning workflows total exactly 70 minutes',set(workflow_totals)=={'Tuesday','Thursday','Friday','Saturday','Sunday'} and all(v==70 for v in workflow_totals.values()),workflow_totals)
ck('Tuple-based workflow steps render with labels/minutes rather than undefined values',"const step=Array.isArray(x)?{title:x[0],minutes:x[1]}:x" in studio)
ck('9/10 checklist remains explicitly distinct from the IELTS 0–9 scale',D['quality_gate']['target']==9 and D['quality_gate']['out_of']==10 and D['scoring_policy']['ielts_scale']=='0–9 only' and 'Bu IELTS band emas' in studio and 'IELTS bandi 0–9 shkalada' in studio)
ck('Task 2 criterion names match official criteria',D['official_rules']['criteria']==['Task Response','Coherence & Cohesion','Lexical Resource','Grammatical Range & Accuracy'] and all(s in studio for s in D['official_rules']['criteria']))
ck('Task 2 weighted writing formula uses 1:2 weighting on 0–9 scale',D['scoring_policy']['overall_writing_weighting'].startswith('(Task1 + 2 × Task2) / 3') and 'writingOverall(a.score,b.score)' in studio)
ck('Review enforces 250 words, all 4 descriptor anchors, evidence and 0–9 half-band values','count<250' in studio and 'missingAnchor=keys.find' in studio and 'missingEvidence=keys.find' in studio and 'Math.round(n*2)!==n*2' in studio)
ck('Internal checklist enforces >=9 of 10 without calling it an IELTS band','checks.length<9' in studio and 'IELTS bandi emas' in studio)
ck('Friday exposure choice is enforced for both publisher and learner-supplied prompts',"['timed_unseen_full_essay','learner_supplied_unseen_full_essay'].includes(c.row.use_type)" in studio and 'unseen_confirmed' in studio and 'previously_seen_review' in studio)
ck('Learner-supplied source stores metadata only and remains unverified','stage74LearnerSourceByDay' in studio and 'learner_supplied_unverified' in studio and 'mustaqil verified emas' in studio)
ck('Local PDF viewer blocks mismatching filename and stays in browser','f.name.toLowerCase()!==expected.toLowerCase()' in studio and 'PDF mos emas' in studio and 'URL.createObjectURL(f)' in studio and 'URL.revokeObjectURL' in studio)
ck('10-sentence grammar precision lab is wired and validated','function s74SaveGrammar()' in studio and 'data-s74-original' in studio and 'data-s74-transformed' in studio and 'items.some(x=>x.original.length<8||x.transformed.length<8)' in studio)
ck('AI feedback prompt is evidence-bound and copy-only','function s74BuildAIFeedbackPrompt()' in studio and 'function s74CopyAIFeedbackPrompt()' in studio and 'AI’ga avtomatik yubormaydi' in studio and 'Do not report a score out of 10' in studio)
ck('Official IELTS resources and candidate benchmark samples included',all(k in D['official_sources'] for k in ['format','preparation','band_descriptors','key_criteria','candidate_samples','sample_tasks']) and [x['band'] for x in D['official_candidate_benchmarks']]==['5.5','7.5'])
ck('84-day curriculum app-data contract preserved with Stage90 voice metadata',hashlib.sha256((ROOT/'data/app-data.json').read_bytes()).hexdigest()==re.search(r"dataSha256: '([0-9a-f]{64})'",contract).group(1) and json.loads((ROOT/'data/stage96-manifest.json').read_text()).get('sourceIntegrity',{}).get('originalAppDataSha256')=='2439b9a8eada6629d8c277ccd04b6be7d00dc89b146c8a38d41a76604dc72bf3' and json.loads((ROOT/'data/stage96-manifest.json').read_text()).get('sourceIntegrity',{}).get('originalCanonicalSha256')=='dd8279c060dcd158866d588f6977ffa57fc6957dd913e4528313e3cfde4ef962')
ck('19K vocabulary source unchanged',hashlib.sha256((ROOT/'data/vocabulary-index.json').read_bytes()).hexdigest()=='93ede67d828ea7922e45365fd8f5821eea2356053ba7c998a478d88089497051')
ck('Stage 65 Reading Studio retains source-only workflows and typed PDF bridge',all(x in (ROOT/'assets/js/stages/stage65-reading-studio.js').read_text() for x in ['sourceWords','matchingDone','summaryDone','getPdfState','openPdfPage','activePdfType']))
ck('Stage 73 Task 1 data and module remain byte-identical to Stage 73 release baseline',hashlib.sha256((ROOT/'assets/js/stages/stage73-writing-task1.js').read_bytes()).hexdigest()=='74e8fa4a5139e5f264bf08096bff11c57398668b0c09810a94a6a84ef969139e' and hashlib.sha256((ROOT/'data/stage73-task1-ultimate.json').read_bytes()).hexdigest()=='6ea64c1f6ba6d2f7fc4b1086dc3be9f5c11b18cbc3ded55cb6435028d4c12e75')
ck('Boot registers Stage 74 after Stage 73 and validates its counts',"id:'stage74-writing-task2-ultimate'" in boot and 'IELTSBoostStage74Task2.init()' in boot and 'stage74Info.sources !== 14' in boot and 'stage74Info.days !== 84' in boot and 'stage74Info.workflowMinutes !== 70' in boot)
ck('Service worker caches Stage 74 module, data and styles under Stage90 release',all(p in sw for p in ['stage74-writing-task2.js','stage74-task2-ultimate.json','stage74-task2-ultimate.css','ielts-boost-final-goat-120-shell-v1']))
ck('Index loads Stage 74 stylesheet and has correct release label','stage74-task2-ultimate.css' in index and 'Stage 116' in index)
ck('Contract, architecture registry and PWA manifest align with Stage90 release','92.0.0-final-goat' in contract and '92.0.0-final-goat' in registry and manifest.get('short_name')=='IELTS Boost')
ck('Release check covers Stage 74 assets, source, workflow, rights and scoring','Stage 74 Writing Task 2 assets' in release and 'Stage 74 14 verified/traceable Task 2 PDF locators' in release and 'Stage 74 five weekly workflows' in release and 'Stage 74 separate 9/10 internal readiness gate' in release)
ck('No publisher source PDF or screenshot/render is in the deploy tree',not any(p.is_file() and (p.suffix.lower()=='.pdf' or (p.suffix.lower() in {'.jpg','.jpeg'} or (p.suffix.lower()=='.png' and 'icons' not in p.relative_to(ROOT).parts)) or any(part.lower().endswith('renders') for part in p.relative_to(ROOT).parts)) for p in ROOT.rglob('*')))
# Check all Stage74 source JS syntax and legacy shell modules touched by release bootstrap.
syntax_files=['assets/js/stages/stage74-writing-task2.js','assets/js/modules/advanced-studio.js','assets/js/core/boot.js','assets/js/core/contract.js','assets/js/core/module-registry.js','assets/js/release-check.js','sw.js']
syntax=[(p,*jscheck(p)) for p in syntax_files]
ck('All touched JavaScript syntax clean',all(x[1] for x in syntax),'; '.join(f'{p}: {"PASS" if ok else err}' for p,ok,err in syntax))
failed=[x for x in checks if not x['pass']]
out={'release':'92.0.0-final-goat','suite':'Stage74 source provenance, PDF page locators, workflow, 9/10 gate, 0–9 scoring, exact local PDF guard, curriculum and compatibility','passed':len(checks)-len(failed),'failed':len(failed),'total':len(checks),'checks':checks}
(ROOT/'docs/STAGE74_STATIC_QA.json').write_text(json.dumps(out,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print(f'Stage 74 static QA: {out["passed"]}/{out["total"]} PASS')
for x in failed: print('FAIL',x['name'],'—',x['detail'])
if failed: sys.exit(1)
