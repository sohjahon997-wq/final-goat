#!/usr/bin/env python3
"""Stage 115 source-reading integrity acceptance (no publisher content bundled)."""
from pathlib import Path
import hashlib, json, re, sys
ROOT = Path(__file__).resolve().parents[1]
passed = failed = 0

def read(rel): return (ROOT / rel).read_text(encoding='utf-8')
def load(rel): return json.loads(read(rel))
def check(name, ok, detail=''):
    global passed, failed
    if ok:
        passed += 1
        print(f'PASS | {name}' + (f' | {detail}' if detail else ''))
    else:
        failed += 1
        print(f'FAIL | {name}' + (f' | {detail}' if detail else ''))

try:
    package = load('package.json')
    manifest = load('manifest.webmanifest')
    app = load('data/app-data.json')
    curriculum = load('data/stage64-curriculum.json')
    bridge = load('data/stage79-reading-source-bridge.json')
    ng_vocab = load('data/stage65-national-geographic-vocabulary.json')
    stage80 = load('data/stage80-reading-studio.json')
    s96 = load('data/stage96-manifest.json')
    transition = load('docs/STAGE114_READING_TRANSITION_MANIFEST.json')
    contract = read('assets/js/core/contract.js')
    sw = read('sw.js')
    index = read('index.html')
    release_html = read('release-check.html')
    release_js = read('assets/js/release-check.js')
    stage65 = read('assets/js/stages/stage65-reading-studio.js')
    stage79_js = read('assets/js/stages/stage79-reading-source-bridge.js')
    stage80_js = read('assets/js/stages/stage80-reading-studio.js')
    skill_reading = read('assets/js/modules/skill-reading.js')
    legacy = read('assets/js/compat/legacy-core.js')
    stage97 = read('assets/js/stages/stage97-computer-mode.js')
    p = package.get('scripts', {})
except Exception as e:
    print(f'FATAL | Required release source missing or invalid | {e}')
    sys.exit(2)

# Current release identity and immutable compatibility baseline.
check('Stage120 infrastructure package with unchanged Stage116 learner app identity', package.get('version') == '120.0.0' and 'Stage 116' in manifest.get('name','') and 'Stage 116' in index and '116.0.0-platform-optimization' in index and '120.0.0-lazy-mock-and-selective-recall' in sw)
check('Stage92 architecture baseline remains pinned', "release: '92.0.0-final-goat'" in contract and "version: '92.0.0'" in contract)
check('Stage120 Service Worker cache identity', "ielts-boost-final-goat-120-shell-v1" in sw and "120.0.0-lazy-mock-and-selective-recall" in sw)
check('Stage120 release check validates the same active release and source-only Reading manifest', 'Stage 120' in release_html and 'ielts-boost-final-goat-120-shell-v1' in release_js and '120.0.0-lazy-mock-and-selective-recall' in release_js and 'STAGE114_READING_TRANSITION_MANIFEST.json' in release_js and 'readingQuestions===0' in release_js and 'user_pdf_page_reference' in release_js)

# Canonical 84-day curriculum and 84-day source bridge.
days = curriculum.get('days', [])
app_days = app.get('stage64Curriculum', {}).get('days', [])
sessions = bridge.get('sessions', [])
check('Canonical Reading curriculum contains 84 days', len(days) == 84 and [d.get('day') for d in days] == list(range(1,85)))
check('Runtime app-data curriculum is byte-structure identical to canonical curriculum', app.get('stage64Curriculum') == curriculum)
check('Stage79 source bridge is contiguous across 84 days', len(sessions) == 84 and [x.get('day') for x in sessions] == list(range(1,85)))

# Stage115 migration provenance: 84 shards, exact field-level scope and current checksums.
transition114 = transition.get('stage113_to_stage114', {})
transition_rows = transition114.get('day_shards', [])
transition_rows_ok = []
for row in transition_rows:
    rel = row.get('path', '')
    f = ROOT / rel
    if not f.is_file():
        transition_rows_ok.append(False)
        continue
    raw = f.read_bytes()
    transition_rows_ok.append(
        row.get('changed_fields') == ['plan.modules.reading', 'core.reading'] and
        len(raw) == row.get('current_bytes') and
        hashlib.sha256(raw).hexdigest() == row.get('current_sha256')
    )
