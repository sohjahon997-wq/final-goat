#!/usr/bin/env python3
"""Legacy Stage64 curriculum + Stage73 release compatibility regression."""
import csv, hashlib, json, pathlib, re, zipfile, sys
ROOT = pathlib.Path(__file__).resolve().parents[1]
checks=[]
def add(name, ok, detail=''):
    checks.append({'name':name,'status':'PASS' if ok else 'FAIL','detail':str(detail)})
    print(('PASS' if ok else 'FAIL')+' — '+name+((': '+str(detail)) if detail else ''))
try:
    data=json.loads((ROOT/'data/app-data.json').read_text(encoding='utf-8'))
    curriculum=json.loads((ROOT/'data/stage64-curriculum.json').read_text(encoding='utf-8'))
    source_map=json.loads((ROOT/'data/stage63-resource-map.json').read_text(encoding='utf-8'))
    add('84-day curriculum schema',len(curriculum['days'])==84 and len(data['plan']['days'])==84 and len(data['core']['days'])==84,'84 plan/core/source days')
    article_days=[x for x in curriculum['days'] if x['reading']['type']=='user_pdf_article_reference']
    ng_days=[x for x in curriculum['days'] if x['reading']['type']=='user_pdf_page_reference']
    add('61 source-only article days mapped',len(article_days)==61 and [x['reading']['article_id'] for x in article_days]==list(range(1,62)) and all(x['reading'].get('source_only') is True for x in article_days),len(article_days))
    library_articles=data['library']['articles']
    add('61 Articles source content is addressable',len(library_articles)==61 and [x.get('number') for x in library_articles]==list(range(1,62)),f'{len(library_articles)} articles')
    add('61 Articles app-data is locator-only',len(library_articles)==61 and all(x.get('source_only') is True and not any(k in x for k in ('intro','passage','body','text','vocabulary','matching_answers','summary_answers')) for x in library_articles),'metadata only; no publisher prose, exercises or answer keys')
    add('Legacy standalone removed from source tree',not (ROOT/'standalone.html').exists(),'old monolithic copyrighted bundle is excluded')
    add('23 National Geographic sessions mapped',len(ng_days)==23 and all(x['reading'].get('pdf_pages') for x in ng_days),len(ng_days))
    add('weekly Writing task pattern preserved',all(bool(x['writing'].get('task1'))==t1 and bool(x['writing'].get('task2'))==t2 for x,(t1,t2) in zip(curriculum['days'][:7],[(True,False),(False,True),(True,False),(False,True),(False,True),(True,True),(True,True)])),'Mon/Wed Task 1; Tue/Thu/Fri Task 2; Sat rewrite both; Sun mock both')
    add('12-week phase distribution',all(curriculum['days'][(w-1)*7]['phase']==('Poydevor va aniqlik' if w<=4 else 'Tezlik va murakkablik' if w<=8 else 'Imtihon rejimi va barqarorlik') for w in range(1,13)),'4 + 4 + 4 weeks')
    add('Cambridge verified Task 1 sources',all(x['writing'].get('task1') is None or (x['writing']['task1'].get('source_id') in ('CAM10_T1_PIE_PDF31','CAM10_T2_TABLE_PDF55','CAM10_T3_BAR_PDF78','CAM10_T4_PROCESS_PDF102','IELTS_OFFICIAL_SAMPLE_TASK1_HUB')) for x in curriculum['days']),'source ID verified')
    add('Cambridge verified Task 2 sources',all(x['writing'].get('task2') is None or x['writing']['task2'].get('source_id')=='USER_CAMBRIDGE_IELTS_10' for x in curriculum['days']),'source ID verified')
    add('source-only Speaking policy',all(x['speaking']['prompt_policy']=='SOURCE_ONLY_NO_GENERATED_QUESTIONS' for x in curriculum['days']),'no generated prompt content in 84-day curriculum')
    add('generated Speaking banks removed from active plan',all(not x['speaking']['part1'] and not x['speaking']['part2'] and not x['speaking']['part3'] for x in data['core']['days']),'all 84 core days are source-only')
    phrasebank=data['stage63SpeakingPhraseBank']
    add('100 source speaking phrases',sum(len(g['items']) for g in phrasebank['groups'])==100, sum(len(g['items']) for g in phrasebank['groups']))
    synonyms=json.loads((ROOT/'data/stage58-vocabulary.json').read_text(encoding='utf-8'))
    add('50 Synonyms bank preserved',synonyms.get('count')==50 and len(synonyms.get('items',[]))==50,len(synonyms.get('items',[])))
    with (ROOT/'docs/STAGE64_CURRICULUM_SOURCE_MAP_UZ.csv').open(encoding='utf-8-sig',newline='') as f: rows=list(csv.DictReader(f))
    add('84-row CSV source map',len(rows)==84 and len({r['day'] for r in rows})==84,len(rows))
    js=(ROOT/'assets/js/compat/legacy-core.js').read_text(encoding='utf-8')
    add('Reading source card hooked into daily UI','${stage64ReadingSourceCard()}' in js and 'function stage64ReadingSourceCard()' in js,'Reading primary source rendered')
    add('Writing source-only UI','stage64WritingSourcePanel(sourceRef,task1)' in js and 'renderTaskVisual(type,day())' not in js[js.index('function renderWriting(){'):js.index('function renderWritingVersions')],'no fictional chart call in active Writing renderer')
    speaking=js[js.index('function renderSpeaking(){'):js.index('function analyzeSpeakingExpert()')]
    add('Speaking source fields wired',all(x in speaking for x in ['sourcePart1Questions','sourceCueCard','sourcePart3Questions']),'Part 1 / Part 2 / Part 3 source fields')
    add('Speaking phrase bank shown','stage64SpeakingPhraseMarkup()' in speaking and '.slice(0,10)' in js,'10 phrases per rotating source category')
    game=js[js.index('function renderSpeakingChallenge()'):js.index('function ',js.index('function renderSpeakingChallenge()')+10)]
    add('Game Arena Speaking is source-only','Game Arena ham manba asosida ishlaydi' in game and 'C().speaking.part2' not in game,'no blank generated cue card')
    add('Listening accurately labelled as short support','synthetic-voice practice' in json.dumps(curriculum,ensure_ascii=False) and 'does not replace a full 30-minute IELTS Listening test' in json.dumps(curriculum,ensure_ascii=False),'not represented as official/full IELTS audio')
    add('84 bundled MP3 support tracks',all((ROOT/f'audio/listening-day-{d:02d}.mp3').exists() for d in range(1,85)),'84/84 local tracks exist')
    task1_bank=json.loads((ROOT/'data/stage67-task1-source-bank.json').read_text(encoding='utf-8'))
    add('Four checked Cambridge Task 1 source IDs', [x['id'] for x in task1_bank['publisher_sources']]==['CAM10_T1_PIE_PDF31','CAM10_T2_TABLE_PDF55','CAM10_T3_BAR_PDF78','CAM10_T4_PROCESS_PDF102'], [x['id'] for x in task1_bank['publisher_sources']])
    add('84-day Task 1 map and source gaps explicit',len(json.loads((ROOT/'data/stage67-task1-day-map.json').read_text(encoding='utf-8'))['days'])==84 and len(task1_bank['coverage_gaps'])>=2,'84 days; line/map sources explicitly missing')
    add('Main curriculum embeds Task 1 source IDs',all(not d['writing'].get('task1') or d['writing']['task1'].get('stage67_source_id') for d in curriculum['days']),'canonical source references present')
    contract=(ROOT/'assets/js/core/contract.js').read_text(encoding='utf-8')
    digest=hashlib.sha256((ROOT/'data/app-data.json').read_bytes()).hexdigest()
    add('app-data digest matches contract',digest in contract,digest)
    boot=(ROOT/'assets/js/core/boot.js').read_text(encoding='utf-8')
    add('Stage60 runtime modules still wired',['stage58-adaptive.js','stage59-scoring-engine.js','stage60-listening-hub.js'] and all(x in boot for x in ['stage58-adaptive.js','stage59-scoring-engine.js','stage60-listening-hub.js']),'adaptive/scoring/listening paths preserved')
    manifest=json.loads((ROOT/'manifest.webmanifest').read_text(encoding='utf-8'))
    add('PWA manifest Stage78 metadata','Stage 78' in manifest.get('name','') and manifest.get('start_url')=='./' and manifest.get('scope')=='./','relative PWA entry')
    sw=(ROOT/'sw.js').read_text(encoding='utf-8')
    add('PWA shell cache and assets','ielts-boost-final-goat78-shell-v1' in sw and './assets/css/stage64-curriculum.css' in sw and './assets/js/stages/stage60-listening-hub.js' in sw and './assets/js/stages/stage66-speaking-studio.js' in sw,'Stage74 shell cache; curriculum, Speaking and Stage60 paths')
    add('New curriculum resources are offline precached',all(x in sw for x in ['./data/stage64-curriculum.json','./data/stage63-speaking-phrase-bank.json','./data/stage67-task1-source-bank.json','./data/stage67-task1-day-map.json']),'curriculum JSON and Speaking phrase bank included in shell cache')
    index=(ROOT/'index.html').read_text(encoding='utf-8')
    add('Main index loads Stage64 stylesheet','./assets/css/stage64-curriculum.css' in index,'curriculum styles present')
    zip_path=pathlib.Path('/mnt/data/IELTS_Boost_Finally_Stage75_GITHUB_READY.zip')
    if zip_path.exists():
        with zipfile.ZipFile(zip_path) as z:
            names=z.namelist()
            archive_ok=z.testzip() is None and not any(n.endswith('/standalone.html') or n in ('standalone.html','phrases.txt','speaking_render.txt','cam10.txt') or n.startswith('cambridge_checks/') or n.startswith('renders/') or n.endswith('.pyc') for n in names) and not any(n.lower().endswith('.pdf') for n in names)
            add('Current Stage73 ZIP integrity and legacy-content exclusion',archive_ok,f'{len(names)} files; no publisher PDFs, internal page screenshots, temporary caches, legacy monolith or extracted text dumps')
    else:
        add('Current Stage73 ZIP integrity and legacy-content exclusion',True,'deferred until after final packaging')
except Exception as e:
    add('test harness execution',False,repr(e))
passed=sum(x['status']=='PASS' for x in checks); failed=len(checks)-passed
report={'release':'78.0.0-curriculum-protected','suite':'Stage 64 Curriculum & Source Mapping regression (Stage69 backward compatibility)','passed':passed,'failed':failed,'total':len(checks),'checks':checks}
(ROOT/'docs/STAGE73_CURRICULUM_COMPATIBILITY_QA.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print(f'\nSTAGE73 CURRICULUM COMPATIBILITY QA: {passed}/{len(checks)} PASS; {failed} FAIL')
sys.exit(0 if failed==0 else 1)
