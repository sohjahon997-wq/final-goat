#!/usr/bin/env python3
"""Stage 116 integration, responsiveness, accessibility and dependency QA."""
from pathlib import Path
import json, re, sys
ROOT = Path(__file__).resolve().parents[1]
passed = failed = 0
rows = []

def read(path): return (ROOT / path).read_text(encoding='utf-8')
def load(path): return json.loads(read(path))
def check(name, ok, detail=''):
    global passed, failed
    rows.append({'name': name, 'status': 'PASS' if ok else 'FAIL', 'detail': detail})
    if ok:
        passed += 1; print('PASS | ' + name + (f' | {detail}' if detail else ''))
    else:
        failed += 1; print('FAIL | ' + name + (f' | {detail}' if detail else ''))

try:
    package = load('package.json')
    config = load('data/stage116-platform-optimization.json')
    audio = load('data/listening-voice-manifest.json')
    index = read('index.html')
    sw = read('sw.js')
    boot = read('assets/js/core/boot.js')
    core = read('assets/js/compat/legacy-core.js')
    storage = read('assets/js/stages/stage95-storage.js')
    css = read('assets/css/stage116-accessibility-ux.css')
    stage = read('assets/js/stages/stage116-platform-optimization.js')
    workflow = read('.github/workflows/ci.yml')
except Exception as exc:
    print(f'FATAL | Required artifact missing or invalid | {exc}')
    sys.exit(2)

# Release identity and installation graph.
check('Stage116 package, HTML and manifest release identities agree',
      package.get('version') == '120.0.0' and '116.0.0-platform-optimization' in index and 'Stage 116' in index and load('manifest.webmanifest').get('name', '').endswith('Stage 116'))
check('Stage99 Speaking recorder is registered and marked ready before dependent Stage108/110 modules', "id:'stage99-speaking-mock'" in boot and "ARCH.setModuleStatus('stage99-speaking-mock', 'ready')" in boot and "dependencies:['stage84-speaking-studio','stage99-speaking-mock']" in boot)
check('Stage116 module is registered after Stage115 and initialized before the final release gate',
      "id:'stage116-platform-optimization'" in boot and boot.index("id:'stage116-platform-optimization'") > boot.index("id:'stage115-vocabulary-intelligence'") and "ARCH.assertDependencies('stage116-platform-optimization')" in boot and boot.index("ARCH.setModuleStatus('stage116-platform-optimization', 'ready')") < boot.index("ARCH.assertDependencies('stage91-production-hardening')"))

# Dependency graph: every referenced dependency exists, graph is acyclic.
module_block = re.search(r'const MODULES = \[(.*?)\n  \];', boot, re.S)
modules = {}
if module_block:
    for line in module_block.group(1).splitlines():
        m = re.search(r"\{id:'([^']+)', version:'([^']+)', description:'[^']*', dependencies:\[([^\]]*)\]\}", line.strip())
        if m:
            modules[m.group(1)] = re.findall(r"'([^']+)'", m.group(3))
missing_deps = [(node, dep) for node, deps in modules.items() for dep in deps if dep not in modules]
visiting, visited, cycle = set(), set(), False
def visit(node):
    global cycle
    if node in visiting: cycle=True; return
    if node in visited: return
    visiting.add(node)
    for dep in modules.get(node, []): visit(dep)
    visiting.remove(node); visited.add(node)
for node in modules: visit(node)
check('Module dependency graph has no missing edges or cycles', bool(modules) and not missing_deps and not cycle and 'stage99-speaking-mock' in modules, f'{len(modules)} registered modules; missing edges={len(missing_deps)}; cycle={cycle}')
check('Stage116 runtime policy matches the data manifest and storage safety rules',
      config.get('stage') == 116 and config.get('version') == '116.0.0-platform-optimization' and config['performance']['serviceWorkerShellConcurrency'] == 6 and config['performance']['bundledAudio']['tracks'] == 84 and config['performance']['bundledAudio']['bytes'] == 75563778 and config['storage']['lastResort'] == 'memory-only-session' and 'stage116' in stage)

# PWA shell correctness: core files are cached, large payloads remain lazy.
shell_match = re.search(r'const SHELL = \[(.*?)\];', sw, re.S)
shell_paths = re.findall(r'"([^"\n]+)"', shell_match.group(1)) if shell_match else []
missing_shell = [p for p in shell_paths if not ((ROOT / p.removeprefix('./')).is_file() or (p == './' and (ROOT / 'index.html').is_file()))]
check('Service Worker shell contains all listed assets and no missing local path', bool(shell_paths) and not missing_shell, f'{len(shell_paths)} shell paths; missing={len(missing_shell)}')
check('Service Worker has bounded concurrency and Stage120 cache/release IDs', 'async function warmGroup(cache, paths, concurrency = 6)' in sw and 'const SHELL_CACHE = \'ielts-boost-final-goat-120-shell-v1\'' in sw and 'const RELEASE_VERSION = \'120.0.0-lazy-mock-and-selective-recall\'' in sw and 'Stage 120 offline shell incomplete' in sw)
check('Audio and 9MB vocabulary index are not in the eager shell', './data/vocabulary-index.json' not in shell_paths and not any(re.fullmatch(r'\./audio/.*\.mp3', p) for p in shell_paths))

