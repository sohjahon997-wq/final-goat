#!/usr/bin/env python3
"""Build a minimal, verified GitHub Pages artifact for Final GOAT.

Only runtime assets and the two source files required by release-check are copied.
Repository internals (tests, workflows, reports, PDF references, scripts and local
configuration) are intentionally excluded from the public Pages artifact.
"""
from __future__ import annotations

import argparse
import hashlib
import re
import shutil
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
ROOT_FILES = (
    ".nojekyll",
    "index.html",
    "release-check.html",
    "manifest.webmanifest",
    "sw.js",
    "favicon.svg",
)
RUNTIME_DIRS = ("assets", "audio", "data", "icons")
EXTRA_FILES = (
    "docs/STAGE114_READING_TRANSITION_MANIFEST.json",
    "serverless/cloudflare-worker/worker.mjs",
    ".github/workflows/ci.yml",
    ".github/workflows/deploy.yml",
)
FORBIDDEN_SUFFIXES = {".pdf", ".rar", ".zip", ".7z", ".pem", ".key"}


def sha256(path: Path) -> str:
    digest = hashlib.sha256()
    with path.open("rb") as stream:
        for chunk in iter(lambda: stream.read(1024 * 1024), b""):
            digest.update(chunk)
    return digest.hexdigest()


def copy_file(relative: str, destination: Path) -> None:
    source = ROOT / relative
    # Reject symlinked parent directories too; checking only the leaf would still
    # allow a link such as docs/ -> an external directory to escape the repository.
    for parent in source.parents:
        if parent == ROOT:
            break
        if parent.is_symlink():
            raise RuntimeError(f"Refusing symlinked parent directory for public file {relative}: {parent.relative_to(ROOT)}")
    if not source.is_file() or source.is_symlink():
        raise FileNotFoundError(f"Required public file is missing or is a symlink: {relative}")
    target = destination / relative
    target.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy2(source, target)


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--output", type=Path, required=True, help="Output directory for the public Pages site")
    args = parser.parse_args()
    output = args.output.expanduser().resolve()
    if output == ROOT or ROOT in output.parents:
        raise SystemExit("Refusing to build the Pages artifact inside the repository tree")
    if output.exists():
        shutil.rmtree(output)
    output.mkdir(parents=True)

    for relative in ROOT_FILES:
        copy_file(relative, output)

    for relative in EXTRA_FILES:
        copy_file(relative, output)

    for directory in RUNTIME_DIRS:
        source = ROOT / directory
        if not source.is_dir() or source.is_symlink():
            raise FileNotFoundError(f"Required public directory is missing or is a symlink: {directory}")
        # copytree(symlinks=False) follows links. Reject every nested symlink first
        # so an unexpected link cannot pull content from outside the repository.
        nested_symlinks = [path for path in source.rglob("*") if path.is_symlink()]
        if nested_symlinks:
            sample = [str(path.relative_to(ROOT)) for path in nested_symlinks[:10]]
            raise RuntimeError(f"Refusing symlinks inside public runtime directory {directory}: {sample}")
        shutil.copytree(
            source, output / directory, symlinks=False,
            ignore=shutil.ignore_patterns('vocabulary-index.json') if directory == 'data' else None,
        )

    # The release-check page performs source-provenance checks against these exact paths.
    sw_text = (output / "sw.js").read_text(encoding="utf-8")
    match = re.search(r"const SHELL = \[(.*?)\];", sw_text, re.S)
    if not match:
        raise RuntimeError("Could not parse the Service Worker SHELL list")
    shell_paths = re.findall(r'"([^"\n]+)"', match.group(1))
    missing = []
    for raw in shell_paths:
        relative = raw.removeprefix("./")
        candidate = output / relative
        if raw == "./":
            candidate = output / "index.html"
        if not candidate.is_file():
            missing.append(raw)
    if missing:
        raise RuntimeError(f"The Pages artifact is missing Service Worker shell assets: {missing[:20]}")

    for required in (
        "docs/STAGE114_READING_TRANSITION_MANIFEST.json",
        "serverless/cloudflare-worker/worker.mjs",
        "icons/icon-192.png",
        "icons/icon-512.png",
        "audio/listening-day-01.mp3",
        "audio/listening-day-84.mp3",
        "data/vocabulary/manifest.json",
        "data/vocabulary/shard-01.json",
        "assets/js/core/stage119-feature-loader.js",
        "assets/js/compat/stage119-vocabulary-search-compat.js",
        "assets/js/compat/stage119-pwa-tools.js",
        "assets/js/compat/stage120-mock-studio.js",
        "data/vocabulary-search/manifest.json",
        "data/vocabulary-search/shard-01.json",
    ):
        if not (output / required).is_file():
            raise RuntimeError(f"Pages artifact is missing a required runtime/release-check file: {required}")

    if (output / "data/vocabulary-index.json").exists():
        raise RuntimeError("The legacy 19K monolithic vocabulary index must never be published; use verified shards.")

    forbidden = [
        str(path.relative_to(output))
        for path in output.rglob("*")
        if path.is_file() and path.suffix.lower() in FORBIDDEN_SUFFIXES
    ]
    if forbidden:
        raise RuntimeError(f"Forbidden archive/source files included in Pages artifact: {forbidden[:20]}")

    # Expose only the two workflow definitions the browser release-check explicitly verifies.
    workflow_dir = output / ".github" / "workflows"
    expected_workflows = {"ci.yml", "deploy.yml"}
    if not workflow_dir.is_dir() or {p.name for p in workflow_dir.iterdir() if p.is_file()} != expected_workflows:
        raise RuntimeError("Pages artifact must contain only the explicitly allowlisted CI and deploy workflow files")
    github_root = output / ".github"
    unexpected_github_entries = [
        path for path in github_root.rglob("*")
        if (path.is_dir() and path != workflow_dir)
        or (path.is_file() and path.relative_to(workflow_dir).as_posix() not in expected_workflows)
    ]
    if unexpected_github_entries:
        raise RuntimeError(f"Unexpected .github content leaked into Pages artifact: {unexpected_github_entries[:10]}")

    # Tests, Python helpers, internal QA reports and local-only references stay private.
    forbidden_paths = ("tests", "tools", "scripts", "node_modules")
    leaked = [name for name in forbidden_paths if (output / name).exists()]
    if leaked:
        raise RuntimeError(f"Repository-only paths leaked into Pages artifact: {leaked}")

    files = [path for path in output.rglob("*") if path.is_file()]
    total_bytes = sum(path.stat().st_size for path in files)
    digest = hashlib.sha256()
    for path in sorted(files, key=lambda p: p.relative_to(output).as_posix()):
        digest.update(path.relative_to(output).as_posix().encode("utf-8"))
        digest.update(b"\0")
        digest.update(bytes.fromhex(sha256(path)))
    print(f"Pages artifact: {len(files)} files; {total_bytes:,} bytes; Service Worker shell {len(shell_paths)}/{len(shell_paths)} present")
    print(f"Public tree SHA-256: {digest.hexdigest()}")
    print(f"Output: {output}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
