#!/usr/bin/env python3
"""Checks that Stage106 has a complete owner-operated live deployment handoff without exposing secrets."""
from pathlib import Path
import json, sys, re
ROOT=Path(__file__).resolve().parents[1]
checks=[]
def ck(name, ok, detail=''): checks.append({'name':name,'pass':bool(ok),'detail':str(detail)[:700]})
def text(p): return (ROOT/p).read_text(encoding='utf-8')
try:
    cfg=json.loads(text('data/stage106-ai-writing-scoring.json'))
    worker=text('serverless/cloudflare-worker/worker.mjs')
    wrangler=text('serverless/cloudflare-worker/wrangler.toml')
    doc=text('docs/STAGE106_CLOUDFLARE_DEPLOYMENT_UZ.md')
    handoff=text('docs/STAGE106_FINAL_HANDOFF_UZ.md')
    script=text('scripts/check_stage106_live.mjs')
    ck('Stage106 remains intentionally unconfigured until owner secrets, Worker URL and Turnstile key exist',cfg.get('serverless',{}).get('endpoint_url')=='' and cfg.get('serverless',{}).get('turnstile_site_key')=='')
    ck('Worker health route exposes only safe readiness fields and never secret values',"url.pathname === '/api/health'" in worker and all(x in worker for x in ['configured', 'release: VERSION', "storage: 'stateless'"]) and 'OPENAI_API_KEY:' not in worker)
    ck('Wrangler file contains only placeholders and server-side variable names', 'YOUR_GITHUB_USERNAME.github.io' in wrangler and 'OPENAI_API_KEY' not in wrangler and 'TURNSTILE_SECRET' not in wrangler)
    ck('Original deployment guide clearly requires owner-controlled secrets and exact origin allowlist',all(x in doc for x in ['npx wrangler deploy','npx wrangler secret put OPENAI_API_KEY','npx wrangler secret put TURNSTILE_SECRET','exact GitHub Pages hostname','Live API is not active']))
    ck('Final handoff identifies live deployment as pending and defines acceptance conditions',all(x in handoff for x in ['Live production deployment hali bajarilmagan','configured: true',"Rozilik bo'lmasa",'provider `store:false`',"statistik jihatdan kalibrlangan deb da'vo qilinmaydi"]))
    ck('Live health verifier requires HTTPS URLs via environment only and never accepts API secrets',all(x in script for x in ['WORKER_BASE_URL','EXPECTED_ORIGIN','https:','/api/health','configured === true','process.env']) and all(x not in script for x in ['OPENAI_API_KEY','TURNSTILE_SECRET']))
    ck('No credential or provider API key is present in public source tree',not list(ROOT.rglob('.dev.vars')) and not list(ROOT.rglob('*.pem')) and not re.search(r'\bsk-[A-Za-z0-9_-]{20,}\b', '\n'.join(p.read_text(errors='ignore') for p in ROOT.rglob('*') if p.is_file() and p.stat().st_size<1000000)) and cfg.get('serverless',{}).get('endpoint_url') == '' and cfg.get('serverless',{}).get('turnstile_site_key') == '')
except Exception as e: ck('Stage106 handoff audit completed without fatal exception',False,repr(e))
passed=sum(x['pass'] for x in checks);failed=len(checks)-passed
out={'release':'108.0.0-speaking-exam-recording-mode','tested_feature':'106.0.0-calibrated-writing-ai-scoring-owner-handoff','suite':'Stage106 owner-operated Cloudflare deployment readiness and secret hygiene','passed':passed,'failed':failed,'total':len(checks),'checks':checks,'scope_note':'This is a static handoff/security check. It does not prove a live Worker deployment or provider round trip; those require the project owner account and secrets.'}
(ROOT/'docs').mkdir(exist_ok=True);(ROOT/'docs'/'STAGE106_HANDOFF_STATIC_QA.json').write_text(json.dumps(out,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print(f"STAGE 106 HANDOFF STATIC: {passed}/{len(checks)} PASS; {failed} FAIL")
for x in checks:
 if not x['pass']:print('FAIL',x['name'],x['detail'])
sys.exit(1 if failed else 0)
