#!/usr/bin/env python3
"""Local HTTP smoke at /final-goat/; verifies every shell path and audio endpoint."""
from pathlib import Path
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread
from urllib.parse import urlsplit
from urllib.request import Request, urlopen
import json,re,sys
ROOT=Path(__file__).resolve().parents[1];PREFIX='/final-goat/'
sw=(ROOT/'sw.js').read_text(encoding='utf-8')
m=re.search(r'const SHELL = \[(.*?)\];',sw,re.S);shell=re.findall(r'"([^"\n]+)"',m.group(1)) if m else []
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
def record(name,ok,detail=''):checks.append({'name':name,'pass':bool(ok),'detail':str(detail)[:700]})
def req(path,method='GET'):
 with urlopen(Request(base+path,method=method,headers={'Cache-Control':'no-cache'}),timeout=30) as r:return r.status,r.headers,(r.read() if method!='HEAD' else b'')
try:
 required=['index.html','manifest.webmanifest','sw.js','release-check.html','assets/js/core/boot.js','assets/js/core/contract.js','assets/js/core/module-registry.js','assets/js/release-check.js','assets/js/stages/stage91-production-hardening.js','assets/js/stages/stage92-final-release.js','data/stage91-production-hardening.json','data/stage92-final-release.json','data/app-data.json','data/vocabulary/manifest.json','data/vocabulary/shard-01.json','data/listening-voice-manifest.json']
 for p in required:
  code,h,_=req(p,'HEAD');record(f'HTTP HEAD /final-goat/{p}',code==200,f'{code} · {h.get("Content-Type")}')
 for p in shell:
  code,_,_=req(p.replace('./',''),'HEAD');record(f'SW shell asset {p}',code==200,f'HTTP {code}')
 audio_ok=0;bad=[]
 for n in range(1,85):
  try:
   code,h,_=req(f'audio/listening-day-{n:02d}.mp3','HEAD')
   if code==200 and int(h.get('Content-Length','0'))>1024:audio_ok+=1
   else:bad.append(f'{n}:{code}')
  except Exception as e:bad.append(f'{n}:{e}')
 record('All 84 Listening MP3 routes are served',audio_ok==84,f'{audio_ok}/84; errors={bad[:3]}')
 manifest=json.loads(req('manifest.webmanifest')[2]);record('Manifest remains relative and works under /final-goat/',manifest.get('start_url')=='./' and manifest.get('scope')=='./' and manifest.get('id')=='./')
 contract=(ROOT/'assets/js/core/contract.js').read_text();record('Contract final identity served',"92.0.0-final-goat" in contract)
 stage91=json.loads(req('data/stage91-production-hardening.json')[2]);stage92=json.loads(req('data/stage92-final-release.json')[2]);record('Stage91/92 configs are served from the Pages base path',stage91['repository_slug']=='final-goat' and stage92['release']=='92.0.0-final-goat')
 try:
  req('../README_UZ.md');record('Path traversal blocked',False,'Unexpected traversal success')
 except Exception:record('Path traversal blocked',True,'Parent traversal did not expose project files')
except Exception as e:record('HTTP smoke fatal',False,repr(e))
finally:server.shutdown()
passed=sum(x['pass'] for x in checks);failed=len(checks)-passed
out={'release':'92.0.0-final-goat','repository':'final-goat','suite':'Local HTTP smoke under /final-goat/','passed':passed,'failed':failed,'total':len(checks),'checks':checks,'limitation':'Local HTTP base-path validation only; not a public GitHub Pages or physical Android acceptance test.'}
(ROOT/'docs').mkdir(exist_ok=True);(ROOT/'docs'/'FINAL_GOAT_HTTP_SMOKE.json').write_text(json.dumps(out,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print(f'Final GOAT HTTP smoke: {passed}/{len(checks)} PASS; {failed} FAIL')
for x in checks:
 if not x['pass']:print('FAIL',x['name'],x['detail'])
sys.exit(1 if failed else 0)
