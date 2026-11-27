#!/usr/bin/env python3
"""HTTP smoke test for Stage71 assets and all bundled audio at /final-goat/ base."""
from pathlib import Path
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from urllib.request import urlopen, Request
from threading import Thread
import json, sys
ROOT=Path(__file__).resolve().parents[1]
class Handler(SimpleHTTPRequestHandler):
    def __init__(self,*args,**kwargs): super().__init__(*args,directory=str(ROOT),**kwargs)
    def translate_path(self,path):
        path=path.split('?',1)[0].split('#',1)[0]
        if path.startswith('/final-goat/'): path=path[len('/final-goat'):]
        elif path=='/final-goat': path='/'
        return super().translate_path(path)
    def log_message(self,*args): pass
server=ThreadingHTTPServer(('127.0.0.1',0),Handler)
thread=Thread(target=server.serve_forever,daemon=True);thread.start()
base=f'http://127.0.0.1:{server.server_port}/final-goat/'
checks=[]
def check(label,path,expected=None):
    try:
        with urlopen(Request(base+path,headers={'Cache-Control':'no-cache'}),timeout=10) as response:
            body=response.read()
            ok=response.status==200 and (expected is None or expected.encode() in body)
            checks.append({'name':label,'status':'PASS' if ok else 'FAIL','http':response.status,'bytes':len(body),'content_type':response.headers.get('Content-Type')})
    except Exception as exc:
        checks.append({'name':label,'status':'FAIL','error':str(exc)})
try:
    fixed=[
      ('Main entry','index.html','Stage 78 · Protected Curriculum'),('Manifest','manifest.webmanifest','Stage 78 Protected Curriculum'),
      ('Service worker','sw.js','ielts-boost-final-goat78-shell-v1'),('Release preflight HTML','release-check.html','Stage 78 Protected Curriculum Preflight'),
      ('Release preflight JS','assets/js/release-check.js','Stage 96 bootstrap payload stays below 1.5 MB'),
      ('Contract','assets/js/core/contract.js','78.0.0-curriculum-protected'),
      ('Architecture registry','assets/js/core/module-registry.js',"release: '76.0.0'"),
      ('Boot','assets/js/core/boot.js','IELTSBoostStage71Listening.init()'),
      ('Stage71 module','assets/js/stages/stage71-listening-intelligence.js','Listening Authentic Intelligence 2.0'),
      ('Stage71 stylesheet','assets/css/stage71-listening-intelligence.css','.s71-overlay'),
      ('Stage71 data schema','data/stage71-listening-intelligence.json','synthetic_voice'),
      ('Stage72 release notes','STAGE71_RELEASE_NOTES_UZ.md','sintetik'),
      ('Stage71 QA report','docs/STAGE71_QA_REPORT_UZ.md','NOT TESTED'),
      ('Stage70 Reading module retained','assets/js/stages/stage70-reading-intelligence.js','70.0.0-reading-intelligence'),
      ('Stage69 resource map retained','data/stage69-resource-intelligence.json','reading_84_day_map'),
    ]
    for label,path,expected in fixed: check(label,path,expected)
    for day in range(1,85): check(f'MP3 day {day:02}',f'audio/listening-day-{day:02}.mp3')
finally:
    server.shutdown();server.server_close();thread.join(timeout=2)
passed=sum(x['status']=='PASS' for x in checks); failed=len(checks)-passed
report={'release':'78.0.0-curriculum-protected','suite':'Local HTTP smoke test with /final-goat/ path shim; not public GitHub Pages deployment','passed':passed,'failed':failed,'total':len(checks),'checks':checks}
(ROOT/'docs'/'STAGE71_HTTP_SMOKE.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print(f'Stage71 HTTP smoke: {passed}/{len(checks)} PASS')
for x in checks:
    if x['status']=='FAIL': print('FAIL',x['name'],x.get('error',x.get('http')))
sys.exit(1 if failed else 0)
