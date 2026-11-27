#!/usr/bin/env python3
"""Stage 115 Vocabulary Intelligence static integration and source-policy QA."""
from pathlib import Path
import json, re, sys
ROOT = Path(__file__).resolve().parents[1]
passed = failed = 0
checks = []

def read(rel): return (ROOT / rel).read_text(encoding='utf-8')
def load(rel): return json.loads(read(rel))
def check(name, ok, detail=''):
    global passed, failed
    checks.append({'name': name, 'status': 'PASS' if ok else 'FAIL', 'detail': detail})
    if ok:
        passed += 1
        print(f'PASS | {name}' + (f' | {detail}' if detail else ''))
    else:
        failed += 1
        print(f'FAIL | {name}' + (f' | {detail}' if detail else ''))

try:
    package = load('package.json')
    cfg = load('data/stage115-vocabulary-intelligence.json')
    s103 = load('data/stage103-acl-manifest.json')
    s88 = load('data/stage88-vocabulary-master.json')
    s92 = load('data/stage92-final-release.json')
    s91 = load('data/stage91-production-hardening.json')
    index = read('index.html')
    sw = read('sw.js')
    boot = read('assets/js/core/boot.js')
    stage115 = read('assets/js/stages/stage115-vocabulary-intelligence.js')
    stage107 = read('assets/js/stages/stage107-writing-revision.js')
    stage103js = read('assets/js/stages/stage103-acl-collocation.js')
    stage88js = read('assets/js/stages/stage88-vocabulary-master.js')
    css = read('assets/css/stage115-vocabulary-intelligence.css')
    workflow = read('.github/workflows/ci.yml')
except Exception as error:
    print(f'FATAL | Required file missing or invalid | {error}')
    sys.exit(2)

# Resource contracts and publisher-content boundaries.
awl = cfg.get('awl', {})
acl = cfg.get('acl', {})
collins = cfg.get('collins', {})
expected_subs = [60,60,60,60,60,60,60,60,60,30]
category_sum = sum(int(item.get('count', 0)) for item in acl.get('categories', []))
check('AWL source contract preserves the 570-family / ten-sublist structure', awl.get('expectedFamilies') == 570 and awl.get('sublistDistribution') == expected_subs, f"families={awl.get('expectedFamilies')}; distribution={awl.get('sublistDistribution')}")
check('AWL importer accepts only the existing structured formats and keeps the source-authentication limit explicit', set(awl.get('acceptedImportFormats', [])) == {'csv','txt','json'} and 'not-performed-by-shape-validation' == awl.get('sourceAuthentication') and 'function importAWL(file)' in stage107 and 'sourceAuthenticated: false' in stage107)
check('Pearson ACL manifest category counts reconcile to 2,469', acl.get('expectedEntries') == 2469 and category_sum == 2469 and len(acl.get('categories', [])) == 8 and s103.get('source', {}).get('expected_entries') == 2469, f'categories={len(acl.get("categories", []))}; sum={category_sum}')
check('ACL source parser enforces unique contiguous IDs and exact published category counts', 'function validateEntries(rows)' in stage103js and 'for(let id=1;id<=2469;id++)' in stage103js and 'item.source_count' in stage103js and "'adj-n','v-n','adv-adj','adv-vpp','n-n','v-adj','v-adv','adv-v'" in stage103js)
check('Collins integration remains a 20-unit topic/page/skill locator, not a copied textbook', collins.get('unitLocatorCount') == 20 and collins.get('publisherContentBundled') is False and 'unit_map' in s88.get('source_audit', {}).get('collins_vocabulary_for_ielts', {}))
check('No publisher AWL/ACL/Collins payload is configured for bundling', cfg.get('source_policy', {}).get('bundle_full_awl_source') is False and cfg.get('source_policy', {}).get('bundle_full_pearson_acl_source') is False and cfg.get('source_policy', {}).get('bundle_collins_book_content') is False and cfg.get('source_policy', {}).get('local_import_only') is True)

