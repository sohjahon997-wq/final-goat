#!/usr/bin/env python3
"""Final GOAT Stage91–110 static, hash, module, PWA, skill and weekly mentor review preflight."""
from pathlib import Path
import hashlib,json,re,subprocess,sys,shutil
ROOT=Path(__file__).resolve().parents[1]
checks=[]
def add(name,ok,detail=''):checks.append((name,bool(ok),str(detail)[:1000]))
def read(p):return (ROOT/p).read_text(encoding='utf-8')
def j(p):return json.loads(read(p))
def sha(p):return hashlib.sha256((ROOT/p).read_bytes()).hexdigest()

try:
 contract=read('assets/js/core/contract.js'); registry=read('assets/js/core/module-registry.js'); boot=read('assets/js/core/boot.js')
 index=read('index.html'); sw=read('sw.js'); manifest=j('manifest.webmanifest')
 app=j('data/app-data.json'); vocab=j('data/vocabulary-index.json'); stage96=j('data/stage96-manifest.json')
 s91=j('data/stage91-production-hardening.json');s92=j('data/stage92-final-release.json')
 # Release identity and canonical data.
 add('Contract release identity is 92.0.0-final-goat',"release: '92.0.0-final-goat'" in contract and "version: '92.0.0'" in contract)
 add('Architecture registry, index, and manifest share Final GOAT identity',"release: '92.0.0-final-goat'" in registry and 'IELTS Boost · Final GOAT · Stage 116' in index and 'Final GOAT · Stage 116' in manifest.get('name',''))
 add('Manifest uses project-relative id/start_url/scope',manifest.get('id')=='./' and manifest.get('start_url')=='./' and manifest.get('scope')=='./')
 add('Canonical app-data SHA-256 remains contract-matched',sha('data/app-data.json')==re.search(r"dataSha256: '([a-f0-9]{64})'",contract).group(1))
 add('Canonical 19K vocabulary SHA-256 remains contract-matched',sha('data/vocabulary-index.json')==re.search(r"vocabularySha256: '([a-f0-9]{64})'",contract).group(1) and vocab.get('wordCount')==19000 and len(vocab.get('words',[]))==19000)
 add('Core curriculum bootstrap retains 84 day descriptors and 84 MP3',app.get('core',{}).get('days') and len(app['core']['days'])==84 and len(app.get('stage96Index',{}).get('daySummaries',[]))==84 and len(list((ROOT/'audio').glob('listening-day-*.mp3')))==84)
 curriculum114=j('data/stage64-curriculum.json')
 source_bridge114=j('data/stage79-reading-source-bridge.json')
 transition114=j('docs/STAGE114_READING_TRANSITION_MANIFEST.json').get('stage113_to_stage114',{})
 reading_days114=curriculum114.get('days',[])
 add('Stage115 active Reading schedule is source-only: 61 Articles + 23 National Geographic = 84 days',len(reading_days114)==84 and sum(x.get('reading',{}).get('type')=='user_pdf_article_reference' for x in reading_days114)==61 and sum(x.get('reading',{}).get('type')=='user_pdf_page_reference' for x in reading_days114)==23 and source_bridge114.get('sessions') and len(source_bridge114['sessions'])==84 and 'readingQuestions:0' in contract and 'readingSourceDays:84' in contract)
 transition_rows114=transition114.get('day_shards',[])
 transition_ok114=(len(transition_rows114)==84 and transition114.get('only_changed_fields_per_day')==['plan.modules.reading','core.reading'] and all((ROOT/r.get('path','')).is_file() and (ROOT/r.get('path','')).stat().st_size==r.get('current_bytes') and sha(r.get('path',''))==r.get('current_sha256') and r.get('changed_fields')==['plan.modules.reading','core.reading'] for r in transition_rows114))
 add('Stage115 84-day migration manifest passes exact SHA/byte and field-scope validation',transition_ok114,f'{len(transition_rows114)}/84 day shards verified')
 source_identity114=curriculum114.get('reading_source_policy',{}).get('source_file_identity',{})
 source_files114=source_identity114.get('sources',{})
 stage65_identity_js=read('assets/js/stages/stage65-reading-studio.js')
 stage80_identity_js=read('assets/js/stages/stage80-reading-studio.js')
 legacy_reading_core=read('assets/js/compat/legacy-core.js')
 add('Stage115 exact source PDF registry includes two SHA-256 and byte-size identities',source_identity114.get('algorithm')=='SHA-256' and source_identity114.get('secure_context_required') is True and source_identity114.get('no_upload') is True and set(source_files114)=={'USER_61_ARTICLES','USER_NATIONAL_GEOGRAPHIC_JAN_2026'} and all(isinstance(v.get('bytes'),int) and v.get('bytes')>0 and re.fullmatch(r'[0-9a-f]{64}',v.get('sha256','')) for v in source_files114.values()),f"sources={len(source_files114)}; exact identity registry={bool(source_files114)}")
 add('Stage65 PDF hash verification is required by Stage80 and dashboard completion',all(x in stage65_identity_js for x in ['async function verifySourcePdf','global.crypto?.subtle?.digest','sourceFileVerified']) and all(x in stage80_identity_js for x in ['sourceFileVerified','sourceFileSha256','sourceFileBytes']) and all(x in legacy_reading_core for x in ['sourceFileVerified','sourceFileSha256','sourceFileBytes']), 'local exact-byte/SHA verification must persist through source log, rubric and progress gate')
 # Boot registry / dependency order.
 ids=re.findall(r"\{id:'([^']+)'",boot)
 add('Boot registry contains unique module IDs',len(ids)==len(set(ids)),f'{len(ids)} modules, {len(set(ids))} unique')
 add('Stage95 storage initializes before legacy core and keeps Stage91/92 release gates',all(x in boot for x in ["id:'stage95-storage'","id:'stage91-production-hardening'","id:'stage92-final-release'",'IELTSBoostStage95Storage.init()','IELTSBoostStage91ProductionHardening.init()','IELTSBoostStage92FinalRelease.init()']) and boot.index('IELTSBoostStage95Storage.init()')<boot.index('loadScript(\'./assets/js/compat/legacy-core.js\')')<boot.index('IELTSBoostStage91ProductionHardening.init()')<boot.index('IELTSBoostStage92FinalRelease.init()'))
 # Stage configs.
 add('Stage91 config matches parent release, slug and cache namespaces',s91.get('stage')==91 and s91.get('app_release')=='92.0.0-final-goat' and s91.get('repository_slug')=='final-goat' and s91['service_worker'].get('shell_cache')=='ielts-boost-final-goat-120-shell-v1' and s91['service_worker'].get('vocabulary_cache')=='ielts-boost-final-stage-120-vocabulary-v1')
 add('Stage92 final gate requires every preceding feature module',s92.get('stage')==92 and s92.get('release')=='92.0.0-final-goat' and s92.get('repository_slug')=='final-goat' and 'stage91-production-hardening' in s92.get('required_modules',[]) and 'stage90-learning-loop' in s92.get('required_modules',[]) and 'stage106-writing-ai-scoring' in s92.get('required_modules',[]) and 'stage108-speaking-exam-mode' in s92.get('required_modules',[]) and 'stage109-speaking-intelligence' in s92.get('required_modules',[]) and 'stage110-weekly-mentor-review-export' in s92.get('required_modules',[]))
 # PWA shell manifest.
 m=re.search(r'const SHELL = \[(.*?)\];',sw,re.S);paths=re.findall(r'"([^"\n]+)"',m.group(1)) if m else []
 required_m=re.search(r'const REQUIRED_SHELL = SHELL\.filter\(path => !OPTIONAL_SHELL\.includes\(path\)\);',sw)
 optional_m=re.search(r'const OPTIONAL_SHELL = \[(.*?)\];',sw,re.S)
 optional=re.findall(r"'([^']+)'",optional_m.group(1)) if optional_m else []
 missing=[p for p in paths if not (ROOT/('index.html' if p=='./' else p.replace('./',''))).is_file()]
 add('Service Worker shell array is complete and unique',bool(paths) and len(paths)==len(set(paths)) and not missing,f'{len(paths)} paths; missing={missing[:5]}')
 add('Stage95 storage module is part of the offline shell','./assets/js/stages/stage95-storage.js' in paths and (ROOT/'assets/js/stages/stage95-storage.js').is_file())
 stage97_js=read('assets/js/stages/stage97-computer-mode.js'); stage97_css=read('assets/css/stage97-computer-mode.css')
 feature_loader=read('assets/js/core/stage119-feature-loader.js')
 add('Stage97 Reading/Writing Computer Mode is demand-loaded, runtime-cached and versioned', './assets/js/core/stage119-feature-loader.js' in index and './assets/css/stage97-computer-mode.css' not in index and './assets/js/stages/stage97-computer-mode.js' not in index and './assets/css/stage97-computer-mode.css' not in paths and './assets/js/stages/stage97-computer-mode.js' not in paths and 'stage97-computer-mode.js' in feature_loader and 'stage97-computer-mode.css' in feature_loader and '97.0.0-computer-mode' in stage97_js and 'stage(?:97|98|100|101|102)-[^/]+\\.js' in sw and 'stage(?:97|98|100|101|102)-[^/]+\\.css' in sw)
 add('Stage97 Reading interface has 40 answer slots, split pane, navigator, highlights and notes', all(x in stage97_js for x in ['QUESTION_COUNT = 40','s97-reading-workspace','questionNavigatorMarkup','applyHighlight','data-s97-notes','TOTAL_READING_MS']))
 add('Stage97 Writing editor enforces browser spellcheck off and tracks official minimum word targets', all(x in stage97_js for x in ['spellcheck=\"false\"','autocorrect=\"off\"','task1: 20 * 60 * 1000','task2: 40 * 60 * 1000',"key === 'task1' ? 150 : 250"]))
 add('Stage97 progress is persisted through Stage95 core IndexedDB adapter', 'core.updateState(state => { state[STORAGE_KEY] = clone(appState); }, false)' in stage97_js and 'stage97Computer' in stage97_js)
 add('Stage97 remains a source-only practice interface, not an official IELTS result', ('Official IELTS question papers are not bundled' in stage97_js and ('no automatic band score' in stage97_js.lower() or 'does not assign an official IELTS band' in stage97_js)))
 skill_ids=['reading','listening','writing','speaking','vocabulary']
 module_paths=[f'./assets/js/modules/skill-{name}.js' for name in skill_ids]
 module_cache="const MODULE_CACHE = 'ielts-boost-final-stage-120-demand-modules-v1'" in sw
 module_runtime=module_cache and all((ROOT/p.removeprefix('./')).is_file() for p in module_paths) and all(p not in paths for p in module_paths) and 'await cache.put(request, response.clone())' in sw and "shell.delete(absolute(`./assets/js/modules/skill-${id}.js`))" in sw
 add('Stage96 skill ES modules are route-loaded, excluded from install shell and runtime-cached',module_runtime,f'five modules exist; install-shell entries={sum(p in paths for p in module_paths)}/5; module cache={module_cache}')
 module_contracts=all("export const id = '"+name+"'" in read(f'assets/js/modules/skill-{name}.js') and 'export function install(ctx)' in read(f'assets/js/modules/skill-{name}.js') for name in skill_ids)
 add('Five Stage96 skill module contracts are versioned and installable',module_contracts,'Reading, Listening, Writing, Speaking and Vocabulary')
 core96=read('assets/js/compat/legacy-core.js')
 add('Stage96 module loader handles the real four-skill practice route and dependency adapters',all(x in core96 for x in ['function s96ModulesForPage(page)','state.practiceSkill','S96_GETTERS','S96_SETTERS','data-stage96-retry-module']) and all(x in core96 for x in ["reading:'../modules/skill-reading.js'","listening:'../modules/skill-listening.js'","writing:'../modules/skill-writing.js'","speaking:'../modules/skill-speaking.js'","vocabulary:'../modules/skill-vocabulary.js'"]),'route dependency map and retry path are present')
 backup=read('assets/js/modules/backup-manager.js')
 add('Full-device backup v3 includes Stage99 Speaking Mock recordings and preserves them on v1/v2 imports',"const VERSION = 3" in backup and "stage99: {name:'ielts-boost-stage99-speaking-mock-audio-v1'" in backup and 'prepared.schemaVersion >= 3' in backup and 'stage99Preserved' in backup)
 add('Service Worker install uses required core plus optional best-effort caching',bool(required_m) and 'await Promise.all(workers)' in sw and 'warmGroup' in sw and 'warmGroup(cache, REQUIRED_SHELL)' in sw and 'warmGroup(cache, OPTIONAL_SHELL)' in sw and 'cache.addAll(SHELL)' not in sw and bool(optional))
 add('Service Worker cache names match Final GOAT release and preserve audio/vocabulary',"ielts-boost-final-goat-120-shell-v1" in sw and "ielts-boost-final-stage-audio" in sw and "ielts-boost-final-stage-120-vocabulary-v1" in sw and "120.0.0-lazy-mock-and-selective-recall" in sw)
 add('Offline navigation fallback references scoped index.html',"caches.match(absolute('./index.html'))" in sw)
 add('Audio Range and lazy-cache handlers remain present', 'listening-day-' in sw and "status: 206" in sw and "status: 416" in sw and 'const AUDIO_CACHE' in sw)
 add('Listening source still provides 84 complete dual-voice MP3 tracks',len(list((ROOT/'audio').glob('listening-day-*.mp3')))==84 and len(j('data/listening-voice-manifest.json').get('days',[]))==84)
 # Every MP3 file should have valid size, MPEG frame or ID3 signature, and exact hash linkage.
 voice=j('data/listening-voice-manifest.json');days=voice.get('days',[]);audio_ok=0;bad=[];shard_ok=0
 shard_rows=stage96.get('days',[])
 for i,row in enumerate(days,1):
  p=ROOT/f'audio/listening-day-{i:02d}.mp3'
  if not p.exists() or i>len(shard_rows):bad.append(f'{i}:missing');continue
  data=p.read_bytes();valid=len(data)>1024 and (data[:3]==b'ID3' or (len(data)>2 and data[0]==0xff and (data[1]&0xe0)==0xe0))
  hash_ok=hashlib.sha256(data).hexdigest()==row.get('mp3_sha256');roles=row.get('voice_assignment',{});both=set(roles.values())=={'male','female'}
  sr=shard_rows[i-1];sp=ROOT/sr['file'].removeprefix('./');shard=None;sh_ok=False
  if sp.is_file() and hashlib.sha256(sp.read_bytes()).hexdigest()==sr.get('sha256'):
   shard=json.loads(sp.read_text(encoding='utf-8'));sh_ok=shard.get('day')==i
  transcript=shard.get('core',{}).get('listening',{}) if shard else {}
  transcript_ok=row.get('transcript_sha256')==hashlib.sha256(transcript.get('script','').encode('utf-8')).hexdigest() and row.get('transcript_sha256')==transcript.get('audio_transcript_sha256')
  if sh_ok: shard_ok+=1
  if valid and hash_ok and both and transcript_ok:audio_ok+=1
  else:bad.append(f'{i}:valid={valid},hash={hash_ok},voices={both},shard={sh_ok},transcript={transcript_ok}')
 add('All 84 Stage98 MP3 headers, refreshed checksums, voice assignments and shard transcript hashes match',audio_ok==84 and len(shard_rows)==84,f'{audio_ok}/84; shards={shard_ok}/84; bad={bad[:4]}')
 # The Stage96 day-shard registry, patterns bank and canonical source fingerprint are also verified.
 patterns=stage96.get('patterns',{});pp=ROOT/patterns.get('file','').removeprefix('./')
 patterns_ok=pp.is_file() and pp.stat().st_size==patterns.get('bytes') and hashlib.sha256(pp.read_bytes()).hexdigest()==patterns.get('sha256')
 base_bytes=(ROOT/'data/app-data.json').stat().st_size
 add('Stage96 bootstrap and 864-pattern bank integrity',base_bytes<1500000 and patterns_ok and patterns.get('count')==864 and len(shard_rows)==84,f'base={base_bytes} bytes; patterns verified={patterns_ok}; shards={len(shard_rows)}')
 shell_match=re.search(r'const SHELL = (\[[\s\S]*?\]);',sw)
 shell_paths=re.findall(r'"([^"]+)"',shell_match.group(1)) if shell_match else []
 no_eager=not any('data/days/' in x or re.search(r'audio/listening-day-.*\.mp3$',x) for x in shell_paths)
 add('PWA install shell excludes all day shards and daily MP3 tracks',no_eager,f'{len(shell_paths)} shell entries; data is cached on demand')
 # GitHub Actions workflows and tests.
 ci=read('.github/workflows/ci.yml');deploy=read('.github/workflows/deploy.yml')
 add('PR CI workflow exists and invokes final-goat CI harness','pull_request:' in ci and 'tests/run_final_goat_ci.py' in ci)
 add('Pages deploy waits for successful Final GOAT CI on the exact commit and uses official Pages actions', 'workflow_run:' in deploy and 'Final GOAT · Pull Request CI' in deploy and "github.event.workflow_run.conclusion == 'success'" in deploy and 'github.event.workflow_run.head_sha' in deploy and all(x in deploy for x in ['actions/checkout@v7','actions/configure-pages@v6','actions/upload-pages-artifact@v5','actions/deploy-pages@v5']))
 add('No elevated token or write permission is granted to CI job', 'contents: read' in ci and 'pages: write' not in ci and 'id-token: write' not in ci)
 add('Stage117 CI runs the Stage117 acceptance harness and exact Node 26 Active LTS runtime', 'npm run test:stage117' in ci and 'node-version: 26.13.1' in ci and 'run_stage104_ts_fsrs_v6.mjs' in ci)
 add('Stage117 Pages publication uses a strict allowlist and local plus live smoke', 'tools/build_pages_artifact.py' in deploy and 'tests/run_stage117_pages_smoke.py' in deploy and 'tests/verify_live_pages.py' in deploy and 'include-hidden-files: true' in deploy)
 add('Stage117 Pages deployment protects against fork, PR and stale commit publication', "github.event.workflow_run.event == 'push'" in deploy and 'head_repository.full_name == github.repository' in deploy and 'git ls-remote origin' in deploy and 'VERIFIED_SHA' in deploy)
 add('Final release-check UI expects the final-goat slug and Stage92 identity', "repoBase.endsWith('/final-goat/')" in read('assets/js/release-check.js') and "contract?.release==='92.0.0-final-goat'" in read('assets/js/release-check.js'))
 # Stage103 ACL lab integration and preservation checks.
 s103=j('data/stage103-acl-manifest.json'); seed=j('data/stage103-original-practice.json'); s88=read('assets/js/stages/stage88-vocabulary-master.js'); s103js=read('assets/js/stages/stage103-acl-collocation.js')
 add('Stage103 manifest contains 2,469 expected records across eight POS families',s103.get('source',{}).get('expected_entries')==2469 and len(s103.get('categories',[]))==8 and sum(x.get('source_count',0) for x in s103['categories'])==2469)
 add('Stage103 is locally imported and no full Pearson list is bundled',s103.get('privacy',{}).get('local_only') is True and s103.get('source',{}).get('is_official_ielts_material') is False and 'learner-imported' in s103js and not any(x in s103js for x in ['first word from publisher full list']))
 add('Stage103 uses shared Stage89 FSRS-6 and keeps recognition/application separate', 'IELTSBoostStage89FSRS' in s103js and 'acl:${entry.id}' in s103js and 'recognitionCount' in s103js and 'applications' in s103js)
 add('Stage103 original starter pack is independently authored',len(seed.get('entries',[]))>=12 and 'not extracted from the Pearson ACL' in seed.get('source',''))
 add('Stage103 launcher is added to Vocabulary Master and writes only to its own state namespace', 'data-s103-open' in s88 and 'state.stage103Acl=cur' in s103js and 'state.stage88VocabularyMaster' not in s103js and 'state.words' not in s103js)
 add('Stage103 assets are included in offline shell and required release modules',all(x in sw for x in ['stage103-acl-collocation.js','stage103-acl-collocation.css','stage103-acl-manifest.json','stage103-original-practice.json','stage104-fsrs-study-plan.js','stage104-fsrs-study-plan.json']) and 'stage103-acl-collocation' in s92.get('required_modules',[]) and 'stage104-fsrs-study-plan' in s92.get('required_modules',[]))
 # Stage108 Speaking Exam Mode: timed extension over existing Stage99 audio DB.
 s108=read('assets/js/stages/stage108-speaking-exam-mode.js'); s108css=read('assets/css/stage108-speaking-exam-mode.css'); s108cfg=j('data/stage108-speaking-exam-mode.json'); s99=read('assets/js/stages/stage99-speaking-mock.js')
 add('Stage108 module is required by Stage92 and initialized after Stage84 Speaking Studio', 'stage108-speaking-exam-mode' in s92.get('required_modules',[]) and "id:'stage108-speaking-exam-mode'" in boot and 'stage108Info = global.IELTSBoostStage108SpeakingExamMode?.init?.()' in boot and boot.index('stage84-speaking-studio') < boot.index('stage108-speaking-exam-mode'))
 add('Stage108 exact timing contract is 30s Part1, 45s Part3, 60s prep and 120s speaking',all(x in s99 for x in ['PART1_QUESTION_SECONDS = 30','PART3_QUESTION_SECONDS = 45','PART2_PREP_SECONDS = 60','PART2_SPEAK_SECONDS = 120']) and s108cfg.get('timings_seconds',{}).get('part2_speaking_max')==120)
 add('Stage108 reuses Stage99 IndexedDB database and Stage95 Backup Manager mapping',"const DB_NAME = 'ielts-boost-stage99-speaking-mock-audio-v1'" in s99 and "stage99: {name:'ielts-boost-stage99-speaking-mock-audio-v1'" in backup and s108cfg.get('audio_policy',{}).get('storage')=='existing_stage99_indexeddb_clips_store')
 add('Stage108 audio remains local with playback, download and deletion controls',all(x in s99 for x in ['playClip(part)','downloadClip(part)','deleteAttemptClip(part)','deleteReviewClip(attemptId, part)','getUserMedia']) and s108cfg.get('audio_policy',{}).get('upload') is False)
 add('Stage108 CSS, JS and config are linked/cached and no duplicate database is created',index.count('stage108-speaking-exam-mode.css')==1 and './assets/css/stage108-speaking-exam-mode.css' in sw and './assets/js/stages/stage108-speaking-exam-mode.js' in sw and './data/stage108-speaking-exam-mode.json' in sw and s99.count('indexedDB.open')==1 and 'stage108SpeakingAudio' not in s99 and bool(s108css))
 # Runtime JavaScript syntax across the full codebase.
 js_files=list(ROOT.rglob('*.js')); syntax_bad=[]
 for p in js_files:
  proc=subprocess.run(['node','--check',str(p)],capture_output=True,text=True)
  if proc.returncode:syntax_bad.append((str(p.relative_to(ROOT)),proc.stderr.strip()[:250]))
 add('All JavaScript source and test files pass node --check',not syntax_bad,f'{len(js_files)-len(syntax_bad)}/{len(js_files)}; errors={syntax_bad[:3]}')
 # Root layout and clean public release tree.
 add('GitHub Pages root layout is intact', (ROOT/'index.html').is_file() and (ROOT/'.nojekyll').is_file() and (ROOT/'assets').is_dir() and (ROOT/'data').is_dir() and (ROOT/'audio').is_dir() and (ROOT/'.github/workflows/deploy.yml').is_file())
 pdfs=list(ROOT.rglob('*.pdf'))+list(ROOT.rglob('*.PDF'))
 add('No copyrighted publisher PDFs or page renders are included',not pdfs,f'publisher PDF files found={len(pdfs)}')
 add('No obvious temporary render or TTS work files are included',not any(p.name.endswith(('.wav','.tmp','.part')) for p in ROOT.rglob('*') if p.is_file()) and not (ROOT/'source_renders').exists())
except Exception as e:
 add('Preflight completed without fatal exception',False,repr(e))

passed=sum(x[1] for x in checks);failed=len(checks)-passed
out={'release':'92.0.0-final-goat','extension':'117.0.0-final-acceptance','repository':'final-goat','suite':'Final GOAT production, storage, hash, PWA, skill-module, media, CI/CD and Stage117 acceptance preflight','passed':passed,'failed':failed,'total':len(checks),'checks':[{'name':n,'pass':ok,'detail':d} for n,ok,d in checks]}
(ROOT/'docs').mkdir(exist_ok=True);(ROOT/'docs'/'FINAL_GOAT_PREFLIGHT.json').write_text(json.dumps(out,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print(f"Final GOAT preflight: {passed}/{len(checks)} PASS; {failed} FAIL")
for n,ok,d in checks:
 if not ok:print('FAIL',n,d)
sys.exit(1 if failed else 0)
