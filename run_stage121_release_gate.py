#!/usr/bin/env python3
"""Stage121 repository/workflow/release gate. Read-only; does not deploy or mutate learner data."""
from __future__ import annotations

import json
import re
import sys
from pathlib import Path

import yaml

ROOT = Path(__file__).resolve().parents[1]
checks: list[tuple[str, bool, str]] = []


def add(name: str, ok: bool, detail: str = "") -> None:
    checks.append((name, bool(ok), str(detail)[:400]))


def read(path: str) -> str:
    return (ROOT / path).read_text(encoding="utf-8")


def parse_workflow(path: str) -> dict:
    obj = yaml.load(read(path), Loader=yaml.BaseLoader)
    if not isinstance(obj, dict):
        raise ValueError(f"Workflow is not a YAML mapping: {path}")
    return obj


try:
    ci_path = ".github/workflows/ci.yml"
    deploy_path = ".github/workflows/deploy.yml"
    ci_text = read(ci_path)
    deploy_text = read(deploy_path)
    ci = parse_workflow(ci_path)
    deploy = parse_workflow(deploy_path)
    package = json.loads(read("package.json"))
    scripts = package.get("scripts", {})

    add("Both named Final GOAT workflow files are valid YAML", bool(ci) and bool(deploy))
    ci_on = ci.get("on", {})
    add("CI validates main/master pushes, pull requests and manual dispatch", all(k in ci_on for k in ("push", "pull_request", "workflow_dispatch")))
    add("CI workflow uses least-privilege repository permissions", ci.get("permissions", {}).get("contents") == "read" and "pages" not in ci.get("permissions", {}))
    add("Node 26.13.1 and Python 3.13 are explicitly pinned", "node-version: 26.13.1" in ci_text and "python-version: '3.13'" in ci_text)
    add("CI runs the exact npm package installation and verifies the dependency tree", "npm install --ignore-scripts --no-audit --no-fund --no-package-lock --no-save" in ci_text and "npm ls ts-fsrs @open-spaced-repetition/srs-kit" in ci_text)
    add("CI executes the FSRS v6 package conformance gate", "tests/run_stage104_ts_fsrs_v6.mjs" in ci_text)
    add("CI runs the full historical regression range 1–90", all(f"run_final_goat_ci.py {a} {b}" in ci_text for a, b in ((1, 22), (23, 43), (44, 52), (53, 58), (59, 64), (65, 70), (71, 74), (75, 78), (79, 81), (82, 85), (86, 88), (89, 90))))
    add("Stage120 learner/browser acceptance runs before Stage121 release gate", "npm run test:stage120" in ci_text and "npm run test:stage121" in ci_text and ci_text.index("npm run test:stage120") < ci_text.index("npm run test:stage121"))
    add("Source checksums are verified before and after all acceptance tests", ci_text.count("sha256sum --check SHA256SUMS.txt") >= 2)

    deploy_on = deploy.get("on", {}).get("workflow_run", {})
    deploy_job = deploy.get("jobs", {}).get("deploy", {})
    deploy_if = str(deploy_job.get("if", ""))
    add("Pages deploy waits for the named CI workflow on completed runs", deploy_on.get("workflows") == ["Final GOAT · Pull Request CI"] and deploy_on.get("types") == ["completed"])
    add("Deploy rejects failed, PR, fork and non-main branch runs", all(x in deploy_if for x in ("conclusion == 'success'", "event == 'push'", "head_repository.full_name == github.repository", "head_branch == 'main'", "head_branch == 'master'")))
    add("Deploy checks out the exact SHA that passed CI", "ref: ${{ github.event.workflow_run.head_sha }}" in deploy_text and "VERIFIED_SHA" in deploy_text)
    add("Deploy rejects a stale CI commit after a newer push", "git ls-remote origin" in deploy_text and "remote_sha" in deploy_text and "VERIFIED_SHA" in deploy_text)
    add("Deploy job has only Pages/OIDC permissions", deploy_job.get("permissions") == {"contents": "read", "pages": "write", "id-token": "write"})
    expected_actions = ("actions/checkout@v7.0.1", "actions/setup-python@v7.1.0", "actions/configure-pages@v6.0.0", "actions/upload-pages-artifact@v5.0.0", "actions/deploy-pages@v5.0.1")
    add("Pages deploy actions are explicitly version-pinned", all(x in deploy_text for x in expected_actions))
    add("Only the allowlisted public Pages artifact is deployed", "tools/build_pages_artifact.py" in deploy_text and "run_stage117_pages_smoke.py" in deploy_text and "actions/upload-pages-artifact@v5.0.0" in deploy_text and "verify_live_pages.py" in deploy_text)
    add("No untrusted workflow_run artifact is downloaded", "download-artifact" not in deploy_text)

    add("Application keeps the verified Node >=24 and exact FSRS package contract", package.get("engines", {}).get("node") == ">=24.0.0" and package.get("devDependencies", {}).get("ts-fsrs") == "6.0.1" and package.get("overrides", {}).get("@open-spaced-repetition/srs-kit") == "1.0.1")
    add("Stage121 gate is registered in package scripts", scripts.get("test:stage121") == "python3 tests/run_stage121_release_gate.py")
    add(".npmrc enforces the Node engine declared by package.json", "engine-strict=true" in read(".npmrc").replace(" ", "").replace("\n", ""))
    export_outputs = {
        "100": "STAGE100_BROWSER_EXPORTED_REPORT.json",
        "101": "STAGE101_BROWSER_EXPORTED_PLAN.json",
        "102": "STAGE102_BROWSER_EXPORT",
    }
    add("Browser exports are written to temporary directories, not into docs/source files", all("tempfile.TemporaryDirectory" in read(f"tests/browser_stage{x}_smoke.py") and f"BASE / 'docs' / '{export_outputs[x]}'" not in read(f"tests/browser_stage{x}_smoke.py") and f"BASE/'docs'/'{export_outputs[x]}'" not in read(f"tests/browser_stage{x}_smoke.py") for x in ("100", "101", "102")))
    audit_source = read("tests/run_stage120_dead_code_audit.py")
    add("Dead-code scan excludes test evidence and docs from runtime reference counts", "EXCLUDED_PARTS" in audit_source and "rel.parts[0] == 'docs'" in audit_source)
    add("Core runtime, public artifact builder, and all three Stage120 browser suites are present", all((ROOT / p).is_file() for p in ("index.html", "sw.js", "assets/js/compat/legacy-core.js", "tools/build_pages_artifact.py", "tests/browser_stage100_smoke.py", "tests/browser_stage101_smoke.py", "tests/browser_stage102_smoke.py")))
    add("Pinned Python browser/test dependencies are present", "playwright==1.65.2" in read("requirements-ci.txt") and "PyYAML==6.0.3" in read("requirements-ci.txt"))

    lock = ROOT / "package-lock.json"
    if lock.exists():
        lock_data = json.loads(lock.read_text(encoding="utf-8"))
        root_deps = lock_data.get("packages", {}).get("", {})
        add("If present, npm lockfile uses lockfileVersion 3 and exact root FSRS pin", lock_data.get("lockfileVersion") == 3 and root_deps.get("devDependencies", {}).get("ts-fsrs") == "6.0.1")
    else:
        guide = read("FINAL_GOAT_GITHUB_ACTIONS_CODE_UZ.md")
        add("No fabricated npm lockfile is shipped; exact dependency pins and limitation are documented", package.get("devDependencies", {}).get("ts-fsrs") == "6.0.1" and package.get("overrides", {}).get("@open-spaced-repetition/srs-kit") == "1.0.1" and "package-lock.json" in guide and "network-enabled" in guide)

    # Guard against accidentally pasting API credentials into workflow configuration.
    secret_like = re.compile(r"(?i)(sk-[a-z0-9]{20,}|OPENAI_API_KEY\s*:\s*['\"]?sk-|TURNSTILE_SECRET\s*:\s*['\"]?[A-Za-z0-9_-]{20,})")
    add("Workflow YAML contains no hard-coded AI/Turnstile credential material", not secret_like.search(ci_text + "\n" + deploy_text))
except Exception as exc:  # keep the test report useful on malformed source
    add("Stage121 release gate completed without an exception", False, repr(exc))

passed = sum(ok for _, ok, _ in checks)
failed = len(checks) - passed
for name, ok, detail in checks:
    print(("PASS" if ok else "FAIL") + " · " + name + (" — " + detail if detail else ""))
print(f"Stage121 repository/release gate: {passed}/{len(checks)} PASS; {failed} FAIL")
sys.exit(1 if failed else 0)
