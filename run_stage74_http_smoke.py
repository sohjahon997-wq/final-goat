#!/usr/bin/env python3
"""Stage 74 HTTP smoke through a local /final-goat/ repository-path shim."""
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
base=f'http://127.0.0.1:{server.server_port}/final-goat/';checks=[]
def check(name,path,expected=None):
    try:
        with urlopen(Request(base+path,headers={'Cache-Control':'no-cache'}),timeout=12) as r:
            body=r.read();ok=r.status==200 and (expected is None or expected.encode('utf-8') in body)
            checks.append({'name':name,'status':'PASS' if ok else 'FAIL','http':r.status,'bytes':len(body),'content_type':r.headers.get('Content-Type')})
    except Exception as e: checks.append({'name':name,'status':'FAIL','error':str(e)})
try:
    fixed=[
      ('Root','',None),('Main index','index.html','Stage 78'),('Manifest','manifest.webmanifest','Stage 78 Protected Curriculum'),
      ('Service worker','sw.js','ielts-boost-final-goat78-shell-v1'),('Release preflight HTML','release-check.html','Stage 78 Protected Curriculum Preflight'),
      ('Release preflight JS','assets/js/release-check.js','78.0.0-curriculum-protected'),
      ('Release contract','assets/js/core/contract.js','78.0.0-curriculum-protected'),
      ('Architecture registry','assets/js/core/module-registry.js',"release: '76.0.0'"),('Boot wiring','assets/js/core/boot.js','IELTSBoostStage74Task2.init()'),
      ('Advanced Studio Task1/2','assets/js/modules/advanced-studio.js','STAGE 74 · WRITING TASK 2 ULTIMATE'),
      ('Stage 74 runtime API','assets/js/stages/stage74-writing-task2.js','74.0.0-writing-task2-ultimate'),
      ('Stage 74 stylesheet','assets/css/stage74-task2-ultimate.css','.s74-workflow'),
      ('Stage 74 Task 2 source map','data/stage74-task2-ultimate.json','CAM18_T1_TASK2_PDF32'),
      ('Stage 73 Task 1 data retained','data/stage73-task1-ultimate.json','CAM18_T1_LINE_PDF31'),
      ('Stage 73 Task 1 module retained','assets/js/stages/stage73-writing-task1.js','73.0.0-writing-task1-ultimate'),
      ('Stage 72 Speaking module retained','assets/js/stages/stage72-speaking-intelligence.js','Speaking Intelligence 2.0'),
      ('Stage 71 Listening module retained','assets/js/stages/stage71-listening-intelligence.js','Listening Authentic Intelligence 2.0'),
      ('Stage 70 Reading module retained','assets/js/stages/stage70-reading-intelligence.js','70.0.0-reading-intelligence'),
      ('Stage 69 Resource data retained','data/stage69-resource-intelligence.json','reading_84_day_map'),
      ('Stage 68 Task2 legacy data retained','data/stage68-task2-source-bank.json','Academic IELTS Writing Task 2'),
      ('Stage 65 Reading Studio retained','assets/js/stages/stage65-reading-studio.js','Reading'),
      ('Stage 66 Speaking Studio retained','assets/js/stages/stage66-speaking-studio.js','startASR'),
      ('Stage 60 Listening Hub retained','assets/js/stages/stage60-listening-hub.js','listening'),
      ('Stage 59 scoring retained','assets/js/stages/stage59-scoring-engine.js','rubricScore'),
      ('84-day core data retained','data/app-data.json',''),('Vocabulary index retained','data/vocabulary-index.json',''),
      ('Stage74 static QA JSON','docs/STAGE74_STATIC_QA.json','41'),
      ('Stage74 runtime test','tests/run_stage74_task2_ultimate.js','Stage74 Task2 Ultimate runtime'),
      ('Stage74 static test','tests/run_stage74_static_qa.py','source provenance'),
      ('Stage74 release harness','tests/run_stage74_release_check_harness.js','Stage 96 bootstrap payload stays below 1.5 MB'),
      ('GitHub upload guide','GITHUB_UPLOAD_GUIDE_UZ.md','final-goat'),
    ]
    for item in fixed: check(*item)
    for i in range(1,85): check(f'Listening MP3 {i:02d}',f'audio/listening-day-{i:02d}.mp3')
finally:
    server.shutdown();server.server_close();thread.join(timeout=2)
passed=sum(x['status']=='PASS' for x in checks);failed=len(checks)-passed
report={'release':'78.0.0-curriculum-protected','suite':'Local HTTP smoke with /final-goat/ path shim; not a public GitHub Pages deployment','passed':passed,'failed':failed,'total':len(checks),'checks':checks}
(ROOT/'docs/STAGE74_HTTP_SMOKE.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print(f'Stage 74 HTTP smoke: {passed}/{len(checks)} PASS')
for x in checks:
    if x['status']=='FAIL': print('FAIL',x['name'],x.get('error',x.get('http')))
sys.exit(1 if failed else 0)
