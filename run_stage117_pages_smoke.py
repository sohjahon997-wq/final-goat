#!/usr/bin/env python3
"""HTTP acceptance for the allowlisted Stage117 Pages artifact."""
from __future__ import annotations

import argparse
import json
import re
import sys
from concurrent.futures import ThreadPoolExecutor, as_completed
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from urllib.parse import unquote, urlsplit
from urllib.request import Request, urlopen

ROOT = Path(__file__).resolve().parents[1]


def parse_shell(site: Path) -> list[str]:
    source = (site / "sw.js").read_text(encoding="utf-8")
    found = re.search(r"const SHELL = \[(.*?)\];", source, re.S)
    if not found:
        raise RuntimeError("Service Worker SHELL was not found")
    return [item.removeprefix("./") for item in re.findall(r'"([^"\n]+)"', found.group(1))]


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--site", type=Path, required=True)
    args = ap.parse_args()
    site = args.site.resolve()
    if not (site / "index.html").is_file():
        raise SystemExit(f"Pages artifact does not exist: {site}")

    checks: list[tuple[str, bool, str]] = []
    def add(name: str, ok: bool, detail: str = "") -> None:
        checks.append((name, bool(ok), detail))

    class Handler(SimpleHTTPRequestHandler):
        def translate_path(self, path: str) -> str:
            requested = unquote(urlsplit(path).path)
            prefix = "/final-goat/"
            if not requested.startswith(prefix):
                return str(site / "__not_found__")
            relative = requested[len(prefix):]
            candidate = (site / relative).resolve()
            if candidate != site and site not in candidate.parents:
                return str(site / "__not_found__")
            return str(candidate)
        def log_message(self, *_args) -> None:
            pass

    server = ThreadingHTTPServer(("127.0.0.1", 0), Handler)
    Thread(target=server.serve_forever, daemon=True).start()
    base = f"http://127.0.0.1:{server.server_port}/final-goat/"

    def head(path: str) -> tuple[int, int]:
        request = Request(base + path, method="HEAD", headers={"Cache-Control": "no-cache"})
        with urlopen(request, timeout=20) as response:
            return response.status, int(response.headers.get("Content-Length", "0"))

    try:
        required = (
            "index.html", "manifest.webmanifest", "sw.js", "release-check.html", "favicon.svg",
            ".github/workflows/ci.yml", ".github/workflows/deploy.yml",
            "assets/js/core/boot.js", "assets/js/core/contract.js", "assets/js/release-check.js",
            "data/app-data.json", "data/vocabulary/manifest.json", "data/vocabulary/shard-01.json",
            "docs/STAGE114_READING_TRANSITION_MANIFEST.json",
            "serverless/cloudflare-worker/worker.mjs", ".nojekyll",
        )
        for item in required:
            status, size = head(item)
            add(f"HTTP HEAD {item}", status == 200, f"status={status}; bytes={size}")

        add("Legacy 9.2 MiB vocabulary JSON is excluded from the public site", not (site / "data/vocabulary-index.json").exists())
        shard_failures = []
        for shard_number in range(1, 20):
            shard_name = f"shard-{shard_number:02d}.json"
            status, size = head("data/vocabulary/" + shard_name)
            if status != 200 or size <= 1000:
                shard_failures.append(f"{shard_name}:{status}:{size}")
        add("All 19 vocabulary shard endpoints are publicly served", not shard_failures, f"19/19; failures={shard_failures[:5]}")

        shell = parse_shell(site)
        paths = sorted(set("index.html" if x in ("", ".") else x for x in shell))
        # Bound parallel requests to keep local runners and Pages CDN checks stable.
        shell_errors = []
        with ThreadPoolExecutor(max_workers=8) as pool:
            future_map = {pool.submit(head, path): path for path in paths}
            for future in as_completed(future_map):
                path = future_map[future]
                try:
                    code, _ = future.result()
                    if code != 200:
                        shell_errors.append(f"{path}:{code}")
                except Exception as exc:
                    shell_errors.append(f"{path}:{exc}")
        add("All Service Worker shell URLs are served", not shell_errors, f"{len(paths)-len(shell_errors)}/{len(paths)}; errors={shell_errors[:5]}")

        audio_errors = []
        with ThreadPoolExecutor(max_workers=8) as pool:
            future_map = {pool.submit(head, f"audio/listening-day-{n:02d}.mp3"): n for n in range(1, 85)}
            for future in as_completed(future_map):
                n = future_map[future]
                try:
                    code, size = future.result()
                    if code != 200 or size <= 1024:
                        audio_errors.append(f"{n}:{code}:{size}")
                except Exception as exc:
                    audio_errors.append(f"{n}:{exc}")
        add("All 84 audio files are served", not audio_errors, f"{84-len(audio_errors)}/84; errors={audio_errors[:5]}")

        manifest = json.loads((site / "manifest.webmanifest").read_text(encoding="utf-8"))
        add("PWA manifest keeps project-relative scope and start URL", manifest.get("id") == "./" and manifest.get("start_url") == "./" and manifest.get("scope") == "./")
        add("Hidden .nojekyll marker is included", (site / ".nojekyll").is_file())
        forbidden = [str(p.relative_to(site)) for p in site.rglob("*") if p.is_file() and p.suffix.lower() in {".pdf", ".rar", ".zip", ".pem", ".key"}]
        add("No publisher PDFs, archives or key files are public", not forbidden, str(forbidden[:5]))
        github_entries = {p.relative_to(site / ".github").as_posix() for p in (site / ".github").rglob("*") if p.is_file()} if (site / ".github").exists() else set()
        add("Only the two release-check workflow sources are public; tests and tools remain excluded", github_entries == {"workflows/ci.yml", "workflows/deploy.yml"} and not any((site / x).exists() for x in ("tests", "tools", "scripts")), str(sorted(github_entries)))

        # Verify the Pages base-path handler rejects traversal rather than exposing root files.
        try:
            head("../../README_UZ.md")
            add("Path traversal outside the Pages site is blocked", False, "Unexpectedly served a parent path")
        except Exception:
            add("Path traversal outside the Pages site is blocked", True)
    finally:
        server.shutdown()
        server.server_close()

    passed = sum(ok for _, ok, _ in checks)
    failed = len(checks) - passed
    report = {
        "release": "117.0.0-final-acceptance",
        "suite": "Stage117 local HTTP acceptance for allowlisted GitHub Pages artifact",
        "passed": passed,
        "failed": failed,
        "total": len(checks),
        "checks": [{"name": n, "pass": ok, "detail": detail} for n, ok, detail in checks],
    }
    out = ROOT / "docs" / "STAGE117_PAGES_SMOKE.json"
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"Stage117 Pages HTTP smoke: {passed}/{len(checks)} PASS; {failed} FAIL")
    for name, ok, detail in checks:
        if not ok:
            print(f"FAIL · {name} · {detail}")
    return 1 if failed else 0


if __name__ == "__main__":
    raise SystemExit(main())
