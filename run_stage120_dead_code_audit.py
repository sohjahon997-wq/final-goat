#!/usr/bin/env python3
"""Conservative reference audit for historical stage scripts; never deletes files."""
from __future__ import annotations
import json
from pathlib import Path
ROOT = Path(__file__).resolve().parents[1]
STAGE_DIR = ROOT / 'assets' / 'js' / 'stages'
EXTS = {'.js', '.mjs', '.html', '.css', '.json', '.yml', '.yaml', '.toml', '.webmanifest'}
EXCLUDED_PARTS = {'tests', 'node_modules', '.git', '__pycache__'}
sources=[]
for path in ROOT.rglob('*'):
    if not path.is_file() or path.suffix.lower() not in EXTS or path == ROOT / 'STAGE120_DEAD_CODE_AUDIT.json':
        continue
    rel=path.relative_to(ROOT)
    if any(part in EXCLUDED_PARTS for part in rel.parts):
        continue
    # QA reports and learner-export fixtures are evidence, not runtime references.
    if rel.parts[0] == 'docs':
        continue
    if rel.parts[:2] == ('docs', 'archive'):
        continue
    try: text=path.read_text(encoding='utf-8',errors='ignore')
    except OSError: continue
    sources.append((rel.as_posix(),text))
rows=[]
for target in sorted(STAGE_DIR.glob('stage*.js')):
    rel=target.relative_to(ROOT).as_posix(); name=target.name
    refs=[]
    for source_name,text in sources:
        if source_name == rel: continue
        if name in text or rel in text:
            refs.append(source_name)
    status='referenced' if refs else 'candidate-unreferenced-needs-runtime-proof'
    rows.append({'path':rel,'status':status,'reference_count':len(refs),'references':refs[:30]})
report={
 'stage':120,
 'method':'Conservative literal-reference scan across runtime HTML/JS/CSS/JSON, Service Worker, workflows and project config; tests and docs/QA evidence excluded.',
 'deletion_policy':'No files are deleted from literal scan results alone. Candidates require dynamic import, route, storage migration, Service Worker and browser-runtime proof.',
 'stage_script_count':len(rows),
 'directly_referenced_count':sum(x['status']=='referenced' for x in rows),
 'candidate_unreferenced_count':sum(x['status']!='referenced' for x in rows),
 'items':rows
}
(ROOT/'STAGE120_DEAD_CODE_AUDIT.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print(f"Stage120 dead-code reference audit: {report['directly_referenced_count']}/{len(rows)} directly referenced; {report['candidate_unreferenced_count']} candidates held for dynamic verification; zero files deleted.")
