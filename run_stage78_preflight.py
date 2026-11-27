#!/usr/bin/env python3
"""Build-time release audit for IELTS Boost Stage 78."""
from __future__ import annotations
import hashlib, json, re, subprocess, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
EXPECTED = '78.0.0-curriculum-protected'
checks: list[tuple[str, bool, str]] = []

def add(name: str, ok: bool, detail: str = '') -> None:
    checks.append((name, bool(ok), detail))

def read(rel: str) -> str:
    return (ROOT / rel).read_text(encoding='utf-8')

contract_text = read('assets/js/core/contract.js')
sw_text = read('sw.js')
index_text = read('index.html')
rc_text = read('release-check.html')
manifest = json.loads(read('manifest.webmanifest'))

add('Root entry exists', (ROOT / 'index.html').is_file())
add('Release diagnostic exists', (ROOT / 'release-check.html').is_file())
add('Global release contract', f"release: '{EXPECTED}'" in contract_text)
add('Index title and status are Stage 78', 'IELTS Boost · Stage 78 · Protected Curriculum' in index_text and '78.0 yuklanmoqda' in index_text)
add('Manifest identity', manifest.get('name', '').endswith('Stage 78 Protected Curriculum') and manifest.get('short_name') == 'IELTS Boost')
add('Manifest project-relative scope', manifest.get('scope') == './' and manifest.get('start_url') == './' and manifest.get('id') == './')
add('Release-check branded Stage 78', 'Stage 78 Protected Curriculum Preflight' in rc_text and '78.0' in rc_text)
add('Service Worker version and cache namespace', f"const RELEASE_VERSION = '{EXPECTED}'" in sw_text and "ielts-boost-final-goat78-shell-v1" in sw_text)

m = re.search(r'const SHELL = (\[.*?\]);', sw_text, re.S)
shell = re.findall(r"'([^']+)'", m.group(1)) if m else []
missing = []
for item in shell:
    rel = item.removeprefix('./')
    if rel in ('', '.'):
        rel = 'index.html'
    target = (ROOT / rel).resolve()
    if ROOT.resolve() not in target.parents and target != ROOT.resolve():
        missing.append(item + ' (path traversal)')
    elif not target.is_file():
        missing.append(item)
add('Service Worker precache list parses', len(shell) >= 65, f'{len(shell)} paths')
add('Every Service Worker precache resource exists', not missing, '; '.join(missing[:8]))

workflow_path = ROOT / '.github/workflows/deploy.yml'
workflow = workflow_path.read_text(encoding='utf-8') if workflow_path.is_file() else ''
workflow_ok = all(x in workflow for x in (
    'actions/checkout@v7', 'actions/configure-pages@v6',
    'actions/upload-pages-artifact@v5', 'actions/deploy-pages@v5',
    'tests/run_stage78_preflight.py', 'pages: write', 'id-token: write'))
add('GitHub Pages deployment workflow', workflow_ok)

# Immutable data digests: storage/state schema intentionally stays unchanged.
contract_match = re.search(r"dataSha256: '([a-f0-9]{64})'", contract_text)
app_hash = hashlib.sha256((ROOT / 'data/app-data.json').read_bytes()).hexdigest()
add('Canonical app-data SHA-256', bool(contract_match and contract_match.group(1) == app_hash))
vocab_match = re.search(r"vocabularySha256: '([a-f0-9]{64})'", contract_text)
vocab_hash = hashlib.sha256((ROOT / 'data/vocabulary-index.json').read_bytes()).hexdigest()
add('19K vocabulary SHA-256', bool(vocab_match and vocab_match.group(1) == vocab_hash))

# Required stages and audio count.
required = [
    'assets/js/stages/stage59-scoring-engine.js',
    'assets/js/stages/stage60-listening-hub.js',
    'assets/js/stages/stage65-reading-studio.js',
    'assets/js/stages/stage66-speaking-studio.js',
    'assets/js/stages/stage69-resource-intelligence.js',
    'assets/js/stages/stage70-reading-intelligence.js',
    'assets/js/stages/stage71-listening-intelligence.js',
    'assets/js/stages/stage72-speaking-intelligence.js',
    'assets/js/stages/stage73-writing-task1.js',
    'assets/js/stages/stage74-writing-task2.js',
    'assets/js/stages/stage75-unified-focus.js',
]
add('All preserved learning modules exist', all((ROOT / p).is_file() for p in required))
audio = sorted((ROOT / 'audio').glob('listening-day-*.mp3'))
add('84 listening tracks present', len(audio) == 84, f'{len(audio)}/84')
add('Listening tracks are non-empty', len(audio) == 84 and all(p.stat().st_size > 1024 for p in audio))

# Rights/release hygiene.
pdfs = list(ROOT.rglob('*.pdf')) + list(ROOT.rglob('*.PDF'))
add('No publisher PDFs bundled', not pdfs, f'{len(pdfs)} PDF files')
images = [p for p in ROOT.rglob('*') if p.is_file() and p.suffix.lower() in {'.jpg', '.jpeg'}]
add('No page screenshots bundled', not images, f'{len(images)} JPEG image files')
tmp_files = [p for p in ROOT.rglob('*') if p.is_file() and (p.name.endswith('.tmp') or p.name.endswith('.log'))]
add('No temp/log files', not tmp_files, ', '.join(str(p.relative_to(ROOT)) for p in tmp_files[:5]))

