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
      ('root','',None),('main index','index.html','Stage 78'),('manifest','manifest.webmanifest','Stage 78 Protected Curriculum'),('service worker','sw.js','ielts-boost-final-goat78-shell-v1'),
      ('release preflight','release-check.html','Stage 78 Protected Curriculum Preflight'),('release-check JS','assets/js/release-check.js','78.0.0-curriculum-protected'),
      ('Stage66 JS retained','assets/js/stages/stage66-speaking-studio.js','SOURCE NAVIGATOR'),
      ('Stage67 Task1 CSS','assets/css/stage67-task1.css','Task 1'),
      ('Advanced Studio Task1 module','assets/js/modules/advanced-studio.js','STAGE 73 · WRITING TASK 1 ULTIMATE MASTERCLASS'),
      ('Task1 source bank','data/stage67-task1-source-bank.json','Cambridge IELTS 10'),('Task2 source bank','data/stage68-task2-source-bank.json','Academic IELTS Writing Task 2'),('Task2 day map','data/stage68-task2-day-map.json','60'),('Task2 stylesheet','assets/css/stage68-task2.css','Task 2'),
      ('Task1 84-day source map','data/stage67-task1-day-map.json','84'),
      ('Task1 masterclass styles','assets/css/stage67-task1.css',''),
      ('Stage67 day map docs','docs/STAGE67_TASK1_SOURCE_MAP_84_DAYS_UZ.csv','day'),
      ('Stage67 task1 QA json','docs/STAGE67_TASK1_CONTRACT_QA.json','Stage67'),('Stage66 CSS retained','assets/css/stage66-speaking.css','Stage 66'),
      ('Speaking source registry','data/stage66-speaking-source-registry.json','SOURCE_ONLY_NO_GENERATED_QUESTIONS'),
      ('100 phrase bank','data/stage63-speaking-phrase-bank.json','100'),('Stage65 Reading JS','assets/js/stages/stage65-reading-studio.js','Reading'),
      ('Stage65 Reading CSS','assets/css/stage65-reading.css',''),('Stage60 Listening JS','assets/js/stages/stage60-listening-hub.js',''),
      ('Stage59 Scoring JS','assets/js/stages/stage59-scoring-engine.js',''),('Stage64 curriculum','data/stage64-curriculum.json','84'),
      ('app-data','data/app-data.json',''),('contract','assets/js/core/contract.js','78.0.0-curriculum-protected'),
      ('Module registry','assets/js/core/module-registry.js',"release: '76.0.0'"),('boot','assets/js/core/boot.js','stage66-speaking-studio.js'),
      ('GitHub upload guide','GITHUB_UPLOAD_GUIDE_UZ.md','final-goat'),('Stage67 Task1 master report','docs/STAGE67_TASK1_MASTERCLASS_UZ.md','Academic Writing Task 1 Masterclass'),('Stage68 Task2 masterclass guide','docs/STAGE68_TASK2_MASTERCLASS_UZ.md','Academic Writing Task 2 Masterclass'),('Stage68 source map','docs/STAGE68_TASK2_SOURCE_MAP_84_DAYS_UZ.csv','source_id'),('Stage73 data','data/stage73-task1-ultimate.json','CAM18_T1_LINE_PDF31'),('Stage73 module','assets/js/stages/stage73-writing-task1.js','73.0.0-writing-task1-ultimate'),('Stage73 stylesheet','assets/css/stage73-task1-ultimate.css','Stage 73'),('Stage73 QA report','docs/STAGE73_QA_REPORT_UZ.md','Stage 73 QA Report'),('Stage73 guide','docs/STAGE73_TASK1_MASTERCLASS_UZ.md','14 ta manba'),('Stage73 release notes','STAGE73_RELEASE_NOTES_UZ.md','73.0.0-writing-task1-ultimate'),('Stage70 QA report','docs/STAGE70_QA_REPORT_UZ.md','70.0.0-reading-intelligence'),('Stage70 module','assets/js/stages/stage70-reading-intelligence.js','70.0.0-reading-intelligence'),('Stage70 stylesheet','assets/css/stage70-reading-intelligence.css','s70-reading-intelligence'),('Stage70 schema','data/stage70-reading-intelligence.json','question_types'),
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
(ROOT/'docs/STAGE73_HTTP_SMOKE.json').write_text(json.dumps(out,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print(f'Stage 73 HTTP smoke: {passed}/{len(checks)} PASS')
if failed: raise SystemExit(1)
