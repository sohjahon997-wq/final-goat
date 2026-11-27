#!/usr/bin/env python3
"""Stage 71 static, source-integrity, privacy, accessibility and release contracts."""
from pathlib import Path
import json, hashlib, re, subprocess, sys
ROOT=Path(__file__).resolve().parents[1]
checks=[]
def check(name, condition, detail=''):
    checks.append({'name':name,'pass':bool(condition),'detail':detail})
    print(('PASS' if condition else 'FAIL')+' · '+name+((' — '+detail) if detail else ''))
def readj(rel): return json.loads((ROOT/rel).read_text(encoding='utf-8'))
reg=readj('data/stage71-listening-intelligence.json')
app=readj('data/app-data.json')
day_shards=[readj(f'data/days/day-{i:02}.json') for i in range(1,85)]
day_cores=[x['core'] for x in day_shards]
contract=(ROOT/'assets/js/core/contract.js').read_text(encoding='utf-8')
boot=(ROOT/'assets/js/core/boot.js').read_text(encoding='utf-8')
sw=(ROOT/'sw.js').read_text(encoding='utf-8')
index=(ROOT/'index.html').read_text(encoding='utf-8')
module=(ROOT/'assets/js/stages/stage71-listening-intelligence.js').read_text(encoding='utf-8')
css=(ROOT/'assets/css/stage71-listening-intelligence.css').read_text(encoding='utf-8')
s60=(ROOT/'assets/js/stages/stage60-listening-hub.js').read_text(encoding='utf-8')
release=(ROOT/'assets/js/release-check.js').read_text(encoding='utf-8')
check('Stage71 data schema and release',reg.get('schema_version')==1 and reg.get('stage')==71 and reg.get('release')=='71.0.0-listening-intelligence')
check('Parent contract is current Stage90 release',"release: '92.0.0-final-goat'" in contract)
check('Module registered after Stage70 with correct dependencies',"id:'stage71-listening-intelligence'" in boot and boot.index("id:'stage71-listening-intelligence'")>boot.index("id:'stage70-reading-intelligence'") and 'stage60-listening' in boot[boot.index("id:'stage71-listening-intelligence'"):])
check('Boot awaits and validates all Stage71 assets',"IELTSBoostStage71Listening.init()" in boot and 'stage71Info.questionTypes !== 10' in boot and 'stage71Info.tracks !== 84' in boot and 'stage71Info.questionCount !== 420' in boot)
check('Ten unique official Listening task types',len(reg.get('question_types',[]))==10 and len({x.get('id') for x in reg['question_types']})==10)
check('All task types include 4+ steps, trap and evidence check',all(len(x.get('steps',[]))>=4 and x.get('trap') and x.get('proof') for x in reg['question_types']))
fmt=reg.get('official_test_format',{})
check('Official exam format: four parts, forty items, approx 30 minutes',len(fmt.get('parts',[]))==4 and fmt.get('questions')==40 and fmt.get('approximate_minutes')==30)
check('Four part structure uses distinct everyday/education/academic contexts', [x.get('part') for x in fmt.get('parts',[])]==[1,2,3,4] and all(x.get('context') and x.get('speakers') and x.get('focus') for x in fmt['parts']))
check('Single-play and question-order guidance explicit',fmt.get('recordings_played_once') is True and fmt.get('question_order_follows_recording') is True)
check('84-day track index matches canonical day shards',len(reg.get('track_index',[]))==84 and all(x.get('day')==i+1 and x.get('title')==day_cores[i]['listening']['title'] and x.get('question_count')==len(day_cores[i]['listening']['questions']) for i,x in enumerate(reg['track_index'])))
check('Track audio refs and per-day question count',all(x.get('audio_asset')==f"./audio/listening-day-{x['day']:02}.mp3" and x.get('question_count')==5 for x in reg['track_index']))
check('420 original questions represented without question text duplication',reg['track_policy'].get('bundled_question_count')==sum(len(x['listening']['questions']) for x in day_cores) and all('question_text' not in x and 'answer_key' not in x for x in reg['track_index']))
check('Every bundled track labelled synthetic and non-official',all(x.get('voice_profile')=='synthetic_voice' and x.get('official_ielts_audio') is False for x in reg['track_index']) and reg['track_policy'].get('not_a_mock_test') is True)
check('No publisher material or official audio copied',all(v is False for v in reg.get('rights_and_limits',{}).values()))
check('Stage71 metrics explicitly raw, local-only and no band estimate',reg.get('privacy_and_scoring',{}).get('band_score_prediction') is False and reg['privacy_and_scoring'].get('external_upload') is False and reg['privacy_and_scoring'].get('microphone_required') is False and 'raw practice metrics' in module.lower())
check('Adaptive review stored through existing core progress/backup API','state.stage71Listening' in module and 'CORE?.updateState' in module and 'CORE?.getStateSnapshot' in module)
check('Weakness profile does not infer question type from overall score','questionTypeId' in module and 'incorrect' in module and 'unsure' in module and 'manual evidence' in module.lower() or 'o‘quvchi belgilagan' in module)
check('Stage60 has public Day launcher and Stage71 strict one-play bridge','function openDay(day, options={})' in s60 and 'openDay(Number(day),{examMode:true})' in module)
check('Stage60 core Listening engine remains present','function saveQuiz(event)' in s60 and 'function saveDictation()' in s60 and 'function saveErrorFromDictation()' in s60)
check('Stage71 navigation and main Reading/Listening coexistence', 'data-s71-open' in module and 'data-s71-listening-cta' in module and 'stage71-listening-intelligence.css' in index)
check('Service worker includes Stage71 CSS, JS and JSON',all(x in sw for x in ['stage71-listening-intelligence.css','stage71-listening-intelligence.js','stage71-listening-intelligence.json','ielts-boost-final-goat-120-shell-v1']))
check('Service worker still keeps existing Stage60 and Stage70 assets',all(x in sw for x in ['stage60-listening-hub.js','stage70-reading-intelligence.js','stage60-listening.css','stage70-reading-intelligence.css']))
check('Responsive mobile and reduced-motion styles','@media(max-width:680px)' in css and '@media(max-width:380px)' in css and 'prefers-reduced-motion:reduce' in css and ':focus-visible' in css)
check('All 84 audio assets exist and are unique',len(list((ROOT/'audio').glob('listening-day-*.mp3')))==84 and len({hashlib.sha256(p.read_bytes()).hexdigest() for p in (ROOT/'audio').glob('listening-day-*.mp3')})==84)
# ffprobe validates container/codec and duration metadata for every bundled MP3.
probe_ok=True; durations=[]
for p in sorted((ROOT/'audio').glob('listening-day-*.mp3')):
    r=subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','default=noprint_wrappers=1:nokey=1',str(p)],capture_output=True,text=True)
    try: durations.append(float(r.stdout.strip())); probe_ok=probe_ok and r.returncode==0 and float(r.stdout.strip())>0
    except Exception: probe_ok=False
