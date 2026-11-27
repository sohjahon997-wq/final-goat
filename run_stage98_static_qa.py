#!/usr/bin/env python3
"""Stage98 Listening Mock, dual voice, audio integrity and PWA static QA."""
from pathlib import Path
import hashlib, json, re, subprocess, sys
ROOT=Path(__file__).resolve().parents[1]
checks=[]
def ck(name,ok,detail=''):
 checks.append({'name':name,'pass':bool(ok),'detail':str(detail)[:600]})
 print(('PASS' if ok else 'FAIL')+' · '+name+((' — '+str(detail)) if detail else ''))
def read(name): return (ROOT/name).read_text(encoding='utf-8')
def j(name): return json.loads(read(name))
index=read('index.html'); sw=read('sw.js'); js=read('assets/js/stages/stage98-listening-mock-voice.js'); css=read('assets/css/stage98-listening-mock-voice.css')
manifest=j('manifest.webmanifest'); bank=j('data/stage98-listening-mocks.json'); voice=j('data/listening-voice-manifest.json'); stage96=j('data/stage96-manifest.json'); contract=read('assets/js/core/contract.js'); notes=read('LISTENING_AUDIO_VOICE_NOTES_UZ.md')
ck('Stage98 app identity and Stage120 worker/release-check identities', 'Stage 116' in index and 'Stage 116' in manifest.get('name','') and 'Stage 120' in read('release-check.html') and "120.0.0-lazy-mock-and-selective-recall" in sw)
ck('Stage92 compatibility release remains unchanged', "release: '92.0.0-final-goat'" in contract and "version: '92.0.0'" in contract)
feature_loader=read('assets/js/core/stage119-feature-loader.js')
ck('Stage97 and Stage98 scripts/styles are demand-loaded on Mock route', all(x in feature_loader for x in ['stage97-computer-mode.js','stage97-computer-mode.css','stage98-listening-mock-voice.js','stage98-listening-mock-voice.css']) and not any(x in index for x in ['stage97-computer-mode.js','stage97-computer-mode.css','stage98-listening-mock-voice.js','stage98-listening-mock-voice.css']))
ck('Stage98 files and manifest use on-demand runtime caching', 'stage(?:97|98|100|101|102)-[^/]+\\.js' in sw and 'stage(?:97|98|100|101|102)-[^/]+\\.css' in sw and 'stage(?:98-listening-mocks|100-full-mock|101-mock-diagnostic|102-mock-progress)\\.json' in sw and './assets/js/stages/stage98-listening-mock-voice.js' not in sw.split('const SHELL = [',1)[1].split('];',1)[0])
ck('Existing lazy data and audio caches remain stable', all(x in sw for x in ["const AUDIO_CACHE = 'ielts-boost-final-stage-audio'","const DATA_CACHE = 'ielts-boost-final-stage-96-day-data-v1'","const MODULE_CACHE = 'ielts-boost-final-stage-120-demand-modules-v1'"]))
ck('Stage98 manifest schema/release contains 10 tests and 84 day catalogue', bank.get('schema_version')==1 and bank.get('stage')==98 and bank.get('release')=='98.0.0-listening-mock-voice' and len(bank.get('tests',[]))==10 and len(bank.get('day_catalog',[]))==84)
ids=[]; total_q=0; valid_tests=True
for ix,test in enumerate(bank.get('tests',[]),1):
 valid_tests &= test.get('id')==f'mock-{ix:02d}' and test.get('days') and len(test['days'])==8 and test.get('question_count')==40 and test.get('section_count')==4 and len(test.get('sections',[]))==4
 ids += test.get('days',[]); total_q+=test.get('question_count',0)
 for si,section in enumerate(test.get('sections',[]),1):
  valid_tests &= section.get('section')==si and section.get('question_count')==10 and len(section.get('days',[]))==2
ck('Ten curated mock sets have unique day tracks, 4×10 structure and 400 questions',valid_tests and len(ids)==80 and len(set(ids))==80 and total_q==400)
ck('All four remaining days are present in adaptive pool and no catalog day is lost',bank.get('adaptive_pool_days')==[81,82,83,84] and sorted([*ids,*bank.get('adaptive_pool_days',[])])==list(range(1,85)))
ck('Voice policy clearly distinguishes native device voices from synthetic MP3 fallback',all(x in js for x in ['speechSynthesis','SpeechSynthesisUtterance','femaleVoiceURI','maleVoiceURI','playNativeSection','playBundledSection']) and 'depends on voices installed' in bank.get('voice_engine',{}).get('naturalness',''))
ck('Voice role previews and manual user assignment are available',all(x in js for x in ['data-s98-preview="female"','data-s98-preview="male"','data-s98-voice','previewVoice(role)','Swap roles']))
ck('Host/Guest transcript parser maps gender profiles paragraph by paragraph',all(x in js for x in ['parseSpeakerSegments(script, genderProfiles)','genderProfiles?.[current]','audio_gender_profiles']))
ck('Native voice path requires two distinct English voices',"/^en([_-]|$)/i" in js and 'voiceKey(f) !== voiceKey(m)' in js and "preference === 'native'" in js)
ck('Bundled MP3 fallback remains available when native voice is unavailable',"'bundled'" in js and 'offline MP3' in js and 'playBundledSection(section,runId)' in js)
ck('All 84 day transcripts/audio and 420 source questions remain preserved',len(voice.get('days',[]))==84 and len(list((ROOT/'audio').glob('listening-day-*.mp3')))==84 and sum(len(json.loads((ROOT/f'data/days/day-{i:02d}.json').read_text())['core']['listening']['questions']) for i in range(1,85))==420)
# Each source MP3 hash, duration and shard metadata must match.
audio_ok=0; errors=[]; durations=[]
for day in range(1,85):
 p=ROOT/f'audio/listening-day-{day:02d}.mp3'; row=voice['days'][day-1]; shard=json.loads((ROOT/f'data/days/day-{day:02d}.json').read_text()); listening=shard['core']['listening']
 data=p.read_bytes() if p.exists() else b''; digest=hashlib.sha256(data).hexdigest() if data else ''
 good=(len(data)>1024 and digest==row.get('mp3_sha256') and row.get('audio_asset')==listening.get('audio_asset') and row.get('transcript_sha256')==hashlib.sha256(listening['script'].encode()).hexdigest() and row.get('voice_assignment',{}).get('Host') in ('male','female') and row.get('voice_assignment',{}).get('Guest') in ('male','female') and row['voice_assignment']['Host']!=row['voice_assignment']['Guest'])
 if good: audio_ok+=1
 else: errors.append(day)
 durations.append(float(row.get('duration_seconds',0)))