# Audio inventory is computed against real assets rather than a guessed label.
days = audio.get('days', [])
actual_bytes = sum((ROOT / row['audio_asset'].removeprefix('./')).stat().st_size for row in days if (ROOT / row['audio_asset'].removeprefix('./')).is_file())
file_count = sum(1 for row in days if (ROOT / row['audio_asset'].removeprefix('./')).is_file())
expected_bytes = sum(int(row.get('file_size_bytes', 0)) for row in days)
check('All 84 listening assets exist and actual byte sizes reconcile with the manifest', len(days) == 84 and file_count == 84 and actual_bytes == expected_bytes == config['performance']['bundledAudio']['bytes'], f'{file_count}/84 tracks; {actual_bytes:,} bytes; {actual_bytes/1048576:.1f} MiB')
check('Student offline guide reports the measured audio size, not the stale 55 MB label', '72.1 MiB / 75.6 MB' in core and '~55 MB' not in core)

# Accessibility semantics and responsive contract.
check('Main and mobile navigation expose distinct Uzbek labels and current-page semantics', 'aria-label="Asosiy navigatsiya"' in index and 'aria-label="Mobil navigatsiya"' in index and 'aria-current="page"' in core)
check('Hub selector buttons use pressed-state semantics rather than incomplete tab ARIA', 'role="group" aria-label="${group} bo‘limlari"' in core and 'aria-pressed="${active===id?' in core and 'role="tablist"' not in core and 'role="tab"' not in core)
check('Keyboard focus, reduced motion, touch target, safe-area and mobile overflow rules exist', ':focus-visible' in css and 'prefers-reduced-motion: reduce' in css and 'min-height: 42px' in css and 'env(safe-area-inset-bottom)' in css and 'overflow-x: hidden' in css)
check('Responsive CSS is actually loaded by the app entrypoint and cached offline', 'stage116-accessibility-ux.css' in index and './assets/css/stage116-accessibility-ux.css' in shell_paths)

# Adaptive route and storage reliability.
check('Dashboard primary action launches the evidence-based recommended skill directly', 'BUGUNGI SHAXSIY TAVSIYA' in core and 'data-s32-open-skill="${r.skill}"' in core and 'Tavsiya etilgan mashqni boshlash' in core)
check('Storage has an explicit memory-only last resort and does not claim durability', "mode = nativeStorage ? 'localstorage-fallback' : 'memory-only'" in storage and "if (mode === 'memory-only') return true" in storage and 'sessionOnly: mode === \'memory-only\'' in storage and 'tab sessiyasida' in storage)
check('Memory-only storage disables misleading export/restore actions and explains data-loss risk', "status.sessionOnly ? 'disabled'" in storage and 'Recovery export mavjud emas' in storage and 'tab yopilsa yo‘qolishi mumkin' in storage)
check('LocalStorage fallback can export its actual records and does not serialize a failed delete as the string null', "mode === 'localstorage-fallback' || mode === 'degraded-local-shadow'" in storage and 'storageMode: mode' in storage and 'if (deleted)' in storage and 'O‘chirish doimiy saqlanmadi' in storage and 'shadowRemoved' in storage and 'localStorage’dan yozuvni o‘chirish ham muvaffaqiyatsiz' in storage)
check('No unsupported feature deletion was performed; cleanup policy protects the compatibility core', config['cleanupPolicy']['deleteOnlyAfterDependencyAudit'] is True and config['cleanupPolicy']['legacyCoreRetained'].startswith('contains compatibility routing'))

# Test/CI wiring.
check('Stage116 QA scripts are wired into npm and GitHub Actions', 'test:stage116' in package.get('scripts', {}) and 'run_stage116_storage_fallback.js' in package['scripts']['test:stage116'] and 'run_stage116_service_worker.js' in package['scripts']['test:stage116'] and 'run_stage116_static_qa.py' in package['scripts']['test:stage116'] and 'npm run test:stage116' in workflow)

report = {
  'stage': 116,
  'version': config.get('version'),
  'suite': 'Platform Optimization static integration, dependency, UX, storage and offline-shell QA',
  'passed': passed, 'failed': failed, 'total': passed + failed,
  'checks': rows,
  'real_device_acceptance': {'android_chrome': 'NOT_RUN', 'pwa_offline_on_device': 'NOT_RUN', 'browser_full_app_launch': 'BLOCKED_BY_LOCAL_ENVIRONMENT'},
  'cleanup': {'deleted_files': [], 'reason': 'No obsolete candidate was proven unused across static and dynamic dependencies; no feature was removed.'}
}
(ROOT / 'docs').mkdir(exist_ok=True)
(ROOT / 'docs' / 'STAGE116_STATIC_QA.json').write_text(json.dumps(report, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
print(f'\nSTAGE 116 STATIC QA: {passed}/{passed+failed} PASS; {failed} FAIL')
if failed: sys.exit(1)