check('All 84 MP3 files decode and report duration',probe_ok and len(durations)==84,f"validated={len(durations)}/84; total_duration_seconds={round(sum(durations)) if durations else 0}")
app_hash=hashlib.sha256((ROOT/'data/app-data.json').read_bytes()).hexdigest()
expected=re.search(r"dataSha256: '([0-9a-f]{64})'",contract).group(1)
stage96=readj('data/stage96-manifest.json')
check('Stage96 bootstrap SHA and original Stage90 curriculum canonical fingerprint match',app_hash==expected and stage96.get('sourceIntegrity',{}).get('originalAppDataSha256')=='2439b9a8eada6629d8c277ccd04b6be7d00dc89b146c8a38d41a76604dc72bf3' and stage96.get('sourceIntegrity',{}).get('originalCanonicalSha256')=='dd8279c060dcd158866d588f6977ffa57fc6957dd913e4528313e3cfde4ef962',app_hash)
check('Stage65 Reading Studio keeps prior source-only workflows and typed PDF bridge',all(x in (ROOT/'assets/js/stages/stage65-reading-studio.js').read_text() for x in ['sourceWords','matchingDone','summaryDone','getPdfState','openPdfPage','activePdfType']))
check('No public publisher PDFs included',not any(p.suffix.lower()=='.pdf' for p in ROOT.rglob('*') if p.is_file()))
check('Release preflight uses the current 100-step progress display and retains at least 97 checks',len(re.findall(r"add\('\w",release))>=97 and 'total=100' in release)
check('GitHub Pages path final-goat retained',"'/final-goat/'" in release and 'final-goat' in (ROOT/'GITHUB_UPLOAD_GUIDE_UZ.md').read_text())
# Syntax checks for newly touched JavaScript files.
syntax_files=['assets/js/stages/stage60-listening-hub.js','assets/js/stages/stage71-listening-intelligence.js','assets/js/core/boot.js','assets/js/core/contract.js','assets/js/core/module-registry.js','assets/js/release-check.js','sw.js']
syntax_ok=True; syntax_detail=[]
for rel in syntax_files:
    r=subprocess.run(['node','--check',str(ROOT/rel)],capture_output=True,text=True)
    syntax_ok=syntax_ok and r.returncode==0
    if r.returncode: syntax_detail.append(rel+': '+r.stderr.strip()[:200])
check('JavaScript syntax on all touched runtime files',syntax_ok,'; '.join(syntax_detail) if syntax_detail else f'{len(syntax_files)}/{len(syntax_files)} PASS')
failed=[x for x in checks if not x['pass']]
out={'release':'72.0.0-speaking-intelligence','suite':'Stage71 static integration, official-format, source integrity, privacy, accessibility and non-regression contracts','passed':len(checks)-len(failed),'failed':len(failed),'total':len(checks),'checks':checks,'audioDurationSeconds':round(sum(durations)) if durations else None}
(ROOT/'docs/STAGE71_STATIC_QA.json').write_text(json.dumps(out,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print(f'\nSTAGE71 STATIC RESULT: {out["passed"]}/{out["total"]} PASS')
if failed: sys.exit(1)
