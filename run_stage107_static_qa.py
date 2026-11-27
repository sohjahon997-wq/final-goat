#!/usr/bin/env python3
"""Stage107 source, dependency, privacy, PWA and protected-data static QA."""
from pathlib import Path
import hashlib, json, subprocess, sys
ROOT = Path(__file__).resolve().parents[1]
checks = []
def ck(name, ok, detail=''):
    checks.append({'name': name, 'pass': bool(ok), 'detail': str(detail)[:900]})
def read(path): return (ROOT / path).read_text(encoding='utf-8')
def load(path): return json.loads(read(path))
try:
    s107 = read('assets/js/stages/stage107-writing-revision.js')
    css = read('assets/css/stage107-writing-revision.css')
    boot = read('assets/js/core/boot.js')
    registry = read('assets/js/core/module-registry.js')
    s87 = read('assets/js/stages/stage87-writing-assessment.js')
    index = read('index.html')
    sw = read('sw.js')
    release = read('assets/js/release-check.js')
    manifest = load('manifest.webmanifest')
    s91 = load('data/stage91-production-hardening.json')
    s92 = load('data/stage92-final-release.json')
    stage58 = load('data/stage58-vocabulary.json')
    stage103 = load('data/stage103-acl-manifest.json')
    ci = read('.github/workflows/ci.yml')
    deploy = read('.github/workflows/deploy.yml')
    runner = read('tests/run_final_goat_ci.py')
    merger = read('tests/merge_final_goat_ci_reports.py')
    pkg = load('package.json')
    ck('Stage107 module is versioned and exposes analysis, AWL import, revisions and truthful limitations',
       "const VERSION = '107.0.0-writing-revision-lexical-intelligence'" in s107 and all(x in s107 for x in ['function analyse(input', 'function validateAWL(rows)', 'function importAWL(file)', 'function saveRevision(index', 'weakestParagraphIndex', 'contextualReplacementReview', 'nearAclCandidates', 'noNetworkEssayUpload: true']))
    ck('Weakest-paragraph ranking is driven by risk signals and does not penalise correct ACL/AWL use',
       'priority += Math.min(12, collocations.length' not in s107 and 'priority += Math.min(8, awl.length)' not in s107 and 'Correct lexical evidence is not a weakness' in s107)
    ck('Prompt phrase echo and repeated content terms are visible, but required technical terms are not forced into synonyms',
       all(x in s107 for x in ['promptEchoPhrases', 'repeatedTerms', 'Paraphrase — ma’noni saqlab', 'No synonym is automatically substituted']))
    ck('Contextual paraphrase bank uses the existing 50 nuanced Stage58 concepts',
       stage58.get('schemaVersion') == 2 and stage58.get('count') == 50 and len(stage58.get('items', [])) == 50 and 'warning' in s107 and 'nuance' in s107)
    ck('Possible synonym substitutions are review candidates, never auto-labelled as wrong or auto-replaced',
       'function contextualReplacementReview' in s107 and 'No synonym is automatically substituted' in s107 and 'noAutomaticSynonymReplacement: true' in s107 and 'Context and grammar still require human review' in s107)
    ck('ACL matcher uses the Stage103 import bank and distinguishes exact hits from separated-component hints',
       'IELTSBoostStage103ACL?.allEntries?.()' in s107 and 'function nearAclCandidates' in s107 and 'const exactIds = new Set(aclMatches(text).map(x => x.id))' in s107 and stage103.get('source', {}).get('expected_entries') == 2469)
    ck('Stage107 keeps complete Pearson ACL list out of public data and expects learner local import',
       not (ROOT / 'data/stage107-acl-full.json').exists() and 'learner-imported' in read('assets/js/stages/stage103-acl-collocation.js') and stage103.get('privacy', {}).get('local_only') is True)
    ck('AWL importer validates source rows, duplicates, sublists and full 570-family distribution',
       all(x in s107 for x in ['AWL_EXPECTED = 570', 'MAX_IMPORT_BYTES', 'headword,forms,sublist', 'expectedShape', 'duplicate', 'learner-supplied AWL copy', 'sourceAuthenticated: false', 'source authenticity not independently verified']) and "rows.length === AWL_EXPECTED" in s107)
    ck('No full AWL publisher/source dump is embedded; only the learner 50-item contextual bank is built in',
       not (ROOT / 'data/stage107-awl-full.json').exists() and len(stage58.get('items', [])) == 50)
    ck('Grammar checks are explicitly heuristic, advisory and not presented as exhaustive proofreading',
       'pattern-based suggestions' in s107 and 'false positives and missed errors are possible' in s107 and 'not an IELTS band' in s107)
    ck('Revision workspace requires learner edit and explicit save/replace; it does not auto-rewrite the essay',
       all(x in s107 for x in ['data-s107-revised', 'save-revision', 'apply-revision', 'saveDraft', 'Original paragraph avtomatik o‘zgartirilmaydi']))
    ck('Revision history is namespaced, local, bounded and records before/after provenance',
       'stage107WritingRevision' in s107 and "box.revisions.length > 200" in s107 and 'beforeDraftFingerprintHint' in s107 and 'localOnly: true' in s107)
    ck('Applying a paragraph is conflict-checked against the latest current draft before Stage86 save',
       "Essay tahlildan keyin o‘zgargan" in s107 and 'IELTSBoostStage86WritingStudio' in s107 and 'saveDraft' in s107)
    ck('No essay/AWL upload, API key, XMLHttpRequest or beacon call exists in Stage107 module',
       all(x not in s107 for x in ['XMLHttpRequest', 'sendBeacon', 'OPENAI_API_KEY', 'TURNSTILE_SECRET', '/api/assess']) and s107.count('fetch(') == 1)
    ck('Only the existing contextual vocabulary JSON is fetched with same-origin GET and no draft is serialized to network',
       "fetch('./data/stage58-vocabulary.json'" in s107 and "credentials: 'same-origin'" in s107 and 'noNetworkEssayUpload' in s107)
    ck('Stage87 Writing Assessment renders Stage107 under the current task/draft context',
       'IELTSBoostStage107WritingRevision?.renderUI?.({task:t,day:c.day,draft:c.draft||\'\'})' in s87)
    ck('Boot registry declares correct version and dependencies after Stage103 and before Final GOAT release',
       "id:'stage107-writing-revision', version:'107.0.0-writing-revision-lexical-intelligence'" in boot and all(x in boot for x in ["dependencies:['stage86-writing-studio','stage87-writing-assessment','stage88-vocabulary-master','stage103-acl-collocation','stage105-writing-guardrails','stage106-writing-ai-scoring']", 'IELTSBoostStage107WritingRevision.init()', "stage107Info.contextualParaphrase !== 50"]) and boot.index('IELTSBoostStage103ACL.init()') < boot.index('IELTSBoostStage107WritingRevision.init()') < boot.index('IELTSBoostStage92FinalRelease.init()'))
    ck('Stage92 required-module gate includes Stage107 without changing Stage92 compatibility release',
       'stage107-writing-revision' in s92.get('required_modules', []) and s92.get('release') == '92.0.0-final-goat')
    ck('Stage107 CSS is responsive and linked in the app head',
       'stage107-writing-revision.css' in index and '@media(max-width:680px)' in css and '.s107-grid{grid-template-columns:1fr}' in css)
    ck('Service Worker shell caches Stage107 JS/CSS and advances cache identity while preserving shared audio/data caches',
       all(x in sw for x in ['stage107-writing-revision.js', 'stage107-writing-revision.css', 'ielts-boost-final-goat-120-shell-v1', './assets/js/core/vocabulary-shard-loader.js', 'ielts-boost-final-stage-audio', 'ielts-boost-final-stage-96-day-data-v1']))
    ck('Manifest, index, Stage91 config and preflight agree on Stage107 shell; stable repository scope stays final-goat',
       manifest.get('name', '').endswith('Final GOAT · Stage 116') and manifest.get('short_name') == 'IELTS Boost' and manifest.get('scope') == './' and 'IELTS Boost · Final GOAT · Stage 116' in index and s91.get('service_worker', {}).get('shell_cache') == 'ielts-boost-final-goat-120-shell-v1' and '110.0.0-weekly-mentor-review-export' in release)
    ck('CI runs the historical Stage107 regression and handoff checks; Pages deploy waits for the exact successful CI commit',
       'run_final_goat_ci.py' in ci and all(x in runner for x in ['tests/run_stage107_revision.js', 'tests/run_stage107_static_qa.py', 'tests/browser_stage107_smoke.py', 'tests/run_stage106_handoff_static.py']) and 'workflow_run:' in deploy and 'github.event.workflow_run.head_sha' in deploy)
    ck('Final regression runner and report merger cover 90 command groups in ten adjacent batches',
       'tests/run_stage107_revision.js' in runner and 'tests/run_stage107_static_qa.py' in runner and 'tests/browser_stage107_smoke.py' in runner and 'tests/run_stage106_handoff_static.py' in runner and 'range(1, 91)' in merger and '90/90 PASS' in merger and '(89, 90)' in merger)
    ck('Node package scripts expose Stage107 and retain Stage106 tests; Node24 requirement for FSRS6 remains',
       tuple(int(part) for part in pkg.get('version', '0.0.0').split('.')[:3]) >= (114, 0, 0) and pkg.get('engines', {}).get('node') == '>=24.0.0' and 'test:stage107' in pkg.get('scripts', {}) and 'test:stage106-final' in pkg.get('scripts', {}) and 'test:stage110' in pkg.get('scripts', {}))
    ck('Stage106 owner handoff and live-health script are included without any API secret or production key',
       (ROOT / 'docs/STAGE106_FINAL_HANDOFF_UZ.md').is_file() and (ROOT / 'scripts/check_stage106_live.mjs').is_file() and not (ROOT / 'serverless/cloudflare-worker/.dev.vars').exists() and load('data/stage106-ai-writing-scoring.json').get('provider', {}).get('api_key_location') == 'Cloudflare Worker secret OPENAI_API_KEY' and load('data/stage106-ai-writing-scoring.json').get('serverless', {}).get('endpoint_url') == '')
    app_hash = hashlib.sha256((ROOT / 'data/app-data.json').read_bytes()).hexdigest()
    app_data = load('data/app-data.json')
    transition114 = load('docs/STAGE114_READING_TRANSITION_MANIFEST.json').get('stage113_to_stage114', {})
    contract = read('assets/js/core/contract.js')
    article_vocab_count = sum(1 for w in app_data.get('words', []) if (w.get('source') or '').startswith('61 Articles for IELTS · Article '))
    ck('Stage115 Reading transition is precisely scoped; Stage106/107 Writing and vocabulary source data remain intact',
       app_hash == transition114.get('app_data_current_sha256') and app_hash in contract and transition114.get('app_data_changed_top_level_keys') == ['meta', 'readingSourcePacks', 'stage64Curriculum', 'stage96Index'] and article_vocab_count == 668,
       f'app-data pin verified; changed top-level keys={transition114.get("app_data_changed_top_level_keys")}; article vocabulary={article_vocab_count}/668')
    ck('No publisher PDF, RAR, API secret or learner progress dump is included in public package source tree',
       not list(ROOT.rglob('*.pdf')) and not list(ROOT.rglob('*.rar')) and not list(ROOT.rglob('.dev.vars')) and not list(ROOT.rglob('*.pem')))
    # Syntax check all JavaScript and ESM files in the source tree.
    js_files = list(ROOT.rglob('*.js')) + list(ROOT.rglob('*.mjs'))
    bad = []
    for f in js_files:
        p = subprocess.run(['node', '--check', str(f)], capture_output=True, text=True)
        if p.returncode: bad.append((str(f.relative_to(ROOT)), p.stderr[:400]))
    ck('All repository JavaScript files pass Node syntax checking', not bad, f'{len(js_files)-len(bad)}/{len(js_files)}; {bad[:3]}')
except Exception as exc:
    ck('Static QA completes without fatal exception', False, repr(exc))

passed = sum(x['pass'] for x in checks); failed = len(checks) - passed
out = {'release': '110.0.0-weekly-mentor-review-export', 'suite': 'Stage107 revision/lexical functionality, privacy, source integrity, boot/PWA wiring and Stage106 handoff', 'passed': passed, 'failed': failed, 'total': len(checks), 'checks': checks,
       'scope_note': 'Heuristic revision triage is not an IELTS band or a complete grammar checker. ACL/AWL evidence does not prove correct usage. Full Pearson ACL and AWL source lists are not redistributed; learner imports lawful personal copies locally. Stage106 live deployment remains an owner-operated external activation.'}
(ROOT / 'docs').mkdir(exist_ok=True); (ROOT / 'docs/STAGE107_STATIC_QA.json').write_text(json.dumps(out, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
print(f"STAGE 107 STATIC QA: {passed}/{len(checks)} PASS; {failed} FAIL")
for row in checks:
    if not row['pass']: print('FAIL', row['name'], row['detail'])
sys.exit(1 if failed else 0)
