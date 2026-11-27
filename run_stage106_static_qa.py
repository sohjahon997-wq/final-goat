#!/usr/bin/env python3
"""Stage106 source alignment, backend security, privacy, PWA and release static QA."""
from pathlib import Path
import hashlib, json, subprocess, sys
ROOT = Path(__file__).resolve().parents[1]
checks = []
def ck(name, ok, detail=''):
    checks.append({'name': name, 'pass': bool(ok), 'detail': str(detail)[:900]})
def read(path): return (ROOT / path).read_text(encoding='utf-8')
def j(path): return json.loads(read(path))
def sha(path): return hashlib.sha256((ROOT / path).read_bytes()).hexdigest()
try:
    cfg = j('data/stage106-ai-writing-scoring.json')
    rubric = j('data/stage106-writing-rubric-map.json')
    worker = read('serverless/cloudflare-worker/worker.mjs')
    client = read('assets/js/stages/stage106-ai-writing-scoring.js')
    s87 = read('assets/js/stages/stage87-writing-assessment.js')
    boot = read('assets/js/core/boot.js')
    sw = read('sw.js')
    index = read('index.html')
    manifest = j('manifest.webmanifest')
    release = j('data/stage92-final-release.json')
    s91 = j('data/stage91-production-hardening.json')
    wrangler = read('serverless/cloudflare-worker/wrangler.toml')
    guide = read('docs/STAGE106_CLOUDFLARE_DEPLOYMENT_UZ.md')
    source_map = read('docs/STAGE106_SOURCE_ALIGNMENT_UZ.md')
    ci = read('.github/workflows/ci.yml'); deploy = read('.github/workflows/deploy.yml')
    runner = read('tests/run_final_goat_ci.py'); merger = read('tests/merge_final_goat_ci_reports.py')
    relcheck = read('assets/js/release-check.js')

    expected_task1 = ['task_achievement', 'coherence_cohesion', 'lexical_resource', 'grammatical_range_accuracy']
    expected_task2 = ['task_response', 'coherence_cohesion', 'lexical_resource', 'grammatical_range_accuracy']
    ck('Stage106 config declares correct four IELTS Academic criteria for both tasks',
       cfg.get('stage') == 106 and cfg['assessment'].get('task1_criteria') == expected_task1 and cfg['assessment'].get('task2_criteria') == expected_task2)
    ck('Every criterion has equal within-task weight and band scale uses half-band increments',
       cfg['assessment'].get('criteria_within_task_weight') == 0.25 and cfg['assessment'].get('band_min') == 0 and cfg['assessment'].get('band_max') == 9 and cfg['assessment'].get('band_step') == 0.5)
    ck('Task 1/Task 2 weighting is 1:2 only when combined; AI overall score is rejected',
       cfg['assessment'].get('task1_share') == 1/3 and cfg['assessment'].get('task2_share') == 2/3 and cfg['assessment'].get('overall_band_from_model_accepted') is False and cfg['assessment'].get('task_mean_calculated_server_side') is True)
    ck('Uploaded sample material is represented by four correct whole-task anchors only',
       len(cfg['calibration']['benchmark_anchors']) == 4 and {x['reported_whole_task_band'] for x in cfg['calibration']['benchmark_anchors']} == {4, 6, 5.5, 7.5} and all(x['criterion_level_gold_labels'] is False for x in cfg['calibration']['benchmark_anchors']))
    ck('No false statistical calibration claim or automatic score adjustment',
       cfg['calibration']['benchmark_status'] == 'reference-anchors-only-not-statistically-calibrated' and cfg['calibration']['automatic_score_adjustment'] is False and 'not statistically calibrated' in worker)
    ck('May 2023 band guidance is paraphrased and correctly scoped to Task1/Task2',
       'updated May 2023' in rubric.get('descriptor_source', '') and all(k in rubric for k in ['task1', 'task2', 'shared']) and 'not copied' in rubric.get('copyright_policy', '').lower())
    ck('Browser consumes and validates the May 2023 band map and exposes ten band cues per criterion',
       'RUBRIC_URL' in client and 'rubricData' in client and 'Object.keys(x.band_cues || {}).length !== 10' in client and 'renderRubric(task, criteria)' in client)
    ck('Programmatic checks → AI scoring → evidence validation → uncertainty → human comparison pipeline is explicit',
       len(cfg.get('pipeline', [])) >= 6 and 'Stage105 deterministic advisory checks' in cfg['pipeline'][0] and 'Local-only optional human-vs-AI criterion comparison' in cfg['pipeline'][-1])

    ck('Cloudflare Worker fails closed on non-allowlisted Origin and exact CORS origin only',
       'allowedOrigins(env).includes(origin)' in worker and "'access-control-allow-origin': origin" in worker and 'Access-Control-Allow-Origin: *' not in worker)
    ck('API secrets are read only from server-side Worker environment bindings',
       'env.OPENAI_API_KEY' in worker and 'env.TURNSTILE_SECRET' in worker and 'wrangler secret put OPENAI_API_KEY' in guide and 'OPENAI_API_KEY' not in client)
    ck('Provider request disables application storage and Worker does not log or persist learner content',
       'store: false' in worker and 'console.log' not in worker and 'console.error' not in worker and 'localStorage' not in worker and 'indexedDB' not in worker)
    ck('Consent, Turnstile verification, rate limiting, request caps and upstream timeout are enforced',
       'explicit_consent_required' in worker and 'verifyTurnstile' in worker and 'AI_RATE_LIMITER.limit' in worker and 'MAX_BODY_BYTES' in worker and 'MAX_DRAFT_CHARS' in worker and 'MAX_PROMPT_CHARS' in worker and 'MAX_VISUAL_BRIEF_CHARS' in worker and '45000' in worker)
    ck('Turnstile result hostname is checked against server-side hostname allowlist',
       'TURNSTILE_HOSTNAMES' in worker and 'allowedHosts.includes' in worker and 'TURNSTILE_HOSTNAMES' in wrangler)
    ck('Provider uses strict task-specific Structured Outputs schema with four criteria',
       "type: 'json_schema'" in worker and 'strict: true' in worker and 'additionalProperties: false' in worker and 'scoreSchemaForTask' in worker)
    ck('Task1 schema excludes Task Response; Task2 schema excludes Task Achievement',
       "['task_achievement', 'coherence_cohesion'" in worker and "['task_response', 'coherence_cohesion'" in worker)
    ck('Server recalculates word count instead of trusting submitted client statistics',
       'function countWords(text)' in worker and 'const wordCount = countWords(input.draft)' in worker)
    ck('Every criterion quote must match the learner draft and explanation/action have minimum content',
       'containsExactEvidence(input.draft, item.evidence_quote)' in worker and 'item.evidence_quote' in worker and 'model_evidence_not_in_draft' in worker and 'model_explanation_incomplete' in worker)
    ck('Server calculates the task mean and does not accept AI-provided overall score',
       'const taskMean = Number((scoreValues.reduce' in worker and 'task_mean: taskMean' in worker and 'overall_band' not in worker)
    ck('Uncertainty index is a heuristic, not a probability or score deduction',
       cfg['uncertainty'].get('is_probability') is False and cfg['uncertainty'].get('never_apply_automatic_band_deduction') is True and 'score_adjustment: 0' in worker)
    ck('Worker exposes stateless health endpoint and generic failure responses',
       "url.pathname === '/api/health'" in worker and "storage: 'stateless'" in worker and 'No score has been saved.' in worker)

    ck('Browser only enables AI after endpoint and public site key are deliberately configured',
       cfg['serverless'].get('endpoint_url') == '' and cfg['serverless'].get('turnstile_site_key') == '' and 'function configured()' in client and 'data-s106-action="assess"' in client)
    ck('Browser sends only after explicit consent, valid prompt/draft and Turnstile token',
       'data-s106-consent' in client and 'if (!consent)' in client and 'if (!token)' in client and 'turnstileToken: token' in client)
    ck('Browser never contains server API key, uses no credentials, no-store and no referrer',
       'OPENAI_API_KEY' not in client and "credentials: 'omit'" in client and "cache: 'no-store'" in client and "referrerPolicy: 'no-referrer'" in client)
    ck('Stage87 assessment UI embeds Stage106 and persists only assessment metadata via its existing save bridge',
       'IELTSBoostStage106WritingScoring?.renderUI' in s87 and 'stage106Calibration' in s87 and 'promptStored:false' in s87 and 'draftFingerprint' in s87)
    ck('Human comparison is local-only and cannot change score or retrain the model',
       'localOnly: true' in client and 'usedForModelTraining: false' in client and 'does not calibrate or retrain' in client.lower() and 'CORE.updateState' in client)
    ck('Learner-facing copy clearly disclaims official examiner status and probability interpretation',
       'Not an official IELTS score' in client and 'not probabilities' in client and 'Practice feedback only' in cfg['disclaimer'])

    ck('Stage106 boot registration declares Stage87 and Stage105 dependencies',
       "id:'stage106-writing-ai-scoring', version:'106.0.0-calibrated-writing-ai-scoring'" in boot and "dependencies:['stage87-writing-assessment','stage105-writing-guardrails']" in boot)
    ck('Stage106 boots after Stage105 and validates the benchmark/consent/key-safety contract',
       boot.index('IELTSBoostStage105WritingGuardrails.init()') < boot.index('IELTSBoostStage106WritingScoring.init()') and all(x in boot for x in ['stage106Info.task1Criteria !== 4','stage106Info.task2Criteria !== 4','stage106Info.benchmarkStatisticallyCalibrated !== false','stage106Info.apiKeyClientSide !== false',"stage106Info.rubricBandsPerCriterion !== 10", "stage106Info.descriptorUpdate !== 'May 2023'"]))
    ck('Stage106 is declared required by the Final GOAT release contract', 'stage106-writing-ai-scoring' in release.get('required_modules', []))
    ck('Stage106 CSS, JS and JSON configs are present in PWA shell',
       all(x in sw for x in ['stage106-ai-writing-scoring.css','stage106-ai-writing-scoring.js','stage106-ai-writing-scoring.json','stage106-writing-rubric-map.json']))
    ck('Current PWA shell, manifest and Stage91 diagnostics identify Stage106',
       all(x in sw for x in ['ielts-boost-final-goat-120-shell-v1','stage106-ai-writing-scoring.css','stage106-ai-writing-scoring.js','stage106-ai-writing-scoring.json']) and manifest.get('name', '').endswith('Final GOAT · Stage 116') and s91['service_worker']['shell_cache'] == 'ielts-boost-final-goat-120-shell-v1' and 'stage106-ai-writing-scoring.css' in index)
    ck('Public package includes no live Cloudflare credentials or provider key',
       'YOUR_GITHUB_USERNAME.github.io' in wrangler and not any(x in wrangler for x in ['sk-proj-', 'sk-live-', 'Bearer ']) and '.dev.vars' in read('.gitignore'))
    ck('Deployment guide discloses setup steps and lack of live deployment credentials',
       'wrangler secret put OPENAI_API_KEY' in guide and 'wrangler secret put TURNSTILE_SECRET' in guide and 'endpoint_url' in guide and 'hali' in guide.lower())
    ck('GitHub Actions runs pinned Node 26 and Stage106 worker/client/static/browser suites',
       'node-version: 26.13.1' in ci and 'run_final_goat_ci.py' in ci and all(x in runner for x in ['tests/run_stage106_worker.mjs','tests/run_stage106_client.js','tests/run_stage106_static_qa.py','tests/browser_stage106_smoke.py']))

    import ast
    tree = ast.parse(runner); commands = []
    for node in tree.body:
        if isinstance(node, ast.Assign) and any(isinstance(t, ast.Name) and t.id == 'commands' for t in node.targets):
            commands = ast.literal_eval(node.value)
    ck('Full regression runner appends Stage106 worker, client, static and browser tests',
       len(commands) == 90 and ['node', 'tests/run_stage106_worker.mjs'] in commands and ['python3', 'tests/browser_stage106_smoke.py'] in commands and ['node', 'tests/run_stage107_revision.js'] in commands and ['python3', 'tests/run_stage106_handoff_static.py'] in commands)
    ck('CI merger covers ten adjacent ranges through command 90', all(x in merger for x in ['(71, 74)', '(75, 78)', '(86, 88)', '(89, 90)', 'range(1, 91)', '90/90 PASS']))

    protected_hash = sha('data/app-data.json')
    current_data = j('data/app-data.json')
    stage114_transition = j('docs/STAGE114_READING_TRANSITION_MANIFEST.json').get('stage113_to_stage114', {})
    contract = read('assets/js/core/contract.js')
    article_vocab_count = sum(1 for w in current_data.get('words', []) if (w.get('source') or '').startswith('61 Articles for IELTS · Article '))
    app_data_keys = stage114_transition.get('app_data_changed_top_level_keys', [])
    ck('Stage115 Reading source migration is narrowly manifested and non-Reading vocabulary remains outside its changed top-level keys',
       stage114_transition.get('app_data_current_sha256') == protected_hash and protected_hash in contract and 'words' not in app_data_keys and 'vocabularyExpert' not in app_data_keys and article_vocab_count == 668,
       f'app-data SHA pinned; top-level changed keys={app_data_keys}; 61 Articles vocabulary entries={article_vocab_count}/668')
    ck('No publisher books, IELTS source PDFs, or audio archives are bundled in public release',
       not list(ROOT.rglob('*.pdf')) and not list(ROOT.rglob('*.rar')))
    syntax_files = [
        'serverless/cloudflare-worker/worker.mjs', 'assets/js/stages/stage106-ai-writing-scoring.js',
        'assets/js/stages/stage87-writing-assessment.js', 'assets/js/core/boot.js', 'assets/js/release-check.js', 'sw.js'
    ]
    bad = []
    for f in syntax_files:
        result = subprocess.run(['node', '--check', str(ROOT / f)], capture_output=True, text=True)
        if result.returncode: bad.append((f, result.stderr[:500]))
    ck('All Stage106 and affected runtime JavaScript files pass syntax checks', not bad, bad)
    for f in ['tests/run_stage106_worker.mjs', 'tests/run_stage106_client.js']:
        result = subprocess.run(['node', '--check', str(ROOT / f)], capture_output=True, text=True)
        if result.returncode: bad.append((f, result.stderr[:500]))
    ck('New worker/client test runners pass syntax checks', not bad, bad)
except Exception as e:
    ck('Stage106 static QA completes without fatal exception', False, repr(e))
passed = sum(x['pass'] for x in checks); failed = len(checks) - passed
report = {'release': '106.0.0-calibrated-writing-ai-scoring', 'suite': 'Stage106 IELTS source alignment, backend security, privacy, calibration, PWA and release static QA', 'passed': passed, 'failed': failed, 'total': len(checks), 'checks': checks, 'scope_note': 'Backend and frontend are implemented but not deployed to a live Cloudflare/OpenAI account. The learner-facing live AI action intentionally remains disabled until the project owner configures the Worker URL, Turnstile public site key, and server-side secrets.'}
(ROOT / 'docs').mkdir(exist_ok=True)
(ROOT / 'docs' / 'STAGE106_STATIC_QA.json').write_text(json.dumps(report, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
print(f"STAGE 106 STATIC QA: {passed}/{len(checks)} PASS; {failed} FAIL")
for x in checks:
    if not x['pass']: print('FAIL', x['name'], x['detail'])
sys.exit(1 if failed else 0)
