# FINAL GOAT — GitHub Actions workflow code (Stage121)

Repository slug: `final-goat`  
Release archive: `finally-goat-stage121.zip`  
Application compatibility version: `120.0.0` (Stage121 is a CI/release-hardening pass; it does not change the app's public runtime contract).

## Repository workflow files

1. `.github/workflows/ci.yml` — **Final GOAT · Pull Request CI**. Runs on `main`/`master` pushes, pull requests, and manual dispatch. It pins Node `26.13.1` and Python `3.13`, installs the declared test dependencies, verifies SHA-256, runs historical test groups 1–90, runs Stage103 and Stage111–121 acceptance (including Chromium browser checks), and checks the FSRS v6 package conformance contract.
2. `.github/workflows/deploy.yml` — **Deploy Final GOAT to GitHub Pages**. It only deploys after the named CI workflow succeeds for a same-repository `push` to `main` or `master`. It checks out the exact tested commit, refuses stale commits, constructs the public site from the strict allowlist, performs local Pages smoke checks before upload, deploys with Pages/OIDC permissions, and verifies the live HTTPS site.

Both complete workflow files are included in the repository ZIP at the exact paths above. They are also supplied as separate downloads alongside the ZIP.

## Pinned toolchain and dependency contract

- Node.js `26.13.1`; the app declares Node `>=24.0.0` and `.npmrc` enables `engine-strict=true`.
- Python `3.13` with `playwright==1.65.2` and `PyYAML==6.0.3`.
- npm: `ts-fsrs==6.0.1`, with `@open-spaced-repetition/srs-kit==1.0.1` enforced by `overrides`.
- Actions: `checkout@v7.0.1`, `setup-node@v7.1.0`, `setup-python@v7.1.0`, `configure-pages@v6.0.0`, `upload-pages-artifact@v5.0.0`, `deploy-pages@v5.0.1`.

## npm lockfile status — transparent limitation

This repository currently has no `package-lock.json`. The only direct npm development dependency is pinned to `ts-fsrs@6.0.1`; its single runtime dependency is forced to `srs-kit@1.0.1` through an exact npm override. The CI runner installs from `package.json`, then `npm ls ts-fsrs @open-spaced-repetition/srs-kit` fails the job if the installed package tree does not match. `.npmrc` rejects Node versions below the package engine.

A reviewed lockfile is still the stronger reproducibility mechanism. It could not be generated or validated in this workspace because `registry.npmjs.org` DNS resolution returned `EAI_AGAIN`. No hand-written or unverified lockfile is included. To close that final npm-integrity gap, generate `package-lock.json` on a network-enabled Node 26 environment, inspect its exact package versions and integrity hashes, commit it, then replace the install step with `npm ci`. Until then, CI uses exact package and override pins but does not claim a lockfile-frozen graph.

## GitHub repository setup

1. Create or use the GitHub repository with the exact slug `final-goat`.
2. Extract the ZIP contents directly into the repository root. Do not upload the outer ZIP folder as a nested directory.
3. Under **Settings → Pages → Build and deployment → Source**, select **GitHub Actions**.
4. Push the repository to `main` or `master`.
5. Check **Actions → Final GOAT · Pull Request CI**. A successful trusted push run triggers **Deploy Final GOAT to GitHub Pages**.
6. The deploy job uses the `github-pages` environment and GitHub-provided OIDC. No personal access token, API key, or Cloudflare secret is required for static Pages deployment.
7. After deploy, the workflow verifies the public URL and every expected app asset. Use `release-check.html` from the deployed site for the browser release check.

Manual dispatch runs validation only; it does not publish. PR runs do not deploy. Deploy is limited to successful same-repository pushes to `main`/`master`, and it refuses a superseded commit.

## Local validation commands

```bash
sha256sum --check SHA256SUMS.txt
python3 -m pip install -r requirements-ci.txt
python3 -m playwright install --with-deps chromium
npm install --ignore-scripts --no-audit --no-fund --no-package-lock --no-save
npm ls ts-fsrs @open-spaced-repetition/srs-kit
npm test
```

`npm test` now includes the historical suite and Stage117–Stage121 acceptance. Run it with Node `>=24`; the CI workflow uses Node `26.13.1`.

## Public Pages artifact policy

The deployment workflow does not publish the whole repository. `tools/build_pages_artifact.py` copies only the runtime allowlist: root app/PWA files, `assets/`, `audio/`, `data/`, `icons/`, `.nojekyll`, and the two workflow YAML files required by the release-check UI. Tests, tools, internal QA documents, publisher PDFs, archives, API secrets and local configuration are excluded.
