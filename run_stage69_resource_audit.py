#!/usr/bin/env python3
"""Stage 69 source registry, integrity, and non-regression checks."""
from pathlib import Path
import json, hashlib, re, sys, csv
ROOT=Path(__file__).resolve().parents[1]
def readj(p): return json.loads((ROOT/p).read_text(encoding='utf-8'))
def check(name, cond, detail=''):
    checks.append({'name':name,'pass':bool(cond),'detail':detail})
    print(('PASS' if cond else 'FAIL')+' · '+name+((' — '+detail) if detail else ''))
checks=[]
reg=readj('data/stage69-resource-intelligence.json')
app=readj('data/app-data.json')
cur=readj('data/stage64-curriculum.json')
map63=readj('data/stage63-resource-map.json')
ng=readj('data/stage65-national-geographic-vocabulary.json')
cam1=readj('data/stage67-task1-source-bank.json')
cam2=readj('data/stage68-task2-source-bank.json')
s66=readj('data/stage66-speaking-source-registry.json')
v50=readj('data/stage58-vocabulary.json')
p100=readj('data/stage63-speaking-phrase-bank.json')
# Main counts and maps
check('Stage 69 schema and release',reg.get('stage')==69 and reg.get('release')=='69.0.0-resource-intelligence')
check('13 resources catalogued',len(reg.get('resources',[]))==13,str(len(reg.get('resources',[]))))
check('84-day Reading map complete',len(reg.get('reading_84_day_map',[]))==84)
check('Days 1-61 map 61 Articles',all(x['source_id']=='USER_61_ARTICLES' for x in reg['reading_84_day_map'][:61]))
check('Days 62-84 map 23 NatGeo sessions',all(x['source_id']=='USER_NATIONAL_GEOGRAPHIC_JAN_2026' for x in reg['reading_84_day_map'][61:]) and len(reg['national_geographic_sessions'])==23)
check('61 articles metadata and locators only',len(reg['reading_61_articles'])==61 and all(x.get('content_status')=='METADATA_AND_LOCATOR_ONLY' for x in reg['reading_61_articles']))
check('61 Articles 732 vocabulary count',sum(x['vocabulary_items'] for x in reg['reading_61_articles'])==732)
check('30-Day Reading Challenge 30 locators',len(reg['reading_30_day_challenge'])==30 and reg['reading_30_day_challenge'][0]['pdf_page']==7 and reg['reading_30_day_challenge'][-1]['pdf_page']==124)
check('30-Day challenge is supplementary',next(x for x in reg['resources'] if x['id']=='USER_READING_CHALLENGE_30')['availability'].endswith('additional challenge only'))
check('NatGeo 23 sessions / 115 learner terms',len(ng['sessions'])==23 and sum(len(s['vocabulary']) for s in ng['sessions'])==115 and sum(len(s['vocabulary']) for s in reg['national_geographic_sessions'])==115)
check('NatGeo glossary not misrepresented','not a publisher-provided glossary' in ng.get('editorial_note','').lower())
# Existing skill source banks remain intact and are referenced
check('Cambridge 10 Task1 bank remains 4 items',len(cam1['publisher_sources'])==4 and len(reg['cambridge_10']['task1_locators'])==4)
check('Cambridge 10 Task2 bank remains 4 items',len(cam2['publisher_sources'])==4 and len(reg['cambridge_10']['task2_locators'])==4)
check('Cambridge 10 Speaking locators remain 4',len(s66['user_uploaded_sources'])==4 and len(reg['cambridge_10']['speaking_locators'])==4)
check('Cambridge 18 has 4 Academic tests',len(reg['cambridge_18']['academic_tests'])==4 and [x['printed_test_start_page'] for x in reg['cambridge_18']['academic_tests']]==[10,33,57,80])
check('Cambridge 18 direct PDF refs are selectively verified',reg['cambridge_18']['academic_tests'][0]['verified_pdf_pages']=={'task1':[31],'task2':[32],'speaking':[33]} and reg['cambridge_18']['academic_tests'][2]['verified_pdf_pages']=={'task2':[78],'speaking':[79]})
check('Barrons 6 Academic tests with page locators',len(reg['barrons']['academic_tests'])==6 and all(all(k in t['pdf_pages'] for k in ['listening','reading','writing','speaking','answer_key','answer_explanations']) for t in reg['barrons']['academic_tests']))
check('Barrons PDF page count metadata',reg['barrons']['pdf_page_count_observed']==362)
check('Collins correctly marked not uploaded',reg['policy']['collins_status']=='NOT_UPLOADED' and any(x['id']=='COLLINS_IELTS_RESOURCE_NOT_UPLOADED' for x in reg['missing_resources']))
check('Barrons not incorrectly marked missing',reg['policy']['barrons_status'].startswith('UPLOADED'))
# Vocab imports
check('50 contextual synonym items preserved',len(v50['items'])==50 and reg['vocabulary']['synonyms_50']['verified_count']==50)
phrase_count=sum(len(g['items']) for g in p100['groups'])
check('100 phrases in 10 categories preserved',phrase_count==100 and len(p100['groups'])==10 and reg['vocabulary']['speaking_phrases_100']['verified_count']==100)
# Corrections
old61=next(x for x in map63['source_catalogue'] if x['source_id']=='USER_61_ARTICLES')
check('Legacy false 61-text claim corrected',old61['availability']=='metadata_and_page_locators_only' and 'metadata and PDF locators only' in old61['notes'])
check('Legacy Barrons missing record corrected',any(x['source_id']=='USER_BARRONS_IELTS_PRACTICE_EXAMS' for x in map63['source_catalogue']) and not any(x['source_id']=='MISSING_COLLINS_OR_BARRONS' for x in map63['source_catalogue']))
check('Old unsupported personal statement file removed',not any(x['source_id']=='USER_UNIVERSITY_PERSONAL_STATEMENT' for x in map63['source_catalogue']))
check('Stage64 day data unchanged vs app embedded',json.dumps(cur['days'],ensure_ascii=False,sort_keys=True)==json.dumps(app['stage64Curriculum']['days'],ensure_ascii=False,sort_keys=True))
# App data digest must remain the one declared in the boot contract
contract=(ROOT/'assets/js/core/contract.js').read_text()
expected=re.search(r"dataSha256: '([0-9a-f]{64})'",contract).group(1)
actual=hashlib.sha256((ROOT/'data/app-data.json').read_bytes()).hexdigest()
check('app-data SHA256 preserved',expected==actual,actual)
# Runtime wiring and PWA files
boot=(ROOT/'assets/js/core/boot.js').read_text(); legacy=(ROOT/'assets/js/compat/legacy-core.js').read_text(); sw=(ROOT/'sw.js').read_text(); index=(ROOT/'index.html').read_text(); module=(ROOT/'assets/js/stages/stage69-resource-intelligence.js').read_text()
check('Stage69 registered and booted',"id:'stage69-resource-intelligence'" in boot and 'stage69-resource-intelligence.js' in boot and 'IELTSBoostStage69ResourceIntelligence.init()' in boot)
check('Legacy Resources route delegates to Stage69', 'IELTSBoostStage69ResourceIntelligence.render()' in legacy)
check('Local PDF object URL, no server upload', 'URL.createObjectURL(file)' in module and 'URL.revokeObjectURL' in module and "data-s69-pick" in module)
check('84-day + 30-day + Cambridge + Barrons map UI present',all(s in module for s in ['reading_84_day_map','30-Day Reading Challenge','Cambridge IELTS 18','Barron’s IELTS Practice Exams']))
check('Stage69 CSS linked and mobile responsive','stage69-resource-intelligence.css' in index and '@media(max-width:760px)' in (ROOT/'assets/css/stage69-resource-intelligence.css').read_text())
preflight=(ROOT/'assets/js/release-check.js').read_text()
check('Production preflight progress counter matches Stage78 diagnostic ceiling',preflight.count("add('") == 95 and 'total=84' in preflight)
check('PWA shell caches Stage69–71 assets',all(x in sw for x in ['stage69-resource-intelligence.css','stage69-resource-intelligence.js','stage69-resource-intelligence.json','ielts-boost-final-goat78-shell-v1']))
check('No publisher source PDFs copied into ZIP',not any(p.name.lower().endswith('.pdf') for p in ROOT.rglob('*') if p.is_file()))
# Preserve old Task 1/2 bank and app-data object counts
check('84-day curriculum and source bank shapes preserved',len(cur['days'])==84 and len(app['library']['articles'])==61 and len(cam1['publisher_sources'])==4 and len(cam2['publisher_sources'])==4)
with (ROOT/'docs/STAGE69_RESOURCE_MAP_UZ.csv').open(encoding='utf-8-sig',newline='') as f: locator_rows=list(csv.DictReader(f))
check('219-row consolidated source locator CSV',len(locator_rows)==219,str(len(locator_rows)))
check('Consolidated CSV contains every principal map',all(sum(1 for r in locator_rows if r['map_type']==kind)==count for kind,count in [('84_day_reading',84),('supplementary_30_day',30),('national_geographic_session',23)]))
check('Consolidated CSV includes all 13 catalogue resources',sum(1 for r in locator_rows if r['map_type']=='resource_catalogue')==13)
check('Resource IDs are unique',len({x['id'] for x in reg['resources']})==len(reg['resources']))
check('All mapped PDF pages remain within uploaded files',all(1<=p<=255 for a in reg['reading_61_articles'] for p in [a['pdf_page']]) and all(1<=p<=126 for x in reg['national_geographic_sessions'] for p in x['pdf_pages']) and all(1<=x['pdf_page']<=282 for x in reg['reading_30_day_challenge']) and all(1<=p<=362 for t in reg['barrons']['academic_tests'] for section in t['pdf_pages'].values() for p in section) and all(1<=p<=148 for t in reg['cambridge_18']['academic_tests'] for section in t.get('verified_pdf_pages',{}).values() for p in section))
check('84-day map joins each NatGeo session to the same day/source',all(reg['reading_84_day_map'][61+i]['day']==x['day'] and reg['reading_84_day_map'][61+i]['source_id']=='USER_NATIONAL_GEOGRAPHIC_JAN_2026' for i,x in enumerate(reg['national_geographic_sessions'])))
failed=[x for x in checks if not x['pass']]
out={'release':'69.0.0-resource-intelligence','suite':'Stage 69 source inventory, page locator, copyright policy, curriculum and runtime integrity','passed':len(checks)-len(failed),'failed':len(failed),'total':len(checks),'checks':checks}
(ROOT/'docs/STAGE69_RESOURCE_AUDIT_QA.json').write_text(json.dumps(out,ensure_ascii=False,indent=2)+'\n')
print(f"\nSTAGE69 RESULT: {out['passed']}/{out['total']} PASS")
if failed: sys.exit(1)
