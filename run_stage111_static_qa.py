#!/usr/bin/env python3
"""Stage 111 static release-gate checks for the Final GOAT package."""
from pathlib import Path
import json
import sys

ROOT = Path(__file__).resolve().parents[1]
checks = []


def read(path):
    return (ROOT / path).read_text(encoding='utf-8')


def check(name, ok, detail=''):
    checks.append((name, bool(ok), str(detail)))
    print(('PASS' if ok else 'FAIL') + ' · ' + name + (f' — {detail}' if detail else ''), flush=True)


pkg = json.loads(read('package.json'))
manifest = json.loads(read('manifest.webmanifest'))
release_data = json.loads(read('data/stage92-final-release.json'))
manager = read('assets/js/modules/backup-manager.js')
boot = read('assets/js/core/boot.js')
index = read('index.html')
sw = read('sw.js')
ci = read('.github/workflows/ci.yml')
deploy = read('.github/workflows/deploy.yml')
playwright_test = read('tests/browser_stage111_acceptance.py')
requirements = read('requirements-ci.txt')

check('NPM package has final-goat Stage120 extension identity',
      pkg.get('name') == 'ielts-boost-final-goat' and pkg.get('version') == '120.0.0' and pkg.get('engines', {}).get('node') == '>=24.0.0',
      f"{pkg.get('name')}@{pkg.get('version')}; node={pkg.get('engines', {}).get('node')}")
check('HTML entrypoint identifies the canonical Stage116 app release',
      'name="app-release" content="116.0.0-platform-optimization"' in index and
      '<title>IELTS Boost · Final GOAT · Stage 116</title>' in index,
      'index.html is the repository-root entrypoint')
check('PWA manifest uses relative GitHub Pages scope and Final GOAT identity',
      manifest.get('name') == 'IELTS Boost · Final GOAT · Stage 116' and
      manifest.get('start_url') == './' and manifest.get('scope') == './',
      f"start_url={manifest.get('start_url')}; scope={manifest.get('scope')}")
check('Service Worker release, shell namespace and final-goat assets are aligned',
      "const RELEASE_VERSION = '120.0.0-lazy-mock-and-selective-recall'" in sw and
      "const SHELL_CACHE = 'ielts-boost-final-goat-120-shell-v1'" in sw and
      './assets/js/modules/backup-manager.js' in sw and
      './assets/js/stages/stage110-weekly-mentor-review.js' in sw,
      'Stage120 Service Worker cache retains Stage113 Writing and Stage112 audio modules')
check('Boot contract accepts Backup Manager schema 3',
      'global.IELTSBoostBackup.schemaVersion !== 3' in boot and
      'global.IELTSBoostBackup.schemaVersion !== 2' not in boot and
      'const VERSION = 3' in manager,
      'prevents schema-3 backup manager from being rejected during app boot')
check('Backup/restore covers all four IndexedDB audio stores and progress namespaces',
      all(x in manager for x in ["main: {name:'IELTSBoostMedia'", "studio: {name:'IELTSBoostPlanA_Audio_v1'", "speaking: {name:'ielts-boost-speaking-clips-v1'", "stage99: {name:'ielts-boost-stage99-speaking-mock-audio-v1'", 'buildSnapshot', 'decodeAndValidate', 'importFile', 'exportAll', 'rollback']),
      'schema 3, validation-before-write, backup export and rollback paths are present')
check('Stage111 acceptance harness exercises backup, restore and offline cold-start with Stage116 app and Stage120 worker identities',
      all(x in playwright_test for x in ['exportAll()', 'importFile(', 'Corrupt backup payload', 'Offline PWA cold-start', 'set_offline(True)', 'stage111-stage99-audio']),
      'native IndexedDB and CacheStorage/Service Worker are tested using synthetic data')
check('CI workflow runs checksum, full regressions and Stage112 browser acceptance',
      ('sha256sum -c SHA256SUMS.txt' in ci or 'sha256sum --check SHA256SUMS.txt' in ci) and
      'python tests/run_stage111_static_qa.py' in ci and
      'python tests/browser_stage111_acceptance.py' in ci and
      'tests/merge_final_goat_ci_reports.py' in ci,
      'the workflow gates the full release before merge')
check('CI installs an isolated Playwright Chromium runtime',
      'playwright install --with-deps chromium' in ci and 'requirements-ci.txt' in ci,
      'browser tests no longer depend on a preinstalled system Chromium')
check('Deploy workflow waits for successful CI and deploys the exact verified commit',
      'workflow_run:' in deploy and
      'github.event.workflow_run.conclusion == \'success\'' in deploy and
      'github.event.workflow_run.head_sha' in deploy and
      'actions/deploy-pages@v5' in deploy,
      'GitHub Pages is deployed only after CI succeeds on the same commit')
check('Stage92 compatibility contract and final-goat repository slug remain intact',
      release_data.get('release') == '92.0.0-final-goat' and release_data.get('repository_slug') == 'final-goat',
      'compatibility contract deliberately remains Stage92')
check('Pinned CI browser dependency is declared',
      'playwright==1.65.2' in requirements,
      requirements.strip())
check('Stage111 and complete Final GOAT run scripts are included in package scripts',
      'test:stage111' in pkg.get('scripts', {}) and 'test:final-goat' in pkg.get('scripts', {}) and
      'tests/run_stage104_ts_fsrs_v6.mjs' in pkg.get('scripts', {}).get('test:final-goat', ''),
      ', '.join(k for k in pkg.get('scripts', {}) if 'stage111' in k or 'final-goat' in k))

failed = [x for x in checks if not x[1]]
report = {
    'release': '120.0.0-lazy-mock-and-selective-recall',
    'repository': 'final-goat',
    'suite': 'Stage111 static release gate (Stage116 app + Stage120 Service Worker identities)',
    'passed': len(checks) - len(failed),
    'failed': len(failed),
    'total': len(checks),
    'checks': [{'name': n, 'pass': p, 'detail': d} for n, p, d in checks],
}
(ROOT / 'docs').mkdir(exist_ok=True)
(ROOT / 'docs' / 'STAGE111_STATIC_QA.json').write_text(json.dumps(report, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
print(f"\nSTAGE 111 STATIC RELEASE QA: {report['passed']}/{report['total']} PASS; {report['failed']} FAIL")
sys.exit(1 if failed else 0)
