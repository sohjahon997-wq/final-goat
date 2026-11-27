# Stage 115 — Vocabulary Intelligence QA Report

**Release:** `115.0.0-vocabulary-intelligence`  
**Status:** Stage115 local implementation + test scope passed; whole-platform final acceptance remains for Stage117.

## Test natijalari

| Suite | Natija | Nimani isbotlaydi |
|---|---:|---|
| Stage115 unit/state tests | **13/13 PASS** | Recognition/application ajratilishi, pending rating recovery, ambiguity guard, failure diagnostics, import delegatsiyasi, progress saqlanishi |
| Stage115 static integration | **17/17 PASS** | 570 AWL contract, 2,469 ACL schema, Collins 20-unit map, boot/dependency/FSRS/Service Worker/CI wiring, source boundaries |
| Stage115 Chromium interaction smoke | **8/8 PASS** | Dialog, recognition, FSRS, learner-authored application, source register, 390px mobile overflow, Escape/focus, local-only network guard |
| Uploaded Pearson PDF parser check | **2,469/2,469 entries PASS** | Exact uploaded PDF layout-text parsed through the existing Stage103 parser; IDs 1–2,469 contiguous and all eight category totals match |

## Qilingan o‘zgarishlar

1. `assets/js/stages/stage115-vocabulary-intelligence.js` — learner-facing Vocabulary Intelligence: AWL source overview, unique-form recognition quiz, learner-created sentence application evidence, separate recognition/application FSRS cards, pending-review recovery, source register and ACL Lab bridge.
2. `assets/css/stage115-vocabulary-intelligence.css` — responsive dialog and mobile layout, feedback/evidence/progress UI.
3. `data/stage115-vocabulary-intelligence.json` — source counts, category contract, format and rights boundaries, one-scheduler policy.
4. `assets/js/stages/stage88-vocabulary-master.js` — Stage115 launch entry.
5. `assets/js/core/boot.js`, `data/stage92-final-release.json` — Stage115 dependency registration and required release gate.
6. `sw.js`, `index.html`, `manifest.webmanifest`, `assets/js/release-check.js`, `data/stage91-production-hardening.json` — Stage115 metadata, cache namespace and precache assets.
7. `tests/run_stage115_vocabulary_intelligence.js`, `tests/run_stage115_static_qa.py`, `tests/browser_stage115_smoke.py`, `package.json`, `.github/workflows/ci.yml` — tests and CI chain.

## Functional boundaries (must not be confused with a semantic examiner)

- Recognition: source-imported family forms only; ambiguous forms that could belong to more than one family are excluded from MCQ distractor/answer selection.
- Application: checks whether the selected family form appears in a learner sentence of at least six words, within 1,200 characters. Learner confirms meaning, grammar and context. This is **not** semantic or grammatical validation by a teacher/examiner/AI.
- Difficulty flag: after at least two attempts and at least two mechanical gate failures, a family can be flagged for extra application practice (ratio threshold 40%, or no submitted evidence). This identifies difficulty passing the task gate, not proof that the learner cannot use the word correctly.
- Failed-attempt privacy: failed sentence text is not saved; only reason code, word count and time are saved. A learner-confirmed submitted sentence remains local on the device for review.
- FSRS: uses the existing Stage89 FSRS-6 scheduler; AWL recognition and AWL application use separate card IDs. No second scheduler is created.
- ACL: opens the existing Stage103 Pearson ACL Lab; imported source count, completion and due-card statistics are aggregated.
- Collins: shows the existing 20-unit locator metadata only.

## Not verified / deferred

- AWL PDF direct import: **not supported**. AWL requires the existing CSV/TXT/JSON import format.
- AWL canonical word-by-word source authentication: **not performed**; 570/sublist shape is not proof of exact source correctness.
- Full Pearson ACL source payload in the release ZIP: **not bundled**. The uploaded PDF was converted to temporary layout text solely for the parser acceptance test; that text was not included in the output package.
- Collins publisher text, examples, practice exercises and answer keys: **not bundled**.
- Independent semantic/grammar assessment of the learner's sentences: **not implemented**.
- Android real-device / PWA offline acceptance, backup/restore on a real phone, GitHub Actions hosted run and live GitHub Pages deployment: **not run in Stage115**; they belong to Stage117 acceptance.
- Full historical Final GOAT regression chain: **not yet run end-to-end after all Stage115 edits**.

## Decision

Stage115 implementation-level tests pass. It is **not yet an honest claim of 9/10 whole-platform quality** and does not certify Android/offline or final release. Stage116 must complete whole-app UX/performance/accessibility/dependency work; Stage117 must complete independent release acceptance before an overall score is assigned.

## Qo‘shimcha regressiya tekshiruvi (2026-11-26)

Stage115 testlaridan tashqari quyidagi oldingi modullar qayta ishga tushirildi:

| Modul / suite | Natija |
|---|---:|
| Stage88 Vocabulary Master | 15/15 PASS |
| Stage89 FSRS-6 scheduler | 18/18 PASS |
| Stage103 ACL unit / static / Chromium | 17/17 · 15/15 · 17/17 PASS |
| Stage107 unit / static / Chromium | 26/26 · 28/28 · 15/15 PASS |
| Stage113 unit / static | 19/19 · 24/24 PASS |
| Stage114 source-reading / related regression | 61/61; Stage65 8/8 + 409/409 + 14/14; Stage70 16/16; Stage64 29/29; Stage93 16/16 PASS |
| Stage115 unit / static / Chromium | 13/13 · 17/17 · 8/8 PASS |

Uploaded `2021_Teachers_PTE_Academic_Collocation_List.pdf` fayli `pdftotext -layout` bilan vaqtinchalik matnga chiqarilib, amaldagi Stage103 parserining `parseLayoutText()` va `validateEntries()` funksiyalaridan o‘tkazildi: **2,469 entry, ID 1–2,469 uzluksiz, duplicate yo‘q, sakkiz category jami 2,469 va har bir category count manifest bilan teng**. Bu source layout/parser integrity tekshiruvi; Pearson manbasining mualliflik yoki IELTS rasmiyligini tasdiqlamaydi. PDF’dan hosil qilingan matn vaqtinchalik faylda saqlandi va release ZIP’ga qo‘shilmadi.

### Muhit sababli bajarilmagan sinovlar

- Stage113 browser smoke local Writing PDF’larini `/mnt/data/ielts-writing-task-2-simon-pdf.pdf` va tegishli boshqa source yo‘llaridan kutadi. Ushbu ikki source PDF hozirgi ish papkasida yo‘q; shu sababli Stage113 browser smoke **NOT RUN / blocked by missing fixture**, 8/8 PASS deb da’vo qilinmaydi.
- Repository `Node >=24.0.0` talab qiladi, lekin ushbu local runner’da `Node 22.16.0` mavjud. `ts-fsrs` dependency’sini o‘rnatish urinishining vaqti tugadi; shu sababli Stage104 `ts-fsrs` v6 conformance suite bu muhitda **NOT RUN**. Stage89 native scheduler unit suite esa 18/18 PASS. CI workflow Node 24 muhitida qayta bajarishi kerak.
- Android real qurilma, PWA offline cold-start, haqiqiy backup/restore, hosted GitHub Actions va live Pages deploy Stage117 acceptance vazifasi bo‘lib qoladi.

Stage113/114 tarixiy QA skriptlaridagi release nomlari eskirgan edi; ularning tekshiruv shartlari tarixiy release identity bilan moslandi. Asl curriculum, Reading shard va historical Stage92 baseline ma’lumotlari o‘zgartirilmadi.
