# Stage 73 QA Report — Uzbek

**Build:** `73.0.0-writing-task1-ultimate`  
**Date:** 2026-11-21  
**Repository path:** `finally-`

## Stage 73 direct results

| Suite | Result |
|---|---:|
| Stage 73 Task 1 runtime/data contract | **27/27 PASS** |
| Stage 73 static, source/copyright, schedule and PWA QA | **38/38 PASS** |
| Stage 73 local HTTP smoke (`/finally-/` path shim) | **127/127 PASS** |
| Stage 73 production preflight VM simulation | **63 PASS · 0 FAIL · 0 WARN · 1 NOT TESTED** (64 total) |
| Stage 73 JavaScript syntax audit | **7/7 PASS** |
| Legacy Stage 64 curriculum + Stage 73 compatibility | **32/32 PASS** |

## Cross-stage regression results

| Area | Result |
|---|---:|
| Stage 59 Scoring Engine | 43/43 PASS |
| Stage 60 Listening Engine | 19/19 PASS |
| Stage 65 Reading Studio checks | 396/396 PASS |
| Stage 65 runtime integration | 14/14 PASS |
| Stage 65 curriculum/source verification | 25/25 PASS |
| Stage 66 compatibility contract | 45/45 PASS |
| Stage 66 Speaking Studio runtime | 37/37 PASS |
| Stage 67 Task 1 compatibility | 42/42 PASS |
| Stage 67 release contract | 45/45 PASS |
| Stage 67 Service Worker simulation | 16/16 PASS |
| Stage 68 Task 2 contract | 46/46 PASS |
| Stage 68 Service Worker simulation | 16/16 PASS |
| Stage 69 Resource Audit | 42/42 PASS |
| Stage 69 Resource UI | 11/11 PASS |
| Stage 70 Reading static QA | 25/25 PASS |
| Stage 70 Reading runtime | 16/16 PASS |
| Stage 71 Listening static QA | 31/31 PASS |
| Stage 71 Listening runtime | 25/25 PASS |
| Stage 72 Speaking static QA | 28/28 PASS |
| Stage 72 Speaking runtime | 19/19 PASS |

Test suites cover different assertions and some checks overlap; their totals are not independent real-world usage scenarios.

## Source audit

- 14 unique visual task locators were rendered and visually inspected from three user-uploaded PDF source files.
- Printed book page and PDF viewer page are both recorded.
- 12 verified, distinct first-attempt sources are used in the first six weeks; the extra two pie-chart tasks are supplementary.
- Weeks 7–8 are explicitly retests/reviews; weeks 9–12 require learner-supplied genuinely unseen sources.
- Collins PDF is absent from the current Library listing and is not claimed as used.
- No publisher PDF, prompt body, chart image, answer key or model answer is redistributed.

## Functional scope

- 84-day and 12-week map validated.
- Monday and Wednesday source rotations validated.
- 70-minute learning flow sums correctly and is not a forced timer.
- Optional 20-minute exam timer is separate from learning flow.
- 9/10 is an internal readiness gate only, not an IELTS score or examiner prediction.
- Four descriptor dimensions are recorded separately as formative self-review.
- AI feedback bridge copies a prompt for manual use; it does not send data to an AI server.
- PDF preview is local to the browser session and rejects an unexpected file name.
- Task 2, Reading, Listening, Speaking, backup/scoring and existing app data remain wired.

## Integrity

- Canonical `data/app-data.json` digest remains `17547948a5d410551ce71cd9c06328d7d7702f72e4dac80fc2951d8fdf02aaa9`.
- Stage 65 Reading Studio source remains unchanged.
- Publisher PDF files and internal page-render screenshots are excluded from the release ZIP.
- Temporary `renders/`, `__pycache__`, and `.pyc` audit artifacts are excluded from the release ZIP.

## One NOT TESTED item

The release-check VM reports exactly one `NOT TESTED`: physical-device acceptance of Android Chrome/PWA install, persistent audio/IndexedDB restore, microphone/ASR permission and offline cold-start. This cannot be proven by the local VM or localhost HTTP smoke suite.

Android Chrome, actual public GitHub Pages deployment, browser-specific PDF iframe support and a qualified human examiner calibration remain separate real-world acceptance tasks. Local automated QA is not a public production deployment proof.
