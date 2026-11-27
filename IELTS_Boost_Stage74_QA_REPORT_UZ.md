# Stage 74 — QA Report (Uzbek)

**Release:** `74.0.0-writing-task2-ultimate`  
**Lokal test sanasi:** 2026-11-21  
**Natija:** barcha Stage 74 avtomatik testlari PASS; bitta real qurilma qabul bandi hali NOT TESTED.

## Stage 74 testlari

| Suite | Natija | Izoh |
|---|---:|---|
| Stage 74 runtime/unit | **29/29 PASS** | Module init, 14 manba, 84 kun, 60 sessiya, 12 hafta, 70 min, 0–9 scoring, 9/10 gate, validatsiya |
| Stage 74 static QA | **41/41 PASS** | PDF page locator, prompt exposure, workflow, UI wiring, copyright, integrity, previous module hashes |
| Stage 74 local HTTP smoke | **115/115 PASS** | `/finally-/` yo‘l simulyatsiyasi; public hosting emas |
| Release preflight Node VM | **70 PASS / 0 FAIL / 0 WARN / 1 NOT TESTED** | 71 band; `Physical-device acceptance` — Android install/offline/mic/ASR |
| Stage 74 JS syntax | **7/7 PASS** | Touched runtime JS files |

## Muhim oldingi bosqich regressiyalari

| Modul/test | Natija |
|---|---:|
| Stage 59 Scoring Engine | 43/43 PASS |
| Stage 60 Listening Engine | 19/19 PASS |
| Stage 64 curriculum | 29/29 PASS |
| Stage 64 Service Worker simulation | 11/11 PASS |
| Stage 65 Reading | 396/396 PASS |
| Stage 65 runtime integration | 14/14 PASS |
| Stage 65 curriculum | 25/25 PASS |
| Stage 65 JS syntax | 64/64 PASS |
| Stage 66 compatibility contract | 45/45 PASS |
| Stage 66 Speaking Studio | 37/37 PASS |
| Stage 66 Service Worker simulation | 15/15 PASS |
| Stage 67 curriculum compatibility | 32/32 PASS |
| Stage 67 release contract | 45/45 PASS |
| Stage 67 Task 1 compatibility | 42/42 PASS |
| Stage 67 Service Worker simulation | 16/16 PASS |
| Stage 67 local HTTP compatibility | 121/121 PASS |
| Stage 68 Task 2 contract | 46/46 PASS |
| Stage 69 Resource audit | 42/42 PASS |
| Stage 69 Resource UI | 11/11 PASS |
| Stage 70 Reading Intelligence | 16/16 PASS |
| Stage 70 static integration | 25/25 PASS |
| Stage 71 Listening Intelligence | 25/25 PASS |
| Stage 71 static integration | 31/31 PASS |
| Stage 71 local HTTP compatibility | 99/99 PASS |
| Stage 72 Speaking Intelligence | 19/19 PASS |
| Stage 72 static integration | 28/28 PASS |
| Stage 72 local HTTP compatibility | 110/110 PASS |
| Stage 73 Task 1 runtime | 27/27 PASS |
| Stage 73 static integration | 38/38 PASS |
| Stage 73 local HTTP compatibility | 127/127 PASS |

These suites overlap; their totals must not be presented as a count of unique independent scenarios.

## Integrity and non-regression

- `data/app-data.json` SHA-256 remains `17547948a5d410551ce71cd9c06328d7d7702f72e4dac80fc2951d8fdf02aaa9`.
- 19K vocabulary index unchanged: `93ede67d828ea7922e45365fd8f5821eea2356053ba7c998a478d88089497051`.
- Stage 65 Reading Studio SHA-256 remains `d6dab7b5524ccf6386e31ba92a7f54127b6cbccda9cd520d2ed8243001d3690b`.
- Stage 73 Task 1 module/data remain byte-identical to Stage 73 baseline.
- Stage 74 has 14 Task 2 source locators, 10 visually inspected new pages + 4 carried-forward Cambridge 10 locators; no publisher prompt text/image, answer key or candidate essay in the package.
- No publisher PDF or PDF render screenshot included in the ZIP.
- Service Worker cache/manifest/contract/boot/preflight all report Stage 74.

## NOT TESTED / limitations

1. Public GitHub Pages deployment and the actual `https://<username>.github.io/finally-/` address.
2. Physical Android Chrome PWA install, offline cold-start, audio persistence, microphone and online ASR permission behavior.
3. Real learners’ task completion, accessibility usability and learning-outcome pilot.
4. AI feedback is a copy-only prompt bridge; it is not an integrated API reviewer. User must supply the actual PDF visual/source context to avoid invented data.

**Interpretation:** “9/10” is the internal platform-readiness target, not an IELTS band. Automated build evidence is strong, but live deployment/device/user acceptance remains a gate before declaring the whole public product 9/10.