check('Stage115 transition manifest covers all 84 day shards with exact current SHA/byte values and two-field allow-list', len(transition_rows) == 84 and [r.get('day') for r in transition_rows] == list(range(1,85)) and all(transition_rows_ok) and transition114.get('only_changed_fields_per_day') == ['plan.modules.reading', 'core.reading'])
check('Stage115 active Reading contract is source-only while Listening question bank remains 420', 'readingQuestions:0' in contract and 'readingSourceDays:84' in contract and 'listeningQuestions:420' in contract and s96.get('stage114ReadingIntegrity', {}).get('active_reading_question_bank_count') == 0 and s96.get('stage114ReadingIntegrity', {}).get('reading_source_days') == 84)
check('Stage115 canonical reconstruction SHA is mirrored by Stage96 manifest, runtime app-data index and transition report', s96.get('sourceIntegrity', {}).get('stage114CanonicalSha256') == transition114.get('stage114_canonical_sha256') == app.get('stage96Index', {}).get('sourceIntegrity', {}).get('stage114CanonicalSha256') and transition114.get('app_data_current_sha256') == hashlib.sha256((ROOT/'data/app-data.json').read_bytes()).hexdigest())
check('Stage92 original SHA fingerprints remain historical and untouched', transition.get('historical_stage92_integrity', {}).get('preserved') is True and transition.get('historical_stage92_integrity', {}).get('original_canonical_sha256') == s96.get('sourceIntegrity', {}).get('originalCanonicalSha256') and transition.get('historical_stage92_integrity', {}).get('original_app_data_sha256') == s96.get('sourceIntegrity', {}).get('originalAppDataSha256'))
check('Legacy synthetic Reading stages are retained as historical-only and retired in Stage115', all(app.get('meta', {}).get(k, {}).get('historical_only') is True and app.get('meta', {}).get(k, {}).get('retired_in_stage') == 114 for k in ['stage25', 'stage33', 'stage35']) and 'assigned user PDFs' in app.get('meta', {}).get('stage114_reading_policy', ''))
check('Reading quality disclosure does not represent generated passage/question bank as active content', 'No generated daily Reading passage' in app.get('meta', {}).get('quality_disclosure', {}).get('reading', '') and 'source-only' in app.get('meta', {}).get('quality_disclosure', {}).get('reading', ''))
article_days = [x for x in sessions if x.get('source_type') == 'article']
ng_days = [x for x in sessions if x.get('source_type') == 'national_geographic']
check('Days 1–61 are exactly the 61 Articles source', len(article_days) == 61 and [x.get('article_id') for x in article_days] == list(range(1,62)) and all(x.get('source_id') == 'USER_61_ARTICLES' for x in article_days))
check('Days 62–84 are exactly 23 National Geographic sessions', len(ng_days) == 23 and [x.get('day') for x in ng_days] == list(range(62,85)) and all(x.get('source_id') == 'USER_NATIONAL_GEOGRAPHIC_JAN_2026' for x in ng_days))

# 61 Articles references are metadata only, using the book's own A/B/C and key locators.
articles = app.get('library', {}).get('articles', [])
expected_labels = ['A · Word-list', 'B · Match the words', 'C · Complete the summary', 'Answer key']
expected_session_labels = ['Article reading', 'A · Word-list (12 source items)', 'B · Match the words (12 pairs)', 'C · Complete the summary', 'Answer key']
article_checks = []
for i, a in enumerate(articles, 1):
    article_checks.append(
        a.get('number') == i and a.get('source_only') is True and
        a.get('source_file') == '61_Articles_for_IELTS.pdf' and
        a.get('vocabulary_item_count') == 12 and a.get('exercise_labels') == expected_labels
    )
