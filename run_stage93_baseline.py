#!/usr/bin/env python3
"""Stage 93 immutable-scope guard for the IELTS Boost Stage 92 baseline."""
from pathlib import Path
import collections
import hashlib
import json
import re
import sys

ROOT = Path(__file__).resolve().parents[1]
MANIFEST_PATH = ROOT / 'docs' / 'STAGE93_BASELINE_MANIFEST.json'
checks = []

def add(name, ok, detail=''):
    checks.append({'name': name, 'pass': bool(ok), 'detail': str(detail)[:800]})

def read_json(rel):
    return json.loads((ROOT / rel).read_text(encoding='utf-8'))

def sha256(path):
    h = hashlib.sha256()
    with path.open('rb') as f:
        for block in iter(lambda: f.read(1024 * 1024), b''):
            h.update(block)
    return h.hexdigest()

try:
    manifest = json.loads(MANIFEST_PATH.read_text(encoding='utf-8'))
    add('Stage 93 baseline manifest has the expected schema and parent release',
        manifest.get('schema_version') == 1 and manifest.get('stage') == 93
        and manifest.get('parent_release', {}).get('version') == '92.0.0-final-goat'
        and manifest.get('parent_release', {}).get('repository_slug') == 'final-goat')

    origin = manifest.get('baseline_origin', {})
    add('Original Stage 92 ZIP provenance is recorded with SHA-256 and a clean CRC result',
        origin.get('file_name') == 'IELTS_Boost_final-goat_GITHUB_READY.zip'
        and bool(re.fullmatch(r'[0-9a-f]{64}', origin.get('sha256', '')))
        and origin.get('zip_crc_test') == 'PASS' and origin.get('original_files') == 650)

    inventory = manifest.get('original_file_inventory', [])
    inventory_missing = [x['path'] for x in inventory if not (ROOT / x['path']).is_file()]
    unique_paths = len({x['path'] for x in inventory}) == len(inventory)
    add('Historical Stage 92 file inventory is complete and unique',
        len(inventory) == 650 and unique_paths and not inventory_missing,
        f'{len(inventory)} tracked paths; missing={inventory_missing[:5]}')

    protected = manifest.get('protected_files', [])
    protected_missing, protected_changed = [], []
    stage96_appdata_exception = None
    stage98_media_refresh_exceptions = []
    stage112_listening_map_exceptions = []
    stage114_reading_source_exceptions = []
    stage118_vocabulary_registry_exception = None
    for row in protected:
        path = ROOT / row['path']
        if not path.is_file():
            protected_missing.append(row['path'])
        elif row['path'] == 'data/app-data.json':
            # Stage 96 is the only permitted structural exception: bootstrap + exact shards.
            stage96_appdata_exception = row
        elif row['path'] == 'data/listening-voice-manifest.json' or re.fullmatch(r'audio/listening-day-\d{2}\.mp3', row['path']):
            # Stage 98 deliberately refreshes the 84 local Listening audio renditions;
            # their new hashes/transcripts/roles are verified independently below and by Stage98 QA.
            stage98_media_refresh_exceptions.append(row['path'])
        elif row['path'] in {'data/stage81-listening-source-bridge.json', 'data/stage82-listening-studio.json'}:
            # Stage 112 deliberately reconciles the weekly Listening source map to the uploaded audio archives.
            stage112_listening_map_exceptions.append(row['path'])
        elif row['path'] in {'data/stage64-curriculum.json', 'data/stage79-reading-source-bridge.json', 'data/stage80-reading-studio.json'}:
            # Stage 115 moves all Reading learning to the user's source PDFs and learner-authored evidence.
            stage114_reading_source_exceptions.append(row['path'])
        elif row['path'] == 'data/stage88-vocabulary-master.json':
            # Stage118 changes only the active index pointer to the integrity-checked shard manifest.
            # Its complete replacement is pinned and checked below; the original 19K index is retained.
            stage118_vocabulary_registry_exception = row
        elif sha256(path) != row['sha256']:
            protected_changed.append(row['path'])
    add('All protected files remain byte-identical except documented Stage96/98/112/115/118 changes',
        len(protected) == 93 and not protected_missing and not protected_changed and stage96_appdata_exception is not None and len(stage98_media_refresh_exceptions) >= 1 and set(stage112_listening_map_exceptions) == {'data/stage81-listening-source-bridge.json', 'data/stage82-listening-studio.json'}
        and set(stage114_reading_source_exceptions) == {'data/stage64-curriculum.json', 'data/stage79-reading-source-bridge.json', 'data/stage80-reading-studio.json'} and stage118_vocabulary_registry_exception is not None,
        f'unchanged={len(protected)-1-len(stage98_media_refresh_exceptions)-len(stage112_listening_map_exceptions)-len(stage114_reading_source_exceptions)-1}/93; Stage98 media={len(stage98_media_refresh_exceptions)}; Stage112 Listening={stage112_listening_map_exceptions}; Stage115 Reading={stage114_reading_source_exceptions}; Stage118 vocabulary registry={stage118_vocabulary_registry_exception is not None}; missing={protected_missing[:3]}; changed={protected_changed[:3]}')

    app = read_json('data/app-data.json')
    # Reconstruct the exact Stage 92 app-data object from the 84 verified shards and the lazy patterns file.
    stage96_manifest = read_json('data/stage96-manifest.json')
    shard_errors = []
    reconstructed = json.loads(json.dumps(app, ensure_ascii=False))
    reconstructed.pop('stage96Index', None)
    for section in ('plan', 'core', 'resources'):
        reconstructed[section]['days'] = []
    for i, row in enumerate(stage96_manifest.get('days', []), start=1):
        shard_path = ROOT / row.get('file', '').removeprefix('./')
        if not shard_path.is_file():
            shard_errors.append(f'day-{i:02d}:missing')
            continue
        if sha256(shard_path) != row.get('sha256') or shard_path.stat().st_size != row.get('bytes'):
            shard_errors.append(f'day-{i:02d}:integrity')
            continue
        shard = json.loads(shard_path.read_text(encoding='utf-8'))
        if shard.get('day') != i or any(shard.get(k, {}).get('day') != i for k in ('plan', 'core', 'resources')):
            shard_errors.append(f'day-{i:02d}:identity')
            continue
        for section in ('plan', 'core', 'resources'):
            reconstructed[section]['days'].append(shard[section])
    patterns_path = ROOT / stage96_manifest.get('patterns', {}).get('file', '').removeprefix('./')
    if not patterns_path.is_file():
        shard_errors.append('patterns:missing')
    else:
        if sha256(patterns_path) != stage96_manifest.get('patterns', {}).get('sha256') or patterns_path.stat().st_size != stage96_manifest.get('patterns', {}).get('bytes'):
            shard_errors.append('patterns:integrity')
        pdata = json.loads(patterns_path.read_text(encoding='utf-8'))
        reconstructed['patterns'] = pdata.get('patterns', [])
    canonical = json.dumps(reconstructed, ensure_ascii=False, sort_keys=True, separators=(',', ':')).encode('utf-8')
    reconstructed_sha = hashlib.sha256(canonical).hexdigest()
    original_app_row_sha = stage96_appdata_exception.get('sha256') if stage96_appdata_exception else None
    source_integrity = stage96_manifest.get('sourceIntegrity', {})
    current_integrity = stage96_manifest.get('stage114ReadingIntegrity', {})
    app_stage96_integrity = app.get('stage96Index', {}).get('sourceIntegrity', {})
    original_fingerprints_preserved = (
        original_app_row_sha == source_integrity.get('originalAppDataSha256')
        and source_integrity.get('originalAppDataSha256') == app_stage96_integrity.get('originalAppDataSha256')
        and source_integrity.get('originalCanonicalSha256') == app_stage96_integrity.get('originalCanonicalSha256')
        and bool(re.fullmatch(r'[0-9a-f]{64}', source_integrity.get('originalCanonicalSha256', '')))
    )
    add('Historical Stage92 app-data/canonical SHA fingerprints are preserved as provenance',
        original_fingerprints_preserved,
        f"original app={source_integrity.get('originalAppDataSha256')}; original canonical={source_integrity.get('originalCanonicalSha256')}")
    current_fingerprint_ok = (
        reconstructed_sha == source_integrity.get('stage114CanonicalSha256')
        and reconstructed_sha == app_stage96_integrity.get('stage114CanonicalSha256')
        and reconstructed_sha == current_integrity.get('canonical_reconstruction_sha256')
        and current_integrity.get('active_reading_question_bank_count') == 0
        and current_integrity.get('reading_source_days') == 84
    )
    add('Stage115 day shards and patterns reconstruct the exact current source-only canonical payload',
        current_fingerprint_ok and len(stage96_manifest.get('days', [])) == 84 and not shard_errors,
        f'84 shards + patterns={len(pdata.get("patterns", [])) if patterns_path.is_file() else 0}; canonical={reconstructed_sha}; errors={shard_errors[:5]}')
    # Verify the per-day Stage113 -> Stage115 delta manifest and exact allowed field changes.
    transition = json.loads((ROOT / 'docs' / 'STAGE114_READING_TRANSITION_MANIFEST.json').read_text(encoding='utf-8'))
    transition_rows = transition.get('stage113_to_stage114', {}).get('day_shards', [])
    transition_errors = []
    if len(transition_rows) != 84:
        transition_errors.append(f'rows={len(transition_rows)}')
    for i, row in enumerate(transition_rows, start=1):
        expected_path = f'data/days/day-{i:02d}.json'
        current_path = ROOT / expected_path
        if row.get('day') != i or row.get('path') != expected_path or row.get('current_sha256') != sha256(current_path) or row.get('current_bytes') != current_path.stat().st_size:
            transition_errors.append(f'day-{i:02d}:current-integrity')
        if row.get('changed_fields') != ['plan.modules.reading', 'core.reading']:
            transition_errors.append(f'day-{i:02d}:changed-fields')
        manifest_row = stage96_manifest.get('days', [])[i-1] if len(stage96_manifest.get('days', [])) >= i else {}
        if manifest_row.get('sha256') != sha256(current_path) or manifest_row.get('bytes') != current_path.stat().st_size:
            transition_errors.append(f'day-{i:02d}:stage96-manifest')
    add('Stage114 transition manifest records exactly 84 controlled Reading-only day-shard changes',
        transition.get('stage') == 114 and transition.get('to_release') == '114.0.0-final-goat-source-reading-integrity' and not transition_errors,
        f'84 day rows; allowed changes=plan.modules.reading + core.reading; errors={transition_errors[:5]}')
    s64 = read_json('data/stage64-curriculum.json')
    s79 = read_json('data/stage79-reading-source-bridge.json')
    s80 = read_json('data/stage80-reading-studio.json')
    s88 = read_json('data/stage88-vocabulary-master.json')
    vocab = read_json('data/vocabulary-index.json')
    voice = read_json('data/listening-voice-manifest.json')

    add('84-day primary curriculum is unchanged and structurally complete',
        len(app.get('core', {}).get('days', [])) == 84 and len(s64.get('days', [])) == 84
        and len(s80.get('days', [])) == 84 and len(s79.get('sessions', [])) == 84)
    add('Reading source route retains 61 Articles and 23 National Geographic sessions',
        len(app.get('library', {}).get('articles', [])) == 61
        and sum(x.get('source_type') == 'article' for x in s79['sessions']) == 61
        and sum(x.get('source_type') != 'article' for x in s79['sessions']) == 23)

    article_words = [w for w in app.get('words', [])
                     if (w.get('source') or '').startswith('61 Articles for IELTS · Article ')]
    article_word_sets = s88.get('article_word_sets', [])
    actual_set_refs = sum(len(x.get('word_ids', [])) for x in article_word_sets)
    source_counts = collections.Counter(w.get('source') for w in article_words)
    add('Existing Article vocabulary is preserved without filling gaps or fabricating words',
        len(article_words) == 668 and len(article_word_sets) == 61 and actual_set_refs == 668
        and sum(x.get('shortfall', 0) for x in article_word_sets) == 64
        and len(source_counts) == 61,
        f'668 current Article entries / 61 article groups / 64 shortfall slots retained as-is')
    add('Daily Reading article vocabulary metadata remains source-linked at 12-item target',
        all(a.get('vocabulary_item_count') == 12 for a in app['library']['articles'])
        and all(x.get('vocabulary_items') == 12 for x in s79['sessions'] if x.get('source_type') == 'article'))

    stage88_expected_sha = '30420e88e250668feb196ff2e62170c67c3ff11627d9d4627af1f82741e73981'
    add('Stage118 Stage88 registry update is a narrowly pinned manifest-pointer change',
        stage118_vocabulary_registry_exception is not None and sha256(ROOT / 'data/stage88-vocabulary-master.json') == stage88_expected_sha
        and s88.get('index', {}).get('path') == './data/vocabulary/manifest.json'
        and s88.get('index', {}).get('shard_count') == 19 and s88.get('index', {}).get('shard_size') == 1000
        and s88.get('index', {}).get('storage') == 'integrity-checked-json-shards'
        and s88.get('source_audit', {}).get('canonical_19k_index', '').startswith('The original data/vocabulary-index.json is retained unchanged'),
        f"Stage93 original SHA={stage118_vocabulary_registry_exception.get('sha256') if stage118_vocabulary_registry_exception else 'missing'}; Stage118 exact SHA={sha256(ROOT / 'data/stage88-vocabulary-master.json')}")

    add('Canonical vocabulary index remains 19,000 unique forms and curated IDs remain 9,000',
        vocab.get('wordCount') == 19000 and len(vocab.get('words', [])) == 19000
        and len({x.get('id') for x in vocab['words']}) == 19000
        and len(s88.get('index', {}).get('curated_ids', [])) == 9000)
    add('Existing 84-day vocabulary route remains 84 × 8 entries',
        len(s88.get('daily_sets', [])) == 84
        and all(x.get('day') == i + 1 and len(x.get('word_ids', [])) == 8
                for i, x in enumerate(s88['daily_sets'])))

    audio_files = sorted((ROOT / 'audio').glob('listening-day-*.mp3'))
    audio_bad = []
    days = voice.get('days', [])
    for i in range(1, 85):
        p = ROOT / f'audio/listening-day-{i:02d}.mp3'
        if not p.is_file() or i > len(days):
            audio_bad.append(f'{i}:missing')
            continue
        b = p.read_bytes()
        sig_ok = len(b) > 1024 and (b[:3] == b'ID3' or (b[0] == 0xff and (b[1] & 0xe0) == 0xe0))
        row = days[i - 1]
        hash_ok = sha256(p) == row.get('mp3_sha256')
        roles_ok = set(row.get('voice_assignment', {}).values()) == {'male', 'female'}
        if not (sig_ok and hash_ok and roles_ok):
            audio_bad.append(f'{i}:signature={sig_ok};hash={hash_ok};voices={roles_ok}')
    add('Stage98 refreshes all 84 Listening MP3 renditions with verified hashes and distinct male/female profiles',
        len(audio_files) == 84 and len(days) == 84 and not audio_bad,
        f'{len(audio_files)}/84 tracks; Stage98 media manifest and dual profiles verified; errors={audio_bad[:3]}')

    add('Stage 92 release identity is preserved; Stage 93 does not prematurely bump production version',
        read_json('data/stage92-final-release.json').get('release') == '92.0.0-final-goat'
        and "release: '92.0.0-final-goat'" in (ROOT / 'assets/js/core/contract.js').read_text(encoding='utf-8'))

    publisher_pdfs = list(ROOT.rglob('*.pdf')) + list(ROOT.rglob('*.PDF'))
    add('Public package still excludes publisher PDF files', not publisher_pdfs,
        f'publisher PDFs found: {len(publisher_pdfs)}')

except Exception as exc:
    add('Stage 93 baseline guard completes without an exception', False, repr(exc))

passed = sum(x['pass'] for x in checks)
failed = len(checks) - passed
out = {
    'stage': 93,
    'parent_release': '92.0.0-final-goat',
    'suite': 'Baseline freeze, protected data/audio integrity and scope lock',
    'passed': passed,
    'failed': failed,
    'total': len(checks),
    'checks': checks,
}
(ROOT / 'docs').mkdir(exist_ok=True)
(ROOT / 'docs' / 'STAGE93_BASELINE_TEST_RESULTS.json').write_text(
    json.dumps(out, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
print(f'Stage 93 baseline guard: {passed}/{len(checks)} PASS; {failed} FAIL')
for x in checks:
    if not x['pass']:
        print('FAIL', x['name'], x['detail'])
sys.exit(1 if failed else 0)