# Validate all JSON files in the shipped project.
json_files = list(ROOT.rglob('*.json'))
invalid_json = []
for file in json_files:
    try:
        json.loads(file.read_text(encoding='utf-8'))
    except Exception as exc:
        invalid_json.append(f'{file.relative_to(ROOT)}: {exc}')
add('All JSON data and reports parse', not invalid_json, '; '.join(invalid_json[:3]))

# Syntax-check every shipped JavaScript source with the installed Node runtime.
js_files = sorted((ROOT / 'assets/js').rglob('*.js'))
syntax_errors = []
for file in js_files:
    result = subprocess.run(['node', '--check', str(file)], capture_output=True, text=True)
    if result.returncode:
        syntax_errors.append(f'{file.relative_to(ROOT)}: {result.stderr.strip()[:250]}')
add('All JavaScript files pass node --check', not syntax_errors, f'{len(js_files)} files; ' + '; '.join(syntax_errors[:2]))


# Stage 77/78 additive curriculum guard and route overlay.
route = json.loads(read('data/stage78-learning-route.json'))
app = json.loads(read('data/app-data.json'))
canonical = json.loads(read('data/stage64-curriculum.json'))
add('Stage 77 integrity guard source and boot wiring',
    (ROOT/'assets/js/stages/stage77-integrity-guard.js').is_file() and
    'stage77-integrity-guard.js' in read('assets/js/core/boot.js') and
    'stateMigration:\'none\'' in read('assets/js/stages/stage77-integrity-guard.js'))
add('Stage 78 route asset and offline shell wiring',
    all((ROOT/p).is_file() for p in ['assets/js/stages/stage78-curriculum-route.js','assets/css/stage78-curriculum.css','data/stage78-learning-route.json']) and
    all(p in sw_text for p in ['./assets/js/stages/stage77-integrity-guard.js','./assets/js/stages/stage78-curriculum-route.js','./assets/css/stage78-curriculum.css','./data/stage78-learning-route.json']))
add('Stage 78 84 day order and four-skill focus',
    len(route.get('days',[])) == 84 and all(d.get('day') == i+1 and d.get('week') == i//7+1 and all(k in d.get('focus',{}) for k in ['reading','writing','speaking','listening']) for i,d in enumerate(route.get('days',[]))))
add('Stage 78 article/NG locators remain aligned with canonical source map',
    len([d for d in route['days'] if d['reading_source']['kind']=='article']) == 61 and
    len([d for d in route['days'] if d['reading_source']['kind']=='magazine-pages']) == 23 and
    all(route['days'][i]['reading_source']['article_id'] == canonical['days'][i]['reading']['article_id'] for i in range(61)) and
    all(route['days'][i]['reading_source'].get('pdf_pages') == canonical['days'][i]['reading'].get('pdf_pages') for i in range(61,84)))
add('Stage 78 three phases and five milestones',
    len(route.get('phase_model',[])) == 3 and [p['weeks'] for p in route['phase_model']] == [[1,2,3,4],[5,6,7,8],[9,10,11,12]] and
    [x['week'] for x in route.get('checkpoints',[])] == [1,4,8,10,12])
add('Stage 78 weekly rotation preserved',
    [x['weekday'] for x in route.get('weekly_pattern',[])] == ['Dushanba','Seshanba','Chorshanba','Payshanba','Juma','Shanba','Yakshanba'] and
    route['weekly_pattern'] == canonical['weekly_pattern'])
add('Stage 78 overlay does not rewrite canonical plan data',
    app['stage64Curriculum'] == canonical and len(app['plan']['days']) == 84 and len(app['core']['days']) == 84)
add('Stage 77/78 leaves app-data and vocabulary fingerprints unchanged',
    hashlib.sha256((ROOT/'data/app-data.json').read_bytes()).hexdigest() == re.search(r"dataSha256: '([a-f0-9]{64})'", contract_text).group(1) and
    hashlib.sha256((ROOT/'data/vocabulary-index.json').read_bytes()).hexdigest() == re.search(r"vocabularySha256: '([a-f0-9]{64})'", contract_text).group(1))
add('Stage 78 release-check acknowledges new modules',
    'stage78-learning-route.json' in read('assets/js/release-check.js') and '78.0.0-curriculum-protected' in read('assets/js/release-check.js'))

failed = [x for x in checks if not x[1]]
for name, ok, detail in checks:
    print(f"{'PASS' if ok else 'FAIL'} | {name}" + (f' | {detail}' if detail else ''))
print(f'\nSUMMARY {len(checks)-len(failed)}/{len(checks)} PASS; {len(failed)} FAIL')
report = {
    'release': EXPECTED,
    'suite': 'Stage 78 build-time production preflight',
    'passed': len(checks)-len(failed),
    'failed': len(failed),
    'total': len(checks),
    'checks': [{'name': n, 'pass': ok, 'detail': d} for n, ok, d in checks],
}
(ROOT / 'docs/STAGE78_BUILD_PREFLIGHT.json').write_text(json.dumps(report, ensure_ascii=False, indent=2)+'\n', encoding='utf-8')
sys.exit(1 if failed else 0)
