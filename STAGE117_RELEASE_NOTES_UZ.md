# Stage117 Release Notes — Final Independent Acceptance

## Release scope

Stage117 is a release-engineering/acceptance stage. The learner-facing app runtime stays at Stage116 (`116.0.0-platform-optimization`) and the existing Stage92 compatibility contract remains `92.0.0-final-goat`.

## Changed / added

- Rebuilt `.github/workflows/ci.yml` with Node26.13.1, Python3.13, Chromium, source hash validation and full regression coverage.
- Rebuilt `.github/workflows/deploy.yml` around successful same-repo push runs, exact commit checkout, stale-commit prevention and least-privilege Pages deployment.
- Added `tools/build_pages_artifact.py`, which creates an explicit allowlisted public site rather than publishing the source repository; all nested symlinks in runtime folders are rejected to prevent external-file leakage.
- Added `tests/run_stage117_pages_smoke.py` for local HTTP verification of the public artifact.
- Added `tests/verify_live_pages.py` for post-deployment HTTPS verification.
- Added `tests/run_stage117_static_qa.py` and `tests/run_stage117_acceptance.py`.
- Added Stage117 `npm run test:stage117` command.
- Pinned Python CI dependencies in `requirements-ci.txt`.
- Updated final release-check tests and Final GOAT production preflight to validate the current CI/CD trust gates.
- Added `README_GITHUB_ACTIONS_UZ.md`, `ANDROID_ACCEPTANCE_CHECKLIST_UZ.md`, `STAGE117_QA_REPORT_UZ.md` and updated upload/install guidance.

## Public Pages allowlist

The local Pages builder created 355 files totaling 97,122,230 bytes. It includes root app/PWA files, `assets/`, `audio/`, `data/`, `icons/`, two supporting files used by release-check (`docs/STAGE114_READING_TRANSITION_MANIFEST.json`, `serverless/cloudflare-worker/worker.mjs`) and exactly two public workflow definitions (`.github/workflows/ci.yml`, `.github/workflows/deploy.yml`). It excludes tests, development tools, internal QA files, PDFs, compressed archives, private keys and local configuration. It publishes exactly the two workflow source files required by the release-check UI and no other `.github` content.

## Local acceptance evidence

- Stage117 static QA: 34/34 PASS.
- Public artifact: 355 files; Service Worker shell 171/171 present.
- Local HTTP smoke: 22/22 PASS, including all 84 MP3 URLs.
- Symlink exfiltration guard: 1/1 PASS.
- Live post-deploy verifier now also checks that both public workflow source URLs are reachable.
- Final release check: 14/14 PASS.
- Final GOAT preflight: 55/55 PASS.
- ZIP CRC and SHA-256: PASS.

## Outstanding gates

GitHub-hosted Actions, actual public Pages deployment, physical Android Chrome/PWA offline cold-start and user-device backup/restore remain pending until the package is pushed and tested in the user's repository/device. Node26 FSRS v6 conformance is configured in CI because the local sandbox runtime is Node22. Stage113 page-specific tests that require private PDF fixtures remain SKIP without those files. There is no `package-lock.json`; transitive npm dependency resolution is not lockfile-reproducible yet.