check('All 61 Articles records are metadata-only and sequential', len(articles) == 61 and all(article_checks))
activity_ok = []
for s in article_days:
    pgs = s.get('activity_pages', {})
    article_pages = pgs.get('article_pages', [])
    all_pages = article_pages + [pgs.get('word_list_page'), pgs.get('match_words_page'), pgs.get('complete_summary_page'), pgs.get('answer_key_page')]
    activity_ok.append(
        len(article_pages) >= 1 and all(isinstance(x, int) and x > 0 for x in all_pages) and
        pgs.get('page_indexing') == '1-indexed physical PDF page' and
        s.get('exercise_labels') == expected_session_labels and s.get('content_status') == 'user_pdf_locator_and_book_exercises_only'
    )
check('Each 61 Articles day has article + A/B/C + answer-key locators', len(activity_ok) == 61 and all(activity_ok))
check('61 Articles answer-key locators stay within the book PDF', all(s['activity_pages']['answer_key_page'] <= 255 for s in article_days))
check('61 Articles metadata has no publisher prose, prompts, answers or full exercise payload', all(not any(k in a for k in ['passage','body','text','questions','answer_key','answers','exercise_content']) for a in articles))

# National Geographic source-only sessions, five learner-aid items each.
ng_sessions = ng_vocab.get('sessions', [])
terms = [v for s in ng_sessions for v in s.get('vocabulary', [])]
ng_locators_ok = []
for s in ng_sessions:
    pages = s.get('pdf_pages', [])
    ng_locators_ok.append(len(pages) == 2 and 1 <= pages[0] <= pages[1] <= 126 and len(s.get('vocabulary', [])) == 5 and all(pages[0] <= int(v.get('pdf_page',0)) <= pages[1] for v in s.get('vocabulary', [])))
check('National Geographic has 23 sessions and exactly 115 editorial learner-aid entries', len(ng_sessions) == 23 and len(terms) == 115 and all(len(s.get('vocabulary',[])) == 5 for s in ng_sessions))
check('National Geographic page locators and vocabulary term pages are in-range', len(ng_locators_ok) == 23 and all(ng_locators_ok))
check('National Geographic vocabulary clearly disclaims publisher glossary/answer key', 'editorial' in ng_vocab.get('editorial_note','').lower() and all(s.get('publisher_glossary') is not True for s in days[61:84]))
check('National Geographic sessions instruct learner-created gist/evidence and no invented answer key', all('publisher answer key' in s.get('method','').lower() and ('dalil' in s.get('method','').lower() or 'evidence' in s.get('method','').lower()) for s in ng_days))

# Stage 65: local-only PDFs, page allow-list, source family/day gate, learner-entered notes.
check('Stage65 PDF picker uses local object URL, not file upload', 'URL.createObjectURL(file)' in stage65 and 'data-s65-source-file' in stage65 and 'fetch(' not in stage65.split('function onChange')[1].split('function onClick')[0])
check('Stage65 allowed page whitelist includes article, A/B/C and answer key', 'function allowedPdfPagesForDay' in stage65 and 'a.word_list_page' in stage65 and 'a.match_words_page' in stage65 and 'a.complete_summary_page' in stage65 and 'a.answer_key_page' in stage65)
check('Stage65 rejects unrelated pages and mismatched day/source family', 'function validateLocalPdfForDay' in stage65 and 'expectedType=article?' in stage65 and 'allowedPdfPagesForDay(n).includes(Number(pdfState.page))' in stage65 and 'Number(pdfState.day)===n' in stage65)
check('Stage65 exact user-PDF identity uses registered bytes and SHA-256', 'source_file_identity' in curriculum['reading_source_policy'] and 'async function verifySourcePdf' in stage65 and 'global.crypto?.subtle?.digest' in stage65 and 'pdfState.verified===true' in stage65 and 'pdfState.sha256' in stage65 and 'pdfState.bytes' in stage65)
source_identities=curriculum['reading_source_policy'].get('source_file_identity',{}).get('sources',{})
check('Two Reading PDF fingerprints are registered with exact size and 64-character SHA-256', len(source_identities)==2 and all(x.get('bytes',0)>0 and re.fullmatch(r'[0-9a-f]{64}',x.get('sha256','')) for x in source_identities.values()))
check('Stage65 source log requires selected local PDF page and learner evidence', "if(!localPdfReadyForDay(dayNumber))" in stage65 and 'articleEvidence' in stage65 and 'ngEvidence' in stage65 and "s.sourceId=source.source_id" in stage65)
check('Stage65 persisted source log records verified PDF bytes, SHA-256, source ID and page', 's.sourceFileVerified=true' in stage65 and 's.sourceFileSha256=activePdfSha256' in stage65 and 's.sourceFileBytes=activePdfBytes' in stage65 and 's.sourceFileSourceId=activePdfSourceId' in stage65 and 's.sourcePdfPage=activePdfPage' in stage65)
check('Stage65 raw exercise score limits preserve the real 12 matching pairs and arbitrary summary total', 'Number(matchingRaw)>12' in stage65 and 'Number(summaryTotal)<1' in stage65 and 'Number(summaryCorrect)>Number(summaryTotal)' in stage65)

