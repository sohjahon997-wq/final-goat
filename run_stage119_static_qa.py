#!/usr/bin/env python3
"""Stage119 static acceptance checks. Checks source wiring, not live external services."""
from pathlib import Path
import re
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[1]
checks = []

def read(rel):
    p = ROOT / rel
    if not p.is_file():
        raise AssertionError(f"missing file: {rel}")
    return p.read_text(encoding="utf-8")

def check(name, condition):
    if not condition:
        raise AssertionError(name)
    checks.append(name)
    print("PASS", name)

index = read("index.html")
boot = read("assets/js/core/boot.js")
registry = read("assets/js/core/module-registry.js")
feature = read("assets/js/core/stage119-feature-loader.js")
sw = read("sw.js")
shard = read("assets/js/core/vocabulary-shard-loader.js")
stage88 = read("assets/js/stages/stage88-vocabulary-master.js")
legacy = read("assets/js/compat/legacy-core.js")
compat = read("assets/js/compat/stage119-vocabulary-search-compat.js")
skill_vocab = read("assets/js/modules/skill-vocabulary.js")
fsrs = read("assets/js/stages/stage104-fsrs-study-plan.js")
contract = read("assets/js/core/learning-intelligence-contract.js")
stage90 = read("assets/js/stages/stage90-learning-loop.js")
acl = read("assets/js/stages/stage103-acl-collocation.js")
awl = read("assets/js/stages/stage115-vocabulary-intelligence.js")
worker = read("serverless/cloudflare-worker/worker.mjs")
writing = read("assets/js/stages/stage106-ai-writing-scoring.js")
config = read("data/stage106-ai-writing-scoring.json")
package = read("package.json")
ci = read(".github/workflows/ci.yml")

# Demand-loaded mock tools: no static script/style eager imports.
check("Stage97/98/100/101/102 scripts are absent from index eager imports",
      not any(x in index for x in ["stages/stage97-computer-mode.js", "stages/stage98-listening-mock-voice.js", "stages/stage100-full-mock.js", "stages/stage101-mock-diagnostic.js", "stages/stage102-mock-progress-timeline.js"]))
check("Mock tool styles are absent from index eager imports",
      not any(x in index for x in ["stage97-computer-mode.css", "stage98-listening-mock-voice.css", "stage100-full-mock.css", "stage101-mock-diagnostic.css", "stage102-mock-progress.css"]))
check("Stage119 lazy loader is loaded before boot",
      index.index("stage119-feature-loader.js") < index.index("core/boot.js"))
check("Boot registers the five mock modules and preserves Stage99 boot dependency",
      all(x in boot for x in ["stage97-computer-mode", "stage98-listening-mock", "stage100-full-mock", "stage101-mock-diagnostic", "stage102-mock-progress", "stage99-speaking-mock"]))
check("Boot does not eagerly load Stage97/98/100/101/102 scripts",
      not re.search(r"loadScript\([^\n]*stage(?:97-computer-mode|98-listening-mock-voice|100-full-mock|101-mock-diagnostic|102-mock-progress)", boot))
check("Feature loader demands modules only on Mock route and loads styles once",
      all(x in feature for x in ["CORE()?.getPage?.() === 'mock'", "ARCH.loadModule", "STYLE_IDS", "Qayta urinish"]))
check("Registry records module state, dependencies, retry and request deduplication",
      all(x in registry for x in ["function loadModule", "loading.has(id)", "assertDependencies(id)", "loading.delete(id)", "loaderVersion: '119.0.0-registry-loader'"]))

# Vocabulary selective path.
check("Vocabulary loader exports compact search-index and ID-based APIs",
      all(x in shard for x in ["async function loadSearchIndex", "function searchRecords", "async function loadIds", "loadSearchIndex,", "searchRecords,", "loadIds,"]))
check("Stage88 renders only the current selected page via selective IDs",
      all(x in stage88 for x in ["VOCAB.loadSearchIndex()", "VOCAB.searchRecords", "VOCAB.loadIds(result.ids)", "VOCAB.releaseShards(result.ids)"]))
check("Stage88 does not fetch the complete 19K word set through loadAll",
      "VOCAB.loadAll" not in stage88 and "loader.loadAll" not in stage88)
check("Legacy Vocabulary compatibility adapter is externalized from compatibility core",
      "Stage119: selectable legacy Vocabulary search adapter" in compat and "IELTSBoostStage119VocabularyCompat" in compat)
check("Legacy compatibility bridge exposes a narrow Vocabulary scope",
      "IELTSBoostCoreInternals" in legacy and "getVocabularySearchScope" in legacy and "renderWordResults" in legacy)
check("PWA health and offline-audio utilities are extracted from the legacy core",
      "getPwaToolsScope" in legacy and "stage119-pwa-tools.js" in boot and "stage119-pwa-tools.js" in sw and "stage119-pwa-tools.js" in read("tools/build_pages_artifact.py"))
check("Stage119 compatibility full-loader remains an explicit manual API; Stage120 recall-game uses a selective five-word pool",
      "ensureVocabularyGamePool" in skill_vocab and "loader.loadIds(ids)" in skill_vocab and "loadAll()" in skill_vocab)
