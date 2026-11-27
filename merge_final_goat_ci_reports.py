#!/usr/bin/env python3
"""Verify and merge the ten adjacent Final GOAT regression CI batches; active release is Stage116."""
from pathlib import Path
import json, sys
ROOT = Path(__file__).resolve().parents[1]
RANGES = [(1, 22), (23, 43), (44, 64), (65, 70), (71, 74), (75, 78), (79, 81), (82, 85), (86, 88), (89, 90)]
results = []
for start, end in RANGES:
    path = ROOT / 'docs' / f'FINAL_GOAT_CI_REPORT_{start:02d}_{end:02d}.json'
    if not path.is_file():
        print(f'Missing CI batch report: {path}', file=sys.stderr); sys.exit(1)
    report = json.loads(path.read_text(encoding='utf-8'))
    expected = list(range(start, end + 1))
    actual = [item.get('index') for item in report.get('results', [])]
    if report.get('command_range') != [start, end] or actual != expected:
        print(f'Invalid or incomplete CI batch {start}..{end}: indexes={actual}', file=sys.stderr); sys.exit(1)
    if report.get('failed') != 0 or report.get('passed') != len(expected) or any(x.get('returncode') != 0 for x in report.get('results', [])):
        print(f'CI batch {start}..{end} contains failures', file=sys.stderr); sys.exit(1)
    results.extend(report['results'])
if [x.get('index') for x in results] != list(range(1, 91)) or any(x.get('returncode') != 0 for x in results):
    print('Combined CI report is not 90/90 PASS', file=sys.stderr); sys.exit(1)
out = {
    'release': '118.0.0-vocabulary-shards',
    'compatibility_release': '92.0.0-final-goat',
    'repository': 'final-goat',
    'suite': 'Final GOAT full regression and production gate',
    'commands_total': 90, 'commands_run': 90, 'passed': 90, 'failed': 0,
    'verified_in_batches': [list(x) for x in RANGES],
    'results': results,
    'note': 'All 90 command groups passed in ten adjacent CI batches (1–22, 23–43, 44–64, 65–70, 71–74, 75–78, 79–81, 82–85, 86–88, 89–90); no command group was skipped.'
}
(ROOT / 'docs' / 'FINAL_GOAT_CI_REPORT.json').write_text(json.dumps(out, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
print('Final GOAT combined CI: 90/90 PASS (1–22, 23–43, 44–64, 65–70, 71–74, 75–78, 79–81, 82–85, 86–88, 89–90)')