ck('84 MP3 files match Stage98 media manifest and source transcript hash with dual speaker roles',audio_ok==84,f'{audio_ok}/84 exact matches; bad days={errors[:10]}')
ck('Stage98 day catalogue durations and hashes are sourced from the refreshed voice manifest',len(bank.get('day_catalog',[]))==84 and all(bank['day_catalog'][i].get('audio_sha256')==voice['days'][i].get('mp3_sha256') and bank['day_catalog'][i].get('duration_seconds')==voice['days'][i].get('duration_seconds') for i in range(84)))
ck('Repaired audio has no truncated short tracks',min(durations)>=150 and max(durations)<240,f'min={min(durations):.2f}s; max={max(durations):.2f}s')
ck('Every curated mock duration is recomputed from actual source tracks',all(abs(t['audio_seconds']-sum(voice['days'][d-1]['duration_seconds'] for d in t['days']))<0.02 and all(abs(sec['audio_seconds']-sum(voice['days'][d-1]['duration_seconds'] for d in sec['days']))<0.02 for sec in t['sections']) for t in bank['tests']))
ck('Mock timer, one-play audio, resume/restore and automatic submit are implemented',all(x in js for x in ['const EXAM_MINUTES = 30','playedSections','completedSections','function startTimer()','submitAttempt(true)','Resume attempt']))
ck('Question navigator, answer persistence, flags and raw score review exist',all(x in js for x in ['questionNavigatorMarkup','data-s98-answer','data-s98-flag','scoreAnswers','raw accuracy','not an IELTS band score']))
ck('Progress is stored via Stage95 adapter and keeps an independent namespace',"const STORAGE_KEY = 'stage98Listening'" in js and 'core.updateState(state => { state[STORAGE_KEY] = clone(appState); }, false)' in js)
ck('Dialog accessibility includes dialog semantics, Escape and focus trap',all(x in js for x in ['role="dialog"','aria-modal="true"',"event.key==='Escape'","event.key==='Tab'",'lastFocus.focus()']))
ck('Mobile responsive and reduced-motion accessibility styles are present','@media(max-width:800px)' in css and '@media(max-width:560px)' in css and 'prefers-reduced-motion:reduce' in css)
ck('No publisher or official IELTS content claims are made',bank.get('content_policy',{}).get('publisher_content_copied') is False and bank.get('content_policy',{}).get('official_ielts_audio') is False and 'not official' in js.lower())
ck('Voice notes transparently explain eSpeak quality limits and local device voices','eSpeak synthetic' in notes and 'Stage 98' in notes and 'tashqi' not in bank.get('voice_engine',{}).get('preferred',''))
# Stage96 manifest exact integrity contract.
manifest_bytes=(ROOT/'data/stage96-manifest.json').read_bytes(); manifest_hash=hashlib.sha256(manifest_bytes).hexdigest()
contract_hash=re.search(r"stage96ManifestSha256: '([a-f0-9]{64})'",contract)
shard_ok=True
for row in stage96.get('days',[]):
 b=(ROOT/row['file'].removeprefix('./')).read_bytes(); shard_ok &= len(b)==row['bytes'] and hashlib.sha256(b).hexdigest()==row['sha256']
ck('Stage96 day shards and manifest checksums remain aligned',shard_ok and contract_hash and contract_hash.group(1)==manifest_hash)
syntax=subprocess.run(['node','--check',str(ROOT/'assets/js/stages/stage98-listening-mock-voice.js')],capture_output=True,text=True)
ck('Stage98 JavaScript syntax passes Node check',syntax.returncode==0,syntax.stderr.strip())
failed=[x for x in checks if not x['pass']]
report={'release':'98.0.0-listening-mock-voice','suite':'Stage98 dual voice, Listening mock, audio integrity and PWA static QA','passed':len(checks)-len(failed),'failed':len(failed),'total':len(checks),'checks':checks}
(ROOT/'docs').mkdir(exist_ok=True); (ROOT/'docs'/'STAGE98_STATIC_QA.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
print(f"\nSTAGE 98 STATIC QA: {report['passed']}/{report['total']} PASS")
if failed: sys.exit(1)
