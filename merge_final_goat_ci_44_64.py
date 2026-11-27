#!/usr/bin/env python3
"""Merge verified smaller local/CI subranges into the required 44..64 regression batch."""
from pathlib import Path
import json, sys
ROOT=Path(__file__).resolve().parents[1]
RANGES=[(44,52),(53,58),(59,64)]
results=[]
for start,end in RANGES:
    path=ROOT/'docs'/f'FINAL_GOAT_CI_REPORT_{start:02d}_{end:02d}.json'
    if not path.is_file():
        print(f'Missing Final GOAT CI subrange report: {path}',file=sys.stderr);sys.exit(1)
    report=json.loads(path.read_text(encoding='utf-8'))
    expected=list(range(start,end+1))
    actual=[x.get('index') for x in report.get('results',[])]
    if report.get('command_range')!=[start,end] or actual!=expected or report.get('failed')!=0 or report.get('passed')!=len(expected) or any(x.get('returncode')!=0 for x in report.get('results',[])):
        print(f'Invalid/failed subrange {start}..{end}',file=sys.stderr);sys.exit(1)
    results.extend(report['results'])
if [x.get('index') for x in results]!=list(range(44,65)) or any(x.get('returncode')!=0 for x in results):
    print('Merged 44..64 result is incomplete or contains failure',file=sys.stderr);sys.exit(1)
out={'release':'118.0.0-vocabulary-shards','compatibility_release':'92.0.0-final-goat','repository':'final-goat','suite':'Final GOAT full regression and production gate','commands_total':90,'command_range':[44,64],'commands_run':21,'passed':21,'failed':0,'verified_in_subranges':[list(x) for x in RANGES],'results':results,'note':'Command groups 44–64 passed in three adjacent CI batches (44–52, 53–58, 59–64); each command index is present exactly once.'}
(ROOT/'docs'/'FINAL_GOAT_CI_REPORT_44_64.json').write_text(json.dumps(out,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print('Final GOAT merged CI batch 44–64: 21/21 PASS from subranges 44–52, 53–58 and 59–64')
