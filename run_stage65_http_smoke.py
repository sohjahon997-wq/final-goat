#!/usr/bin/env python3
"""Local static HTTP smoke test for Stage 65 at the GitHub Pages /final-goat/ path."""
from pathlib import Path
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread
from urllib.request import urlopen, Request
from urllib.error import HTTPError
from urllib.parse import urlsplit
import json, sys
ROOT=Path(__file__).resolve().parents[1]
PREFIX='/final-goat/'
class Handler(SimpleHTTPRequestHandler):
    def translate_path(self,path):
        p=urlsplit(path).path
        if not p.startswith(PREFIX): return str(ROOT/'__404__')
        rel=p[len(PREFIX):]
        candidate=(ROOT/rel).resolve()
        if ROOT.resolve() not in candidate.parents and candidate != ROOT.resolve(): return str(ROOT/'__404__')
        return str(candidate)
    def log_message(self,*args): pass
server=ThreadingHTTPServer(('127.0.0.1',0),Handler)
Thread(target=server.serve_forever,daemon=True).start()
base=f'http://127.0.0.1:{server.server_port}{PREFIX}'
checks=[]
def check(path,method='GET',expected=200):
    try:
        with urlopen(Request(base+path,method=method),timeout=30) as r:
            body=r.read() if method=='GET' else b''
            checks.append({'path':path,'method':method,'status':r.status,'bytes':len(body),'pass':r.status==expected})
    except HTTPError as e: checks.append({'path':path,'method':method,'status':e.code,'pass':e.code==expected,'error':str(e)})
    except Exception as e: checks.append({'path':path,'method':method,'status':None,'pass':False,'error':repr(e)})

paths=[
 '', 'index.html','manifest.webmanifest','sw.js','release-check.html','favicon.svg',
 'assets/css/app-core.css','assets/css/stage58.css','assets/css/stage59-scoring.css',
 'assets/css/stage60-listening.css','assets/css/stage64-curriculum.css','assets/css/stage65-reading.css',
 'assets/js/core/contract.js','assets/js/core/module-registry.js','assets/js/core/boot.js',
 'assets/js/compat/legacy-core.js','assets/js/modules/backup-manager.js',
 'assets/js/stages/stage58-adaptive.js','assets/js/stages/stage59-scoring-engine.js',
 'assets/js/stages/stage60-listening-hub.js','assets/js/stages/stage65-reading-studio.js',
 'assets/js/release-check.js','data/app-data.json','data/stage64-curriculum.json',
 'data/stage65-national-geographic-vocabulary.json','data/stage63-speaking-phrase-bank.json',
 'docs/STAGE65_READING_SOURCE_MAP_UZ.csv','docs/STAGE65_MASTER_REPORT_UZ.md',
 'docs/STAGE65_QA_REPORT_UZ.md','docs/STAGE65_CURRICULUM_QA.json',
 'docs/STAGE66_READING_SERVICE_WORKER_COMPAT.json','docs/STAGE65_NODE_SYNTAX.json','docs/STAGE65_BROWSER_ACCEPTANCE.json'
]
for p in paths: check(p)
for day in range(1,85): check(f'audio/listening-day-{day:02d}.mp3',method='HEAD')
server.shutdown()
passed=sum(x['pass'] for x in checks); failed=len(checks)-passed
result={'release':'65.0.0-reading-intelligence-studio','base_path':PREFIX,'passed':passed,'failed':failed,'total':len(checks),'checks':checks,'note':'Local static HTTP subpath simulation only; not a public GitHub Pages deployment or real-device browser acceptance test.'}
(ROOT/'docs'/'STAGE65_HTTP_SMOKE.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print(json.dumps({k:result[k] for k in ('release','base_path','passed','failed','total','note')},ensure_ascii=False,indent=2))
sys.exit(1 if failed else 0)
