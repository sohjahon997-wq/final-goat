#!/usr/bin/env python3
"""Stage99 Speaking Mock Engine static integration, privacy and release QA."""
from pathlib import Path
import json, subprocess, hashlib, sys
ROOT = Path(__file__).resolve().parents[1]
checks=[]
def read(rel): return (ROOT/rel).read_text(encoding='utf-8')
def data(rel): return json.loads(read(rel))
def ck(name, ok, detail=''):
    checks.append({'name':name,'pass':bool(ok),'detail':str(detail)[:700]})
    print(('PASS' if ok else 'FAIL')+' · '+name+((' — '+str(detail)) if detail else ''), flush=True)

index=read('index.html'); sw=read('sw.js'); boot=read('assets/js/core/boot.js'); feature=read('assets/js/core/stage119-feature-loader.js'); js=read('assets/js/stages/stage99-speaking-mock.js'); css=read('assets/css/stage99-speaking-mock.css')
manifest=data('manifest.webmanifest'); bank=data('data/stage99-speaking-mocks.json'); notes=read('STAGE99_RELEASE_NOTES_UZ.md') if (ROOT/'STAGE99_RELEASE_NOTES_UZ.md').exists() else ''
release=read('assets/js/release-check.js'); ci=read('tests/run_final_goat_ci.py'); s91=data('data/stage91-production-hardening.json')
ck('Stage99 stylesheet is linked once and its script is loaded through the boot module bridge', index.count('stage99-speaking-mock.css')==1 and 'stage99-speaking-mock.js' not in index and boot.count("loadScript('./assets/js/stages/stage99-speaking-mock.js')")==1 and "id:'stage99-speaking-mock'" in boot and "version !== '99.0.0-speaking-mock-engine'" in boot)
ck('Stage99 assets and bank are included in required offline shell', all(x in sw for x in ['./assets/css/stage99-speaking-mock.css','./assets/js/stages/stage99-speaking-mock.js','./data/stage99-speaking-mocks.json']))
ck('Release, shell cache, manifest and app identity align at Stage99', "const RELEASE_VERSION = '120.0.0-lazy-mock-and-selective-recall'" in sw and "const SHELL_CACHE = 'ielts-boost-final-goat-120-shell-v1'" in sw and 'IELTS Boost · Final GOAT · Stage 116' in index and manifest.get('name','').endswith('Stage 116'))
ck('Protected compatibility contract remains Stage92', "release: '92.0.0-final-goat'" in read('assets/js/core/contract.js') and s91.get('app_release')=='92.0.0-final-goat')
ck('Stage91 production diagnostics config follows Stage99 shell without changing storage policy', s91['service_worker']['shell_cache']=='ielts-boost-final-goat-120-shell-v1' and s91['storage_policy']['preserve_existing_progress'] is True and s91['storage_policy']['never_cache_personal_recordings'] is True)
ck('Stage99 prompt bank schema and release are valid', bank.get('schema_version')==1 and bank.get('stage')==99 and bank.get('release')=='99.0.0-speaking-mock-engine' and bank.get('test_count')==8 and len(bank.get('tests',[]))==8)
all_prompts=[]; structures=[]
for i,test in enumerate(bank.get('tests',[]),1):
    p1=[q for topic in test.get('part1',[]) for q in topic.get('questions',[])]
    all_prompts.extend(p1+[test.get('part2',{}).get('title','')]+test.get('part3',[]))
    structures.append(test.get('id')==f'mock-{i:02d}' and len(p1)==8 and len(test.get('part2',{}).get('bullets',[]))==4 and len(test.get('part3',[]))==6)