check("Legacy compatibility core was reduced from the Stage118 baseline",
      (ROOT / "assets/js/compat/legacy-core.js").stat().st_size < 552848)

# FSRS adaptive policy integration.
check("Adaptive limit is stored separately from existing FSRS schema",
      all(x in fsrs for x in ["stage119LearningPolicy", "learningRoot", "persistLearning"]))
check("FSRS uses rolling 7-day Good/Easy recall-confidence proxy and disclaims test accuracy",
      all(x in fsrs for x in ["last-seven-day-fsrs-good-easy-recall-confidence-proxy", "Good/Easy ratinglar", "mustaqil test accuracy"]))
check("Adaptive limit preserves all due reviews and supports explicit 20-word opt-in",
      all(x in contract for x in ["dueReviewsCapped: false", "POLICY.maxNewWordsPerDay", "explicitOptIn"]))
check("Vocabulary Master, ACL and AWL recognition gate new FSRS cards",
      all(x in stage88 for x in ["canIntroduceNewWord", "recordNewWordIntroduction"]) and
      all(x in acl for x in ["canIntroduceNewWord", "recordNewWordIntroduction"]) and
      all(x in awl for x in ["canIntroduceNewWord", "recordNewWordIntroduction"]))
check("Learning Loop displays limit, progress and learner-reported load controls",
      all(x in stage90 for x in ["Adaptive daily learning", "s119-study-load", "s119-high-load", "due takrorlashlarni cheklamaydi"]))

# Smart Fix: integrated but not live without owner secrets/config.
check("Cloudflare Worker provides consent-gated Smart Fix endpoint and allowlisted official descriptor ref",
      all(x in worker for x in ["/api/smart-fix", "SMART_FIX_SOURCE_REF", "IELTS-Writing-Band-Descriptors-May-2023", "turnstile", "store: false"]))
check("Worker validates exact draft quote offsets and sentence-level evidence",
      all(x in worker for x in ["originalText", "input.draft.indexOf(originalText)", "meaningPreserved", "criterionFeedback", "smart_fix_evidence_ambiguous"]))
check("Writing UI provides Smart Fix and validates the structured response",
      all(x in writing for x in ["data-s106-action=\"smart-fix\"", "validateSmartFixResult", "/api/smart-fix", "consent"]))
check("Live Worker endpoint and Turnstile public key remain blank until owner configures deployment",
      '"endpoint_url": ""' in config and '"turnstile_site_key": ""' in config)

# SW + CI + package wiring.
check("Service Worker shell includes Stage119 infrastructure loaders under the Stage120 release",
      all(x in sw for x in ["stage119-feature-loader.js", "stage119-vocabulary-search-compat.js", "stage119-pwa-tools.js", "ielts-boost-final-goat-120-shell-v1"]))
check("Service Worker does not precache lazy mock scripts or styles",
      not any(x in sw.split("const SHELL = [", 1)[1].split("];", 1)[0] for x in ["stage97-computer-mode.js", "stage98-listening-mock-voice.js", "stage100-full-mock.js", "stage101-mock-diagnostic.js", "stage102-mock-progress-timeline.js", "stage97-computer-mode.css"]))
check("Service Worker uses on-demand vocabulary search cache",
      all(x in sw for x in ["VOCAB_CACHE", "vocabulary-search", "shard-\\d{2}"]))
check("Stage119 npm test includes focused integration suites and static QA",
      all(x in package for x in ["test:stage119", "run_stage119_feature_loader.js", "run_stage119_vocabulary_compat.js", "run_stage119_smart_fix_worker.mjs", "run_stage119_static_qa.py"]))
check("GitHub Actions runs Stage119 acceptance after Stage118",
      "Run Stage 118 foundation reconstruction acceptance" in ci and "Run Stage 119 intelligence integration acceptance" in ci and ci.index("Run Stage 118 foundation reconstruction acceptance") < ci.index("Run Stage 119 intelligence integration acceptance"))

# Syntax check all modified runtime JS files.
syntax_files = [
    "assets/js/core/module-registry.js", "assets/js/core/boot.js", "assets/js/core/stage119-feature-loader.js",
    "assets/js/core/vocabulary-shard-loader.js", "assets/js/compat/legacy-core.js",
    "assets/js/compat/stage119-vocabulary-search-compat.js", "assets/js/compat/stage119-pwa-tools.js", "assets/js/stages/stage88-vocabulary-master.js",
    "assets/js/stages/stage90-learning-loop.js", "assets/js/stages/stage103-acl-collocation.js",
    "assets/js/stages/stage104-fsrs-study-plan.js", "assets/js/stages/stage106-ai-writing-scoring.js",
    "assets/js/stages/stage115-vocabulary-intelligence.js", "assets/js/modules/skill-vocabulary.js",
    "serverless/cloudflare-worker/worker.mjs", "sw.js"
]
for rel in syntax_files:
    result = subprocess.run(["node", "--check", str(ROOT / rel)], capture_output=True, text=True)
    if result.returncode:
        raise AssertionError(f"node --check failed for {rel}: {result.stderr}")
check("All Stage119-modified JavaScript and Worker files pass node --check", True)

print(f"Stage119 static QA: {len(checks)}/{len(checks)} PASS")
