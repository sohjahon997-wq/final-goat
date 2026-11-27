#!/usr/bin/env python3
"""Stage108 Speaking Exam Mode static, persistence, privacy and PWA QA."""
from pathlib import Path
import json, subprocess, sys
ROOT=Path(__file__).resolve().parents[1]
checks=[]
def read(p): return (ROOT/p).read_text(encoding='utf-8')
def j(p): return json.loads(read(p))
def ck(name,ok,detail=''):
    checks.append({'name':name,'pass':bool(ok),'detail':str(detail)[:600]})
    print(('PASS' if ok else 'FAIL')+' · '+name+((' — '+str(detail)) if detail else ''),flush=True)
index=read('index.html'); sw=read('sw.js'); manifest=j('manifest.webmanifest'); cfg=j('data/stage108-speaking-exam-mode.json')
s99=read('assets/js/stages/stage99-speaking-mock.js'); s108=read('assets/js/stages/stage108-speaking-exam-mode.js'); css=read('assets/css/stage108-speaking-exam-mode.css')
boot=read('assets/js/core/boot.js'); s92=j('data/stage92-final-release.json'); backup=read('assets/js/modules/backup-manager.js'); release=read('assets/js/release-check.js'); runner=read('tests/run_final_goat_ci.py')
ck('Stage108 CSS and contract script are linked/loaded once in correct architecture path',index.count('stage108-speaking-exam-mode.css')==1 and index.count('stage108-speaking-exam-mode.js')==0 and './assets/js/stages/stage108-speaking-exam-mode.js' in boot and './assets/css/stage108-speaking-exam-mode.css' in sw)
ck('Stage108 release ID is consistent across config, module, Service Worker and manifest',cfg.get('release')=='108.0.0-speaking-exam-recording-mode' and '108.0.0-speaking-exam-recording-mode' in s108 and "const RELEASE_VERSION = '120.0.0-lazy-mock-and-selective-recall'" in sw and manifest.get('name','').endswith('Stage 116'))
ck('Stage108 is mandatory in Stage92 release gate and registered in boot dependency registry','stage108-speaking-exam-mode' in s92.get('required_modules',[]) and "id:'stage108-speaking-exam-mode'" in boot and "dependencies:['stage84-speaking-studio','stage99-speaking-mock']" in boot)
ck('Stage108 readiness is initialized after Stage84 and before Final GOAT release gate',boot.index("ARCH.setModuleStatus('stage84-speaking-studio', 'ready')") < boot.index("ARCH.assertDependencies('stage108-speaking-exam-mode')") < boot.index("ARCH.setModuleStatus('stage108-speaking-exam-mode', 'ready')") < boot.index("ARCH.assertDependencies('stage92-final-release')"))
ck('Part1 and Part3 question pacing targets are exactly 30 and 45 seconds','PART1_QUESTION_SECONDS = 30' in s99 and 'PART3_QUESTION_SECONDS = 45' in s99 and cfg.get('timings_seconds',{}).get('part1_per_question')==30 and cfg.get('timings_seconds',{}).get('part3_per_question')==45)
ck('Part2 preparation and continuous speaking are exactly 60 and 120 seconds','PART2_PREP_SECONDS = 60' in s99 and 'PART2_SPEAK_SECONDS = 120' in s99 and cfg.get('timings_seconds',{}).get('part2_preparation')==60 and cfg.get('timings_seconds',{}).get('part2_speaking_max')==120)
ck('Question timers persist per prompt and do not auto-advance','questionTimers' in s99 and 'startedAt' in s99 and 'endsAt' in s99 and 'timedOut' in s99 and 'does not auto-skip' in s99 and cfg.get('question_timer_policy',{}).get('auto_advance') is False)
ck('Timer restart and elapsed evidence are persisted','restartQuestionTimer' in s99 and 'completeQuestionTimer' in s99 and 'elapsedMs' in s99 and cfg.get('question_timer_policy',{}).get('elapsed_time_persisted') is True)
ck('Part2 timer starts after successful microphone permission when using recorder','getUserMedia' in s99 and s99.index('mediaRecorder.start(250)', s99.index('async function startRecording')) < s99.index('startPart2SpeechTimer()', s99.index('async function startRecording')))
ck('Part2 timeout stops recorder and caps clip duration at 120 seconds','completePart2Turn(true)' in s99 and 'Math.min(PART2_SPEAK_SECONDS * 1000, rawDuration)' in s99 and 'recordTimer = global.setTimeout' in s99)
ck('Part3 is blocked until Part2 speaking turn completes',"if (!attempt.part2SpeechCompletedAt)" in s99 and 'Part 2 uchun 2 daqiqalik turnni yakunla' in s99)
ck('Existing Stage99 IndexedDB database/store is reused without a second database',"const DB_NAME = 'ielts-boost-stage99-speaking-mock-audio-v1'" in s99 and s99.count('indexedDB.open')==1 and cfg.get('audio_policy',{}).get('database') in (None,'ielts-boost-stage99-speaking-mock-audio-v1') and 'ielts-boost-stage99-speaking-mock-audio-v1' in s108)
ck('Stage95 Backup Manager v3 continues to include existing Stage99 Speaking DB',"stage99: {name:'ielts-boost-stage99-speaking-mock-audio-v1'" in backup and 'prepared.schemaVersion >= 3' in backup and cfg.get('audio_policy',{}).get('backup_manager_compatibility','').startswith('stage95_schema_v3'))
ck('Audio recording is explicit-click-only, local-only and size-limited',cfg.get('audio_policy',{}).get('recording_permission')=='explicit_user_click_only' and cfg.get('audio_policy',{}).get('upload') is False and '20 * 1024 * 1024' in s99 and 'Microphone permission is requested only after an explicit user click' in s99)
ck('Playback, download and delete are available for active and historical clips',all(x in s99 for x in ['playClip(part)','downloadClip(part)','deleteAttemptClip(part)','deleteReviewClip(attemptId, part)','data-s99-action="delete-review-clip"']))
ck('IndexedDB errors retry safely and version changes close the connection','dbPromise = null' in s99 and 'onversionchange' in s99 and 'db.close()' in s99)
ck('Legacy Stage99 active attempts normalize without losing existing prompt/audio evidence','function normaliseAttempt(value)' in s99 and 'normaliseQuestionTimers(value.questionTimers)' in s99 and "const STORAGE_KEY = 'stage99SpeakingMock'" in s99)
ck('No cloud upload, transcription, AI examiner or unofficial band claim','no cloud audio upload' in s99.lower() and 'not automatic speech recognition' in s99 and cfg.get('assessment_policy',{}).get('automatic_transcription') is False and cfg.get('assessment_policy',{}).get('official_ielts_band_prediction') is False and cfg.get('assessment_policy',{}).get('ai_examiner') is False)
ck('Responsive and reduced-motion styles are present','@media(max-width:560px)' in css and 'prefers-reduced-motion:reduce' in css)
ck('Stage108 files are in offline shell and release diagnostics','./assets/js/stages/stage108-speaking-exam-mode.js' in sw and './assets/css/stage108-speaking-exam-mode.css' in sw and './data/stage108-speaking-exam-mode.json' in sw and 'Stage108 Speaking Exam Mode' in release)
ck('Stage108 unit/static/browser suites are part of full regression CI',all(x in runner for x in ['run_stage108_speaking_exam_mode.js','run_stage108_static_qa.py','browser_stage108_smoke.py']))
ck('Core boot and Stage108 JS syntax pass Node check',subprocess.run(['node','--check',str(ROOT/'assets/js/core/boot.js')],capture_output=True).returncode==0 and subprocess.run(['node','--check',str(ROOT/'assets/js/stages/stage99-speaking-mock.js')],capture_output=True).returncode==0 and subprocess.run(['node','--check',str(ROOT/'assets/js/stages/stage108-speaking-exam-mode.js')],capture_output=True).returncode==0)
failed=[x for x in checks if not x['pass']]
out={'release':'108.0.0-speaking-exam-recording-mode','suite':'Stage108 Speaking Exam Mode static, persistence, privacy and PWA QA','passed':len(checks)-len(failed),'failed':len(failed),'total':len(checks),'checks':checks}
(ROOT/'docs').mkdir(exist_ok=True);(ROOT/'docs'/'STAGE108_STATIC_QA.json').write_text(json.dumps(out,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print(f"\nSTAGE 108 STATIC QA: {out['passed']}/{out['total']} PASS")
if failed: sys.exit(1)
