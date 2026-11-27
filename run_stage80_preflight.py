#!/usr/bin/env python3
"""Production preflight for IELTS Boost Stage 79–80."""
from __future__ import annotations
import hashlib, json, re, subprocess, sys
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
RELEASE='120.0.0-lazy-mock-and-selective-recall'
checks=[]
def add(name,ok,detail=''): checks.append((name,bool(ok),str(detail)))
def read(rel): return (ROOT/rel).read_text(encoding='utf-8')

def sha(path): return hashlib.sha256(path.read_bytes()).hexdigest()

# Entrypoint and metadata.
contract=read('assets/js/core/contract.js'); boot=read('assets/js/core/boot.js'); sw=read('sw.js'); index=read('index.html'); manifest=json.loads(read('manifest.webmanifest'))
add('Main HTML entry exists',(ROOT/'index.html').is_file())
add('Global architecture contract remains Stage92 baseline', "release: '92.0.0-final-goat'" in contract)
add('Index and boot retain Stage80 module links','Stage 116' in index and 'stage80-reading-studio.css' in index and 'stage80-reading-studio.js' in boot)
add('Manifest Stage115 identity', 'Stage 116' in manifest.get('name','') and manifest.get('short_name')=='IELTS Boost' and manifest.get('start_url')=='./' and manifest.get('scope')=='./')
add('HTML references both new CSS modules','stage79-reading-source-bridge.css' in index and 'stage80-reading-studio.css' in index)

# Immutable source of truth and vocabulary index.
cm=re.search(r"dataSha256: '([a-f0-9]{64})'",contract); vm=re.search(r"vocabularySha256: '([a-f0-9]{64})'",contract)
app_hash=sha(ROOT/'data/app-data.json'); vocab_hash=sha(ROOT/'data/vocabulary-index.json')
add('Canonical app-data fingerprint',bool(cm and cm.group(1)==app_hash),app_hash)
add('19K vocabulary fingerprint',bool(vm and vm.group(1)==vocab_hash),vocab_hash)

# Cross-stage reading source map.
s79=json.loads(read('data/stage79-reading-source-bridge.json'))
s80=json.loads(read('data/stage80-reading-studio.json'))
s78=json.loads(read('data/stage78-learning-route.json'))
canonical=json.loads(read('data/stage64-curriculum.json'))
app=json.loads(read('data/app-data.json'))
ngv=json.loads(read('data/stage65-national-geographic-vocabulary.json'))
sessions=s79.get('sessions',[])
articles=[x for x in sessions if x.get('source_type')=='article']
ng=[x for x in sessions if x.get('source_type')=='national_geographic']
add('Stage79 source map 84 contiguous days',len(sessions)==84 and all(x.get('day')==i+1 for i,x in enumerate(sessions)))
add('Stage79 61 Articles mapped to Days 1–61',len(articles)==61 and [x.get('article_id') for x in articles]==list(range(1,62)))
add('Stage79 23 National Geographic sessions Days 62–84',len(ng)==23 and [x.get('day') for x in ng]==list(range(62,85)))
add('All article entries preserve 12 source vocabulary references',all(x.get('vocabulary_items')==12 for x in articles) and sum(x.get('vocabulary_items',0) for x in articles)==732)
add('NG editorial learner-aid glossary 23×5',len(ngv.get('sessions',[]))==23 and sum(len(x.get('vocabulary',[])) for x in ngv['sessions'])==115 and all(x.get('vocabulary_items')==5 for x in ng))
add('NG page ranges fit verified 126-page PDF',s79.get('source_verification',{}).get('national_geographic',{}).get('physical_pdf_pages')==126 and all(len(x.get('pdf_pages',[]))==2 and 1<=x['pdf_pages'][0]<=x['pdf_pages'][1]<=126 for x in ng))
add('61 article PDF title/page verification recorded',s79.get('source_verification',{}).get('articles',{}).get('title_to_pdf_page_matches')==61 and s79.get('source_verification',{}).get('articles',{}).get('title_to_pdf_page_total')==61)
ngverify=s79.get('source_verification',{}).get('national_geographic',{})
add('Four PDF line-wrap false negatives visually resolved',ngverify.get('text_layer_exact_matches')==111 and len(ngverify.get('visual_hyphenation_confirmed',[]))==4)
add('Supplementary 30-Day Challenge remains separate',len(s79.get('supplementary',{}).get('sessions',[]))==30 and s79.get('supplementary',{}).get('status')=='supplementary_locator_only')

