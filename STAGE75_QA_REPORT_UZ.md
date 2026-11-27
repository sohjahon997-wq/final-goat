# Stage 75 — QA Report (Uzbek)

**Release:** `75.0.0-unified-focus`  
**Sana:** 2026-11-21  
**Target path:** `/finally-/`

## Stage 75 test evidence

| Suite | Natija | Qamrov |
|---|---:|---|
| Runtime / behavior | **32/32 PASS** | Hub init, aggregation, dedupe, state migration, resolve/reopen, search/filter, skill lanes, adaptive confidence, Arena evidence/transfer, backup persistence |
| Static QA | **37/37 PASS** | Architecture wiring, UI accessibility, keyboard navigation, reduced motion, low-distraction policy, persistence, source provenance, no generated prompts |
| Local HTTP smoke | **120/120 PASS** | `/finally-/` local path shim; includes entry, scripts, styles, manifest, service worker, release check and documentation endpoints |
| Release-check Node VM | **77 PASS / 0 FAIL / 0 WARN / 1 NOT TESTED** | 78 checks; physical device acceptance is not testable in the VM |

The local HTTP shim is not a public GitHub Pages deployment. The Node VM is a simulation, not a real browser acceptance test.

## Functional test coverage

1. New Focus Hub registers and renders four views.
2. Existing error records from multiple stages aggregate read-only with source provenance.
3. Duplicate imported records do not inflate counts.
4. Five skill domains remain separate: Reading, Listening, Writing Task 1, Writing Task 2 and Speaking.
5. Unknown legacy errors remain `General / aniqlanmagan`.
6. Task 1 and Task 2 self-review results are separate.
7. New error is saved to canonical CORE state.
8. Existing resolved legacy errors can be reopened.
9. Resolve/reopen transitions persist.
10. Search and filters work with existing and new records.
11. Adaptive priority is deterministic and its confidence depends on the selected priority skill's evidence count.
12. Practice Arena accepts only a genuine logged error and requires repair evidence plus a new-transfer confirmation.
13. Duplicate transfer evidence is rejected.
14. Arena completion does not assert mastery or official IELTS correctness.
15. Keyboard tab navigation supports ArrowRight/ArrowLeft/Home/End; visible focus and reduced-motion styles exist.
16. Legacy `Errors` and `Adaptive` active tabs migrate to the single Focus Hub.
17. Stage 75 state is stored through the canonical backup-compatible CORE state.

## Previous-stage regression

Stage 59–74 functional modules and relevant contracts were checked. Detailed prior suite outcomes remain in their Stage-specific QA files. Some test suites overlap, so their counts are not added into a single “unique tests” total.

## Data and release integrity

- Stage 75 release contract: `75.0.0-unified-focus`.
- Service Worker shell cache: `ielts-boost-finally-75-shell-v1`.
- Stage 75 config: `data/stage75-focus-arena.json`.
- New module: `assets/js/stages/stage75-unified-focus.js`.
- New stylesheet: `assets/css/stage75-unified-focus.css`.
- The historical `data/app-data.json` and existing stage resources are not rewritten by Stage 75.
- ZIP must not contain temporary debug scripts, publisher PDFs, or page-render screenshots.

## NOT TESTED

1. Actual public GitHub Pages route under the target `finally-` repository.
2. Physical Android Chrome install, update, offline cold-start and accessibility inspection.
3. Actual Service Worker control/cache update and real network failure behavior on target hosting.
4. Real student usability pilot, including whether the new Hub feels intuitive and non-distracting.
5. Backup/restore across separate physical devices.

**Interpretation:** The test evidence supports the Stage 75 local feature release. It does not prove real-world learning gains, public hosting correctness, actual IELTS improvement, or a certified examiner score.
