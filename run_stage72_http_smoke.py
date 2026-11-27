#!/usr/bin/env python3
"""Local HTTP smoke test for Stage72 plus inherited PWA and audio assets at /final-goat/ ."""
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
        with urlopen(Request(base+path,headers={'Cache-Control':'no-cache'}),timeout=12) as response:
            body=response.read()
            ok=response.status==200 and (expected is None or expected.encode('utf-8') in body)
            checks.append({'name':label,'status':'PASS' if ok else 'FAIL','http':response.status,'bytes':len(body),'content_type':response.headers.get('Content-Type')})
    except Exception as exc: checks.append({'name':label,'status':'FAIL','error':str(exc)})
try:
    fixed=[
      ('Main entry','index.html','IELTS Boost · Final GOAT · Stage 116'),
      ('Manifest','manifest.webmanifest','IELTS Boost · Final GOAT · Stage 116'),
      ('Service worker','sw.js','ielts-boost-final-goat-120-shell-v1'),
      ('Release preflight HTML','release-check.html','IELTS Boost · Final GOAT · Stage 118 Production Acceptance'),
      ('Release preflight JS','assets/js/release-check.js','Stage 96 bootstrap payload stays below 1.5 MB'),
      ('Contract','assets/js/core/contract.js','92.0.0-final-goat'),
      ('Architecture registry','assets/js/core/module-registry.js',"release: '92.0.0-final-goat'"),
      ('Boot','assets/js/core/boot.js','IELTSBoostStage72Speaking.init()'),
      ('Demand-loaded Speaking route','assets/js/modules/skill-speaking.js','IELTSBoostStage72Speaking?.renderPanel?.(ctx.day())'),
      ('Stage72 Speaking module','assets/js/stages/stage72-speaking-intelligence.js','Speaking Intelligence 2.0'),
      ('Stage72 stylesheet','assets/css/stage72-speaking-intelligence.css','.s72-stage72'),
      ('Stage72 source registry','data/stage72-speaking-intelligence.json','cam18_test4'),
      ('Stage73 Task1 data','data/stage73-task1-ultimate.json','CAM18_T1_LINE_PDF31'),
      ('Stage73 Task1 module','assets/js/stages/stage73-writing-task1.js','73.0.0-writing-task1-ultimate'),
      ('Stage73 stylesheet','assets/css/stage73-task1-ultimate.css','s73-workflow'),
      ('Stage66 Speaking Studio retained','assets/js/stages/stage66-speaking-studio.js','startASR'),
      ('Stage66 source registry retained','data/stage66-speaking-source-registry.json','cam10_test1'),
      ('100 phrase bank metadata','data/stage63-speaking-phrase-bank.json','source_pdf_page'),
      ('50 contextual synonym data','data/stage58-vocabulary.json','schemaVersion'),
      ('Stage71 Listening module retained','assets/js/stages/stage71-listening-intelligence.js','Listening Authentic Intelligence 2.0'),
      ('Stage71 Listening data retained','data/stage71-listening-intelligence.json','synthetic_voice'),
      ('Stage70 Reading module retained','assets/js/stages/stage70-reading-intelligence.js','70.0.0-reading-intelligence'),
      ('Stage69 Resource catalogue retained','data/stage69-resource-intelligence.json','reading_84_day_map'),
      ('Stage72 release notes','STAGE72_RELEASE_NOTES_UZ.md','13 ta vizual tekshirilgan'),
      ('Stage72 QA report','docs/STAGE72_QA_REPORT_UZ.md','NOT TESTED'),
      ('GitHub upload guide','GITHUB_UPLOAD_GUIDE_UZ.md','final-goat'),
    ]
    for item in fixed: check(*item)
    for day in range(1,85): check(f'MP3 day {day:02}',f'audio/listening-day-{day:02}.mp3')
finally:
    server.shutdown();server.server_close();thread.join(timeout=2)
passed=sum(x['status']=='PASS' for x in checks);failed=len(checks)-passed
report={'release':'92.0.0-final-goat','suite':'Local HTTP smoke through /final-goat/ path shim; not a public GitHub Pages deployment','passed':passed,'failed':failed,'total':len(checks),'checks':checks}
(ROOT/'docs'/'STAGE72_HTTP_SMOKE.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print(f'Stage72 HTTP smoke: {passed}/{len(checks)} PASS')
for x in checks:
    if x['status']=='FAIL': print('FAIL',x['name'],x.get('error',x.get('http')))
sys.exit(1 if failed else 0)
