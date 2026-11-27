# IELTS Boost — Stage 96 QA Report

**Release:** Stage 96 · Lazy Data + Complete Skill Module Split  
**Parent compatibility contract:** `92.0.0-final-goat`  
**Status:** **COMPLETED**

## Final verification summary

| Area | Result |
|---|---:|
| Full Final GOAT regression command groups | **47/47 PASS** |
| Stage96 lazy-data and shard QA | **18/18 PASS** |
| Stage96 loader integration | **9/9 PASS** |
| Stage96 skill module QA | **12/12 PASS** |
| Stage95 IndexedDB adapter | **8/8 PASS** |
| Stage95 full backup / restore | **16/16 PASS** |
| Stage93 protected-scope guard | **14/14 PASS** |
| Stage94 resource registry | **19/19 PASS** |
| Stage72 HTTP smoke | **110/110 PASS** |
| Service Worker simulation | **13/13 PASS** |
| Final GOAT release check | **9/9 PASS** |
| Production preflight | **32/32 PASS** |
| Final GOAT HTTP smoke | **138/138 PASS** |
| JavaScript syntax scan | **112/112 PASS** |

The 47 command groups were executed in three adjacent, non-overlapping ranges (`1–20`, `21–35`, `36–47`) to stay within the host's per-process execution limit. Every command index from 1 through 47 was executed; no command group was skipped.

## Data split measurements

| Item | Size / count |
|---|---:|
| Stage95 full `app-data.json` | 5,494,208 bytes |
| Stage96 bootstrap `app-data.json` | 1,157,149 bytes |
| Bootstrap reduction | **78.94%** |
| Daily JSON shards | 84 files / 3,693,353 bytes |
| Day 01 shard | 44,474 bytes |
| Day 02 shard | 44,294 bytes |
| Patterns bank | 864 entries / 786,542 bytes; demand-loaded |

The bootstrap contains the 84-day summary index and lightweight descriptors. A selected day's complete Reading/Listening/Writing/Speaking payload loads from its shard. One next-day shard can be prefetched while idle. Patterns are requested only when the Patterns feature is opened. The Service Worker install shell does not precache all 84 day shards or all 84 daily MP3 files.

## Skill module split

The pre-modularization Stage96 `legacy-core.js` was **676,869 bytes**. The completed compatibility shell is **539,322 bytes**, a reduction of **137,547 bytes (20.32%)**.

Five versioned ES modules are installed by route:

| Module | Bytes |
|---|---:|
| `skill-reading.js` | 8,719 |
| `skill-listening.js` | 41,430 |
| `skill-writing.js` | 12,616 |
| `skill-speaking.js` | 84,563 |
| `skill-vocabulary.js` | 8,541 |
| **Total** | **155,869** |

The route map is: Reading → Reading; Listening → Listening; Writing → Reading + Writing; Speaking → Reading + Speaking; Vocabulary → Speaking + Vocabulary; Patterns/Game Arena/Dashboard → no skill module. The dependency is explicit because Writing and Speaking reuse Stage64 Reading/source helper APIs.

The five modules are not downloaded in the Service Worker install shell. They are runtime-cached only after the matching feature route is first opened. The Service Worker test confirms a previously opened module works offline. A module never opened online on that device still needs an online first visit.

The remaining 539,322-byte compatibility core continues to own shared state, general navigation, and long-standing cross-stage behavior. Stage96 extracts the four skill renderers and selected feature helper sets; it does not claim to have rewritten every shared function or removed the compatibility core.

## Protected content and data integrity

- Reassembling bootstrap + all 84 day shards + Patterns reproduces the original Stage95 canonical curriculum fingerprint exactly.
- All 84 daily Listening MP3 assets remain byte-identical.
- The canonical 19,000-entry `data/vocabulary-index.json` remains byte-identical.
- All 61 Reading articles and their existing 668 article vocabulary records remain unchanged. The 64-slot shortfall is not auto-filled.
- Stage95 IndexedDB progress, migration, backup/restore and reset contracts remain intact.
- Stage94 Resource Registry and audio crosswalk remain in the package; publisher PDFs and external publisher audio are not copied into the public ZIP.

## Browser/device limits

Node ESM/VM install tests, Service Worker simulation, local HTTP smoke and all regression suites passed. A physical Android-device test, a live browser storage-permission test and a public GitHub Pages deployment were not run in this execution environment. Storage quota and persistent-storage permission remain browser-dependent.
