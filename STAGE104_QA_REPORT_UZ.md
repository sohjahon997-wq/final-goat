# IELTS Boost Stage 104 — QA Report

**Build:** `104.0.0-fsrs6-study-plan`  
**Base:** Stage 103 ACL Collocation Lab  
**Result:** Local regression and acceptance suite PASS; external Node 24 package conformance and physical-device acceptance remain pending.

## Stage 104 specific results

| Test group | Result |
|---|---:|
| Stage 104 migration/unit tests | 12/12 PASS |
| Stage 104 static QA | 26/26 PASS |
| Stage 104 Chromium browser smoke | 11/11 PASS |
| Stage 103 ACL unit tests | 17/17 PASS |
| Stage 103 ACL Chromium browser smoke | 17/17 PASS |
| Stage 89 FSRS scheduler tests | 18/18 PASS |
| Stage 90 learning loop tests | 13/13 PASS |
| Stage 89/90 preflight | 61/61 PASS |

## Existing regression and release checks

| Test group | Result |
|---|---:|
| Final GOAT regression command groups 1–67 | 67/67 PASS |
| Final GOAT production preflight | 43/43 PASS |
| Final GOAT HTTP smoke | 161/161 PASS |

The 67-command regression is reproducibly split into ranges 1–22, 23–43, 44–64 and 65–67 to respect process-time limits. The final 65–67 range was rerun after the Stage 104 edits and passed 3/3.

## Migration acceptance details

- Existing legacy fixture: 725 review rows preserved.
- Existing card set: preserved with original IDs and content.
- After migration: 520 additional review rows appended; no 500-row cap or silent truncation.
- Existing learner retention: preserved (fixture uses 95%).
- New learner initial desired retention: 90%.
- Recognition ID: `acl:<id>`.
- Application ID: `acl:<id>:application`.
- Recognition and application statistics/history remain separate.
- Scheduler count: exactly one; Stage 104 delegates to Stage 89 FSRS-6.
- Exam window: 84 days including exam day; starts 83 days before the exam date.
- Impossible, malformed and past exam dates are rejected.
- Due dates do not pass the configured exam day's local end.
- Clearing exam date does not delete cards or review history.

## External/CI checks — not claimed as locally passed

1. CI pins `ts-fsrs@6.0.1` and `@open-spaced-repetition/srs-kit@1.0.1`, runs under Node.js `24.22.3`, and explicitly requests model `FSRS-6` because package v6 defaults to FSRS-7 if no model is selected.
2. The local container was Node `22.16`; npm registry DNS was unavailable. Therefore package installation and `tests/run_stage104_ts_fsrs_v6.mjs` were **not executed locally**.
3. GitHub Actions changes are committed to the source tree in this ZIP, but no live remote workflow run was initiated from this chat.
4. Physical Android device and deployed GitHub Pages acceptance remain for Stage 111.

## Known scope limitations

- ZIP does not contain a full copy of the Pearson Academic Collocation List. The Stage 103 importer remains available for a learner's own authorized local source file.
- The 725-row migration is a deterministic test fixture, not the user's real device backup. Before migrating a live profile, the normal backup export should be retained and verified.
- FSRS scheduling ratings express recall/scheduling feedback; they do not certify language accuracy or an IELTS band score.

## Overall verdict

**Stage 104 implementation and local QA: PASS.**  
**Node 24 / ts-fsrs live CI conformance: PENDING remote run.**  
**Android device / public deployment acceptance: PENDING Stage 111.**
