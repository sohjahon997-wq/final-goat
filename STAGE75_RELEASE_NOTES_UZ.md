# IELTS Boost — Stage 75 Release Notes

**Release:** `75.0.0-unified-focus`  
**Date:** 2026-11-21  
**Target repository:** `finally-`

## Stage 75 — Unified Focus, Error Intelligence & Practice Arena

Stage 75 combines the previously split error and adaptive workflows into one low-distraction **My Focus / Mening fokusim** workspace. The hub provides four views: Overview, Unified Error Lab, Adaptive Focus and Repair Arena.

### What changed

- Aggregates existing error/review records from CORE, Advanced Studio and Stages 60, 65, 70, 71, 72, 73 and 74 without deleting or rewriting historical records.
- Deduplicates records while preserving their origin/source metadata.
- Separates Reading, Listening, Writing Task 1, Writing Task 2 and Speaking. Unknown or mixed records stay in `General / aniqlanmagan`; they are not incorrectly assigned to Writing Task 2.
- New Error Lab records are saved through the canonical CORE state API and participate in the existing backup/restore flow.
- Resolve/reopen works for both new issues and legacy issues that were already marked resolved.
- Search, skill filter, status filter and compact summary reduce the need to navigate several separate tabs.
- Adaptive recommendations are deterministic and evidence-based. They use logged errors, practice-index signals and sample confidence; they do not claim to predict an official IELTS band.
- Task 1 and Task 2 self-reviews are treated as distinct evidence streams.
- Repair Arena is built only from the learner's own logged errors. It asks for the diagnosed cause, correction, task/material identifier, evidence and confirmation that the correction was applied to a different/new item.
- Arena completion means only that the learner completed an evidence workflow. It is not automatic proof of correctness, mastery, or IELTS score.
- No generated IELTS prompts, publisher questions, leaderboard, forced timer, streak penalty or distracting reward loop was added.
- Keyboard navigation (Arrow keys, Home, End), focus-visible styles, responsive mobile subnavigation and reduced-motion support are included.
- Existing `Errors` / `Adaptive` tab selections migrate to the new Focus Hub without deleting user progress.

## Student experience

The primary view shows one recommended next action, the learner's current priority and a small progress summary. Detailed records, source details and repair steps are revealed only when the learner opens the relevant section. This progressive-disclosure approach avoids showing every dashboard and chart at once.

## Integrity

- No publisher PDF, book question, answer key or page screenshot is added to the ZIP.
- Existing historical module records are read-only in the aggregation layer.
- New errors and Stage 75 Arena/Adaptive state are stored locally through the app's canonical backup state.
- No third-party analytics, remote account service or external API has been added.
- The platform's adaptive 0–10 practice index is not an IELTS 0–9 band score.

## Validation

- Stage 75 runtime: 32/32 PASS
- Stage 75 static QA: 37/37 PASS
- Stage 75 local HTTP smoke: see `docs/STAGE75_QA_REPORT_UZ.md` (after final document sync)
- Release-check Node VM harness: 77 PASS, 0 FAIL, 0 WARN, 1 NOT TESTED (physical-device acceptance)

Previous-stage regression suites were re-run: Stage 59–74 engine, curriculum, static and HTTP suites pass. Their totals overlap and must not be summed as unique independent scenarios. Exact suite results are in `docs/STAGE75_QA_REPORT_UZ.md`.

## Not tested

Public GitHub Pages deployment, physical Android Chrome PWA installation, offline cold-start, actual Service Worker controller acquisition in production, and real learner usability testing remain outside the local test environment. The release-check physical-device acceptance item is explicitly `NOT TESTED`.
