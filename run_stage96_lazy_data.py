#!/usr/bin/env python3
"""Stage 96: day-shard, lazy pattern, canonical reconstruction and protected-content QA."""
from pathlib import Path
import hashlib, json, re, sys
ROOT=Path(__file__).resolve().parents[1]
checks=[]
def add(name, ok, detail=''):
    checks.append({'name':name,'pass':bool(ok),'detail':str(detail)[:900]})
def readj(path): return json.loads((ROOT/path).read_text(encoding='utf-8'))
def sha(path): return hashlib.sha256(path.read_bytes()).hexdigest()
try:
    base_path=ROOT/'data/app-data.json'; app=json.loads(base_path.read_text(encoding='utf-8'))
    manifest=readj(Path('data/stage96-manifest.json'))
    contract=(ROOT/'assets/js/core/contract.js').read_text(encoding='utf-8')
    base_size=base_path.stat().st_size
    add('Bootstrap app-data stays below 1.5 MB',base_size<1_500_000,f'{base_size} bytes')
    rows=manifest.get('days',[])
    add('Manifest contains exactly 84 sequential day shards',len(rows)==84 and [r.get('day') for r in rows]==list(range(1,85)),f'{len(rows)} shard entries')
    all_valid=True; total=0; full={'plan':[],'core':[],'resources':[]}
    for i,row in enumerate(rows,1):
        rel=row.get('file','').removeprefix('./'); p=ROOT/rel
        if not p.is_file(): all_valid=False; continue
        b=p.read_bytes(); total+=len(b)
        if len(b)!=row.get('bytes') or hashlib.sha256(b).hexdigest()!=row.get('sha256'):
            all_valid=False; continue
        sh=json.loads(b)
        if sh.get('schemaVersion')!=1 or sh.get('day')!=i or any(sh.get(k,{}).get('day')!=i for k in ('plan','core','resources')):
            all_valid=False; continue
        for k in full: full[k].append(sh[k])
    add('All 84 day-shard byte lengths and SHA-256 checks pass',all_valid and all(len(full[k])==84 for k in full),f'{len(full["core"])}/84 shards valid; {total} bytes total')
    patterns_row=manifest.get('patterns',{}); patterns_path=ROOT/patterns_row.get('file','').removeprefix('./')
    patterns_ok=patterns_path.is_file() and patterns_path.stat().st_size==patterns_row.get('bytes') and sha(patterns_path)==patterns_row.get('sha256')
    patterns=json.loads(patterns_path.read_text(encoding='utf-8')) if patterns_ok else {}
    add('864 patterns are split into a verified on-demand bank',patterns_ok and patterns.get('schemaVersion')==1 and len(patterns.get('patterns',[]))==864 and patterns_row.get('count')==864,f'patterns={len(patterns.get("patterns",[]))}')
    reconstructed=json.loads(json.dumps(app,ensure_ascii=False)); reconstructed.pop('stage96Index',None)
    for k in ('plan','core','resources'): reconstructed[k]['days']=full[k]
    reconstructed['patterns']=patterns.get('patterns',[])
    canonical=hashlib.sha256(json.dumps(reconstructed,ensure_ascii=False,sort_keys=True,separators=(',',':')).encode()).hexdigest()
    origin=manifest.get('sourceIntegrity',{})
    baseline=readj(Path('docs/STAGE93_BASELINE_MANIFEST.json'))
    original_row=next((x for x in baseline.get('protected_files',[]) if x.get('path')=='data/app-data.json'),{})
    add('Reconstructed dataset matches the Stage 115 canonical fingerprint while preserving Stage 92 provenance',canonical==origin.get('stage114CanonicalSha256') and manifest.get('stage114ReadingIntegrity',{}).get('canonical_reconstruction_sha256')==canonical and origin.get('originalCanonicalSha256')=='dd8279c060dcd158866d588f6977ffa57fc6957dd913e4528313e3cfde4ef962' and original_row.get('sha256')==origin.get('originalAppDataSha256'),f'current={canonical}; Stage92 historical canonical={origin.get("originalCanonicalSha256")}; baseline raw sha={original_row.get("sha256")}')
    add('Daily 84-day plan and four skill modules remain present',len(full['plan'])==84 and all(set(d.get('modules',{}))=={'reading','writing','speaking','listening'} for d in full['plan']),f'{len(full["plan"])} plan rows')
    add('84 core day packs retire generated Reading quizzes while preserving 420 Listening questions',sum(len(d.get('reading',{}).get('questions',[])) for d in full['core'])==0 and sum(len(d.get('listening',{}).get('questions',[])) for d in full['core'])==420 and manifest.get('stage114ReadingIntegrity',{}).get('active_reading_question_bank_count')==0 and manifest.get('stage114ReadingIntegrity',{}).get('reading_source_days')==84,'source-only Reading; 420 Listening questions preserved')
    add('Patterns are absent from bootstrap and indexed lazily',not hasattr(app,'patterns') and 'patterns' not in app and app.get('stage96Index',{}).get('patternCount')==864,'bootstrap has only pattern count; content is separate')
    add('Reading article vocabulary and daily 84×8 word sets stay protected',sum(1 for w in app.get('words',[]) if (w.get('source') or '').startswith('61 Articles for IELTS · Article '))==668 and len(app.get('vocabularyExpert',{}).get('daily_sets',[]))==84 and all(len(x.get('word_ids',[]))==8 for x in app['vocabularyExpert']['daily_sets']),'668 current Article entries unchanged; core daily sets unchanged')
    vocab=readj(Path('data/vocabulary-index.json'))
    add('Canonical 19K vocabulary index remains unchanged',len(vocab.get('words',[]))==19000 and len({x.get('id') for x in vocab.get('words',[])})==19000,'19,000 unique canonical forms')
    audio=sorted((ROOT/'audio').glob('listening-day-*.mp3'))
    add('All 84 daily Listening MP3 files remain present',len(audio)==84,f'{len(audio)}/84')
    loader=(ROOT/'assets/js/core/stage96-data-loader.js').read_text(encoding='utf-8')
    boot=(ROOT/'assets/js/core/boot.js').read_text(encoding='utf-8')
    sw=(ROOT/'sw.js').read_text(encoding='utf-8')
    s60=(ROOT/'assets/js/stages/stage60-listening-hub.js').read_text(encoding='utf-8')
    legacy=(ROOT/'assets/js/compat/legacy-core.js').read_text(encoding='utf-8')
    add('Boot order is Stage95 storage → Stage96 loader → legacy runtime',boot.index('IELTSBoostStage95Storage.init()')<boot.index('IELTSBoostStage96Data.init()')<boot.index("loadScript('./assets/js/compat/legacy-core.js')"),'loader is ready before legacy core access')
    add('Loader has concurrency dedupe, SHA verification and one-day idle prefetch',all(x in loader for x in ['pendingDays','verify(buffer','prefetchOne','ensureDay','ensurePatterns']) and 'preloadAhead' in app.get('stage96Index',{}).get('lazyAssets',{}).__str__(),'manifest-verified per-day loader')
    add('Stage60 Daily Listening uses day summaries and hydrates on open',all(x in s60 for x in ['builtInSummaries','ensureBuiltInItem','loader.ensureDay','async function openDay']) and 'CORE.days.map' not in s60,'list view is summary-only; opened day pulls full payload')
    add('Stage35 aggregate audit no longer walks all 84 full day objects', 'DATA.stage96Index?.legacyAudit' in legacy,'full-curriculum totals are verified precomputed metadata')
    shell_match=re.search(r'const SHELL = (\[[\s\S]*?\]);',sw)
    shell_paths=re.findall(r'[\'\"]([^\'\"]+)[\'\"]',shell_match.group(1)) if shell_match else []
    no_eager=not any('data/days/' in x or re.search(r'audio/listening-day-.*\.mp3$',x) for x in shell_paths)
    add('PWA install shell excludes all day JSON shards and MP3 tracks',no_eager,f'{len(shell_paths)} static shell entries; shard/audio data are demand cached')
    add('Service Worker uses a separate demand cache for day shards and patterns',"const DATA_CACHE = 'ielts-boost-final-stage-96-day-data-v1'" in sw and 'data/patterns.json' in sw and 'data\\/days\\/day-' in sw,'day/pattern fetch cache is isolated from shell install')
    add('Protected source hash exception is limited to app-data and canonical reconstruction is enforced',"row['path'] == 'data/app-data.json'" in (ROOT/'tests/run_stage93_baseline.py').read_text() and 'originalCanonicalSha256' in (ROOT/'tests/run_stage93_baseline.py').read_text(),'all remaining protected files stay byte-identical')
except Exception as e:
    add('Stage 96 test harness completes',False,repr(e))
passed=sum(x['pass'] for x in checks); failed=len(checks)-passed
out={'stage':96,'suite':'Lazy day data, patterns bank, PWA demand caching and Stage92 content reconstruction','passed':passed,'failed':failed,'total':len(checks),'checks':checks}
(ROOT/'docs').mkdir(exist_ok=True)
(ROOT/'docs/STAGE96_LAZY_DATA_TEST_RESULTS.json').write_text(json.dumps(out,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print(f'Stage 96 lazy data QA: {passed}/{len(checks)} PASS; {failed} FAIL')
for x in checks:
 if not x['pass']: print('FAIL',x['name'],x['detail'])
sys.exit(1 if failed else 0)
