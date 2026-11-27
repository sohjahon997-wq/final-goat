#!/usr/bin/env python3
from pathlib import Path
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from urllib.request import urlopen, Request
import threading, json, time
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
thread=threading.Thread(target=server.serve_forever,daemon=True);thread.start()
base=f'http://127.0.0.1:{server.server_port}/final-goat/'
checks=[]
def check(label,url,expected=None):
    try:
        with urlopen(Request(url,method='GET',headers={'Cache-Control':'no-cache'}),timeout=10) as r:
            body=r.read(); ok=r.status==200 and (expected is None or expected.encode() in body)
            checks.append({'name':label,'status':'PASS' if ok else 'FAIL','http':r.status,'bytes':len(body),'content_type':r.headers.get('Content-Type')})
    except Exception as e: checks.append({'name':label,'status':'FAIL','error':str(e)})
try:
    fixed=[
      ('root','',None),('main index','index.html','Stage 78'),('manifest','manifest.webmanifest','Stage 78'),('service worker','sw.js','78.0.0-curriculum-protected'),
      ('release preflight','release-check.html','Stage 78'),('release-check JS','assets/js/release-check.js','Stage 96 bootstrap payload stays below 1.5 MB'),
      ('Stage66 JS','assets/js/stages/stage66-speaking-studio.js','SOURCE NAVIGATOR'),('Stage66 CSS','assets/css/stage66-speaking.css','Stage 66'),
      ('Speaking source registry','data/stage66-speaking-source-registry.json','SOURCE_ONLY_NO_GENERATED_QUESTIONS'),
      ('100 phrase bank','data/stage63-speaking-phrase-bank.json','100'),('Stage65 Reading JS','assets/js/stages/stage65-reading-studio.js','Reading'),
      ('Stage65 Reading CSS','assets/css/stage65-reading.css',''),('Stage60 Listening JS','assets/js/stages/stage60-listening-hub.js',''),
      ('Stage59 Scoring JS','assets/js/stages/stage59-scoring-engine.js',''),('Stage64 curriculum','data/stage64-curriculum.json','84'),
      ('app-data','data/app-data.json',''),('contract','assets/js/core/contract.js','78.0.0-curriculum-protected'),
      ('Module registry','assets/js/core/module-registry.js',"release: '76.0.0'"),('boot','assets/js/core/boot.js','stage66-speaking-studio.js'),
      ('GitHub upload guide','GITHUB_UPLOAD_GUIDE_UZ.md','final-goat'),('Stage66 master report','docs/STAGE66_MASTER_REPORT_UZ.md','Speaking Intelligence Studio'),('Stage70 module','assets/js/stages/stage70-reading-intelligence.js','70.0.0-reading-intelligence'),('Stage70 CSS','assets/css/stage70-reading-intelligence.css','s70-reading-intelligence'),('Stage70 schema','data/stage70-reading-intelligence.json','question_types'),('Stage70 QA report','docs/STAGE70_QA_REPORT_UZ.md','70.0.0-reading-intelligence'),
    ]
    for label,path,expected in fixed: check(label,base+path,expected)
    # Confirm every bundled daily audio file remains reachable via the repository sub-path.
    for i in range(1,85):
        name=f'audio/listening-day-{i:02d}.mp3'
        check(f'Listening MP3 {i:02d}',base+name)
finally:
    server.shutdown();server.server_close();thread.join(timeout=2)
passed=sum(x['status']=='PASS' for x in checks);failed=len(checks)-passed
out={'release':'78.0.0-curriculum-protected','suite':'Local HTTP smoke test with /final-goat/ path shim; not a public GitHub Pages deployment','passed':passed,'failed':failed,'total':len(checks),'checks':checks}
(ROOT/'docs/STAGE66_HTTP_SMOKE.json').write_text(json.dumps(out,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print(f'Stage 70 compatibility HTTP smoke: {passed}/{len(checks)} PASS')
if failed: raise SystemExit(1)
