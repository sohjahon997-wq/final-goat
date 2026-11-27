#!/usr/bin/env python3
"""Stage 112 source-audio integration and release static checks."""
from pathlib import Path
import json, hashlib, re, subprocess, sys
ROOT=Path(__file__).resolve().parents[1]
checks=[]
def add(name,ok,detail=''): checks.append((name,bool(ok),str(detail)))
def read(rel): return (ROOT/rel).read_text(encoding='utf-8')
pkg=json.loads(read('package.json')); manifest=json.loads(read('manifest.webmanifest')); sw=read('sw.js'); idx=read('index.html')
source=json.loads(read('data/stage81-listening-source-bridge.json')); s82=json.loads(read('data/stage82-listening-studio.json')); s112=json.loads(read('data/stage112-source-audio-map.json')); s83=json.loads(read('data/stage83-speaking-source-bridge.json')); s84=json.loads(read('data/stage84-speaking-studio.json'))
add('Stage112 source-audio feature remains in the Stage116 app and PWA identity',pkg.get('version')=='120.0.0' and 'Stage 116' in idx and 'Stage 116' in manifest.get('name',''))
add('Stage120 shell advances cache identity while retaining Stage112 importer and shared caches',"ielts-boost-final-goat-120-shell-v1" in sw and "120.0.0-lazy-mock-and-selective-recall" in sw and './assets/js/stages/stage112-source-audio-import.js' in sw and 'ielts-boost-final-stage-audio' in sw and 'ielts-boost-final-stage-96-day-data-v1' in sw)
needed=['./assets/css/stage112-source-audio-import.css','./assets/js/stages/stage112-source-audio-import.js','./data/stage112-source-audio-map.json']
add('Stage112 JS/CSS/data are in the offline shell',all(x in sw for x in needed) and all((ROOT/x.removeprefix('./')).is_file() for x in needed))
add('Boot requires Stage112 importer and verifies manifest counts',"stage112-source-audio-import" in read('assets/js/core/boot.js') and 'listeningSections !== 64' in read('assets/js/core/boot.js') and 'speakingPromptCount !== 12' in read('assets/js/core/boot.js'))
add('Stage81 offers 84 days, 12 actual source-linked checkpoints and no bundled publisher media',len(source['days'])==84 and len(source['weekly_checkpoints'])==12 and all(x.get('resource_id') for x in source['weekly_checkpoints']) and source['rights_policy']['publisher_audio_included'] is False and source['rights_policy']['publisher_question_text_included'] is False)
add('Twelve weekly listening packs are unique and all four sections are mapped',len({x['audio_pack_id'] for x in source['weekly_checkpoints']})==12 and all(x['audio_section_count']==4 and len(x['audio_ids'])==4 for x in source['weekly_checkpoints']))
add('84-day source checkpoint keys align to their week',all(x['source_checkpoint']==source['weekly_checkpoints'][(x['day']-1)//7]['source_id'] for x in source['days']))
add('Stage82 source library reads Stage81 registry and calls Stage112 importer','bridge.source_registry' in read('assets/js/stages/stage82-listening-studio.js') and 'open-stage112-audio' in read('assets/js/stages/stage82-listening-studio.js') and 'data.source_registry' not in read('assets/js/stages/stage82-listening-studio.js'))
add('Stage60 extension stores mapped audio in existing local DB and keeps source metadata','importSourceAudio(file,descriptor,rightsConfirmed)' in read('assets/js/stages/stage60-listening-hub.js') and 'checkSourceAudioBatch(files)' in read('assets/js/stages/stage60-listening-hub.js') and 'sourceMetadata:meta' in read('assets/js/stages/stage60-listening-hub.js'))
add('Stage112 manifest maps 16 Listening tests and 8 Collins Speaking packs',s112['listening_test_pack_count']==16 and s112['listening_section_count']==64 and s112['speaking_pack_count']==8 and s112['speaking_prompt_count']==12 and s112['speaking_model_answer_count']==4)
add('Speaking individual hashes are not falsely claimed',all(a['sha256'] is None for p in s112['packs'] if p['kind']!='listening-test' for a in p['assets']))
add('Four Collins 2 Speaking PDF locators and their prompt/model audio packs are linked',all(any(x.get('id')==f'collins2_test{n}' and x.get('available') and x.get('verified_visually') and x.get('pdf_page')==pg and x.get('audio',{}).get('prompt_pack_id')==f'collins-speaking-test-{n:02d}-prompts' and x.get('audio',{}).get('model_answer_pack_id')==f'collins-speaking-test-{n:02d}-model-answer' for x in s83['user_sources']) and any(x.get('id')==f'collins2_test{n}' and x.get('pdf_page')==pg and x.get('audio_pack_id')==f'collins-speaking-test-{n:02d}-prompts' for x in s84['source_options']) for n,pg in [(1,53),(2,74),(3,96),(4,115)]) and 'open-stage112-audio' in read('assets/js/stages/stage84-speaking-studio.js'))
add('Public bundle contains no publisher PDFs or archives',not list(ROOT.rglob('*.pdf')) and not list(ROOT.rglob('*.rar')) and not list(ROOT.rglob('*.zip')))
add('All JSON files parse',all((lambda f: True)(json.loads(p.read_text(encoding='utf-8'))) for p in ROOT.rglob('*.json')))
js=sorted((ROOT/'assets/js').rglob('*.js'));errors=[]
for p in js:
 r=subprocess.run(['node','--check',str(p)],capture_output=True,text=True)
 if r.returncode: errors.append(f'{p.relative_to(ROOT)}: {r.stderr[:180]}')
add('All JavaScript source passes syntax check',not errors,f'{len(js)} files; '+('; '.join(errors[:3]) if errors else ''))
m=re.search(r'const SHELL = (\[.*?\]);',sw,re.S);items=re.findall(r'"([^"\n]+)"',m.group(1)) if m else []
missing=[x for x in items if x not in ('./','.') and not (ROOT/x.removeprefix('./')).is_file()]
add('All precached shell paths exist',len(items)>=65 and not missing,', '.join(missing[:5]))
try:
 browser_run=subprocess.run(['python3','tests/browser_stage112_smoke.py'],cwd=ROOT,capture_output=True,text=True,timeout=45)
 browser_report=json.loads(read('docs/STAGE112_BROWSER_QA.json')) if (ROOT/'docs/STAGE112_BROWSER_QA.json').is_file() else {}
 print(browser_run.stdout,end='')
 add('Stage112 importer passes Chromium local-only workflow acceptance',browser_run.returncode==0 and browser_report.get('passed')==browser_report.get('total')==7 and browser_report.get('failed')==0,browser_report.get('passed',0))
except Exception as exc:
 add('Stage112 importer passes Chromium local-only workflow acceptance',False,repr(exc))
report={'release':'118.0.0-vocabulary-shards','feature_under_test':'112.0.0-source-audio-import','suite':'Stage112 source-audio integration static QA','passed':sum(1 for x in checks if x[1]),'failed':sum(1 for x in checks if not x[1]),'total':len(checks),'checks':[{'name':n,'pass':ok,'detail':d} for n,ok,d in checks]}
(ROOT/'docs').mkdir(exist_ok=True);(ROOT/'docs/STAGE112_STATIC_QA.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
for n,ok,d in checks: print(('PASS' if ok else 'FAIL')+' | '+n+(' | '+d if d else ''))
print(f"STAGE 112 STATIC QA: {report['passed']}/{report['total']} PASS; {report['failed']} FAIL")
sys.exit(1 if report['failed'] else 0)
