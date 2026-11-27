# Stage119 — QA va Acceptance hisoboti

## 1. Release identifikatori

- Paket nomi: `finally-goat-stage119.zip`
- NPM package: `ielts-boost-final-goat@119.0.0`
- Learner-facing HTML/PWA runtime identity: Stage116 (`116.0.0-platform-optimization`) saqlangan
- Service Worker extension: `119.0.0-demand-loaded-vocabulary-and-mock-modules`
- Public Pages artifact tree SHA-256: `334fe5d29a67f91c452f3287820d78d7243bb844276ac1f77aee84dc694254d1`

## 2. Stage119 focused acceptance

| Suite | Result |
|---|---:|
| Selective vocabulary | 5/5 PASS |
| Legacy vocabulary adapter | 6/6 PASS |
| Extracted PWA tools | 5/5 PASS |
| Registry retry/dedup | 3/3 PASS |
| Demand-loaded Mock Exam | 7/7 PASS |
| Adaptive FSRS policy | 5/5 PASS |
| Smart Fix Worker validation | 5/5 PASS |
| Stage119 static QA | 30/30 PASS |

Vocabulary/learning regressions:

| Suite | Result |
|---|---:|
| Stage88 Vocabulary Master | 16/16 PASS |
| Stage118 vocabulary shards | 7/7 PASS |
| Stage118 learning contract | 9/9 PASS |
| Stage118 static QA | 28/28 PASS |

## 3. Historical/runtime acceptance rerun

| Suite | Result |
|---|---:|
| Stage97 static | 23/23 PASS |
| Stage98 static | 27/27 PASS |
| Stage100 static | 29/29 PASS |
| Stage101 static | 27/27 PASS |
| Stage102 static | 27/27 PASS |
| Stage103 unit | 17/17 PASS |
| Stage103 static | 15/15 PASS |
| Stage103 browser | 17/17 PASS |
| Stage111 static | 13/13 PASS |
| Stage114 source-reading integrity | 61/61 PASS |
| Stage115 Vocabulary unit | 13/13 PASS |
| Stage115 static | 17/17 PASS |
| Stage115 Chromium | 8/8 PASS |
| Stage116 storage fallback | 25/25 PASS |
| Stage116 Service Worker | 8/8 PASS; 162 shell assets; concurrency 6 |
| Stage116 static | 20/20 PASS |
| Stage116 Chromium | 10/10 PASS |

Stage113:
- Writing calibration 19/19 PASS.
- Static QA 24/24 PASS.
- Browser smoke 5 PASS / 3 SKIP. The three SKIP cases require exact local personal PDF fixtures that are not present in this environment.

Final GOAT:
- Release Check 14/14 PASS.
- Production preflight 55/55 PASS.
- Stage117 static release/Pages QA 35/35 PASS on the final checksum-stable run.
- Pages HTTP smoke 25/25 PASS.
- Pages symlink-exfiltration guard 1/1 PASS.

## 4. Pages artifact

- Files: 400
- Total bytes: 99,389,131
- Service Worker shell: 162/162 present
- Legacy `data/vocabulary-index.json`: excluded from public build
- Public tree SHA-256: `334fe5d29a67f91c452f3287820d78d7243bb844276ac1f77aee84dc694254d1`
- Build output: `/mnt/data/pages-stage119`

The public artefact contains runtime assets and allowlisted release-check files only. It does not include QA scripts or internal docs.

## 5. External and environment-blocked tests

### Stage111 full persistent Chromium acceptance — NOT PASS

The browser executable was available as `/usr/bin/chromium`, but the persistent context could not navigate to local `http://127.0.0.1` because the environment returned `net::ERR_BLOCKED_BY_ADMINISTRATOR`. The test is not marked PASS. GitHub Actions installs Playwright Chromium itself and should run this test in the hosted runner.

### Stage104 ts-fsrs v6 conformance — NOT RUN

The local runtime is Node `v22.16.0`; project engines and CI require Node `>=24.0.0` (CI pins `26.13.1`). The `ts-fsrs` package is not installed in this container, so `tests/run_stage104_ts_fsrs_v6.mjs` returned `ERR_MODULE_NOT_FOUND`. This does not prove FSRS conformance; it means this environment could not execute it. GitHub Actions installs the pinned dependency before running it.

### Smart Fix live cloud inference — NOT RUN

The Worker endpoint, strict response validation and UI are implemented and unit-tested. The public Worker URL and Turnstile site key remain intentionally blank; no live API key or Cloudflare binding was supplied. No claim of a live AI response is made.

### Device and deployment tests — NOT RUN

No real Android device acceptance, live GitHub Actions result or live GitHub Pages deployment was available from this local build session.

## 6. Known remaining engineering work

- `legacy-core.js`: 542,271 bytes vs Stage118 baseline 552,848 bytes (-10,577 bytes; -1.91%). It is still a large tightly coupled IIFE and needs full scope/dependency decomposition.
- The legacy explicit recall-game path can still load all 19K records. Normal Vocabulary Lab search and visible result rendering are selective.
- The registry and dependency graph are improved; no unreferenced historical stage file was deleted without proof. The no-missing-edge/no-cycle report does not constitute a complete orphan-code proof.
- Adaptive FSRS uses Good/Easy ratings as a learner-reported recall-confidence proxy, not objective test accuracy.
- Smart Fix only allowlists the official May 2023 descriptor reference; full book-level grounding in Simon Corcoran/publisher texts is unavailable without their exact authorized text.

These items must be included in Stage120's final independent acceptance plan.
