#!/usr/bin/env python3
"""Stage 65 source-led curriculum, Reading Studio and publication integrity QA."""
from pathlib import Path
import json, csv, re, unicodedata, hashlib, sys, os
try:
    import fitz
except Exception as exc:
    raise SystemExit(f'PyMuPDF required for source page verification: {exc}')
ROOT = Path(__file__).resolve().parents[1]
checks=[]
def add(name, condition, detail='', status=None):
    checks.append({'name':name,'status':status or ('PASS' if condition else 'FAIL'),'detail':str(detail)})
def load(rel): return json.loads((ROOT/rel).read_text(encoding='utf-8'))
app=load('data/app-data.json')
curr=load('data/stage64-curriculum.json')
ng=load('data/stage65-national-geographic-vocabulary.json')
contract=(ROOT/'assets/js/core/contract.js').read_text(encoding='utf-8')
boot=(ROOT/'assets/js/core/boot.js').read_text(encoding='utf-8')
sw=(ROOT/'sw.js').read_text(encoding='utf-8')
manifest=load('manifest.webmanifest')

add('Canonical curriculum snapshot retained and current app-data release is Stage115', curr.get('release')=='68.0.0-academic-writing-task2-masterclass' and json.loads((ROOT/'package.json').read_text(encoding='utf-8')).get('version')=='116.0.0' and 'Stage 116' in manifest.get('name',''), f"curriculum source snapshot={curr.get('release')}; package={json.loads((ROOT/'package.json').read_text(encoding='utf-8')).get('version')}")
add('84 sequential unique days', len(curr.get('days',[]))==84 and [d.get('day') for d in curr['days']]==list(range(1,85)), len(curr.get('days',[])))
add('Curriculum mirrored in app-data', app.get('stage64Curriculum')==curr, 'app-data.stage64Curriculum exactly matches separate JSON')
add('Weekly pattern contains Monday–Sunday', len(curr.get('weekly_pattern',[]))==7 or len(curr.get('weekly_pattern',{}))==7, type(curr.get('weekly_pattern')).__name__)
add('Study load policy avoids forced three-hour rule', 'No fixed 3-hour block' in curr.get('study_load_policy',{}).get('daily_minutes',''), curr.get('study_load_policy'))
add('Source-only Speaking policy', all(d.get('speaking',{}).get('prompt_policy')=='SOURCE_ONLY_NO_GENERATED_QUESTIONS' for d in curr['days']), 'No original fabricated cue-card prompts are declared')
stage69_registry=load('data/stage69-resource-intelligence.json')
add('Collins/Barron status is transparent', stage69_registry['policy']['collins_status']=='NOT_UPLOADED' and stage69_registry['policy']['barrons_status'].startswith('UPLOADED'), 'Collins pending; Barron’s uploaded and catalogued in Stage 69')

articles=app.get('library',{}).get('articles',[])
add('61 Articles source inventory', len(articles)==61, len(articles))
article_map_ok=True
for day in range(1,62):
    rd=curr['days'][day-1].get('reading',{})
    article=next((a for a in articles if a.get('number')==rd.get('article_id')),None)
    if not (rd.get('type')=='user_pdf_article_reference' and article and rd.get('source_id')=='USER_61_ARTICLES' and article.get('source_only') is True and int(article.get('vocabulary_item_count',0))==12 and int(article.get('pdf_page',0))>0 and not any(k in article for k in ('body','text','vocabulary','matching_exercise','matching_answers','summary_answers'))):
        article_map_ok=False
add('Days 1–61 link to original source locators and 12-word metadata', article_map_ok, '61 × source reference; complete article, vocabulary exercises and keys remain in user PDF')

add('National Geographic session inventory', len(ng.get('sessions',[]))==23, len(ng.get('sessions',[])))
ng_terms=sum(len(s.get('vocabulary',[])) for s in ng.get('sessions',[]))
add('National Geographic vocabulary total', ng_terms==115 and all(len(s.get('vocabulary',[]))==5 for s in ng.get('sessions',[])), ng_terms)
add('NG issue PDF indexing disclosed', '1-indexed PDF pages' in ng.get('page_indexing','') and 'not printed magazine page numbers' in ng.get('page_indexing',''), ng.get('page_indexing'))
add('NG glossary is labelled editorial, not publisher-provided', 'not a publisher-provided glossary' in ng.get('editorial_note','').lower(), ng.get('editorial_note'))

# Validate exact NG word forms against the assigned source PDF page range. The helper joins
# PDF line-wrap hyphenation before checking (e.g. "tech-\nnology" -> "technology").
def norm(s):
    s=unicodedata.normalize('NFKC',s).lower().replace('\u00ad','').replace('’',"'")
    s=re.sub(r'(?<=\w)-\s*\n\s*(?=\w)','',s)
    s=re.sub(r'(?<=\w)\s+\n\s*(?=\w)',' ',s)
    return re.sub(r'[^a-z0-9]+',' ',s).strip()
