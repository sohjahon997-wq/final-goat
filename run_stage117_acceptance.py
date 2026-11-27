#!/usr/bin/env python3
"""Run all Stage117 local acceptance checks and build the public site in a temp dir."""
from __future__ import annotations

import subprocess
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def run(args: list[str]) -> None:
    print("\n$ " + " ".join(args), flush=True)
    subprocess.run(args, cwd=ROOT, check=True)


def main() -> int:
    run([sys.executable, "tests/run_stage117_static_qa.py"])
    with tempfile.TemporaryDirectory(prefix="final-goat-stage117-") as temp:
        temp_root = Path(temp)
        site = temp_root / "site"
        run([sys.executable, "tools/build_pages_artifact.py", "--output", str(site)])
        run([sys.executable, "tests/run_stage117_pages_smoke.py", "--site", str(site)])

        # Prove that the publisher refuses nested runtime symlinks instead of
        # following them and copying files from outside the repository.
        external = temp_root / "outside-proof.txt"
        external.write_text("must never be published\n", encoding="utf-8")
        probe = ROOT / "assets" / ".stage117-symlink-security-probe"
        if probe.exists() or probe.is_symlink():
            raise RuntimeError(f"Refusing to overwrite existing symlink-test path: {probe}")
        try:
            probe.symlink_to(external)
            result = subprocess.run(
                [sys.executable, "tools/build_pages_artifact.py", "--output", str(temp_root / "symlink-site")],
                cwd=ROOT, text=True, capture_output=True, check=False,
            )
            if result.returncode == 0 or "Refusing symlinks inside public runtime directory assets" not in result.stderr:
                raise RuntimeError(
                    "Pages builder did not reject a nested runtime symlink; "
                    f"exit={result.returncode}; stderr={result.stderr[-1200:]}"
                )
            print("Stage117 Pages symlink-exfiltration guard: PASS (1/1)")
        finally:
            if probe.is_symlink() or probe.exists():
                probe.unlink()
    print("Stage117 acceptance completed: static CI/CD QA, public Pages HTTP, and symlink-exfiltration checks passed.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
