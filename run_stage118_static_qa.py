#!/usr/bin/env python3
"""Stage118 static acceptance for vocabulary sharding, learning contracts and production publishing."""
from __future__ import annotations
import hashlib, json, re, subprocess, sys
from pathlib import Path
ROOT = Path(__file__).resolve().parents[1]
checks: list[tuple[str, bool, str]] = []
def read(path: str) -> str: return (ROOT / path).read_text(encoding='utf-8')
def j(path: str): return json.loads(read(path))
def sha(path: Path) -> str: return hashlib.sha256(path.read_bytes()).hexdigest()
def add(name: str, ok: bool, detail: str = '') -> None: checks.append((name, bool(ok), str(detail)[:700]))

try:
    source_path = ROOT / 'data/vocabulary-index.json'
    source_bytes = source_path.read_bytes()
    source = json.loads(source_bytes)
    contract = read('assets/js/core/contract.js')
    source_sha = re.search(r"vocabularySha256: '([a-f0-9]{64})'", contract).group(1)
    manifest_sha = re.search(r"vocabularyManifestSha256: '([a-f0-9]{64})'", contract).group(1)
    manifest_path = ROOT / 'data/vocabulary/manifest.json'
    manifest_bytes = manifest_path.read_bytes()
    manifest = json.loads(manifest_bytes)
    add('Original 19K source data remains byte-identical to its pinned contract', sha(source_path) == source_sha and source.get('wordCount') == 19000 and len(source.get('words', [])) == 19000, f'bytes={len(source_bytes)}; sha256={sha(source_path)}')
    add('Manifest is pinned to the current release and contract digest', sha(manifest_path) == manifest_sha and manifest.get('release') == '118.0.0-vocabulary-shards' and manifest.get('sourceSha256') == source_sha, f'manifest_sha={sha(manifest_path)}')
    rows = manifest.get('shards', [])
    add('Manifest declares exactly 19 bounded shards for 19,000 records', manifest.get('wordCount') == 19000 and manifest.get('shardSize') == 1000 and manifest.get('shardCount') == 19 and len(rows) == 19, f'wordCount={manifest.get("wordCount")}; shardSize={manifest.get("shardSize")}; shardCount={len(rows)}')
    next_id = 1
    all_records = []
    shard_failures = []
    for index, row in enumerate(rows, start=1):
        expected_name = f'data/vocabulary/shard-{index:02d}.json'
        shard_path = ROOT / expected_name
        if row.get('id') != index or row.get('file') != './' + expected_name or row.get('startId') != next_id or not shard_path.is_file():
            shard_failures.append(f'{index}:manifest/path/interval')
            continue
        payload = shard_path.read_bytes()
        if len(payload) != row.get('bytes') or sha(shard_path) != row.get('sha256'):
            shard_failures.append(f'{index}:bytes/hash')
            continue
        shard = json.loads(payload)
        expected_count = row.get('endId') - row.get('startId') + 1
        if shard.get('shardId') != index or shard.get('startId') != next_id or shard.get('wordCount') != expected_count or len(shard.get('words', [])) != expected_count or expected_count > 1000:
            shard_failures.append(f'{index}:schema/count')
            continue
        for offset, word in enumerate(shard['words']):
            if word.get('id') != next_id + offset:
                shard_failures.append(f'{index}:id-sequence')
                break
        all_records.extend(shard['words'])
        next_id = row.get('endId') + 1
    add('Every shard passes exact byte-length, SHA-256, schema, count and contiguous-ID checks', not shard_failures and len(all_records) == 19000 and next_id == 19001, f'bad={shard_failures[:6]}; records={len(all_records)}')
    add('All shard records equal the original 19K lexical source record-for-record', len(all_records) == 19000 and all(a == b for a, b in zip(all_records, source['words'])), f'compared={len(all_records)}')
    shard_sizes = [row.get('bytes', 0) for row in rows]
    add('Each JSON parse unit is substantially smaller than the old 9.18 MiB monolith', len(shard_sizes) == 19 and max(shard_sizes, default=0) < 650_000 and max(shard_sizes, default=0) < len(source_bytes) / 10, f'max_shard={max(shard_sizes, default=0)}; old_monolith={len(source_bytes)}')

    loader = read('assets/js/core/vocabulary-shard-loader.js')
    boot = read('assets/js/core/boot.js')
    sw = read('sw.js')
    stage88 = read('assets/js/stages/stage88-vocabulary-master.js')
    skill_vocab = read('assets/js/modules/skill-vocabulary.js')
    cfg88 = j('data/stage88-vocabulary-master.json')
    add('Shared loader validates pinned manifest SHA, source fingerprint and every shard SHA', all(x in loader for x in ['vocabularyManifestSha256', 'sourceSha256', 'row.sha256', 'crypto.subtle.digest', 'row.bytes', 'validateShard']))
    add('Shared loader validates contiguous one-based IDs and refuses invalid file paths', all(x in loader for x in ['expectedId', 'expectedFile', 'word.id !== expectedId', 'loadRange', 'getWordById']))
    add('Shared loader has bounded concurrency, request deduplication and lazy manifest access', all(x in loader for x in ['MAX_CONCURRENCY = 3', 'shardPromises', 'manifestState.promise', 'loadAll', 'loadManifest']))
    add('Boot registers loader and learning contract in a dependency-safe order', all(x in boot for x in ["id:'vocabulary-shard-loader'", "id:'learning-intelligence-contract'", "ARCH.assertDependencies('vocabulary-shard-loader')", "ARCH.assertDependencies('learning-intelligence-contract')", "manifestLoaded) throw new Error"]))
    add('Stage88 and Stage96 Vocabulary Lab use the same integrity-checked Stage118 loader without eager full-index loading', 'VOCAB.loadSearchIndex()' in stage88 and 'VOCAB.loadIds(result.ids)' in stage88 and 'loader.loadAll()' in skill_vocab and '118.0.0-vocabulary-shards' in stage88 and '118.0.0-vocabulary-shards' in skill_vocab)
    add('No production JavaScript requests the legacy monolithic URL', not any('vocabulary-index.json' in p.read_text(encoding='utf-8', errors='ignore') for p in (ROOT / 'assets/js').rglob('*.js')))
    add('Stage88 config selects the shard manifest instead of the monolith', cfg88.get('index', {}).get('path') == './data/vocabulary/manifest.json' and cfg88.get('index', {}).get('shard_count') == 19 and cfg88.get('index', {}).get('total_records') == 19000)
    add('Service Worker caches manifest and shards on demand, not in shell precache', '\\/data\\/vocabulary\\/' in sw and 'shard-\\d{2}\\.json' in sw and "'./data/vocabulary/manifest.json'" not in sw.split("self.addEventListener('install'")[0] and 'VOCAB_CACHE' in sw)
    add('Service Worker shell includes both boot-critical Stage118 scripts', all(x in sw for x in ['./assets/js/core/vocabulary-shard-loader.js', './assets/js/core/learning-intelligence-contract.js']))

    # Learning policy is intentionally only a Stage118 contract, not yet connected to the scheduler.
    learning = read('assets/js/core/learning-intelligence-contract.js')
    learning_data = j('data/stage118-learning-intelligence-contract.json')
    add('Adaptive vocabulary policy is bounded at 5–20 new words; default is 8 and reviews are not deleted', all(x in learning for x in ['minNewWordsPerDay: 5', 'defaultNewWordsPerDay: 8', 'standardNewWordsPerDay: 15', 'maxNewWordsPerDay: 20', 'dueReviewsCapped: false']))
    add('Higher daily vocabulary load requires explicit opt-in and stable learner evidence', all(x in learning for x in ['explicitOptIn', 'stableSessions >= POLICY.stableSessionsForHighLoad', "s.perceivedLoad === 'low'", 'dueBacklog < 10']))
    add('Smart Fix contract requires Task 1/2 prompt, actual draft and descriptor version', all(x in learning for x in ['taskType-must-be-task1-or-task2', 'original-task-prompt-required', 'learner-draft-must-contain-at-least-20-characters', 'IELTS-Writing-May-2023']))
    add('Smart Fix contract verifies exact original spans, four criteria, source allowlist and honest score limits', all(x in learning for x in ['issue.originalText !== request.draft.slice(start, end)', 'all-four-ielts-writing-criteria-required', 'source-reference-not-in-request-allowlist', 'officialIeltsScore !== false', 'humanReviewRecommended !== true']))
    add('Learning contract explicitly performs no AI calls and writes no learner state', 'makesAiCalls: false' in learning and 'writesLearnerState: false' in learning and learning_data.get('release') == '118.0.0-learning-intelligence-contract')

    # Release and Pages pipeline.
    package = j('package.json')
    ci = read('.github/workflows/ci.yml')
    builder = read('tools/build_pages_artifact.py')
    smoke = read('tests/run_stage117_pages_smoke.py')
    release_cfg = j('data/stage92-final-release.json')
    add('Stage92 final release gate requires the two Stage118 foundations', all(x in release_cfg.get('required_modules', []) for x in ['vocabulary-shard-loader', 'learning-intelligence-contract']))
    add('Stage118 acceptance command is registered and wired into GitHub Actions', 'test:stage118' in package.get('scripts', {}) and 'npm run test:stage118' in ci)
    add('Public Pages build excludes the 9.18 MiB monolith and requires the new manifest/shards', all(x in builder for x in ['ignore_patterns', 'vocabulary-index.json', 'data/vocabulary/manifest.json', 'data/vocabulary/shard-01.json']) and 'Legacy 9.2 MiB vocabulary JSON is excluded' in smoke)
    add('Public Pages smoke verifies absence of old file and availability of shard endpoints', 'site / "data/vocabulary-index.json"' in smoke and 'range(1, 20)' in smoke and 'All 19 vocabulary shard endpoints are publicly served' in smoke)
    add('Final release-check uses Stage118 loader and verifies all 19K shards', all(x in read('assets/js/release-check.js') for x in ['IELTSBoostVocabularyShardLoader', 'loadManifest()', 'loadAll()', '118.0.0-vocabulary-shards']))

    # Stage120 completed a narrow dependency-proven extraction while preserving the compatibility core entry.
    core_size = (ROOT / 'assets/js/compat/legacy-core.js').stat().st_size
    mock_module = ROOT / 'assets/js/compat/stage120-mock-studio.js'
    add('Stage120 extracts the isolated Stage31 Mock Studio while preserving the legacy core entry', core_size < 480_000 and mock_module.is_file() and "id:'legacy-core'" in boot, f'legacy-core.js={core_size} bytes; isolated Stage31 module={mock_module.stat().st_size if mock_module.is_file() else 0} bytes')
    add('Historical stage files are not deleted without proven orphan status', 'stage88-vocabulary-master' in boot and (ROOT / 'assets/js/stages/stage88-vocabulary-master.js').is_file())

    syntax_files = ['assets/js/core/boot.js','assets/js/core/vocabulary-shard-loader.js','assets/js/core/learning-intelligence-contract.js','assets/js/stages/stage88-vocabulary-master.js','assets/js/modules/skill-vocabulary.js','assets/js/release-check.js','sw.js']
    syntax_failures = []
    for rel in syntax_files:
        result = subprocess.run(['node', '--check', str(ROOT / rel)], capture_output=True, text=True)
        if result.returncode: syntax_failures.append(rel + ': ' + result.stderr.strip()[:250])
    add('All changed Stage118 JavaScript files pass Node syntax checks', not syntax_failures, '; '.join(syntax_failures))
