# Stage 64 QA Report — 84-Day Curriculum Reconstruction

Release: `64.0.0-curriculum-reconstruction`
GitHub Pages subpath target: `/finally-/`

## Automated results

| Suite | Result | Method |
|---|---:|---|
| Stage 64 curriculum/source-map integrity | 27/27 PASS | Python assertions over app-data, 84-day curriculum, UI source hooks and ZIP integrity |
| Stage 64 PWA Service Worker | 11/11 PASS | Node VM + Cache API test doubles; install/activate/cache/audio range |
| Stage 64 local HTTP subpath smoke | 110/110 PASS | Local HTTP server at `/finally-/`; static assets, JSON, docs, CSS, JS and 84 MP3 HEAD requests |
| Existing Stage 59 scoring engine | 43/43 PASS | Existing engine unit suite |
| Existing Stage 60 Listening Hub | 19/19 PASS | Existing engine unit suite |
| Backup/Restore regression | 14/14 PASS | Node VM with localStorage/IndexedDB test doubles |
| JavaScript syntax | 11/11 PASS | `node --check` on every `assets/**/*.js` file |

## Functional scope confirmed by the checks

- 84 curriculum days and 12-week phase map (4 + 4 + 4).
- 61 Articles items mapped to days 1–61; 23 National Geographic PDF page-range sessions mapped to days 62–84.
- Monday–Sunday rotation retained; the daily plan is not padded to an arbitrary three-hour block.
- Writing source references are restricted to verified Cambridge IELTS 10 pages and official IELTS sample-task references. Missing task types are disclosed instead of fabricated.
- Speaking prompt fields are source-only. The 100-item phrase bank is language support, not an invented question bank.
- The 50-item Synonyms bank and 84 short local audio support tracks remain available.
- Stage 58 Adaptive, Stage 59 Scoring, Stage 60 Listening Hub and Backup/Restore paths remain connected.
- Stage 64 curriculum JSON and Speaking phrase bank are included in the Service Worker shell cache; the large vocabulary index is loaded/cached on demand; MP3 tracks are cached individually when accessed.

## Limitations / not tested

- A full browser UI acceptance run could not be completed in this execution environment: Chromium navigation was blocked with `ERR_BLOCKED_BY_ADMINISTRATOR`. Static HTTP and JavaScript checks passed, but this is not equivalent to testing on a real Android phone or desktop browser.
- Local HTTP smoke is not a live public GitHub Pages deployment test. First commit and Pages publish configuration remain user-side actions.
- Collins/Barron's book has not been uploaded, so it is not included as a speaking prompt source. The Speaking UI directs the learner to official IELTS sample tasks or their own licensed book and offers fields to enter exact source prompts.
- Cambridge IELTS 10 provides four tests. Later uses are marked as review/retest, not unseen material. Its uploaded PDF does not contain Listening audio.
- The 84 local MP3 files are short synthetic-voice support tracks. They are not official IELTS recordings and do not constitute a complete 30-minute Listening mock.
- The 23 National Geographic sessions are page references only. No publisher vocabulary list has been fabricated; Stage 65 will extract and validate learner-selected vocabulary from those passages.
- The ZIP does not embed the source PDFs. Users should only publish any protected text already present in the platform if they hold the relevant distribution rights.

## Reproduction

From the extracted repository root:

```bash
python tests/run_stage64_curriculum.py
python tests/run_stage64_http_smoke.py
node tests/run_stage64_service_worker_sim.js
node tests/run_stage59_scoring_engine.js
node tests/run_stage60_listening_engine.js
node tests/run_backup_manager_tests_60.js
```

For JavaScript syntax:

```bash
find assets -type f -name '*.js' -print0 | while IFS= read -r -d '' f; do node --check "$f"; done
```
