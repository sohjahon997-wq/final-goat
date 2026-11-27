#!/usr/bin/env python3
"""Stage117 static acceptance for CI/CD, release integrity and safe Pages publishing."""
from __future__ import annotations

import hashlib
import json
import re
import sys
from pathlib import Path

import yaml

ROOT = Path(__file__).resolve().parents[1]
checks: list[tuple[str, bool, str]] = []


def add(name: str, ok: bool, detail: str = "") -> None:
    checks.append((name, bool(ok), str(detail)[:500]))


def read(relative: str) -> str:
    return (ROOT / relative).read_text(encoding="utf-8")


def parse_yaml(relative: str) -> dict:
    # BaseLoader preserves the literal "on" key instead of YAML 1.1 coercing it to True.
    value = yaml.load(read(relative), Loader=yaml.BaseLoader)
    if not isinstance(value, dict):
        raise ValueError(f"Workflow is not a YAML mapping: {relative}")
    return value


try:
    ci = parse_yaml(".github/workflows/ci.yml")
    deploy = parse_yaml(".github/workflows/deploy.yml")
    ci_text = read(".github/workflows/ci.yml")
    deploy_text = read(".github/workflows/deploy.yml")
    package = json.loads(read("package.json"))

    add("Both GitHub Actions workflow files parse as YAML", bool(ci) and bool(deploy))
    triggers = ci.get("on", {})
    add("CI runs on main/master pushes, pull requests and manual dispatch", all(x in triggers for x in ("push", "pull_request", "workflow_dispatch")) and triggers.get("push", {}).get("branches") == ["main", "master"] and triggers.get("pull_request", {}).get("branches") == ["main", "master"])
    add("CI has read-only repository permissions", ci.get("permissions", {}).get("contents") == "read" and "pages" not in ci.get("permissions", {}))
    add("CI pins the current Node 26 Active LTS release", "node-version: 26.13.1" in ci_text and "python-version: '3.13'" in ci_text)
    add("CI installs Playwright from exact requirements and matching Chromium", "playwright install --with-deps chromium" in ci_text and "CHROMIUM_EXECUTABLE: /usr/bin/chromium" in ci_text)
    add("CI verifies npm dependency versions and FSRS v6 conformance", "npm ls ts-fsrs @open-spaced-repetition/srs-kit" in ci_text and "run_stage104_ts_fsrs_v6.mjs" in ci_text)
    add("CI executes all 90 historical command groups", all(f"run_final_goat_ci.py {a} {b}" in ci_text for a, b in (("1", "22"), ("23", "43"), ("44", "52"), ("53", "58"), ("59", "64"), ("65", "70"), ("71", "74"), ("75", "78"), ("79", "81"), ("82", "85"), ("86", "88"), ("89", "90"))) and "merge_final_goat_ci_reports.py" in ci_text)
    add("CI executes stages 103 and 111–120 acceptance", all(f"Stage {x}" in ci_text for x in ("103", "111", "112", "113", "114", "115", "116", "117", "118", "119", "120")) and "npm run test:stage117" in ci_text and "npm run test:stage118" in ci_text and "npm run test:stage119" in ci_text and "npm run test:stage120" in ci_text)
    add("CI verifies source checksums both before and after tests", ci_text.count("sha256sum --check SHA256SUMS.txt") >= 2)

    deploy_on = deploy.get("on", {})
    deploy_run = deploy_on.get("workflow_run", {})
    job = deploy.get("jobs", {}).get("deploy", {})
    job_if = str(job.get("if", ""))
    add("Deploy waits for the named CI workflow to complete on main/master", deploy_run.get("workflows") == ["Final GOAT · Pull Request CI"] and deploy_run.get("types") == ["completed"] and deploy_run.get("branches") == ["main", "master"])
    add("Deploy rejects failed, pull-request, fork and non-main workflow runs", all(token in job_if for token in ("conclusion == 'success'", "event == 'push'", "head_repository.full_name == github.repository", "head_branch == 'main'", "head_branch == 'master'")))
    add("Deploy checks out the exact successful CI commit", "ref: ${{ github.event.workflow_run.head_sha }}" in deploy_text and "VERIFIED_SHA" in deploy_text)
    add("Deploy refuses to publish a stale commit after a newer push", "git ls-remote origin" in deploy_text and "remote_sha" in deploy_text and "VERIFIED_SHA" in deploy_text)
    add("Deploy has only the minimal Pages and OIDC permissions", job.get("permissions") == {"contents": "read", "pages": "write", "id-token": "write"})
    add("Pages actions use verified current Node 24-compatible release tags", all(x in deploy_text for x in ("actions/checkout@v7.0.1", "actions/setup-python@v7.1.0", "actions/configure-pages@v6.0.0", "actions/upload-pages-artifact@v5.0.0", "actions/deploy-pages@v5.0.1")))
    add("Pages upload includes the hidden .nojekyll marker", "include-hidden-files: true" in deploy_text)
    add("Deploy builds an allowlisted site and verifies it before upload", deploy_text.index("tools/build_pages_artifact.py") < deploy_text.index("actions/upload-pages-artifact@v5.0.0") and "run_stage117_pages_smoke.py" in deploy_text)
    add("Deploy performs a public post-deployment asset verification", "verify_live_pages.py" in deploy_text and "steps.deployment.outputs.page_url" in deploy_text)
    add("No untrusted artifact is downloaded from the workflow_run event", "download-artifact" not in deploy_text and "workflow_run" in deploy_text)

    add("Project enforces Node >=24 and pins ts-fsrs plus srs-kit", package.get("engines", {}).get("node") == ">=24.0.0" and package.get("devDependencies", {}).get("ts-fsrs") == "6.0.1" and package.get("overrides", {}).get("@open-spaced-repetition/srs-kit") == "1.0.1")
    add("Stage117–Stage120 release tests are registered in package scripts", "test:stage117" in package.get("scripts", {}) and "test:stage118" in package.get("scripts", {}) and "test:stage119" in package.get("scripts", {}) and "test:stage120" in package.get("scripts", {}))
    add("Pinned Python requirements cover browser and workflow YAML parsing", "playwright==1.65.2" in read("requirements-ci.txt") and "PyYAML==6.0.3" in read("requirements-ci.txt"))

    builder = read("tools/build_pages_artifact.py")
    smoke = read("tests/run_stage117_pages_smoke.py")
    live = read("tests/verify_live_pages.py")
    add("Pages builder uses a strict runtime allowlist and rejects nested symlinks", all(x in builder for x in ("ROOT_FILES", "RUNTIME_DIRS", "EXTRA_FILES", "FORBIDDEN_SUFFIXES", "nested_symlinks", "Refusing symlinks inside public runtime directory", "parent.is_symlink()", "Refusing symlinked parent directory")) and "shutil.copytree(" in builder and "output / directory" in builder and "ignore_patterns('vocabulary-index.json')" in builder)
    add("Pages builder validates every required Service Worker shell file", "const SHELL" in builder and "missing" in builder and "Service Worker shell assets" in builder)
    add("Pages builder explicitly requires Stage119/120 runtime modules and compact vocabulary index", all(x in builder for x in ("assets/js/core/stage119-feature-loader.js", "assets/js/compat/stage119-vocabulary-search-compat.js", "assets/js/compat/stage119-pwa-tools.js", "assets/js/compat/stage120-mock-studio.js", "data/vocabulary-search/manifest.json", "data/vocabulary-search/shard-01.json")))
    add("Pages builder publishes only the two workflows required by release-check and excludes test/tool internals", all(x in builder for x in (".github/workflows/ci.yml", ".github/workflows/deploy.yml", "expected_workflows", "tests", "tools", "serverless/cloudflare-worker/worker.mjs", "docs/STAGE114_READING_TRANSITION_MANIFEST.json")))
    add("Pages artifact makes both release-check workflow fetch paths available", all(x in builder for x in (".github/workflows/ci.yml", ".github/workflows/deploy.yml")) and all(x in smoke for x in (".github/workflows/ci.yml", ".github/workflows/deploy.yml")) and all(x in read("assets/js/release-check.js") for x in ("./.github/workflows/ci.yml", "./.github/workflows/deploy.yml")))
    add("Local Pages smoke checks all 84 audio routes and every shell path", "range(1, 85)" in smoke and "All Service Worker shell URLs are served" in smoke and "Path traversal outside the Pages site is blocked" in smoke)
    add("Live Pages verification checks both public workflows, the SW shell and all 84 audio tracks", all(x in live for x in (".github/workflows/ci.yml", ".github/workflows/deploy.yml", "range(1, 85)", "Every Service Worker shell asset", "All 84 Listening tracks")))
    add("Live Pages verifier requires HTTPS and the /final-goat/ repository path", 'parsed.scheme != "https"' in live and 'path.endswith("/final-goat/")' in live)

    # Source hashes cover stable repository inputs. These two QA reports are
    # regenerated by the acceptance runner itself, so hashing them would make
    # the manifest self-referential and non-reproducible.
    generated_reports = {"docs/STAGE117_STATIC_QA.json", "docs/STAGE117_PAGES_SMOKE.json"}
    manifest = ROOT / "SHA256SUMS.txt"
    listed: dict[str, str] = {}
    for line in manifest.read_text(encoding="utf-8").splitlines():
        match = re.match(r"^([0-9a-f]{64})  (.+)$", line)
        if match and match.group(2) not in generated_reports:
            listed[match.group(2)] = match.group(1)
    files = {
        path.relative_to(ROOT).as_posix(): path
        for path in ROOT.rglob("*")
        if path.is_file() and path != manifest and path.relative_to(ROOT).as_posix() not in generated_reports
        and ".git" not in path.parts and "__pycache__" not in path.parts
        and path.suffix != ".pyc" and "node_modules" not in path.parts
    }
    missing = sorted(set(files) - set(listed))
    stale = sorted(set(listed) - set(files))
    mismatched = sorted(name for name, path in files.items() if name in listed and hashlib.sha256(path.read_bytes()).hexdigest() != listed[name])
    add("SHA256SUMS covers every stable source/config/document file with no stale entries", not missing and not stale and not mismatched, f"files={len(files)}; generated_reports_excluded={sorted(generated_reports)}; missing={missing[:4]}; stale={stale[:4]}; mismatched={mismatched[:4]}")
    add("Only the two self-generated Stage117 QA reports are excluded from stable checksums", all(name not in listed for name in generated_reports))

    # Runtime/source integrity remains the Stage92 canonical contract.
    contract = read("assets/js/core/contract.js")
    manifest_data = json.loads(read("manifest.webmanifest"))
    add("Final GOAT application slug and canonical Stage92 release contract are preserved", "release: '92.0.0-final-goat'" in contract and "final-goat" in read("data/stage92-final-release.json"))
    add("PWA project-relative scope and all four icons exist", manifest_data.get("scope") == "./" and manifest_data.get("start_url") == "./" and all((ROOT / icon["src"].removeprefix("./")).is_file() for icon in manifest_data.get("icons", [])))
    add("84 listening audio files and source manifest are retained", len(list((ROOT / "audio").glob("listening-day-*.mp3"))) == 84 and len(json.loads(read("data/listening-voice-manifest.json")).get("days", [])) == 84)
    add("No publisher PDFs, archives, key files or environment secrets are in the repository", not [str(p.relative_to(ROOT)) for p in ROOT.rglob("*") if p.is_file() and p.suffix.lower() in {".pdf", ".rar", ".zip", ".7z", ".pem", ".key"}] and not any(p.name.startswith(".env") for p in ROOT.rglob("*")))

except Exception as exc:
    add("Stage117 static QA completed without an exception", False, repr(exc))

passed = sum(ok for _, ok, _ in checks)
failed = len(checks) - passed
report = {
    "release": "117.0.0-final-acceptance",
    "suite": "Stage117 CI/CD, release integrity and Pages security acceptance",
    "passed": passed,
    "failed": failed,
    "total": len(checks),
    "checks": [{"name": name, "pass": ok, "detail": detail} for name, ok, detail in checks],
}
(ROOT / "docs" / "STAGE117_STATIC_QA.json").write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
print(f"Stage117 static QA: {passed}/{len(checks)} PASS; {failed} FAIL")
for name, ok, detail in checks:
    if not ok:
        print(f"FAIL · {name} · {detail}")
sys.exit(1 if failed else 0)
