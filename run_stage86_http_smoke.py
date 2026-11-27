#!/usr/bin/env python3
"""Stage86 HTTP smoke at the intended GitHub Pages /final-goat/ base path."""
from pathlib import Path
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread
from urllib.parse import urlsplit
from urllib.request import Request, urlopen
import json,sys,hashlib
ROOT=Path(__file__).resolve().parents[1];PREFIX='/final-goat/'
class Handler(SimpleHTTPRequestHandler):
 def translate_path(self,path):
  p=urlsplit(path).path
  if not p.startswith(PREFIX):return str(ROOT/'__404__')
  rel=p[len(PREFIX):];dest=(ROOT/rel).resolve()
  if ROOT.resolve() not in dest.parents and dest!=ROOT.resolve():return str(ROOT/'__404__')
  return str(dest)
 def log_message(self,*args):pass
server=ThreadingHTTPServer(('127.0.0.1',0),Handler);Thread(target=server.serve_forever,daemon=True).start();base=f'http://127.0.0.1:{server.server_port}{PREFIX}'
checks=[]
def record(name,ok,detail=''):checks.append({'name':name,'pass':bool(ok),'detail':str(detail)[:800]})
def req(path,method='GET'):
 with urlopen(Request(base+path,method=method,headers={'Cache-Control':'no-cache'}),timeout=20) as r:return r.status,r.headers,(r.read() if method!='HEAD' else b'')
try:
 paths=['index.html','release-check.html','manifest.webmanifest','sw.js','assets/js/core/boot.js','assets/js/core/contract.js','assets/js/release-check.js','assets/js/stages/stage85-writing-source-bridge.js','assets/js/stages/stage86-writing-studio.js','assets/css/stage85-writing-source-bridge.css','assets/css/stage86-writing-studio.css','data/stage85-writing-source-bridge.json','data/stage86-writing-studio.json']
 for p in paths:
  code,h,_=req(p,'HEAD');record(f'HTTP HEAD /final-goat/{p}',code==200,f'{code} · {h.get("Content-Type")}')
 code,_,body=req('manifest.webmanifest');manifest=json.loads(body);record('Manifest relative repository scope',code==200 and manifest.get('start_url')=='./' and manifest.get('scope')=='./')
 s85=json.loads(req('data/stage85-writing-source-bridge.json')[2]);s86=json.loads(req('data/stage86-writing-studio.json')[2])
 record('Writing source bridge serves all 84 days / 14+14 locators',len(s85.get('days',[]))==84 and len(s85.get('task1_publisher_sources',[]))==14 and len(s85.get('task2_publisher_sources',[]))==14)
 record('Writing Studio data serves task workflows and criteria',len(s86.get('day_crosswalk',[]))==84 and len(s86.get('task1_workflow',[]))==6 and len(s86.get('task2_workflow',[]))==6 and s86.get('task1_rubric',[{}])[0].get('id')=='task_achievement' and s86.get('task2_rubric',[{}])[0].get('id')=='task_response')
 sw=req('sw.js')[2].decode();record('Service Worker uses Stage86 cache and relative shell paths',"ielts-boost-final-goat86-shell-v1" in sw and "const RELEASE_VERSION = '86.0.0-writing-studio'" in sw and "'./index.html'" in sw)
 record('Canonical app-data and vocabulary fingerprints unchanged',hashlib.sha256((ROOT/'data/app-data.json').read_bytes()).hexdigest()=='17547948a5d410551ce71cd9c06328d7d7702f72e4dac80fc2951d8fdf02aaa9' and hashlib.sha256((ROOT/'data/vocabulary-index.json').read_bytes()).hexdigest()=='93ede67d828ea7922e45365fd8f5821eea2356053ba7c998a478d88089497051')
 audio_ok=0;bad=[]
 for n in range(1,85):
  p=f'audio/listening-day-{n:02d}.mp3'
  try:
   code,_,_=req(p,'HEAD')
   if code==200:audio_ok+=1
   else:bad.append(f'{p}:{code}')
  except Exception as e:bad.append(f'{p}:{e}')
 record('All 84 original Listening audio routes still exist',audio_ok==84,f'{audio_ok}/84; {bad[:3]}')
 try:req('../README_UZ.md');record('Path traversal blocked',False,'Unexpected traversal success')
 except Exception:record('Path traversal blocked',True,'Parent traversal did not expose project files')
except Exception as e:record('HTTP smoke fatal',False,repr(e))
finally:server.shutdown()
passed=sum(x['pass'] for x in checks);failed=len(checks)-passed
out={'release':'86.0.0-writing-studio','suite':'Stage86 local HTTP smoke at /final-goat/','passed':passed,'failed':failed,'total':len(checks),'checks':checks,'limitation':'Local HTTP base-path validation only; not a live public GitHub Pages deploy or Android acceptance test.'}
(ROOT/'docs').mkdir(exist_ok=True);(ROOT/'docs'/'STAGE86_HTTP_SMOKE.json').write_text(json.dumps(out,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print(f'Stage86 HTTP smoke: {passed}/{len(checks)} PASS; {failed} FAIL')
for x in checks:
 if not x['pass']:print('FAIL',x['name'],x['detail'])
sys.exit(1 if failed else 0)
