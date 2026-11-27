#!/usr/bin/env python3
"""Stage87–90 feature compatibility under the Stage92 Final GOAT parent release."""
from pathlib import Path
import hashlib,json,re,subprocess,sys
ROOT=Path(__file__).resolve().parents[1]
checks=[]
def read(p): return (ROOT/p).read_text(encoding='utf-8')
def data(p): return json.loads(read(p))
def sha(p): return hashlib.sha256((ROOT/p).read_bytes()).hexdigest()
def add(name,ok,detail=''):
 checks.append((name,bool(ok),str(detail)[:1000]))
contract=read('assets/js/core/contract.js');boot=read('assets/js/core/boot.js');sw=read('sw.js');index=read('index.html');manifest=data('manifest.webmanifest');workflow=read('.github/workflows/deploy.yml');ci_workflow=read('.github/workflows/ci.yml');ci_harness=read('tests/run_final_goat_ci.py')
s87=data('data/stage87-writing-assessment.json');s88=data('data/stage88-vocabulary-master.json');s86=data('data/stage86-writing-studio.json');vocab=data('data/vocabulary-index.json');app=data('data/app-data.json')
RELEASE='92.0.0-final-goat'
SW_RELEASE='120.0.0-lazy-mock-and-selective-recall'
# Release and registry.
add('Stage90 release metadata and PWA identity',"release: '92.0.0-final-goat'" in contract and manifest.get('name','').endswith('Final GOAT · Stage 116') and 'IELTS Boost · Final GOAT · Stage 116' in index and manifest.get('start_url')=='./' and manifest.get('scope')=='./')
module_ids=re.findall(r"\{id:'([^']+)'",boot)
add('Boot module registry has unique IDs including exactly one Stage87 and Stage88',len(module_ids)==len(set(module_ids)) and module_ids.count('stage87-writing-assessment')==1 and module_ids.count('stage88-vocabulary-master')==1,f'modules={len(module_ids)} unique={len(set(module_ids))}')
add('Stage87/88 nested modules load after dependency sequence and assert initialization contracts',all(x in boot for x in ["ARCH.assertDependencies('stage87-writing-assessment')","IELTSBoostStage87WritingAssessment.init()","ARCH.assertDependencies('stage88-vocabulary-master')","IELTSBoostStage88VocabularyMaster.init()","stage88Info.curatedCount !== 9000"]))
add('Service Worker has Stage90 release cache and Stage87/88 files',"const SHELL_CACHE = 'ielts-boost-final-goat-120-shell-v1'" in sw and f"const RELEASE_VERSION = '{SW_RELEASE}'" in sw and all(x in sw for x in ['stage87-writing-assessment.css','stage88-vocabulary-master.css','stage87-writing-assessment.js','stage88-vocabulary-master.js','stage87-writing-assessment.json','stage88-vocabulary-master.json']))
add('Index links Stage87 and Stage88 styles once',index.count('stage87-writing-assessment.css')==1 and index.count('stage88-vocabulary-master.css')==1)
add('CI runs the regression gate and deploy waits for the exact successful CI commit',all(x in ci_workflow for x in ['tests/run_final_goat_ci.py','tests/run_stage112_static_qa.py','tests/run_stage112_source_audio.js']) and all(x in workflow for x in ['workflow_run:','github.event.workflow_run.conclusion == \'success\'','github.event.workflow_run.head_sha','actions/deploy-pages@v5.0.1']) and all(x in ci_harness for x in ['tests/run_stage87_writing_assessment.js','tests/run_stage88_vocabulary_master.js','tests/run_stage89_fsrs_scheduler.js','tests/run_stage90_learning_loop.js','tests/run_final_goat_preflight.py','tests/run_final_goat_http_smoke.py']))
# IELTS exam scoring frame.
fmt=s87['exam_format'];add('IELTS Academic Writing exact 60/20/40 exam frame',fmt['test_type']=='IELTS Academic Writing' and fmt['total_minutes']==60 and fmt['task1_minutes']==20 and fmt['task2_minutes']==40)
add('IELTS Academic Writing minimum words 150/250 and Task2 double weighting',fmt['task1_min_words']==150 and fmt['task2_min_words']==250 and fmt['task2_weight']==2)
add('All four public criteria equal 25% inside Task1 and Task2',len(s87['criteria']['task1'])==4 and len(s87['criteria']['task2'])==4 and [x['weight'] for x in s87['criteria']['task1']]==[25]*4 and [x['weight'] for x in s87['criteria']['task2']]==[25]*4 and s87['criteria']['task1'][0]['id']=='task_achievement' and s87['criteria']['task2'][0]['id']=='task_response')
add('Stage87 score scale is 0–9 with half-band increments',s87['validation']['criterion_score_min']==0 and s87['validation']['criterion_score_max']==9 and s87['validation']['step']==0.5)
add('Stage87 evidence-first validation policy prevents unsupported scores',s87['validation']['evidence_quote_required'] and s87['validation']['quote_must_appear_in_draft'] and s87['validation']['reason_min_chars']>=18 and s87['validation']['next_step_min_chars']>=12)
add('Stage87 underlength practice is flagged but not blocked',s87['guardrails']['underlength_is_flagged_not_blocking_practice'] is True)
add('Stage87 external AI is manual and no draft auto-upload is permitted',s87['guardrails']['no_auto_network_upload'] is True and s87['guardrails']['learner_copies_prompt_manually'] is True and s87['guardrails']['not_official_examiner_score'] is True)
add('Stage87 uses public official sources without embedding full descriptors',len(s87['official_sources'])>=4 and all(x.get('url','').startswith('https://ielts.org/') for x in s87['official_sources']) and s87['prompt_contract']['format']=='JSON')
# Vocabulary master.
ids=s88['index']['curated_ids'];idx_ids=[x['id'] for x in vocab['words']];daily=app['words']
add('9,000 curated IDs are unique and resolve against canonical 19K',len(ids)==9000 and len(set(ids))==9000 and all(x in set(idx_ids) for x in ids))
add('Canonical 19K index still has 19,000 unique indexed forms',vocab['wordCount']==19000 and len(idx_ids)==19000 and len(set(idx_ids))==19000)
add('Daily 672 core entries are all retained inside the 9K selection',s88['groups']['daily_core']['count']==672 and len(s88['groups']['daily_core']['ids'])==672 and all(x in set(ids) for x in s88['groups']['daily_core']['ids']) and len(daily)==672)
add('61 Articles source vocabulary preserves exactly 668 references, does not fabricate 64 missing entries',s88['source_audit']['61_articles']['items']==61 and s88['source_audit']['61_articles']['vocabulary_references']==668 and s88['source_audit']['61_articles']['shortfall_to_target']==64 and len(s88['groups']['article_words']['ids'])==668)
add('All 677 complete glossary records require all four source fields',s88['index']['complete_glossary_in_curated_count']==677 and len(s88['groups']['complete_glossary']['ids'])==677)
lookup={w['id']:w for w in vocab['words']}
add('Complete glossary records are truly complete in source data',all(lookup[i].get(k) for i in s88['groups']['complete_glossary']['ids'] for k in ['meaning_en','uzbek','example','part_of_speech']))
awl=s88['source_audit']['academic_word_list']
add('AWL coverage audit accurately separates 570 families / 425 matches / 145 unmatched without redistributing the list',awl['families_in_source']==570 and awl['headword_matches_in_19k_index']==425 and awl['not_matched_in_index']==145 and 'headwords' not in awl)
coll=s88['source_audit']['collins_vocabulary_for_ielts']
add('Collins source integration is 20-unit page/topic map only',coll['units']==20 and len(coll['unit_map'])==20 and all(x.get('page') and x.get('topic') for x in coll['unit_map']) and 'no publisher word lists' in coll['note'].lower())
add('PTE collocation file is not misrepresented as official IELTS',s88['source_audit']['academic_collocation_list']['status']=='supplementary-not-IELTS-official')
add('National Geographic learner aids and Stage58 contextual concepts remain separate',s88['source_audit']['national_geographic']['learner_aid_items']==115 and s88['source_audit']['stage58_contextual_concepts']['concepts']==50)
add('84-day Vocabulary Master route has eight core IDs per day',len(s88['daily_sets'])==84 and all(x['day']==i+1 and len(x['word_ids'])==8 for i,x in enumerate(s88['daily_sets'])))
add('The 9K curated payload is ID references only and no definitions/examples are synthesized',s88['policy']['curated_subset'].startswith('9,000 unique existing record IDs') and s88['policy']['no_generated_definitions'] and s88['policy']['no_generated_examples'] and len(s88['index']['curated_ids'])==9000)
# Implementation, privacy, perf and file references.
s87js=read('assets/js/stages/stage87-writing-assessment.js');s88js=read('assets/js/stages/stage88-vocabulary-master.js');s86js=read('assets/js/stages/stage86-writing-studio.js');adv=read('assets/js/modules/advanced-studio.js')
add('Stage86 Writing Studio exposes assessment tab and context/save bridge','assessment:()=>global.IELTSBoostStage87WritingAssessment?.render?.()' in s86js and 'function getContext' in s86js and 'saveDraft' in s86js)
add('Stage87 prompt validates exact draft quotes and saves in local core',all(x in s87js for x in ['evidence_quote','normal(draft).includes(normal(quote))','CORE.updateState','saveDraft','weightedProjection']))
add('Stage87 never uploads prompt/draft automatically',not re.search(r'sendBeacon|XMLHttpRequest|fetch\([^)]*(draft|essay|prompt)',s87js,re.I) and 'learner_copies_prompt_manually' in read('data/stage87-writing-assessment.json'))
add('Stage88 is demand-loaded from Vocabulary Studio and opened via one button handler','data-s88-open' in adv and adv.count("querySelectorAll('[data-s88-open]')")==1 and "window.IELTSBoostStage88VocabularyMaster?.open?.()" in adv)
add('Stage88 uses compact search metadata and selectively loads only visible vocabulary records', all(x in s88js for x in ['async function loadIndex()', 'VOCAB.loadSearchIndex()', 'VOCAB.searchRecords(', 'VOCAB.loadIds(result.ids)', 'VOCAB.releaseShards(result.ids)']) and 'VOCAB.loadAll()' not in s88js and "cfg.index.path!=='./data/vocabulary/manifest.json'" in s88js and 'cfg.index.shard_count!==19' in s88js and '119.0.0-search-metadata-plus-selective-record-shards' in s88js)
add('Stage88 filters daily/article/advanced/complete/saved/review groups','activeFilter===\'daily\'' in s88js and "filter==='complete'" in s88js and "filter==='saved'" in s88js and "filter==='review'" in s88js)
add('Stage88 wordbook and scheduler persist to canonical local backup state','state.stage88VocabularyMaster' in s88js and 'CORE.updateState' in s88js and all(x in s88js for x in ['minutes:5','days:1','days:3','days:7']))
add('Stage88 labels estimated CEFR and machine IPA accurately','cefr_confidence===\'estimated\'' in s88js and 'eSpeak IPA machine-generated' in s88js)
# Stage89 FSRS-6 / Stage90 Learning Loop integrity.
fsrs=data('data/stage89-fsrs.json');loop=data('data/stage90-learning-loop.json')
fsrs_js=read('assets/js/stages/stage89-fsrs-scheduler.js');loop_js=read('assets/js/stages/stage90-learning-loop.js')
reg_ids=re.findall(r"\{id:'([^']+)'",boot)
add('Stage89 FSRS-6 config uses 21 weights, 90% initial retention and unbounded review history',fsrs.get('algorithm')=='FSRS-6' and len(fsrs.get('weights',[]))==21 and fsrs.get('defaultDesiredRetention')==0.9 and abs(fsrs['weights'][20]-0.1542)<1e-8 and fsrs.get('policy',{}).get('reviewHistoryRetention')=='append-only-unbounded' and 'reviewLogLimit' not in fsrs.get('policy',{}))
add('FSRS-6 implementation uses configurable decay and non-destructive append-only review history',all(x in fsrs_js for x in ['weights[20]','function retrievability','function intervalFor','FSRS-6','append-only-unbounded','migrateHistorySchema','reviewHistory']) and 'reviewLogLimit' not in fsrs_js)
add('Stage90 Learning Loop has Error Lab, Adaptive and Practice Arena',loop.get('modules')==['error-lab','adaptive-route','practice-arena'] and all(x in loop_js for x in ['renderErrors','renderAdaptive','renderArena','markResolved']))
s104=data('data/stage104-fsrs-study-plan.json');s104_js=read('assets/js/stages/stage104-fsrs-study-plan.js')
add('Stage104 policy uses 84 days, initial 90% retention and one FSRS-6 scheduler',s104.get('stage')==104 and s104.get('algorithm')=='FSRS-6' and s104.get('studyWindowDays')==84 and s104.get('defaultDesiredRetention')==0.9 and s104.get('schedulerCount')==1)
add('Stage104 preserves retention preferences and old card/review history',all(x in s104_js for x in ['migrateHistorySchema','historyPolicy','append-only-unbounded','preserved','reviewHistory','before.stage89FSRS?.desiredRetention','FSRS().setDesiredRetention(0.9)']))
add('Stage104 boot order is Stage89 → Stage104 → Stage90, no competing scheduler',len(reg_ids)==len(set(reg_ids)) and reg_ids.count('stage89-fsrs-scheduler')==1 and reg_ids.count('stage104-fsrs-study-plan')==1 and reg_ids.count('stage90-learning-loop')==1 and all(x in boot for x in ["ARCH.assertDependencies('stage89-fsrs-scheduler')","ARCH.assertDependencies('stage104-fsrs-study-plan')","ARCH.assertDependencies('stage90-learning-loop')","IELTSBoostStage89FSRS.init()","IELTSBoostStage104StudyPlan.init()","IELTSBoostStage90LearningLoop.init()"]))
add('Stage89/104/90 resources are registered in Service Worker shell',all(x in sw for x in ['stage89-fsrs-scheduler.js','stage104-fsrs-study-plan.js','stage90-learning-loop.js','stage89-90-learning-loop.css','stage89-fsrs.json','stage104-fsrs-study-plan.json','stage90-learning-loop.json','listening-voice-manifest.json']))
# Audio manifest: prove 84 tracks, hashes, transcript mapping, alternating male/female Host/Guest voices.
voice=data('data/listening-voice-manifest.json');days=[data(f'data/days/day-{i:02}.json')['core'] for i in range(1,85)];voice_days=voice.get('days',[])
valid_voice=len(voice_days)==84 and voice.get('success_count')==84 and voice.get('failure_count')==0
if valid_voice:
 for i,(row,day) in enumerate(zip(voice_days,days),start=1):
  listen=day.get('listening',{});asset=row.get('audio_asset','').removeprefix('./')
  if row.get('day')!=i or not asset or not (ROOT/asset).is_file(): valid_voice=False;break
  if hashlib.sha256((ROOT/asset).read_bytes()).hexdigest()!=row.get('mp3_sha256'):valid_voice=False;break
  transcript='\n'.join(x.strip() for x in listen.get('script','').splitlines() if x.strip() and not re.match(r'^(Host|Guest):\s*$',x.strip()))
  if row.get('transcript_sha256')!=hashlib.sha256(listen.get('script','').encode('utf-8')).hexdigest(): valid_voice=False;break
  genders=row.get('voice_assignment',{})
  if set(genders)!={'Host','Guest'} or set(genders.values())!={'male','female'}:valid_voice=False;break
  if listen.get('audio_gender_profiles')!=genders or listen.get('audio_transcript_sha256')!=row.get('transcript_sha256'):valid_voice=False;break