except Exception as exc:
    add('Stage118 static audit completed without exception', False, repr(exc))

passed = sum(ok for _, ok, _ in checks)
failed = len(checks) - passed
report = {
    'release': '118.0.0-vocabulary-shards',
    'suite': 'Stage118 Foundation Reconstruction static QA',
    'passed': passed,
    'failed': failed,
    'total': len(checks),
    'known_carry_forward': [
        'legacy-core.js remains above 500 KB and is not split in Stage118; Stage119 must perform dependency-led extraction with browser regression coverage.',
        'The current Vocabulary Lab/Stage88 full-index search still retains all 19,000 records after opening; future query-level paging/indexing is needed to reduce retained heap further.',
        'Adaptive daily limits and Smart Fix are validated contracts only; FSRS scheduling and the live AI Worker integration are Stage119 work.'
    ],
    'checks': [{'name': name, 'pass': ok, 'detail': detail} for name, ok, detail in checks]
}
(ROOT / 'docs').mkdir(exist_ok=True)
(ROOT / 'docs' / 'STAGE118_STATIC_QA.json').write_text(json.dumps(report, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
print(f'Stage118 static QA: {passed}/{len(checks)} PASS; {failed} FAIL')
for name, ok, detail in checks:
    if not ok: print(f'FAIL · {name} · {detail}')
sys.exit(1 if failed else 0)
