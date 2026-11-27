#!/usr/bin/env python3
"""Parse every packaged JavaScript file with Node's syntax checker."""
from pathlib import Path
import subprocess,json,sys
ROOT=Path(__file__).resolve().parents[1]
files=sorted((ROOT).rglob('*.js'))
results=[]
for p in files:
    if any(part.startswith('.') for part in p.relative_to(ROOT).parts): continue
    r=subprocess.run(['node','--check',str(p)],capture_output=True,text=True)
    results.append({'file':str(p.relative_to(ROOT)),'pass':r.returncode==0,'stderr':(r.stderr or '')[:1200]})
passed=sum(x['pass'] for x in results); failed=len(results)-passed
out={'release':'65.0.0-reading-intelligence-studio','suite':'all packaged JavaScript syntax','passed':passed,'failed':failed,'total':len(results),'results':results}
(ROOT/'docs'/'STAGE65_NODE_SYNTAX.json').write_text(json.dumps(out,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print(f"Stage 65 JS syntax: {passed}/{len(results)} PASS; {failed} FAIL")
for x in results:
    if not x['pass']: print('FAIL',x['file'],x['stderr'])
sys.exit(1 if failed else 0)