add('84 Stage98 MP3 renditions match refreshed media hashes, source transcripts and preserved dual Host/Guest profiles',valid_voice,f'tracks={len(voice_days)}; success={voice.get('success_count')}; failure={voice.get('failure_count')}; engine={voice.get('engine')}')
add('All listening MP3s are clearly labelled synthetic, British English and non-official',all(x.get('not_official_ielts_audio') is True and x.get('voices',{}).get('male',{}).get('accent')=='British English' and x.get('voices',{}).get('female',{}).get('accent')=='British English' and 'eSpeak' in x.get('engine','') for x in voice_days))
add('Daily Listening player displays verified male/female voice profiles and synthetic label',all(x in read('assets/js/stages/stage60-listening-hub.js') for x in ['audio_gender_profiles','British English','Male + female synthetic British English']))
add('Audio generator and voice manifest are included without temporary WAV intermediates',(ROOT/'tools/generate_listening_audio.py').is_file() and not any(ROOT.glob('.tts_*')))
# File hashes and syntax.
contractData=re.search(r"dataSha256: '([a-f0-9]{64})'",contract).group(1);contractVocab=re.search(r"vocabularySha256: '([a-f0-9]{64})'",contract).group(1)
add('Canonical app-data hash unchanged',sha('data/app-data.json')==contractData,sha('data/app-data.json'))
add('Canonical 19K vocabulary hash unchanged',sha('data/vocabulary-index.json')==contractVocab,sha('data/vocabulary-index.json'))
for rel in ['assets/js/core/boot.js','assets/js/stages/stage104-fsrs-study-plan.js','assets/js/stages/stage60-listening-hub.js','assets/js/stages/stage86-writing-studio.js','assets/js/stages/stage87-writing-assessment.js','assets/js/stages/stage88-vocabulary-master.js','assets/js/stages/stage89-fsrs-scheduler.js','assets/js/stages/stage104-fsrs-study-plan.js','assets/js/stages/stage90-learning-loop.js','assets/js/modules/advanced-studio.js','assets/js/release-check.js']:
 r=subprocess.run(['node','--check',str(ROOT/rel)],capture_output=True,text=True)
 add('JavaScript syntax: '+rel,r.returncode==0,r.stderr.strip()[:500])
