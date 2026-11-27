#!/usr/bin/env python3
"""Stage 68: run Node syntax validation for every packaged JavaScript file."""
from pathlib import Path
import subprocess, json, sys
ROOT = Path(__file__).resolve().parents[1]
files = sorted(ROOT.rglob('*.js'))
results = []
for path in files:
    relative = path.relative_to(ROOT)
    if any(part.startswith('.') for part in relative.parts):
        continue
    proc = subprocess.run(['node', '--check', str(path)], capture_output=True, text=True)
    results.append({'file': str(relative), 'status': 'PASS' if proc.returncode == 0 else 'FAIL', 'stderr': (proc.stderr or '')[:1200]})
passed = sum(row['status'] == 'PASS' for row in results)
failed = len(results) - passed
report = {
    'release': '68.0.0-academic-writing-task2-masterclass',
    'suite': 'Node --check for all project JavaScript sources and test scripts',
    'passed': passed, 'failed': failed, 'total': len(results), 'results': results
}
(ROOT / 'docs' / 'STAGE68_NODE_SYNTAX.json').write_text(json.dumps(report, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
print(f"Stage 68 JS syntax: {passed}/{len(results)} PASS; {failed} FAIL")
for row in results:
    if row['status'] == 'FAIL': print('FAIL', row['file'], row['stderr'])
sys.exit(1 if failed else 0)