ck('Eight mocks each contain 8 Part1, one cue card and 6 Part3 questions',len(structures)==8 and all(structures),str(structures))
ck('The 120 authored prompt titles/questions are unique',len(all_prompts)==120 and len(set(all_prompts))==120,f'{len(all_prompts)} prompts / {len(set(all_prompts))} unique')
ck('Stage108 exact one-minute preparation and two-minute speaking cap are implemented','PART2_PREP_SECONDS = 60' in js and 'PART2_SPEAK_SECONDS = 120' in js and 'part2PrepEndsAt' in js and 'part2PrepComplete' in js)
ck('Part sequencing, per-part recording metadata and local IndexedDB storage exist',all(x in js for x in ['phase = \'part1\'','attempt.phase = \'part2\'','attempt.phase = \'part3\'','DB_NAME','indexedDB.open','MediaRecorder','getUserMedia']))
ck('Part2 separates cue-card preparation notes from manual transcript', 'data-s99-notes' in js and 'data-s99-transcript=\"part2\"' in js and 'attempt.transcripts.part2' in js)
ck('Review view includes a working audio player for saved evidence', 'id=\"s99-audio-player\" controls hidden' in js and 'data-s99-action=\"play-clip\"' in js)
ck('History review can return to library without requiring an active attempt', js.find("if (action === 'back-library')", js.find('function onClick(event)')) < js.find('const attempt = appState?.activeAttempt; if (!attempt) return;', js.find('function onClick(event)')))
ck('Microphone starts only from explicit control and gracefully supports text-only mode',"data-s99-action=\"start-record\"" in js and 'Microphone permission is requested only after an explicit user click' in js and 'Text-only prompt' in js)
ck('Audio export/download and delete actions are available',all(x in js for x in ['downloadClip(part)','deleteAttemptClip(part)','URL.createObjectURL(item.blob)','a.download']))
ck('No cloud audio upload or auto-band/ASR claims are made',all(x in js.lower() for x in ['does not upload','not an ielts band score','not automatic speech recognition']) and js.count('fetch(')==1 and 'getUserMedia' in js)
ck('Examiner voice selection reuses the Stage98 Female/Male device voice preferences',all(x in js for x in ['IELTSBoostStage98Listening','femaleVoiceURI','maleVoiceURI','speechSynthesis','data-s99-profile']))
ck('Four IELTS criteria have descriptive evidence prompts and learner-only ratings',all(x in js for x in ['Fluency & Coherence','Lexical Resource','Grammatical Range & Accuracy','Pronunciation','RUBRIC','reflection average / 9']))
ck('Progress state is isolated in Stage95 adapter namespace',"const STORAGE_KEY = 'stage99SpeakingMock'" in js and 'core.updateState(state => { state[STORAGE_KEY] = clone(appState); }, false)' in js)
ck('Modal supports dialog semantics, Escape close and focus trap','role="dialog"' in js and 'aria-modal="true"' in js and "event.key === 'Escape'" in js and "event.key === 'Tab'" in js)
ck('User-provided text is escaped before HTML rendering','const esc = value =>' in js and 'esc(attempt.transcripts' in js and 'esc(card.title)' in js)
ck('Responsive layout and reduced-motion settings are present','@media(max-width:560px)' in css and 'prefers-reduced-motion:reduce' in css and '.s99-overlay' in css)
shell_match=__import__('re').search(r'const SHELL = \[(.*?)\];', sw, __import__('re').S)
shell_paths=__import__('re').findall(r'"([^"\n]+)"', shell_match.group(1)) if shell_match else []
ck('Stage97/98 mock tools remain registry-integrated, demand-loaded and runtime-cached', all(x in boot for x in ["id:'stage97-computer-mode'","id:'stage98-listening-mock'"]) and all(x in feature for x in ['stage97-computer-mode.js','stage98-listening-mock-voice.js','stage97-computer-mode.css','stage98-listening-mock-voice.css']) and 'stage(?:97|98|100|101|102)-[^/]+\\.js' in sw and 'stage(?:97|98|100|101|102)-[^/]+\\.css' in sw and not any('stage97-' in x or 'stage98-' in x for x in shell_paths) and not any(x in index for x in ['stage97-computer-mode.js','stage98-listening-mock-voice.js']))
ck('Release diagnostics validates Stage99 Speaking Mock assets','Stage99 three-part Speaking Mock Engine assets' in release and 'stage99-speaking-mock.js' in release and 'stage99-speaking-mocks.json' in release)
ck('Stage99 unit, static and browser suites are part of full CI',all(x in ci for x in ['run_stage99_speaking_mock.js','run_stage99_static_qa.py','browser_stage99_smoke.py']))
syntax=subprocess.run(['node','--check',str(ROOT/'assets/js/stages/stage99-speaking-mock.js')],capture_output=True,text=True)
ck('Stage99 JavaScript syntax passes Node check',syntax.returncode==0,syntax.stderr.strip())
ck('Existing Listening MP3 count and Stage98 core remain intact',len(list((ROOT/'audio').glob('listening-day-*.mp3')))==84 and (ROOT/'assets/js/stages/stage98-listening-mock-voice.js').is_file())
failed=[x for x in checks if not x['pass']]
out={'release':'99.0.0-speaking-mock-engine','suite':'Stage99 Speaking Mock Engine static integration, prompt bank, privacy, accessibility and PWA QA','passed':len(checks)-len(failed),'failed':len(failed),'total':len(checks),'checks':checks}
(ROOT/'docs').mkdir(exist_ok=True)
(ROOT/'docs'/'STAGE99_STATIC_QA.json').write_text(json.dumps(out,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print(f"\nSTAGE99 STATIC QA: {out['passed']}/{out['total']} PASS")
if failed: sys.exit(1)