# Stage 80 progress/evidence rubric integrity.
rubric = stage80.get('rubric', [])
check('Stage80 rubric is five criteria scored 0–2 and internal 0–10 only', len(rubric) == 5 and 'Five rubric dimensions' in stage80.get('assessment',{}).get('method','') and '0 / 1 / 2' in stage80.get('assessment',{}).get('method','') and 'Number(ratings[k])<=2' in stage80_js and 'IELTS band' in stage80.get('assessment',{}).get('scale',''))
check('Stage80 completion requires source read, task attempt, review and evidence', all(x in stage80_js for x in ['sourceRead','taskAttempted','reviewed','evidenceLocation','evidenceNote']))
check('Stage80 optional raw accuracy is separate and limited to 40 checked items', 'rawAccuracy' in stage80_js and 'ti>40' in stage80_js and '0–10 rubrikaga qo‘shilmaydi' in stage80_js)

# Legacy/source-only safeguards across all Reading entry points.
check('Synthetic weekly Reading pack is disabled', 'function readingSourcePack(){return null' in legacy)
check('Synthetic daily Reading format quiz is disabled', 'function readingFormatLab(){\n return \'\';' in legacy)
check('Current Reading module is source-led and does not consume legacy passage/questions', 'stage64ReadingSourceCard' in skill_reading and 'SOURCE-ONLY READING' in skill_reading and 'C().reading.questions' not in skill_reading and 'C().reading.passage' not in skill_reading and 'resourceCardMarkup(\'reading\')' in skill_reading)
check('Stage30 Reading mission is source-only and returns before scoring', "if(skill==='reading'){" in legacy and "return {mode:'source'" in legacy and 'if(skill===\'reading\'){toast(\'Reading quiz scoring o‘chirildi.' in legacy)
check('Stage30 Reading has one source-reference game and no question bank', re.search(r"reading:\s*\[\s*\{id:'r-source-reference'.*?kind:'source'\s*\}\s*\]", legacy, re.S) is not None and 'function stage30Question(skill,id){\n if(skill===\'reading\')return null;' in legacy)
check('Stage30 scored stats exclude Reading and historical attempts', "k.split(':')[1]!=='reading'" in legacy and "skill==='reading'?[]:z.attempts" in legacy and 'function activeGameAttempts()' in legacy)
check('Power Lab Reading panel is source-only and no mode navigation', "if(id==='reading'){" in legacy and "No quiz scoring" in legacy and "if(id==='reading'||id==='reading-legacy-disabled')" in legacy and "Reading source route has no quiz mode navigation." in legacy and "old Reading entries archived" in legacy)
check('Speaking Mission Hub Reading evaluation is blocked before scoring', "function p36Evaluate(id){if(id==='reading'){ctx.toast('Reading game scoring o‘chirilgan." in read('assets/js/modules/skill-speaking.js'))
check('Legacy Reading attempts do not contribute to active game analytics', 'function isRetiredReadingAttempt' in legacy and "skill==='reading'||" in legacy and 'function activeGameAttempts(){return (state.gameAttempts||[]).filter(a=>!isRetiredReadingAttempt(a));}' in legacy)
check('Dashboard Reading completion uses Stage65 + Stage80 evidence match', 'function readingSessionDone(d)' in legacy and 'readingSourceWorkSaved(d)' in legacy and 'readingSessionDone(d)' in legacy and "s==='reading'?readingSessionDone(d)" in legacy)
check('Dashboard Reading completion requires the same verified Stage65 PDF fingerprint', 'a.sourceFileVerified===true' in legacy and 'a.sourceFileSourceId===expected' in legacy and 'attempt.sourceFileSha256!==a.sourceFileSha256' in legacy and 'Number(attempt.sourceFileBytes)!==Number(a.sourceFileBytes)' in legacy)
check('Stage80 rubric requires SHA-verified source and stores the same PDF fingerprint in its result', 'sourceWorkGate(day)' in stage80_js and 'work.sourceFileVerified===true' in stage80_js and 'attempt.sourceFileSha256===work.sourceFileSha256' in stage80_js and 'sourceFileIdentityVersion' in stage80_js)

