# IELTS Boost — Stage 77 + Stage 78 Release Notes

## Stage 77: Integrity Guard
- Canonical 84-day plan, four skill slots, 61 article locators, 23 National Geographic page sessions, 672 core words and 84 vocabulary review sets are checked at startup.
- Each of the 61 article-day records still identifies 12 vocabulary items in the learner-owned source.
- Existing module readiness is checked from Stage 58 to Stage 75.
- Progress storage identifiers and backup schema are asserted; no migration or progress rewrite is performed.
- Guard is read-only and fail-closed: a failed integrity check prevents the app from presenting inconsistent course data.

## Stage 78: Curriculum Route
- Adds a separate overlay file with 84 day-level focus/evidence contracts.
- Makes the three 4-week phases, five checkpoints (Weeks 1, 4, 8, 10 and 12), weekly seven-day rotation and source locators easier to understand.
- Preserves Stage64 canonical data, article IDs/pages, NG page ranges, Writing task locators, Speaking source-only policy and Listening provenance.
- The 84-day plan page gains a responsive progress panel with phase goals, current-day focus, evidence checklist and checkpoint schedule.

## Data protection
- `data/app-data.json` and `data/vocabulary-index.json` bytes are unchanged.
- Their Stage76 SHA-256 fingerprints remain unchanged and are still checked by the existing boot/release process.
- Learner progress/backup keys, schema, audio assets, modules and existing features are not migrated or reset.
