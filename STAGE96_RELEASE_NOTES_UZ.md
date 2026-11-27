# IELTS Boost — Stage 96 Release Notes

## Stage 96 Complete — Lazy Data + Route-Specific Skill Modules

Stage 96 now completes both parts of its performance scope: data lazy loading and the skill-specific ES module split.

### 1. 84-day data lazy loading

- `data/app-data.json` is a lightweight bootstrap/index (1,157,149 bytes), **78.94% smaller** than the 5,494,208-byte Stage95 full dataset.
- Complete daily payloads live in `data/days/day-01.json` through `day-84.json`.
- `data/stage96-manifest.json` contains shard hashes, byte sizes and canonical source fingerprints.
- `data/patterns.json` contains 864 Patterns and is requested only when Patterns is opened.
- The Stage96 loader verifies manifest and shard SHA-256 values, deduplicates concurrent loads, hydrates the selected day and can prefetch one next day while idle.
- Stage60's Listening day launcher uses lightweight descriptors and only loads the full selected day payload when needed.
- The Stage35 curriculum audit uses a precomputed summary, avoiding startup traversal of all full day objects.

### 2. Legacy core skill-module split

The pre-modularization Stage96 `legacy-core.js` (676,869 bytes) is reduced to a **539,322-byte compatibility shell (20.32% smaller)**. Four skill renderers and related isolated helpers are now in versioned ES modules:

- `skill-reading.js` — Reading render and Stage64 source helpers;
- `skill-listening.js` — Listening render and Stage26 helpers;
- `skill-writing.js` — Writing render and Writing Lab helpers;
- `skill-speaking.js` — Speaking render, Stage36 transcript intelligence and Speaking enhancements;
- `skill-vocabulary.js` — Stage56 full 19K vocabulary load/guard, as a separately requested feature module.

The actual `practice` route is mapped through `state.practiceSkill`, including dependencies needed by Writing and Speaking. Shared state uses explicit `S96_GETTERS` / `S96_SETTERS` context adapters; earlier event dispatch and rendering enhancement chains remain in place. Failed module imports show a retry state.

### 3. Offline behavior for skill modules

Skill modules are excluded from the Service Worker install-time shell. The first visit to a skill route fetches the needed module and places it in a dedicated runtime cache. A skill module previously opened online is therefore available offline. A never-before-opened skill route still needs an online first visit; this avoids downloading all five modules during app installation.

### 4. Preserved resources

- 84-day curriculum and canonical dataset fingerprint;
- all 84 daily Listening MP3s;
- all 61 Reading articles and 668 existing article vocabulary records;
- 19,000 canonical vocabulary index entries;
- Stage95 IndexedDB storage, backup and restore;
- Stage94 Resource Registry and audio crosswalk.

No missing Reading article vocabulary slots were auto-filled. Publisher PDFs/audio are not included in the public package.

### 5. QA

- Full Final GOAT regression: **47/47 command groups PASS** across adjacent ranges 1–20, 21–35 and 36–47.
- Stage96 lazy data: 18/18 PASS.
- Stage96 loader integration: 9/9 PASS.
- Stage96 skill module QA: 12/12 PASS.
- Stage72 HTTP smoke: 110/110 PASS.
- Service Worker simulation: 13/13 PASS, including route-only module caching and offline reuse after first visit.
- Stage95 storage: 8/8 PASS; backup/restore: 16/16 PASS.
- Production preflight: 32/32 PASS; final HTTP smoke: 138/138 PASS.

A real Android-device test and a live GitHub Pages deployment were not performed in this environment. See `docs/STAGE96_QA_REPORT_UZ.md`, `docs/STAGE96_MODULE_ARCHITECTURE_UZ.md` and `docs/STAGE96_MODULE_QA_REPORT_UZ.md`.
