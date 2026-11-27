#!/usr/bin/env python3
"""Stage109 static QA: source registration, privacy defaults and Azure contract."""
from pathlib import Path
import json, re, sys
ROOT=Path(__file__).resolve().parents[1]
checks=[]
def ck(name, ok, detail=''):
    checks.append({'name':name,'pass':bool(ok),'detail':str(detail)[:400]})
    print(('PASS' if ok else 'FAIL')+' · '+name+((' — '+str(detail)) if detail else ''),flush=True)

def read(path):
    return (ROOT/path).read_text(encoding='utf-8')

cfg=json.loads(read('data/stage109-speaking-intelligence.json'))
boot=read('assets/js/core/boot.js')
stage=read('assets/js/stages/stage109-speaking-intelligence.js')
stage99=read('assets/js/stages/stage99-speaking-mock.js')
sw=read('sw.js')
index=read('index.html')
release=read('assets/js/release-check.js')
release92=json.loads(read('data/stage92-final-release.json'))
worker=read('serverless/stage109-azure-speech-token/worker.mjs')
worker_toml=read('serverless/stage109-azure-speech-token/wrangler.toml')

ck('Stage109 manifest has fixed version and Stage108 source', cfg.get('stage')==109 and cfg.get('release')=='109.0.0-speaking-performance-intelligence' and cfg.get('source_stage')==108)
ck('Cloud speech is disabled in public configuration', cfg['cloud'].get('enabled') is False and cfg['cloud'].get('worker_url')=='' and cfg['cloud'].get('turnstile_site_key')=='')
ck('Guardian approval and per-clip upload consent are both required', cfg['cloud'].get('guardian_approval_required') is True and cfg['cloud'].get('guardian_approval_code_required') is True and cfg['cloud'].get('explicit_clip_upload_consent_required') is True and 'guardianApprovalCode' in stage)
ck('Owner-enable path still requires HTTPS endpoint and all adult consent controls', 'validateCloudConfig(cloud)' in stage and "endpoint.protocol === 'https:'" in stage and 'explicit_clip_upload_consent_required' in stage and "cloud.enabled !== false" not in stage)
ck('Audio decoding has a bounded ten-minute duration ceiling', 'MAX_CLIP_DURATION_MS = 10 * 60 * 1000' in stage and '10 daqiqadan uzun' in stage)
ck('Default British English locale is supported and prosody separation is declared', cfg['cloud'].get('default_locale')=='en-GB' and cfg['cloud'].get('azure_prosody_locale')=='en-US' and cfg['cloud'].get('azure_prosody_for_en_gb') is False and 'enGbProsodyEnabled: false' in stage)
ck('Stage109 reuses Stage99 audio database/store without copying blobs', cfg['storage'].get('database')=='ielts-boost-stage99-speaking-mock-audio-v1' and cfg['storage'].get('audio_store')=='clips' and cfg['storage'].get('persist_audio_copy') is False and 'getClipBlob' in stage99 and 'audioCopied: false' in stage)
ck('Stage99 bridge is read-only and exposes no put/delete methods to Stage109', 'getClipBlob: async id' in stage99 and 'getClipBlob' in stage and 'deleteClip' not in stage)
ck('Stage109 is registered with Stage108, ACL and AWL dependencies', "id:'stage109-speaking-intelligence'" in boot and all(x in boot for x in ["'stage108-speaking-exam-mode'","'stage103-acl-collocation'","'stage107-writing-revision'"]))
ck('Stage109 initializes only after Stage107 and before Final GOAT release gate', boot.find("stage107-writing-revision', 'ready'") < boot.find("ARCH.assertDependencies('stage109-speaking-intelligence')") < boot.find("ARCH.assertDependencies('stage91-production-hardening')") and 'IELTSBoostStage109SpeakingIntelligence.init()' in boot)
ck('Stage92 release gate requires Stage109 readiness', 'stage109-speaking-intelligence' in release92['required_modules'] and "required_modules.includes('stage109-speaking-intelligence')" in release)
ck('PWA shell uses Stage109 cache identity and includes CSS, JS and config', 'ielts-boost-final-goat-120-shell-v1' in sw and '120.0.0-lazy-mock-and-selective-recall' in sw and all(x in sw for x in ['stage109-speaking-intelligence.js','stage109-speaking-intelligence.css','stage109-speaking-intelligence.json']))
ck('Index and manifest expose Stage109 style/release metadata', 'stage109-speaking-intelligence.css' in index and 'Final GOAT · Stage 116' in index and 'Stage 116' in read('manifest.webmanifest'))
ck('Speech SDK is pinned and lazy-loaded only after cloud path', cfg['speech_sdk']['version']=='1.53.0' and cfg['speech_sdk']['lazy_loaded_only_after_cloud_consent'] is True and 'loadSdk()' in stage and 'await loadSdk()' in stage)
ck('Speech analysis uses continuous mode and omits miscue calculation', 'continuousRecognize(sdk' in stage and 'readPronunciationSegments(sdk' in stage and 'enableMiscue: false' in stage and 'continuousMode: true' in stage)
ck('Pronunciation pass explicitly sets locale on SDK recognizer', 'speechConfig.speechRecognitionLanguage = pronunciationConfig.locale' in stage)
ck('Local pause analysis and transcript WPM never claim IELTS band', 'analyseFrameRms' in stage and 'grossWpm' in stage and 'activeWpm' in stage and 'isIeltsBand: false' in stage and 'official_examiner_claim' in json.dumps(cfg))
ck('AWL and ACL are read from learner-local sources and match caveats are visible', 'stage107WritingRevision?.awl?.entries' in stage and 'IELTSBoostStage103ACL?.allEntries' in stage and 'sourceAuthenticated: false' in stage and 'semantik va grammatik' in stage)
ck('Worker rejects audio/transcript payload and only issues token', "allowedKeys = new Set(['locale', 'purpose', 'turnstileToken', 'guardianApprovalCode'])" in worker and 'audio' in worker and 'Unexpected request fields' in worker and '/sts/v1.0/issueToken' in worker)
ck('Worker requires exact origin, Turnstile, guardian hash and rate-limit binding', all(x in worker for x in ['function origins','verifyTurnstile','GUARDIAN_APPROVAL_CODE_SHA256','SPEECH_RATE_LIMITER','ENABLE_AZURE_SPEECH']))
ck('Worker applies IP rate limit before guardian-code verification and rejects insecure origins', worker.find('rateLimit(request, env)') < worker.find('verifyGuardianApproval(body.guardianApprovalCode, env)') and "new URL(origin).protocol === 'https:'" in worker)
ck('Worker is disabled by default and has placeholder origins only', 'ENABLE_AZURE_SPEECH = "false"' in worker_toml and 'YOUR_GITHUB_USERNAME.github.io' in worker_toml and 'AZURE_SPEECH_KEY' not in worker_toml)
ck('No live key, token, or credentials are embedded in browser source/config', 'api_key_in_browser' in json.dumps(cfg) and cfg['cloud']['api_key_in_browser'] is False and not re.search(r'(?i)(?:Ocp-Apim-Subscription-Key|AZURE_SPEECH_KEY\s*=\s*[^R])', stage))
ck('Privacy and Azure setup docs are present', (ROOT/'serverless/stage109-azure-speech-token/README_UZ.md').exists() and 'guardian' in read('serverless/stage109-azure-speech-token/README_UZ.md').lower())
ck('Stage109 CSS is responsive and reduced-motion aware', '@media(max-width:620px)' in read('assets/css/stage109-speaking-intelligence.css') and 'prefers-reduced-motion:reduce' in read('assets/css/stage109-speaking-intelligence.css'))
ck('Browser, unit and Worker suites are part of the package and historical CI runner', all(x in read('package.json') for x in ['run_stage109_speaking_intelligence.js','run_stage109_speech_worker.mjs','run_stage109_static_qa.py','browser_stage109_smoke.py']) and all(x in read('tests/run_final_goat_ci.py') for x in ['tests/run_stage109_speaking_intelligence.js','tests/run_stage109_speech_worker.mjs','tests/run_stage109_static_qa.py','tests/browser_stage109_smoke.py']) and 'run_final_goat_ci.py' in read('.github/workflows/ci.yml'))

failed=[x for x in checks if not x['pass']]
report={'release':cfg['release'],'suite':'Stage109 static and security contract QA','passed':len(checks)-len(failed),'failed':len(failed),'total':len(checks),'checks':checks}
(ROOT/'docs').mkdir(exist_ok=True)
(ROOT/'docs/STAGE109_STATIC_QA.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print(f"\nSTAGE 109 STATIC QA: {report['passed']}/{report['total']} PASS")
if failed: sys.exit(1)