# Compare new metadata to canonical maps without mutating them.
article_alignment=all(sessions[i].get('article_id')==canonical['days'][i]['reading'].get('article_id') and sessions[i].get('pdf_page')==canonical['days'][i]['reading'].get('pdf_page') and sessions[i].get('title')==canonical['days'][i]['reading'].get('title') for i in range(61))
ng_alignment=all(sessions[i+61].get('pdf_pages')==canonical['days'][i+61]['reading'].get('pdf_pages') and sessions[i+61].get('title')==canonical['days'][i+61]['reading'].get('title') for i in range(23))
add('Stage79 map matches Stage64 canonical Reading locators',article_alignment and ng_alignment)
add('Stage79 map matches Stage78 84-day overlay',len(s78.get('days',[]))==84 and all(sessions[i]['title']==s78['days'][i]['reading_source']['title'] for i in range(84)))
add('Existing daily core vocabulary and all original Articles intact',len(app.get('words',[]))==672 and len(app.get('library',{}).get('articles',[]))==61 and all(x.get('vocabulary_item_count')==12 for x in app['library']['articles']))

# Stage 80 assessment integrity.
rubric=s80.get('rubric',[]); keys={'comprehension','structure','evidence','paraphrase','review'}
add('Stage80 has an 84-day ordered Reading focus map',s80.get('stage')==80 and len(s80.get('days',[]))==84 and all(x.get('day')==i+1 for i,x in enumerate(s80['days'])))
add('Stage80 assessment rubric has five defined criteria',len(rubric)==5 and {x.get('id') for x in rubric}==keys)
add('Stage80 score is explicitly internal 0–10, not IELTS band','0–10' in s80.get('assessment',{}).get('scale','') and 'not IELTS band' in s80.get('assessment',{}).get('scale',''))
add('Stage80 raw accuracy is separate and optional','Optional separate measure' in s80.get('assessment',{}).get('raw_accuracy',''))
add('Stage80 seven-day Reading rotation preserved',len(s80.get('weekly_pattern',[]))==7 and all(s80['weekly_pattern'][i].get('weekday')==s78['weekly_pattern'][i].get('weekday') and s80['weekly_pattern'][i].get('reading')==s78['weekly_pattern'][i].get('reading') for i in range(7)))
add('Stage80 5-step workflow',len(s80.get('workflow',[]))==5)
add('Stage80 adds only isolated learner progress key','stage80Reading' in read('assets/js/stages/stage80-reading-studio.js') and 'stateMigration' not in read('assets/js/stages/stage80-reading-studio.js'))

# Boot, module registry and local PDF bridge.
add('Stage65 version guard aligned with actual exported API',"version !== '65.2.0-source-sha-verified'" in boot and "version:'65.2.0-source-sha-verified'" in boot)
add('Stage79 and Stage80 module registration / startup',all(x in boot for x in ['stage79-reading-source-bridge','stage80-reading-studio','stage79Info.days !== 84','stage80Info.scoreScale !== \'0-10-internal\'']))
add('Stage65 local PDF helper exposes typed page jump',all(x in read('assets/js/stages/stage65-reading-studio.js') for x in ['getPdfState','openPdfPage','activePdfType']))

