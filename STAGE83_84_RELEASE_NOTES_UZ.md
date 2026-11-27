# Stage 83 + Stage 84 — Release Notes

## Stage 83 — Speaking Source Bridge
- Source data derived from Stage 72’s visually reviewed locators; 13 active user sources across Cambridge IELTS 10/18 and Barron’s.
- 12 weekly rotation entries and a complete 84-day crosswalk.
- Official IELTS sample tasks pages: Part 1 p.3, Part 2 p.5, Part 3 p.6; inspected the user-provided official PDF itself.
- Barron’s Test 5 remains excluded; Collins Speaking remains unavailable.
- No copyright-protected question, cue-card, answer or transcript text added.

## Stage 84 — Speaking Studio Pro
- Explicit local microphone recording and IndexedDB storage (not uploaded; not in JSON backup).
- Separate clip metadata by day and part; play/download/delete controls.
- Manual raw transcript and transparent text metrics.
- Four official criterion self-review, equally weighted, represented as internal 0–10 reflection only. Pronunciation requires listened audio.
- 84-day route, user's existing seven-day plan, six workflow steps, top-three repair.

## Compatibility
- Existing `app-data.json`, `vocabulary-index.json`, legacy Speaking fields, Stage66 phrase notebook, Stage72 analyzer, Reading, Listening, Writing and backup schema are preserved.

## QA
- Stage83 source bridge: 13/13 PASS.
- Stage84 Speaking Studio: 19/19 PASS (including a secure-context recording/IndexedDB persistence path simulation).
- Production build preflight: 78/78 PASS.
- Release-check harness: 88 PASS, 0 FAIL, 0 WARN, 1 NOT TESTED (89 total).
- Physical Android/PWA installation, real microphone permission/persistent storage and public GitHub Pages deployment remain NOT TESTED here.