pdf_candidates=[Path(os.environ['IELTS_NG_PDF'])] if os.environ.get('IELTS_NG_PDF') else [Path('/mnt/data/stage114_sources/National Geographic UK_Jan 2026.pdf'), Path('/mnt/data/source_materials_79_80/National Geographic UK_Jan 2026.pdf'), Path('/mnt/data/National Geographic UK_Jan 2026.pdf')]
pdf_path=next((x for x in pdf_candidates if x.exists()),pdf_candidates[0])
if pdf_path.exists():
    pdf=fitz.open(pdf_path); page_fail=[]
    for s in ng['sessions']:
        for v in s['vocabulary']:
            start,end=s['pdf_pages']
            if not start <= v['pdf_page'] <= end or not 1 <= v['pdf_page'] <= len(pdf):
                page_fail.append((s['day'],v['term'],'assigned page outside session range')); continue
            term=norm(v['term'])
            found=False
            for pno in range(start,end+1):
                page_text=norm(pdf[pno-1].get_text())
                if term in page_text or term.replace(' ','') in page_text.replace(' ',''):
                    found=True; break
            if not found: page_fail.append((s['day'],v['term'],f'not found in PDF {start}-{end}'))
    add('All 115 NG terms verified against exact assigned PDF ranges', not page_fail, page_fail[:8])
else:
    add('National Geographic exact source-page verification', False, f'NOT TESTED — source PDF is not present in this workspace: {pdf_path}', status='NOT TESTED')

expected={72:[74,75],73:[76,77],74:[77,81],75:[82,86],76:[87,91],77:[92,97]}
actual={d:curr['days'][d-1]['reading'].get('pdf_pages') for d in expected}
add('Corrected NG split at elephant/hiking transition', all(actual[d]==expected[d] for d in expected), actual)

csv_path=ROOT/'docs/STAGE65_READING_SOURCE_MAP_UZ.csv'
if csv_path.exists():
    with csv_path.open(encoding='utf-8-sig',newline='') as f: rows=list(csv.DictReader(f))
    add('84-row Reading source map CSV', len(rows)==84, len(rows))
    add('CSV days unique and sequential', [int(r['day']) for r in rows]==list(range(1,85)), '84 numbered days')
else:
    add('Reading source map CSV exists', False, str(csv_path))

module=ROOT/'assets/js/stages/stage65-reading-studio.js'
css=ROOT/'assets/css/stage65-reading.css'
idx=(ROOT/'index.html').read_text(encoding='utf-8')
add('Stage 65 Reading module exists and boot registered', module.exists() and 'stage65-reading' in boot and 'stage65-reading-studio.js' in boot, module.stat().st_size if module.exists() else 'missing')
add('Stage 65 stylesheet linked in app shell', css.exists() and 'stage65-reading.css' in idx, css.stat().st_size if css.exists() else 'missing')
add('Stage 65 assets included in offline shell', all(x in sw for x in ['stage65-reading.css','stage65-reading-studio.js','stage65-national-geographic-vocabulary.json']), 'Service Worker precache includes reading assets and vocabulary bank')
add('Stage 115 PWA release preserves Reading assets', 'Stage 116' in manifest.get('name','') and manifest.get('start_url')=='./' and 'stage80-reading-studio.css' in (ROOT/'index.html').read_text(encoding='utf-8'), manifest.get('name'))
add('Stage 60 listening preserved', Path(ROOT/'assets/js/stages/stage60-listening-hub.js').exists() and len(list((ROOT/'audio').glob('listening-day-*.mp3')))==84, '84 existing MP3 tracks and Listening Hub retained')
add('Stage 59 scoring preserved', (ROOT/'assets/js/stages/stage59-scoring-engine.js').exists(), 'existing scoring module retained')
add('Backup manager preserved', (ROOT/'assets/js/modules/backup-manager.js').exists(), 'existing backup/restore module retained')

# App-data contract digest must equal current exact bytes.
sha=hashlib.sha256((ROOT/'data/app-data.json').read_bytes()).hexdigest()
match=re.search(r"dataSha256\s*:\s*['\"]([a-f0-9]{64})['\"]",contract)
add('App-data SHA-256 matches Stage 65 contract', bool(match and match.group(1)==sha), f'actual={sha}; contract={match.group(1) if match else "missing"}')

passed=sum(c['status']=='PASS' for c in checks); failed=sum(c['status']=='FAIL' for c in checks); not_tested=sum(c['status']=='NOT TESTED' for c in checks)
report={'release':'118.0.0-vocabulary-shards','suite':'Stage 65 Curriculum and Source Verification','passed':passed,'failed':failed,'not_tested':not_tested,'total':len(checks),'checks':checks}
(ROOT/'docs/STAGE65_CURRICULUM_QA.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print(f'Stage 65 Curriculum QA: {passed}/{len(checks)} PASS; {failed} FAIL; {not_tested} NOT TESTED')
for c in checks:
    if c['status']=='FAIL': print('FAIL:',c['name'],c['detail'])
sys.exit(0 if failed==0 else 1)
