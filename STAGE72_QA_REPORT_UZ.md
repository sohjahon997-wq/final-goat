# IELTS Boost Stage 72 — QA Report

**Release:** `72.0.0-speaking-intelligence`  
**Status:** build/package candidate ready; real production/device acceptance remains outstanding.  
**GitHub Pages target:** `/finally-/`

## 1. Stage 72 specific test results

| Suite | Result | What it validates |
|---|---:|---|
| Stage 72 runtime tests | **19/19 PASS** | source registry, PDF page locators, 84-day structure, daily plan, local PDF handling, filename mismatch block, transcript metrics, score guardrails, progress persistence and UI rendering |
| Stage 72 static QA | **28/28 PASS** | data schema, copyright guardrails, mobile/accessibility checks, boot/cache integration, previous-module preservation, hashes and JavaScript syntax |
| Stage 72 local HTTP smoke | **107/107 PASS** | `/finally-/` path-shim HTTP reads for app shell, modules, CSS, data, release/QA docs and all 84 MP3 assets |
| Production preflight harness | **58 PASS, 0 FAIL, 0 WARN, 1 NOT TESTED** | 59 checks exercised in Node VM; browser/device-only acceptance remains outside this harness |

The local HTTP test uses a local server and a path shim that mimics `/finally-/`. It is **not** a public GitHub Pages deployment or real Android browser acceptance.

## 2. Prior-stage regression results

| Suite | Result |
|---|---:|
| Stage 59 scoring engine | 43/43 PASS |
| Stage 60 Listening engine | 19/19 PASS |
| Stage 60 architecture contract | 17/17 PASS |
| Stage 60 backup manager | PASS |
| Stage 60 service-worker simulation | PASS |
| Stage 65 Reading tests | 396/396 PASS |
| Stage 65 runtime integration | 14/14 PASS |
| Stage 66 Speaking Studio compatibility | 37/37 PASS |
| Stage 67 Writing Task 1 | 42/42 PASS |
| Stage 68 Writing Task 2 | 46/46 PASS |
| Stage 69 source/resource audit | 42/42 PASS |
| Stage 69 Resource Hub UI | 11/11 PASS |
| Stage 70 Reading Intelligence | 16/16 PASS |
| Stage 70 static QA | 25/25 PASS |
| Stage 71 Listening Intelligence | 25/25 PASS |
| Stage 71 static QA | 31/31 PASS |

The 396 Reading checks and other listed stage tests are regression suites and may contain related assertions; the counts are not a claim of the same number of independent real-world user sessions.

## 3. PDF source validation

Thirteen active Speaking page locators were visually checked against the uploaded copies. The UI stores PDF page index and printed page separately. The source list is:

- Cambridge IELTS 10: PDF pp. 33, 57, 80, 104 (printed pp. 32, 56, 79, 103).
- Cambridge IELTS 18 Academic: PDF pp. 33, 56, 79, 100 (printed pp. 31, 54, 77, 98).
- Barron’s IELTS 2nd Edition: Test 1 PDF p.32 / printed p.23; Test 2 p.62 / p.62; Test 3 p.94 / p.101; Test 4 p.125 / p.141; Test 6 p.186 / p.220.
- Barron’s Test 5 is not used: the uploaded copy did not provide a reliably confirmed Speaking page in this audit.

Every active selected page was visually confirmed to include Speaking parts. The local PDF picker checks the chosen PDF filename against the selected catalogue source; an incorrect book file is rejected before preview, preventing a wrong physical-page jump. The runtime suite verifies both the reject case and a matching Cambridge IELTS 10 PDF opening at the expected PDF page.

## 4. Feature validation and boundaries

Stage 72 adds a single Speaking workflow with the following working controls: source selector, file input, matching-PDF guard, local PDF preview, 65-minute six-block checklist, Part 1/2/3 study guidance, transcript metrics, WPM from learner-entered duration, four separate 0–10 self-review criteria, Error Lab, repair notes, phrase notebook integration, contextual synonym search, debate reflection and core-state persistence.

**Scoring integrity:** the 0–10 values are learner self-assessments, not IELTS band scores. The arithmetic mean is not converted into a band. Transcript text can count words, fillers, repeated tokens and sentences, but cannot assess pronunciation, stress or intonation. Pronunciation review is flagged as requiring audio listening.

**Source integrity:** question prompts and cue cards are not copied into this release. The learner opens their own book copy locally. No Cambridge/Barron’s publisher PDF or answer key is redistributed.

## 5. Data and regression preservation

- `data/app-data.json` SHA-256 remains `17547948a5d410551ce71cd9c06328d7d7702f72e4dac80fc2951d8fdf02aaa9`.
- Stage 65 Reading Studio file hash remains `d6dab7b5524ccf6386e31ba92a7f54127b6cbccda9cd520d2ed8243001d3690b`.
- Stage 66’s recording/transcript/ASR facilities remain present; the legacy Cambridge-only source navigator is replaced by the Stage 72 multi-source navigator.
- Stage 69, 70 and 71 modules/data remain in the build.
- ZIP root is intended to contain `index.html`, `assets/`, `data/`, `audio/`, `icons/`, docs and tests directly, not a nested project folder.
- Publisher PDFs are excluded from the ZIP.

## 6. Not tested in this build environment

The following are explicitly **NOT TESTED** and must be checked after real deployment:

1. Public GitHub Pages live URL and routing under `/finally-/`.
2. Physical Android Chrome / other target-device layout and interaction.
3. Real microphone permission, MediaRecorder audio capture and speech-recognition/ASR behavior across target browsers.
4. PWA installation and offline cold-start from a real device after cache installation.
5. Long-term IndexedDB/Backup & Restore behavior after browser restart and storage eviction.
6. PDF viewer behavior on all mobile browsers and large user-owned PDF editions.

A local headless browser attempt was blocked by the execution environment (`ERR_BLOCKED_BY_ADMINISTRATOR` on localhost navigation). Automated VM/static/HTTP tests were used instead; they do not prove actual device behavior.

## 7. How to reproduce

From the project root:

```bash
node tests/run_stage72_speaking_intelligence.js
python tests/run_stage72_static_qa.py
python tests/run_stage72_http_smoke.py
node tests/run_release_check_harness_60.js
```

Run the Stage 59–71 regression scripts listed in the repository’s `tests/` directory as needed. After public deployment, open `release-check.html` and complete device-only acceptance separately.
