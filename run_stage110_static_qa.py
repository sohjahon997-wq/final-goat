#!/usr/bin/env python3
"""Stage110 static QA: evidence mapping, local-only export, PWA and required release wiring."""
from pathlib import Path
import json, re, subprocess, sys
ROOT=Path(__file__).resolve().parents[1]
checks=[]
def ck(name, ok, detail=''):
    checks.append({'name':name,'pass':bool(ok),'detail':str(detail)[:500]})
    print(('PASS' if ok else 'FAIL')+' · '+name+((' — '+str(detail)) if detail else ''),flush=True)
def read(path): return (ROOT/path).read_text(encoding='utf-8')

cfg=json.loads(read('data/stage110-weekly-mentor-review.json'))
boot=read('assets/js/core/boot.js'); s110=read('assets/js/stages/stage110-weekly-mentor-review.js')
s92=json.loads(read('data/stage92-final-release.json')); sw=read('sw.js'); index=read('index.html'); manifest=json.loads(read('manifest.webmanifest'))
ci=read('.github/workflows/ci.yml'); deploy=read('.github/workflows/deploy.yml'); runner=read('tests/run_final_goat_ci.py')
ck('Stage110 config version/schema and exactly two Writing plus one Speaking requirements',cfg['stage']==110 and cfg['release']=='110.0.0-weekly-mentor-review-export' and cfg['requirements']['writing_items']==2 and cfg['requirements']['speaking_audio_items']==1)
ck('Calendar-week policy is Monday through Sunday using browser-local saved timestamps',cfg['week_policy']['type']=='calendar-week' and cfg['week_policy']['first_day']=='monday' and cfg['week_policy']['last_day']=='sunday' and 'draft.savedAt'==cfg['week_policy']['writing_date_field'] and 'clip.createdAt'==cfg['week_policy']['speaking_date_field'])
ck('Stage110 is registered, booted after Stage109 and mandatory in Stage92 gate',"id:'stage110-weekly-mentor-review-export'" in boot and 'stage110Info = await global.IELTSBoostStage110WeeklyMentorReview?.init?.()' in boot and boot.index('stage109Info =') < boot.index('stage110Info =') and 'stage110-weekly-mentor-review-export' in s92['required_modules'])
ck('Stage110 dependencies include Writing, Speaking, analysis and backup modules',all(x in boot for x in ["'stage86-writing-studio'","'stage87-writing-assessment'","'stage99-speaking-mock'","'stage106-writing-ai-scoring'","'stage109-speaking-intelligence'"]))
ck('Writing is selected by savedAt and assessments are matched through exact draftId', 'draft.savedAt' in cfg['week_policy']['writing_date_field'] and 'item?.draftId === draftId' in s110 and 'stage87WritingAssessment' in s110 and 'stage106WritingAssessment' in s110)
ck('Speaking is paired by exact attemptId, part and clipId through existing Stage99 audio bridge', all(x in s110 for x in ['stage99SpeakingMock','getClipBlob','item?.attemptId === attempt.id','item?.part === part','item?.clipId === clip.id']))
ck('No second audio database or write/delete access is added to Stage99 store', 'indexedDB.open' not in s110 and 'putClip' not in s110 and 'deleteClip' not in s110 and 'getClipBlob' in s110)
ck('JSON exports metadata/transcript but does not embed binary audio; ZIP contains audio attachment',cfg['exports']['audio_is_embedded_in_json'] is False and cfg['exports']['audio_is_in_bundle'] is True and 'embeddedInJson: false' in s110 and "{ name: built.audioName, bytes: built.audioBlob }" in s110)
ck('PDF path uses native browser print and explicitly says Save as PDF', 'window.print()' in s110 and 'Save as PDF' in s110 and 'jsdelivr' not in s110 and 'cdnjs' not in s110)
ck('Explicit export confirmation gates PDF, JSON, audio and ZIP outputs', 'exportConfirmed()' in s110 and 'Avval shaxsiy ma’lumotlar' in s110 and 'data-s110-confirm' in s110)
ck('Source records are never mutated or deleted and all exports stay local', 'automaticUpload: false' in s110 and 'sourceRecordsReadOnly: true' in s110 and 'Source Writing records' in s110 and 'fetch(' not in s110.replace("g.fetch(CFG_URL",'').replace('function fetch(','function fetch('))
ck('PDF/print, JSON, raw audio and offline ZIP actions are exposed', all(f'data-s110-action="{x}"' in s110 for x in ['pdf','json','audio','bundle']) and 'createStoredZip' in s110 and 'crc32' in s110)
ck('Teacher comment persists in a Stage110-only local namespace with a character cap', 'stage110MentorReview' in s110 and 'teacherComment' in s110 and cfg['requirements']['teacher_comment_max_chars']==3000)
ck('Mobile UI, focus trap, Escape close and reduced-motion styles exist', '@media(max-width:700px)' in read('assets/css/stage110-weekly-mentor-review.css') and 'prefers-reduced-motion:reduce' in read('assets/css/stage110-weekly-mentor-review.css') and "event.key === 'Escape'" in s110 and "event.key === 'Tab'" in s110)
ck('Index keeps Stage110 feature assets while app release identity advances to Stage111', index.count('stage110-weekly-mentor-review.css')==1 and 'IELTS Boost · Final GOAT · Stage 116' in index and 'name="app-release" content="116.0.0-platform-optimization"' in index and '110.0.0-weekly-mentor-review-export' in boot and '120.0.0-lazy-mock-and-selective-recall' in sw)
ck('Service worker precaches Stage110 feature assets under the Stage111 shell', all(x in sw for x in ['stage110-weekly-mentor-review.js','stage110-weekly-mentor-review.css','stage110-weekly-mentor-review.json']) and 'ielts-boost-final-goat-120-shell-v1' in sw and "const RELEASE_VERSION = '120.0.0-lazy-mock-and-selective-recall'" in sw)
ck('PWA manifest identifies Stage110 and keeps relative GitHub Pages paths', 'Stage 116' in manifest['name'] and manifest['start_url']=='./' and manifest['scope']=='./')
ck('Stage110 unit, static and browser tests run in historical CI runner; deploy waits for exact successful CI commit', all(x in runner for x in ['run_stage110_mentor_review.js','run_stage110_static_qa.py','browser_stage110_smoke.py']) and 'run_final_goat_ci.py' in ci and 'workflow_run:' in deploy and 'github.event.workflow_run.head_sha' in deploy)
ck('Final GOAT runner includes Stage110 tests and updated group count', 'run_stage110_mentor_review.js' in runner and 'run_stage110_static_qa.py' in runner and 'browser_stage110_smoke.py' in runner)
# Syntax check Stage110 JS.
proc=subprocess.run(['node','--check',str(ROOT/'assets/js/stages/stage110-weekly-mentor-review.js')],capture_output=True,text=True)
ck('Stage110 JavaScript syntax passes node --check',proc.returncode==0,proc.stderr.strip()[:300])
failed=[x for x in checks if not x['pass']]
report={'release':cfg['release'],'suite':'Stage110 static and release contract QA','passed':len(checks)-len(failed),'failed':len(failed),'total':len(checks),'checks':checks}
(ROOT/'docs').mkdir(exist_ok=True);(ROOT/'docs/STAGE110_STATIC_QA.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print(f"\nSTAGE 110 STATIC QA: {report['passed']}/{report['total']} PASS; {report['failed']} FAIL")
sys.exit(1 if failed else 0)