# Product functionality: source-aware learner practice, no invented lexicon.
check('Stage115 uses imported AWL rows and excludes ambiguous family-form answers', 'function awlRows()' in stage115 and 'function formOwners(rows' in stage115 and 'owners.get(norm(form))?.size === 1' in stage115 and 'IELTSBoostStage107WritingRevision' in stage115)
check('Recognition and application are separately recorded and use distinct cards on the single FSRS-6 scheduler', 'recognitionAttempts' in stage115 and 'applicationAttempts' in stage115 and 'function rateRecognition(rating)' in stage115 and 'function rateApplication(rating)' in stage115 and "const suffix = dimension === 'application' ? ':application' : '';" in stage115 and 'const id = `awl:${encodeURIComponent(familyKey(row))}${suffix}`' in stage115 and cfg.get('scheduler', {}).get('runtime') == 'stage89-fsrs6')
check('Application diagnostic flags are mechanically bounded and do not claim semantic/grammar scoring', 'applicationGateFailures' in stage115 and 'applicationNeedsPracticePreview' in stage115 and 'not an assessment of semantic accuracy' in stage115 and 'not-independent-semantic-or-grammar-assessment' in stage115)
check('Failed sentence attempts store gate metadata only, not rejected sentence text', 'function recordApplicationAttempt(row, outcome, reasonCode' in stage115 and 'current.lastApplicationOutcome = { outcome, reasonCode, wordCount, attemptedAt: now }' in stage115 and 'current.lastApplicationOutcome' in stage115)
check('Application sentences and source rows remain device-local; no source or essay upload path is added', cfg.get('privacy', {}).get('automaticUpload') is False and cfg.get('privacy', {}).get('essayOrSentenceUpload') is False and 'credentials: \'same-origin\'' in stage115 and not re.search(r"fetch\([^\n]*POST|method\s*:\s*['\"]POST", stage115, re.I))

# App wiring, offline cache, final gate and test integration.
check('Stage115 is registered after its dependencies and is required by Final GOAT release gate', "id:'stage115-vocabulary-intelligence'" in boot and "ARCH.assertDependencies('stage115-vocabulary-intelligence')" in boot and 'stage115-vocabulary-intelligence' in s92.get('required_modules', []))
check('Stage88 Vocabulary Master exposes the Stage115 launch route', 'data-s115-open' in stage88js and 'Stage 115 · Vocabulary Intelligence' in stage88js and 'stage115-vocabulary-intelligence.css' in index)
expected_shell = [
    './assets/css/stage115-vocabulary-intelligence.css',
    './assets/js/stages/stage115-vocabulary-intelligence.js',
    './data/stage115-vocabulary-intelligence.json'
]
shell_match = re.search(r'const SHELL = \[(.*?)\];', sw, re.S)
shell_paths = re.findall(r'"([^"\n]+)"', shell_match.group(1)) if shell_match else []
missing = [path for path in expected_shell if path not in shell_paths or not (ROOT / path.removeprefix('./')).is_file()]
check('Stage115 assets remain in the successor Stage116 Service Worker required shell', bool(shell_paths) and not missing and "const SHELL_CACHE = 'ielts-boost-final-goat-120-shell-v1'" in sw and "const RELEASE_VERSION = '120.0.0-lazy-mock-and-selective-recall'" in sw, f'shell paths={len(shell_paths)}; missing={missing}')
check('Stage91 production diagnostics point to the successor Stage119 shell without changing storage preservation policy', s91.get('service_worker', {}).get('shell_cache') == 'ielts-boost-final-goat-120-shell-v1' and s91.get('storage_policy', {}).get('preserve_existing_progress') is True and s91.get('storage_policy', {}).get('no_storage_reset_on_upgrade') is True)
check('npm and GitHub Actions run Stage115 unit, static and Chromium interaction tests', 'test:stage115' in package.get('scripts', {}) and 'browser_stage115_smoke.py' in package['scripts']['test:stage115'] and 'npm run test:stage115' in package.get('scripts', {}).get('test:final-goat', '') and 'Run Stage 115 Vocabulary Intelligence tests' in workflow and 'npm run test:stage115' in workflow)
check('Responsive modal and mobile layout rules exist', '#s115-overlay' in css and '@media(max-width:720px)' in css and 's115-weak-list' in css and 's115-evidence-quote' in css)

report = {
    'stage': 115,
    'release': cfg.get('release'),
    'suite': 'Vocabulary Intelligence static integration and source-policy QA',
    'passed': passed,
    'failed': failed,
    'total': passed + failed,
    'checks': checks,
    'claims': {
        'full_awl_source_bundled': False,
        'full_pearson_acl_source_bundled': False,
        'collins_book_text_bundled': False,
        'semantic_sentence_scoring': False,
        'android_real_device_verified': False,
        'offline_real_device_verified': False
    }
}
(ROOT / 'docs').mkdir(exist_ok=True)
(ROOT / 'docs' / 'STAGE115_STATIC_QA.json').write_text(json.dumps(report, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
print(f'\nSTAGE 115 STATIC QA: {passed}/{passed+failed} PASS; {failed} FAIL')
if failed:
    sys.exit(1)
