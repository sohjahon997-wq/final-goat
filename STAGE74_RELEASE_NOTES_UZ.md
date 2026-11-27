# IELTS Boost Finally — Stage 74 Release Notes

**Release:** `74.0.0-writing-task2-ultimate`  
**Feature:** Writing Task 2 Ultimate Masterclass  
**Repository:** `finally-`

## What was added

- Task 2 source navigator with **14 metadata-only PDF locators**: Cambridge IELTS 10 (4 carried-forward review references), Cambridge IELTS 18 Academic (4 new visually inspected pages), Barron’s IELTS 2nd Edition (6 new visually inspected pages).
- Correct distinction between printed page and PDF page; expected filename guard blocks mismatched PDF preview; user-owned PDF opens locally only.
- 84-day/12-week Task 2 schedule, 60 scheduled Task 2 sessions, 10 publisher-backed Friday first-attempt slots and 2 learner-supplied unseen slots requiring learner confirmation.
- Tuesday plan/body lab, Thursday grammar and Intro/Conclusion lab, Friday timed essay (40 minutes), Saturday full rewrite + weakest Task 1 paragraph rewrite, Sunday Task 1 + Task 2 mock and descriptor calibration.
- Five 70-minute study workflows. These are learning plans, not a forced timer; the 40-minute Task 2 timer is separate exam practice.
- Four IELTS criteria on the **0–9** formative scale; separate 9/10 internal completion gate; 1:2 Task1/Task2 Writing-weighting explanation.
- Error Lab and source/page provenance, core-state save, backup-compatible progress, evidence-bound AI-feedback prompt bridge.

## Source status

14 locators total; 10 new PDF pages were visually checked in Stage 74; 4 Cambridge IELTS 10 locators were carried forward from Stage 68. Collins PDF was not found in the accessible Library and is not claimed as a source. Publisher prompts, chart/task images, model essays, candidate responses and answer keys are not republished in the ZIP.

## Verification

- Stage 74 runtime: **29/29 PASS**
- Stage 74 static QA: **41/41 PASS**
- Stage 74 local HTTP smoke: **115/115 PASS**
- Release-check Node VM: **70 PASS, 0 FAIL, 0 WARN, 1 NOT TESTED (71 checks)**
- Backward compatibility: Stage 59–73 functional/static contracts passed; see `docs/STAGE74_QA_REPORT_UZ.md`.

## Known limitations

Physical Android/PWA/audio/ASR and public GitHub Pages acceptance remain NOT TESTED. The AI feedback bridge copies a prompt; it does not automatically send the essay or PDF to an AI service. Internal 9/10 checklist is not IELTS band. See the detailed QA report.
