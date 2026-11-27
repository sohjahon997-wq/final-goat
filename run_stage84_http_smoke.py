#!/usr/bin/env python3
"""Stage82 GitHub Pages base-path HTTP smoke using only Python stdlib."""
from pathlib import Path
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread
from urllib.parse import urlsplit
from urllib.request import Request, urlopen
import json, sys, hashlib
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
def record(name,ok,detail=''): checks.append({'name':name,'pass':bool(ok),'detail':str(detail)[:500]})
def req(path,method='GET'):
    with urlopen(Request(base+path,method=method,headers={'Cache-Control':'no-cache'}),timeout=20) as r:
        data=r.read() if method!='HEAD' else b''
        return r.status,r.headers,data
try:
    for path in ['index.html','release-check.html','manifest.webmanifest','sw.js','assets/js/core/boot.js','assets/js/release-check.js','assets/js/stages/stage79-reading-source-bridge.js','assets/js/stages/stage80-reading-studio.js','assets/js/stages/stage81-listening-source-bridge.js','assets/js/stages/stage82-listening-studio.js','assets/css/stage79-reading-source-bridge.css','assets/css/stage80-reading-studio.css','assets/css/stage81-listening-source-bridge.css','assets/css/stage82-listening-studio.css','data/stage79-reading-source-bridge.json','data/stage80-reading-studio.json','data/stage81-listening-source-bridge.json','data/stage82-listening-studio.json','data/stage78-learning-route.json']:
        status,headers,_=req(path,'HEAD'); record(f'HTTP HEAD /final-goat/{path}',status==200,f'status={status}; type={headers.get("Content-Type")}')
    status,headers,body=req('manifest.webmanifest'); manifest=json.loads(body)
    record('Manifest start/scope honor repository base path',status==200 and manifest.get('start_url')=='./' and manifest.get('scope')=='./',manifest)
    s79=json.loads(req('data/stage79-reading-source-bridge.json')[2]); s80=json.loads(req('data/stage80-reading-studio.json')[2])
    record('Source map is served and decodes',len(s79.get('sessions',[]))==84 and sum(x.get('source_type')=='article' for x in s79['sessions'])==61 and sum(x.get('source_type')=='national_geographic' for x in s79['sessions'])==23)
    record('Reading Studio data is served and decodes',len(s80.get('days',[]))==84 and len(s80.get('rubric',[]))==5 and len(s80.get('weekly_pattern',[]))==7)
    sw=req('sw.js')[2].decode('utf-8')
    record('Service Worker uses Stage84 cache and relative shell paths',"ielts-boost-final-goat84-shell-v1" in sw and "const RELEASE_VERSION = '84.0.0-speaking-studio'" in sw and "'./index.html'" in sw)
    record('Canonical source data digests remain unchanged',hashlib.sha256((ROOT/'data/app-data.json').read_bytes()).hexdigest()=='17547948a5d410551ce71cd9c06328d7d7702f72e4dac80fc2951d8fdf02aaa9' and hashlib.sha256((ROOT/'data/vocabulary-index.json').read_bytes()).hexdigest()=='93ede67d828ea7922e45365fd8f5821eea2356053ba7c998a478d88089497051')
    # All packaged MP3 assets must answer HEAD under the repository prefix.
    audio_ok=0; bad=[]
    for n in range(1,85):
        path=f'audio/listening-day-{n:02d}.mp3'
        try:
            code,_,_=req(path,'HEAD')
            if code==200: audio_ok+=1
            else: bad.append(f'{path}: {code}')
        except Exception as e: bad.append(f'{path}: {e}')
    record('All 84 audio routes remain available',audio_ok==84,f'{audio_ok}/84; {bad[:3]}')
    try:
        req('../README_UZ.md')
        record('Path traversal blocked',False,'Unexpected traversal success')
    except Exception:
        record('Path traversal blocked',True,'Traversal request not resolved to project files')
except Exception as e:
    record('HTTP smoke fatal',False,repr(e))
finally:
    server.shutdown()
passed=sum(x['pass'] for x in checks); failed=len(checks)-passed
out={'release':'84.0.0-speaking-studio','suite':'Stage84 local HTTP smoke at /final-goat/','passed':passed,'failed':failed,'total':len(checks),'checks':checks,'limitation':'Local HTTP path routing only; not a public deployment or HTTPS browser acceptance.'}
(ROOT/'docs'/'STAGE82_HTTP_SMOKE.json').write_text(json.dumps(out,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print(f'Stage84 HTTP smoke: {passed}/{len(checks)} PASS; {failed} FAIL')
for x in checks:
    if not x['pass']: print('FAIL',x['name'],x['detail'])
sys.exit(1 if failed else 0)
