# Stage119 — Architecture Decisions

**Repository:** `final-goat`  
**Package version:** `119.0.0`  
**Learner-facing application identity preserved:** Stage116 · `116.0.0-platform-optimization`  
**Infrastructure extension:** `119.0.0-demand-loaded-vocabulary-and-mock-modules`

## 1. Vocabulary memory and loading strategy

- Keep the 19,000-entry canonical vocabulary as 19 integrity-checked shards; do not rewrite lexical source records.
- Use the compact `data/vocabulary-search/` metadata index for filtering/search and fetch only the records needed for the current visible results page (24 records by default).
- Export and use `loadSearchIndex()`, `searchRecords()` and `loadIds()` from the shared Stage118 shard loader. Stage118's original missing exports are fixed.
- `Stage88 Vocabulary Master` now uses the compact index and selected IDs; it does not call `loadAll()`.
- The legacy Vocabulary Lab's ordinary search uses `stage119-vocabulary-search-compat.js`; full-record loading is restricted to the explicit legacy recall-game path (`state.vocabularyGameMode === true`). That exceptional mode can still load all 19,000 records. It is isolated, not eliminated.
- Release the current page's loaded records when the view changes so they are not retained indefinitely by the Stage119 consumer.

## 2. Demand-loaded modules and registry

- Use the central `IELTSBoostArchitecture` registry for dependency state, status, loading, deduplication and retry.
- `loadModule()` now defers the task by one microtask before dependency validation. This prevents a synchronous dependency error from running `finally` before the shared loading Promise is stored.
- Stage97, Stage98, Stage100, Stage101 and Stage102 JavaScript/CSS are removed from eager `index.html` imports. They load only after the Mock Exam route is opened.
- The five mock modules initialize sequentially after their declared dependencies; CSS is attached once; failures produce a visible retry action. Stage99 remains boot-critical because other current Speaking modules depend on it.
- Service Worker cache stores these mock assets on demand, not in the eager shell.
- Vocabulary compatibility search and PWA health/audio helpers are separate files loaded after the compatibility core has established their narrow API scopes.

## 3. Adaptive FSRS policy

- Do not alter the existing FSRS scheduler schema or create another scheduler.
- Keep a separate `stage119LearningPolicy` record. It considers the rolling seven-day vocabulary/ACL/AWL recognition `Good`/`Easy` share, due-review backlog, stable days and the learner's self-reported workload.
- Default new-word allowance is conservative when history is absent. A high reported workload or large due backlog reduces new introductions.
- All due reviews remain available; the new-word limit never caps or deletes due reviews.
- The 20-new-word ceiling requires at least three stable days, a high Good/Easy proxy, a low reported workload, acceptable backlog and explicit learner opt-in.
- Good/Easy is learner-reported recall confidence, not a validated objective accuracy measure, IELTS band estimate or independent test score.

## 4. Writing Smart Fix

- Add a consent-gated `/api/smart-fix` Cloudflare Worker endpoint and a Writing UI action.
- Requests require task type, exact task prompt, draft, consent and Turnstile token. Draft text is not persisted by the Worker (`store:false`).
- Response schema requires criterion-specific feedback, a unique issue list, exact contiguous quote spans from the original draft, server-derived offsets, a meaning-preservation assertion and an allowed source reference.
- Only the official IELTS Writing Band Descriptors (May 2023) reference is allowlisted in this implementation. The system does not claim that it consulted a full Simon Corcoran/publisher book that was not supplied in full.
- The endpoint does not return an official IELTS band score and retains a human-review caveat.
- `endpoint_url` and the public Turnstile key are intentionally blank. The Worker route is implemented and unit-tested, but live AI use is not active until the repository owner deploys/configures the Worker, secret key, rate-limit binding, Turnstile secret/public key and endpoint URL.

## 5. Compatibility and protected data

- Keep the Stage116 learner-facing title, manifest and application release identity. Stage119 is the infrastructure/acceptance extension, not a claim that every app feature was rewritten as Stage119.
- Do not delete old stage files solely because their names are old. Stage116's dependency graph still reports 55 registered modules, no missing edges and no cycle. Existing routes, Service Worker paths, historical reports and compatibility shims remain protected until a complete usage/dependency audit proves removal safe.
- Existing IndexedDB/localStorage records, 84-day curriculum, day shards, Reading source references, Listening media and backup schema are not reset or migrated by Stage119.

## 6. Explicitly incomplete work carried to Stage120

- The compatibility core remains **542,271 bytes** (down from the Stage118 baseline of 552,848 bytes, a 10,577-byte / 1.91% reduction). The Vocabulary search and PWA tools are extracted, but a full lexical-scope decomposition of `legacy-core.js` is not complete. Its tightly coupled Stage30–36 and navigation/render state must be mapped and moved behind explicit adapters before more code can be safely split.
- The explicit legacy recall-game mode still has a full-dataset path. Normal Vocabulary search and visible-result display are selective; that exceptional game path is not yet converted to range-based data access.
- Stage119 centralizes the registry loader behavior and demand-loads the high-cost Mock Exam modules. It does not prove that every historical script in the whole repository is orphan-free. No stage file was deleted without evidence.
- Smart Fix live cloud inference, real Cloudflare/Turnstile deployment, real Android/PWA acceptance, public Pages deployment and GitHub-hosted Actions were not performed in this local build environment.
- Stage104's pinned `ts-fsrs` v6 conformance runner could not run locally because this environment has Node `v22.16.0` (project/CI requires Node >=24) and the `ts-fsrs` package is not installed. The workflow pins Node `26.13.1` and installs the exact dependency before that check.

These are not marked PASS. Stage120 must address or explicitly gate them before the final acceptance package.