add('Stage87–90 tests are present',all((ROOT/x).is_file() for x in ['tests/run_stage87_writing_assessment.js','tests/run_stage88_vocabulary_master.js','tests/run_stage89_fsrs_scheduler.js','tests/run_stage90_learning_loop.js','tests/run_final_goat_release_check.js','tests/run_final_goat_http_smoke.py']))
add('No publisher PDF files bundled',not list(ROOT.rglob('*.pdf')) and not list(ROOT.rglob('*.PDF')))
add('No publisher review renders or extracted full-text audit dumps in deploy tree',not (ROOT/'source_renders').exists() and not any(p.name.endswith('_full.txt') or p.name.endswith('.pdf.txt') for p in ROOT.rglob('*.txt')))
passed=sum(ok for _,ok,_ in checks);failed=len(checks)-passed
(ROOT/'docs').mkdir(exist_ok=True)
out={'release':RELEASE,'suite':'Stage87 Writing evidence assessment, Stage88 Vocabulary Master, Stage89 FSRS-6, Stage90 Learning Loop, dual-voice 84-track Listening audio and deployment preflight','passed':passed,'failed':failed,'total':len(checks),'checks':[{'name':n,'pass':ok,'detail':d} for n,ok,d in checks]}
(ROOT/'docs'/'STAGE87_88_PREFLIGHT.json').write_text(json.dumps(out,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print(f'Stage89/90 preflight: {passed}/{len(checks)} PASS; {failed} FAIL')
for n,ok,d in checks:
 if not ok: print('FAIL',n,d)
sys.exit(1 if failed else 0)
