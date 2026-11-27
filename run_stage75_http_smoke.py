#!/usr/bin/env python3
"""Stage 75 regression HTTP smoke against the Stage 78 production shell through /final-goat/."""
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
def check(name,path,expected=None,method='GET'):
    try:
        with urlopen(Request(base+path,method=method,headers={'Cache-Control':'no-cache'}),timeout=12) as r:
            body=r.read();ok=r.status==200 and (method=='HEAD' or expected is None or expected.encode('utf-8') in body)
            checks.append({'name':name,'status':'PASS' if ok else 'FAIL','http':r.status,'bytes':len(body),'content_type':r.headers.get('Content-Type')})
    except Exception as e: checks.append({'name':name,'status':'FAIL','error':str(e)})
try:
    fixed=[
      ('Repository root','',''),
      ('Main index Stage 75','index.html','stage75-unified-focus.css'),
      ('Manifest Stage 78','manifest.webmanifest','Stage 78 Protected Curriculum'),
      ('Service Worker Stage 75 cache','sw.js','ielts-boost-final-goat78-shell-v1'),
      ('Release preflight HTML','release-check.html','Stage 78 Protected Curriculum Preflight'),
      ('Release preflight JavaScript','assets/js/release-check.js','78.0.0-curriculum-protected'),
      ('Release contract','assets/js/core/contract.js','78.0.0-curriculum-protected'),
      ('Architecture registry','assets/js/core/module-registry.js',"release: '76.0.0'"),
      ('Boot wires Stage 75 after Stage 74','assets/js/core/boot.js','IELTSBoostStage75Focus.init()'),
      ('Advanced Studio My Focus UX','assets/js/modules/advanced-studio.js','Mening fokusim'),
      ('Stage 75 Unified Focus module','assets/js/stages/stage75-unified-focus.js','IELTSBoostStage75Focus'),
      ('Stage 75 CSS','assets/css/stage75-unified-focus.css','s75-root'),
      ('Stage 75 config','data/stage75-focus-arena.json','core-backup-state'),
      ('Stage 75 runtime tests','tests/run_stage75_unified_focus.js','Unified Focus Runtime'),
      ('Stage 75 static QA runner','tests/run_stage75_static_qa.py','Stage 75 static'),
      ('Stage 75 static QA JSON','docs/STAGE75_STATIC_QA.json','37'),
      ('Stage 75 release preflight report','docs/STAGE76_RELEASE_CHECK_HARNESS.json','notTested'),
      ('Stage 74 Task 2 module retained','assets/js/stages/stage74-writing-task2.js','74.0.0-writing-task2-ultimate'),
      ('Stage 73 Task 1 module retained','assets/js/stages/stage73-writing-task1.js','73.0.0-writing-task1-ultimate'),
      ('Stage 72 Speaking module retained','assets/js/stages/stage72-speaking-intelligence.js','72.0.0-speaking-intelligence'),
      ('Stage 71 Listening module retained','assets/js/stages/stage71-listening-intelligence.js','71.0.0-listening-intelligence'),
      ('Stage 70 Reading module retained','assets/js/stages/stage70-reading-intelligence.js','70.0.0-reading-intelligence'),
      ('Stage 65 Reading Studio retained','assets/js/stages/stage65-reading-studio.js','IELTSBoostStage65Reading'),
      ('Stage 60 Listening Hub retained','assets/js/stages/stage60-listening-hub.js','IELTSBoostStage60'),
      ('Core curriculum retained','data/app-data.json',''),
      ('Vocabulary index retained','data/vocabulary-index.json',''),
      ('README UZ updated','README_UZ.md','Stage 78'),
      ('Release notes present','STAGE75_RELEASE_NOTES_UZ.md','Unified Focus'),
      ('QA report present','QA_REPORT_UZ.md','77 PASS'),
      ('Platform score report present','docs/STAGE75_PLATFORM_QUALITY_SCORE_UZ.md','/10'),
      ('Upload guide present','GITHUB_UPLOAD_GUIDE_UZ.md','final-goat'),
    ]
    for item in fixed: check(*item)
    for path in ['assets/css/stage75-unified-focus.css','assets/js/stages/stage75-unified-focus.js','data/stage75-focus-arena.json','sw.js','manifest.webmanifest']:
        check(f'HEAD {path}',path,None,'HEAD')
    for i in range(1,85): check(f'Listening MP3 {i:02d}',f'audio/listening-day-{i:02d}.mp3')
finally:
    server.shutdown();server.server_close();thread.join(timeout=2)
passed=sum(x['status']=='PASS' for x in checks);failed=len(checks)-passed
report={'release':'78.0.0-curriculum-protected','suite':'Stage 75 compatibility over the Stage 78 local /final-goat/ HTTP shell; not a public GitHub Pages deployment','passed':passed,'failed':failed,'total':len(checks),'checks':checks}
(ROOT/'docs/STAGE76_HTTP_SMOKE.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print(f"Stage 78 local HTTP smoke: {passed}/{len(checks)} PASS")
for x in checks:
    if x['status']=='FAIL': print('FAIL',x['name'],x.get('error',x.get('http')))
sys.exit(1 if failed else 0)