# PWA shell references every new module and data file.
m=re.search(r'const SHELL = (\[.*?\]);',sw,re.S); shell=(re.findall(r"'([^']+)'",m.group(1))+re.findall(r'\"([^\"]+)\"',m.group(1))) if m else []
missing=[]
for item in shell:
 rel=item.removeprefix('./')
 if rel in ('','.') : rel='index.html'
 dest=(ROOT/rel).resolve()
 if ROOT.resolve() not in dest.parents and dest!=ROOT.resolve(): missing.append(item+' (path traversal)')
 elif not dest.is_file(): missing.append(item)
add('Service Worker release/cache version',"ielts-boost-final-goat-120-shell-v1" in sw and f"const RELEASE_VERSION = '{RELEASE}'" in sw)
add('All Service Worker precache paths exist',len(shell)>=75 and not missing,f'{len(shell)} paths; missing={missing[:6]}')
add('Both Reading modules and JSON data precached',all(x in sw for x in ['stage79-reading-source-bridge.css','stage80-reading-studio.css','stage79-reading-source-bridge.js','stage80-reading-studio.js','stage79-reading-source-bridge.json','stage80-reading-studio.json']))

# Preserved learning assets and release hygiene.
required=['assets/js/stages/stage65-reading-studio.js','assets/js/stages/stage70-reading-intelligence.js','assets/js/stages/stage77-integrity-guard.js','assets/js/stages/stage78-curriculum-route.js','assets/js/stages/stage79-reading-source-bridge.js','assets/js/stages/stage80-reading-studio.js','assets/css/stage79-reading-source-bridge.css','assets/css/stage80-reading-studio.css']
add('All Reading / integrity stages and styles exist',all((ROOT/x).is_file() for x in required))
add('Publisher PDFs and page scans are not bundled',not list(ROOT.rglob('*.pdf')) and not list(ROOT.rglob('*.PDF')) and not [x for x in ROOT.rglob('*') if x.is_file() and x.suffix.lower() in {'.jpg','.jpeg'}])
add('No temporary/log files included',not [x for x in ROOT.rglob('*') if x.is_file() and x.suffix.lower() in {'.tmp','.log'}])

# Static syntax and runtime tests.
js_files=sorted((ROOT/'assets/js').rglob('*.js'))
syntax=[]
for f in js_files:
 r=subprocess.run(['node','--check',str(f)],capture_output=True,text=True)
 if r.returncode: syntax.append(f'{f.relative_to(ROOT)}: {r.stderr.strip()[:250]}')
add('Every shipped JS module passes node --check',not syntax,f'{len(js_files)} JS files; {syntax[:4]}')
for test in ['tests/run_stage77_integrity.js','tests/run_stage78_curriculum.js','tests/run_stage79_reading_source_bridge.js','tests/run_stage80_reading_studio.js']:
 r=subprocess.run(['node',str(ROOT/test)],capture_output=True,text=True)
 add(f'Runtime suite {Path(test).name}',r.returncode==0,(r.stdout+r.stderr).strip()[-600:])

# Validate all JSON files.
invalid=[]
for f in ROOT.rglob('*.json'):
 try: json.loads(f.read_text(encoding='utf-8'))
 except Exception as e: invalid.append(f'{f.relative_to(ROOT)}: {e}')
add('Every bundled JSON file parses',not invalid,invalid[:4])

failed=[x for x in checks if not x[1]]
for name,ok,detail in checks: print(('PASS' if ok else 'FAIL')+' | '+name+(f' | {detail}' if detail else ''))
print(f'\nSUMMARY {len(checks)-len(failed)}/{len(checks)} PASS; {len(failed)} FAIL')
report={'release':RELEASE,'suite':'Stage79–80 production preflight','passed':len(checks)-len(failed),'failed':len(failed),'total':len(checks),'checks':[{'name':n,'pass':ok,'detail':d} for n,ok,d in checks]}
(ROOT/'docs/STAGE80_BUILD_PREFLIGHT.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
sys.exit(1 if failed else 0)
