#!/usr/bin/env python3
"""Stage89/90 HTTP smoke at the intended GitHub Pages /final-goat/ base path."""
from pathlib import Path
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread
from urllib.parse import urlsplit
from urllib.request import Request, urlopen
import json,sys,hashlib,re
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
 paths=['index.html','release-check.html','manifest.webmanifest','sw.js','assets/js/core/boot.js','assets/js/core/contract.js','assets/js/release-check.js','assets/js/stages/stage85-writing-source-bridge.js','assets/js/stages/stage86-writing-studio.js','assets/css/stage85-writing-source-bridge.css','assets/css/stage86-writing-studio.css','data/stage85-writing-source-bridge.json','data/stage86-writing-studio.json','assets/js/stages/stage87-writing-assessment.js','assets/js/stages/stage88-vocabulary-master.js','assets/css/stage87-writing-assessment.css','assets/css/stage88-vocabulary-master.css','data/stage87-writing-assessment.json','data/stage88-vocabulary-master.json','assets/css/stage89-90-learning-loop.css','assets/js/stages/stage89-fsrs-scheduler.js','assets/js/stages/stage90-learning-loop.js','data/stage89-fsrs.json','data/stage90-learning-loop.json','data/listening-voice-manifest.json']
 for p in paths:
  code,h,_=req(p,'HEAD');record(f'HTTP HEAD /final-goat/{p}',code==200,f'{code} · {h.get("Content-Type")}')
 code,_,body=req('manifest.webmanifest');manifest=json.loads(body);record('Manifest relative repository scope',code==200 and manifest.get('start_url')=='./' and manifest.get('scope')=='./')
 s85=json.loads(req('data/stage85-writing-source-bridge.json')[2]);s86=json.loads(req('data/stage86-writing-studio.json')[2])
 record('Writing source bridge serves all 84 days / 14+14 locators',len(s85.get('days',[]))==84 and len(s85.get('task1_publisher_sources',[]))==14 and len(s85.get('task2_publisher_sources',[]))==14)
 record('Writing Studio data serves task workflows and criteria',len(s86.get('day_crosswalk',[]))==84 and len(s86.get('task1_workflow',[]))==6 and len(s86.get('task2_workflow',[]))==6 and s86.get('task1_rubric',[{}])[0].get('id')=='task_achievement' and s86.get('task2_rubric',[{}])[0].get('id')=='task_response')
 s87=json.loads(req('data/stage87-writing-assessment.json')[2]);s88=json.loads(req('data/stage88-vocabulary-master.json')[2]);vocab=json.loads(req('data/vocabulary-index.json')[2])
 record('Stage87 official Academic Writing exam format',s87.get('exam_format',{}).get('total_minutes')==60 and s87['exam_format'].get('task1_minutes')==20 and s87['exam_format'].get('task1_min_words')==150 and s87['exam_format'].get('task2_minutes')==40 and s87['exam_format'].get('task2_min_words')==250 and s87['exam_format'].get('task2_weight')==2)
 record('Stage87 four equal criterion weights and exact evidence contract',all(len(s87.get('criteria',{}).get(t,[]))==4 and [x.get('weight') for x in s87['criteria'][t]]==[25]*4 for t in ['task1','task2']) and s87.get('validation',{}).get('evidence_quote_required') is True and s87.get('guardrails',{}).get('no_auto_network_upload') is True)
 curated=s88.get('index',{}).get('curated_ids',[]); daily=s88.get('groups',{}).get('daily_core',{}).get('ids',[])
 record('Stage88 9K curated index, 19K original source and 672 daily core',len(curated)==9000 and len(set(curated))==9000 and s88.get('index',{}).get('total_records')==19000 and vocab.get('wordCount')==19000 and len(daily)==672 and all(i in set(curated) for i in daily))
 record('Stage88 article source audit and complete glossary stay exact',s88.get('source_audit',{}).get('61_articles',{}).get('vocabulary_references')==668 and s88['source_audit']['61_articles'].get('shortfall_to_target')==64 and len(s88['groups']['complete_glossary']['ids'])==677)
 record('Stage88 supplemental source labels and 84-day vocabulary route',s88.get('source_audit',{}).get('academic_word_list',{}).get('families_in_source')==570 and s88['source_audit']['academic_word_list'].get('headword_matches_in_19k_index')==425 and s88['source_audit']['national_geographic'].get('learner_aid_items')==115 and len(s88.get('daily_sets',[]))==84)
 sw=req('sw.js')[2].decode();record('Service Worker uses Stage90 cache and relative shell paths',"ielts-boost-final-goat-120-shell-v1" in sw and "const RELEASE_VERSION = '106.0.0-calibrated-writing-ai-scoring'" in sw and "'./index.html'" in sw)
 record('Canonical app-data and vocabulary fingerprints unchanged',hashlib.sha256((ROOT/'data/app-data.json').read_bytes()).hexdigest()==re.search(r"dataSha256: '([0-9a-f]{64})'",contract).group(1) and json.loads((ROOT/'data/stage96-manifest.json').read_text()).get('sourceIntegrity',{}).get('originalAppDataSha256')=='2439b9a8eada6629d8c277ccd04b6be7d00dc89b146c8a38d41a76604dc72bf3' and json.loads((ROOT/'data/stage96-manifest.json').read_text()).get('sourceIntegrity',{}).get('originalCanonicalSha256')=='dd8279c060dcd158866d588f6977ffa57fc6957dd913e4528313e3cfde4ef962' and hashlib.sha256((ROOT/'data/vocabulary-index.json').read_bytes()).hexdigest()=='93ede67d828ea7922e45365fd8f5821eea2356053ba7c998a478d88089497051')
 audio_ok=0;bad=[]
 for n in range(1,85):
  p=f'audio/listening-day-{n:02d}.mp3'
  try:
   code,_,_=req(p,'HEAD')
   if code==200:audio_ok+=1
   else:bad.append(f'{p}:{code}')
  except Exception as e:bad.append(f'{p}:{e}')
 record('All 84 original Listening audio routes still exist',audio_ok==84,f'{audio_ok}/84; {bad[:3]}')
 fsrs=json.loads(req('data/stage89-fsrs.json')[2]);loop=json.loads(req('data/stage90-learning-loop.json')[2]);voice=json.loads(req('data/listening-voice-manifest.json')[2]);app=json.loads(req('data/app-data.json')[2])
 record('FSRS-6 model served with 21 weights and default 90% retention',fsrs.get('algorithm')=='FSRS-6' and len(fsrs.get('weights',[]))==21 and fsrs.get('defaultDesiredRetention')==0.9)
 record('Learning Loop modules served with no leaderboard policy',loop.get('modules')==['error-lab','adaptive-route','practice-arena'] and loop.get('policy',{}).get('no_leaderboard') is True)
 profile_ok=len(voice.get('days',[]))==84 and voice.get('success_count')==84 and all(row['day']==i+1 and set(row['voice_assignment'].values())=={'male','female'} and row['mp3_sha256']==app['core']['days'][i]['listening'].get('audio_sha256') for i,row in enumerate(voice['days']))
 record('84-day male/female voice manifest links exact audio hashes to app-data',profile_ok,f"{len(voice.get('days',[]))}/84 profiles")
 record('Stage60 player receives mixed male/female voice profile metadata','audio_gender_profiles' in req('assets/js/stages/stage60-listening-hub.js')[2].decode())
 try:req('../README_UZ.md');record('Path traversal blocked',False,'Unexpected traversal success')
 except Exception:record('Path traversal blocked',True,'Parent traversal did not expose project files')
except Exception as e:record('HTTP smoke fatal',False,repr(e))
finally:server.shutdown()
passed=sum(x['pass'] for x in checks);failed=len(checks)-passed
out={'release':'90.0.0-learning-loop','suite':'Stage89/90 local HTTP smoke at /final-goat/','passed':passed,'failed':failed,'total':len(checks),'checks':checks,'limitation':'Local HTTP base-path validation only; not a live public GitHub Pages deploy or Android acceptance test.'}
(ROOT/'docs').mkdir(exist_ok=True);(ROOT/'docs'/'STAGE89_90_HTTP_SMOKE.json').write_text(json.dumps(out,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print(f'Stage89/90 HTTP smoke: {passed}/{len(checks)} PASS; {failed} FAIL')
for x in checks:
 if not x['pass']:print('FAIL',x['name'],x['detail'])
sys.exit(1 if failed else 0)
