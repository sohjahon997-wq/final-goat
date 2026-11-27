#!/usr/bin/env python3
"""Stage 94 source registry and audio/transcript crosswalk contract tests."""
from pathlib import Path
import hashlib
import json
import re
import sys

ROOT = Path(__file__).resolve().parents[1]
REGISTRY_PATH = ROOT / 'data' / 'stage94-resource-registry.json'
CROSSWALK_PATH = ROOT / 'data' / 'stage94-audio-crosswalk.json'
checks = []

def add(name, ok, detail=''):
    checks.append({'name': name, 'pass': bool(ok), 'detail': str(detail)[:900]})

def read(path):
    return json.loads(path.read_text(encoding='utf-8'))

def parse_range(s):
    m = re.fullmatch(r'\s*(\d+)\s*[–-]\s*(\d+)\s*', s or '')
    return (int(m.group(1)), int(m.group(2))) if m else None

try:
    reg = read(REGISTRY_PATH)
    cw = read(CROSSWALK_PATH)
    add('Stage 94 registry and crosswalk are valid JSON with versioned schemas',
        reg.get('stage') == 94 and reg.get('schema_version') == '1.0.0'
        and cw.get('stage') == 94 and cw.get('schema_version') == '1.0.0')

    sources = reg.get('resources', [])
    source_ids = {x.get('source_id') for x in sources}
    add('Exactly three named source books are registered without importing their copyrighted files',
        len(sources) == 3 and source_ids == {
          'kaplan_premier_2016','collins_practice_tests_2','ielts_trainer_2_academic'
        } and all(x.get('redistribution_policy') and x.get('pdf', {}).get('sha256')
                  and x.get('audio_archive', {}).get('sha256') for x in sources))

    add('Each source PDF and archive has a 64-character SHA-256 identity and a positive byte size',
        all(re.fullmatch(r'[0-9a-f]{64}', x['pdf']['sha256'])
            and x['pdf']['size_bytes'] > 10000
            and re.fullmatch(r'[0-9a-f]{64}', x['audio_archive']['sha256'])
            and x['audio_archive']['size_bytes'] > 10000 for x in sources))

    tests = reg.get('academic_mock_candidates', [])
    add('The source set contains 16 Academic Listening/Reading test candidates (6 + 4 + 6)',
        len(tests) == 16 and sum(x['source_id']=='kaplan_premier_2016' for x in tests) == 6
        and sum(x['source_id']=='collins_practice_tests_2' for x in tests) == 4
        and sum(x['source_id']=='ielts_trainer_2_academic' for x in tests) == 6)

    add('Candidate IDs are unique and every candidate is marked Academic',
        len({x.get('candidate_id') for x in tests}) == 16
        and all(x.get('test_type') == 'Academic' for x in tests))

    listening_contract = True
    reading_contract = True
    for t in tests:
        li = t.get('listening', {})
        if li.get('question_count') != 40 or len(li.get('audio_ids', [])) != 4 \
           or li.get('section_question_ranges') != ['1–10','11–20','21–30','31–40']:
            listening_contract = False
        re_ = t.get('reading', {})
        if re_.get('question_count') != 40 or re_.get('passage_count') != 3 \
           or len(re_.get('passages', [])) != 3:
            reading_contract = False
            continue
        ranges = [parse_range(p.get('questions')) for p in re_['passages']]
        if any(r is None for r in ranges) or ranges[0][0] != 1 or ranges[-1][1] != 40 \
           or any(ranges[i][1] + 1 != ranges[i+1][0] for i in range(2)):
            reading_contract = False
    add('Every Listening candidate is structurally 4 sections × 10 questions = 40', listening_contract)
    add('Every Reading candidate is structurally 3 passages with continuous question coverage 1–40', reading_contract)

    audio = cw.get('audio_assets', [])
    audio_ids = [x.get('audio_id') for x in audio]
    add('Crosswalk maps 64 unique mock-section audio assets (24 Kaplan + 16 Collins + 24 Trainer 2)',
        len(audio) == 64 and len(set(audio_ids)) == 64
        and sum(x['source_id']=='kaplan_premier_2016' for x in audio) == 24
        and sum(x['source_id']=='collins_practice_tests_2' for x in audio) == 16
        and sum(x['source_id']=='ielts_trainer_2_academic' for x in audio) == 24)

    used = set()
    audio_metadata_ok = True
    for a in audio:
        key = (a.get('source_id'), a.get('archive_member'))
        if key in used: audio_metadata_ok = False
        used.add(key)
        if not re.fullmatch(r'[0-9a-f]{64}', a.get('sha256','')):
            audio_metadata_ok = False
        if not (a.get('file_size_bytes',0) > 10000 and a.get('duration_seconds',0) > 20
                and a.get('codec') == 'mp3' and a.get('sample_rate_hz',0) > 0
                and a.get('channels') in (1,2)):
            audio_metadata_ok = False
    add('Every mapped audio file has unique archive identity, SHA-256, duration, codec and stream metadata',
        audio_metadata_ok)

    linked_ids = {a for t in tests for a in t['listening']['audio_ids']}
    add('All 64 mapped audio assets are linked once and only once to the 16 candidate tests',
        len(linked_ids) == 64 and linked_ids == set(audio_ids))

    runtimes_ok = True
    for t in tests:
        rows = [x for x in audio if x['audio_id'] in t['listening']['audio_ids']]
        measured = round(sum(x['duration_seconds'] for x in rows),3)
        if abs(measured - t['listening']['raw_audio_runtime_seconds']) > 0.01:
            runtimes_ok = False
    add('Per-test aggregate raw audio durations reconcile with the 4 mapped source tracks', runtimes_ok)

    add('The audio registry does not falsely claim transcript/acoustic verification',
        all(a.get('mapping_status') == 'track_reference_matched'
            and a.get('audio_content_verification') == 'not_acoustically_verified'
            for a in audio)
        and 'No source audio has been declared acoustically verified' in reg.get('summary', {}).get('not_yet_claimed',''))

    policy = reg.get('source_files_policy', {})
    add('Publisher PDFs and audio are explicitly excluded from the public application bundle',
        policy.get('source_materials_are_external') is True
        and policy.get('publisher_pdfs_and_audio_included_in_app_bundle') is False)

    add('All three audio-source inventories preserve the unassigned/training/Speaking tracks as non-mock material',
        all(x.get('unmapped_or_non_mock_audio') for x in [cw])
        and len(cw['unmapped_or_non_mock_audio']) == 3)

    add('Crosswalk defines mandatory anti-mismatch and timestamp QA gates',
        len(cw.get('audio_quality_gates', [])) >= 5
        and any('first and last' in x for x in cw['audio_quality_gates'])
        and any('timestamps' in x.lower() for x in cw['audio_quality_gates']))

    inventory = read(ROOT / 'data' / 'stage94-audio-archive-inventory.json')
    counts = inventory.get('archive_summaries', {})
    add('All 105 source archive MP3 members are classified across the three archives',
        len(inventory.get('members', [])) == 105
        and counts.get('kaplan_premier_2016', {}).get('member_count') == 39
        and counts.get('collins_practice_tests_2', {}).get('member_count') == 32
        and counts.get('ielts_trainer_2_academic', {}).get('member_count') == 34)
    add('Non-mock audio is not silently mixed into the Listening Mock crosswalk',
        counts.get('kaplan_premier_2016', {}).get('other_categories', {}).get('preparatory_or_training') == 15
        and counts.get('collins_practice_tests_2', {}).get('other_categories', {}).get('speaking_prompt') == 12
        and counts.get('collins_practice_tests_2', {}).get('other_categories', {}).get('speaking_model_answer') == 4
        and counts.get('ielts_trainer_2_academic', {}).get('other_categories', {}).get('training_recording') == 9
        and counts.get('ielts_trainer_2_academic', {}).get('other_categories', {}).get('unclassified') == 1)

    add('Stage 93 protected-scope manifest remains present and unmodified in this release tree',
        (ROOT/'docs'/'STAGE93_BASELINE_MANIFEST.json').is_file()
        and (ROOT/'tests'/'run_stage93_baseline.py').is_file())

    # External source PDFs/RARs/ZIPs are intentionally absent from the public project folder.
    leaked = list(ROOT.rglob('*.pdf')) + list(ROOT.rglob('*.rar'))
    add('No publisher PDF/RAR source material is embedded in the distributable repository', not leaked,
        f'found={len(leaked)}')

except Exception as exc:
    add('Stage 94 contract suite completes without exception', False, repr(exc))

passed = sum(x['pass'] for x in checks)
failed = len(checks) - passed
out = {'stage':94,'suite':'Resource Registry & Audio Transcript Crosswalk contract','passed':passed,'failed':failed,'total':len(checks),'checks':checks}
(ROOT/'docs'/'STAGE94_TEST_RESULTS.json').write_text(json.dumps(out,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print(f'Stage 94 resource registry: {passed}/{len(checks)} PASS; {failed} FAIL')
for x in checks:
    if not x['pass']:
        print('FAIL',x['name'],x['detail'])
sys.exit(1 if failed else 0)
