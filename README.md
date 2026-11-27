# IELTS Boost — Final GOAT

**Repository:** `final-goat`  
**Base CI/CD and Pages acceptance:** Stage117  
**Learner-facing runtime preserved:** Stage116 · `116.0.0-platform-optimization`  
**Current infrastructure extension:** Stage121 · repository/release hardening; app runtime remains `120.0.0`  
**Compatibility contract:** `92.0.0-final-goat`

Final GOAT is an offline-capable, student-focused IELTS practice platform organised around an 84-day study route for Reading, Listening, Writing, Speaking and Vocabulary. It contains learner progress, local backup/restore, source-aware practice, vocabulary review and a PWA shell. It does not claim official IELTS scoring or examiner equivalence where the feature is formative or learner-reported.

## Stage117–121 release acceptance

Stage117 adds the CI/CD and publishing gate; Stage118/119/120 complete the vocabulary, learning and architecture refinements:

- `.github/workflows/ci.yml` validates pushes, pull requests and manual runs with Node.js `26.13.1` Active LTS, Python `3.13`, Chromium, the 1–90 historical regression groups, and Stage103/111–121 acceptance.
- `.github/workflows/deploy.yml` deploys only after successful CI for a same-repository push to `main`/`master`, checks the exact commit and publishes an allowlisted Pages artifact.
- The Pages artifact is built from app runtime files, two source-provenance resources, and exactly the two workflow definitions needed by the public release-check page. Tests, internal reports, publisher PDFs/archives, tools and secrets are not published.
- Local Stage100–102 browser acceptance is 45/45; Stage118/119 regression and Stage120 focused acceptance pass; Stage121 repository/workflow gate is 26/26. Stage117 Pages artifact build/HTTP/symlink checks are rerun for this package before release. GitHub-hosted CI, public deployment and real Android/PWA cold-start remain pending until the repository owner pushes and tests this package.

## Start here

- Uzbek project guide: [`README_UZ.md`](README_UZ.md)
- GitHub Actions and Pages setup: [`README_GITHUB_ACTIONS_UZ.md`](README_GITHUB_ACTIONS_UZ.md)
- Stage121 QA and known external gates: [`STAGE121_QA_REPORT_UZ.md`](STAGE121_QA_REPORT_UZ.md)
- Stage121 release notes: [`STAGE121_RELEASE_NOTES_UZ.md`](STAGE121_RELEASE_NOTES_UZ.md)
- Stage120 feature acceptance: [`STAGE120_FINAL_ACCEPTANCE_CHECKLIST_UZ.md`](STAGE120_FINAL_ACCEPTANCE_CHECKLIST_UZ.md)
- Stage121 GitHub Actions workflow code: [`FINAL_GOAT_GITHUB_ACTIONS_CODE_UZ.md`](FINAL_GOAT_GITHUB_ACTIONS_CODE_UZ.md)
- Cloudflare Smart Fix Worker handoff: [`serverless/cloudflare-worker/STAGE120_DEPLOYMENT_GUIDE_UZ.md`](serverless/cloudflare-worker/STAGE120_DEPLOYMENT_GUIDE_UZ.md)
- Android Chrome/PWA acceptance: [`ANDROID_ACCEPTANCE_CHECKLIST_UZ.md`](ANDROID_ACCEPTANCE_CHECKLIST_UZ.md)
- Installation: [`INSTALL_FINAL_STAGE_UZ.md`](INSTALL_FINAL_STAGE_UZ.md)

## Important release notes

- The `index.html` entry point must be served with its sibling `assets/`, `data/`, `audio/`, `icons/`, `sw.js` and other runtime resources. It is not a self-contained single-file application.
- Publisher PDFs and books are not bundled in the public repository/Pages artifact. User-owned local copies are selected on-device where the app supports them.
- No `package-lock.json` is currently committed. `ts-fsrs@6.0.1` and its `srs-kit@1.0.1` override are exact-pinned and checked by CI, but package tarball integrity is not lockfile-frozen; this limitation is documented.
- Physical Android acceptance, Node26 FSRS v6 conformance, live GitHub Actions/Pages, and live Cloudflare Worker are external gates and are not reported as PASS until they actually complete.