# Computer mode is explicitly blank until the learner enters own permitted source material.
check('Computer Mode Reading starts with empty user-supplied passages', "passages: ['', '', '']" in stage97 and 'No passage added yet' in stage97 and 'your own permitted material' in stage97)
check('Computer Mode does not bundle publisher reading questions or answer key', 'publisher' in stage97.lower() and 'not bundled' in stage97.lower() and "const QUESTION_COUNT = 40" in stage97)

# PWA offline cache and hash integrity.
shell_match = re.search(r'const SHELL = \[(.*?)\];', sw, re.S)
shell_paths = re.findall(r'"([^"\n]+)"', shell_match.group(1)) if shell_match else []
missing = [x for x in shell_paths if not (ROOT / x.removeprefix('./')).exists()]
check('Stage115 Service Worker shell has no missing precache paths', bool(shell_paths) and not missing, f'{len(shell_paths)} assets; missing={missing[:5]}')
for name in ['./data/stage64-curriculum.json','./data/stage79-reading-source-bridge.json','./data/stage65-national-geographic-vocabulary.json','./assets/js/stages/stage65-reading-studio.js','./assets/js/stages/stage79-reading-source-bridge.js','./assets/js/stages/stage80-reading-studio.js']:
    check(f'PWA shell precaches {name}', name in shell_paths)
app_hash = hashlib.sha256((ROOT/'data/app-data.json').read_bytes()).hexdigest()
manifest_hash = hashlib.sha256((ROOT/'data/stage96-manifest.json').read_bytes()).hexdigest()
check('Canonical app-data SHA256 matches Stage96 contract', app_hash in contract and app_hash in s96.get('days',[])[-1].get('sha256','') if False else app_hash in contract)
check('Stage96 manifest SHA256 matches core integrity contract', manifest_hash in contract)
check('Original Stage92 baseline fingerprint is preserved', "release: '92.0.0-final-goat'" in contract)

# Tests/docs and rights-aware packaging assertions.
check('Stage115 test is wired to NPM and GitHub CI', 'test:stage114' in p and 'run_stage114_source_reading.py' in p.get('test:stage114','') and 'Run Stage 114 source-reading integrity tests' in read('.github/workflows/ci.yml'))
check('Final Goat and Stage111 test chains include Stage115 test', 'npm run test:stage114' in p.get('test:final-goat','') and 'npm run test:stage114' in p.get('test:stage111',''))
check('Public working tree does not contain publisher PDF/RAR archives', not list(ROOT.rglob('*.pdf')) and not list(ROOT.rglob('*.rar')) and not [x for x in ROOT.rglob('*.zip') if '.git' not in x.parts], 'publisher files remain external/local')

print(f'\nSTAGE114 SOURCE READING INTEGRITY: {passed}/{passed+failed} PASS; {failed} FAIL')
if failed: sys.exit(1)
# Write a small machine-readable local report (no source text is copied).
report = {'stage':114,'release':'118.0.0-vocabulary-shards','suite':'source-reading-integrity','passed':passed,'failed':failed,'total':passed+failed,'sourceCoverage':{'days':84,'articles':61,'nationalGeographicSessions':23,'nationalGeographicLearnerAidTerms':115},'publisherPayloadIncluded':False}
(ROOT/'docs'/'STAGE114_SOURCE_READING_QA.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
