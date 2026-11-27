#!/usr/bin/env python3
"""Post-deployment HTTP acceptance for the public Final GOAT GitHub Pages site."""
from __future__ import annotations

import argparse
import json
import re
import sys
import time
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path
from urllib.error import HTTPError, URLError
from urllib.parse import urlsplit, urlunsplit
from urllib.request import Request, urlopen


def normalize_base(raw: str) -> str:
    parsed = urlsplit(raw)
    if parsed.scheme != "https" or not parsed.netloc or parsed.query or parsed.fragment:
        raise ValueError("Pages URL must be an HTTPS URL without query or fragment")
    path = parsed.path.rstrip("/") + "/"
    if not path.endswith("/final-goat/"):
        raise ValueError(f"Expected the final-goat project Pages path, received {path}")
    return urlunsplit((parsed.scheme, parsed.netloc, path, "", ""))


def request(base: str, path: str, method: str = "HEAD") -> tuple[int, int, str]:
    url = base + path.lstrip("/")
    req = Request(url, method=method, headers={"Cache-Control": "no-cache", "User-Agent": "Final-GOAT-Stage117-Acceptance/1.0"})
    try:
        with urlopen(req, timeout=25) as response:
            body = response.read(65536) if method == "GET" else b""
            return response.status, int(response.headers.get("Content-Length", "0")), body.decode("utf-8", "replace")
    except HTTPError as error:
        return error.code, int(error.headers.get("Content-Length", "0")), ""


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("url", help="GitHub Pages URL returned by deploy-pages")
    args = parser.parse_args()
    base = normalize_base(args.url)
    attempts = []
    for attempt in range(1, 19):
        code, _, _ = request(base, "index.html")
        if code == 200:
            break
        attempts.append({"attempt": attempt, "status": code})
        time.sleep(10)
    else:
        print(f"Pages did not become available after 18 attempts: {attempts}", file=sys.stderr)
        return 1

    checks: list[dict[str, object]] = []
    def add(name: str, ok: bool, detail: str = "") -> None:
        checks.append({"name": name, "pass": bool(ok), "detail": detail})

    status, _, html = request(base, "index.html", "GET")
    add("Public index returns HTTP 200", status == 200, f"HTTP {status}")
    add("Published HTML has the expected Final GOAT app identity", "IELTS Boost" in html and 'name="app-release"' in html and "118.0.0-vocabulary-shards" in html)

    required = (
        "manifest.webmanifest", "sw.js", "release-check.html", "favicon.svg", ".nojekyll",
        ".github/workflows/ci.yml", ".github/workflows/deploy.yml",
        "docs/STAGE114_READING_TRANSITION_MANIFEST.json", "serverless/cloudflare-worker/worker.mjs",
        "assets/js/core/boot.js", "assets/js/core/contract.js", "assets/js/release-check.js",
        "data/app-data.json", "data/vocabulary/manifest.json", "data/vocabulary/shard-01.json", "icons/icon-192.png", "icons/icon-512.png",
    )
    for path in required:
        code, size, _ = request(base, path)
        add(f"Public file {path}", code == 200, f"HTTP {code}; bytes={size}")
    old_code, _, _ = request(base, "data/vocabulary-index.json")
    add("Legacy 9.2 MiB monolith is not publicly deployed", old_code == 404, f"HTTP {old_code}")

    sw_status, _, sw = request(base, "sw.js", "GET")
    shell_match = re.search(r"const SHELL = \[(.*?)\];", sw, re.S) if sw_status == 200 else None
    shell = [item.removeprefix("./") for item in re.findall(r'"([^"\n]+)"', shell_match.group(1))] if shell_match else []
    shell = sorted(set("index.html" if item in ("", ".") else item for item in shell))
    shell_errors: list[str] = []
    with ThreadPoolExecutor(max_workers=8) as pool:
        futures = {pool.submit(request, base, item): item for item in shell}
        for future in as_completed(futures):
            item = futures[future]
            try:
                code, _, _ = future.result()
                if code != 200:
                    shell_errors.append(f"{item}:{code}")
            except Exception as exc:
                shell_errors.append(f"{item}:{exc}")
    add("Every Service Worker shell asset is publicly reachable", bool(shell) and not shell_errors, f"{len(shell)-len(shell_errors)}/{len(shell)}; errors={shell_errors[:6]}")

    audio_errors: list[str] = []
    with ThreadPoolExecutor(max_workers=8) as pool:
        futures = {pool.submit(request, base, f"audio/listening-day-{n:02d}.mp3"): n for n in range(1, 85)}
        for future in as_completed(futures):
            number = futures[future]
            try:
                code, size, _ = future.result()
                if code != 200 or size <= 1024:
                    audio_errors.append(f"{number}:{code}:{size}")
            except Exception as exc:
                audio_errors.append(f"{number}:{exc}")
    add("All 84 Listening tracks are publicly reachable", not audio_errors, f"{84-len(audio_errors)}/84; errors={audio_errors[:6]}")

    manifest_status, _, manifest_text = request(base, "manifest.webmanifest", "GET")
    try:
        manifest = json.loads(manifest_text) if manifest_status == 200 else {}
        manifest_ok = manifest.get("id") == "./" and manifest.get("start_url") == "./" and manifest.get("scope") == "./"
    except json.JSONDecodeError:
        manifest, manifest_ok = {}, False
    add("Published PWA manifest uses project-relative scope", manifest_ok)
    add("Service Worker exposes the expected app release identity", "120.0.0-lazy-mock-and-selective-recall" in sw)

    passed = sum(bool(row["pass"]) for row in checks)
    failed = len(checks) - passed
    print(json.dumps({
        "release": "117.0.0-final-acceptance",
        "suite": "Post-deploy GitHub Pages HTTP acceptance",
        "url": base,
        "passed": passed,
        "failed": failed,
        "total": len(checks),
        "checks": checks,
        "limitations": ["This HTTP test does not replace physical Android Chrome/PWA cold-start acceptance."],
    }, ensure_ascii=False, indent=2))
    return 1 if failed else 0


if __name__ == "__main__":
    raise SystemExit(main())
