# Stage 115 — Vocabulary Intelligence

**Release:** `115.0.0-vocabulary-intelligence`

Stage115 adds a learner-facing vocabulary workflow to the existing Stage88/89/103/104/107 modules. It does not replace the 19K lexical index, does not create a second spaced-repetition scheduler and does not bundle full publisher wordlists or books.

## Included

- AWL family recognition from learner-imported Stage107 data.
- Ambiguous word forms are excluded from MCQ selection.
- Recognition and sentence application have separate evidence and FSRS-6 card IDs.
- Learner-authored Writing/Speaking sentence application with visible limitations and local progress.
- Repeated mechanical application gate failures are tracked without storing failed sentence text.
- Existing Pearson ACL Lab is linked; Stage115 reads its import/progress/due metrics.
- Existing Collins 20-unit topic/page/skill locator is shown without reproducing publisher book text.
- Stage115 is required at boot/release-gate level and added to the Service Worker shell.
- Unit, static and Chromium tests are wired into npm and GitHub CI.

## Import formats

- AWL: existing Stage107 CSV/TXT/JSON importer (2 MB maximum). PDF direct import is not supported.
- Pearson ACL: existing Stage103 layout-preserved TXT/CSV/JSON importer. The uploaded 2021 Pearson PDF was successfully parsed in a temporary test workflow (2,469 contiguous unique IDs and exact category counts); full ACL payload is not bundled.

## QA

- Unit: 13/13 PASS
- Static: 17/17 PASS
- Chromium interaction: 8/8 PASS
- Uploaded Pearson PDF parser acceptance through Stage103: 2,469/2,469 entries; contiguous IDs and eight exact category totals PASS

See `docs/STAGE115_SOURCE_AUDIT_UZ.md` and `docs/STAGE115_QA_REPORT_UZ.md` for source evidence, scope and outstanding acceptance work.
