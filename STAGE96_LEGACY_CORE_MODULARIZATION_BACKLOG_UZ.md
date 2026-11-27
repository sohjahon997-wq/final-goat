# Stage 96 — Legacy Core Modularization

**Status: COMPLETED for the Stage 96 scope.** The former open requirement to extract the four skill renderers and their isolated helpers into route-specific ES modules is now implemented and covered by automated route, module-install, Service Worker and full-regression tests.

## Before / after

- Pre-modularization Stage96 `assets/js/compat/legacy-core.js`: **676,869 bytes**.
- Completed Stage96 compatibility core: **539,322 bytes**.
- Core reduction: **137,547 bytes (20.32%)**.
- Five on-demand ES modules (Reading, Listening, Writing, Speaking, Vocabulary): **155,869 bytes total**. Vocabulary is a separate module because its 19K index workflow is independently demand-loaded.
- The modules are not included in the install-time Service Worker shell. They are downloaded when their feature route is first opened and then saved in a dedicated runtime cache for subsequent offline visits.

## Extracted modules

| Module | Bytes | Main responsibility |
|---|---:|---|
| `skill-reading.js` | 8,719 | Reading renderer and Stage64 reading/source helpers |
| `skill-listening.js` | 41,430 | Listening renderer and Stage26 listening helpers |
| `skill-writing.js` | 12,616 | Writing renderer and Writing Lab helpers |
| `skill-speaking.js` | 84,563 | Speaking renderer, Stage36 transcript intelligence and Speaking enhancements |
| `skill-vocabulary.js` | 8,541 | Stage56 full canonical vocabulary loading/guard |

Each module exposes a stable `id`, a version and `install(ctx)`. The shared context is explicitly bridged through `S96_GETTERS` and `S96_SETTERS`; no `eval` or `new Function` is used.

## Route dependency map

| User route | Modules requested |
|---|---|
| Reading | Reading |
| Listening | Listening |
| Writing | Reading + Writing (Writing reuses Stage64 source helpers) |
| Speaking | Reading + Speaking (Speaking reuses Stage64 helpers) |
| Vocabulary / Language vocabulary | Speaking + Vocabulary |
| Patterns | None from the skill-module group; Stage96 Patterns loader handles its own resource |
| Game Arena | None from the skill-module group; the shared game engine stays in the compatibility runtime |
| Dashboard | None |

The old interface maps skill tabs through `page === 'practice'` plus `state.practiceSkill`; this is explicitly handled and tested. Writing and Speaking dependencies are loaded in a deterministic order.

## Service Worker behavior

- The shared compatibility runtime and boot resources stay in the shell so the existing app can start.
- Skill modules are omitted from install-time precache to avoid downloading all skills up front.
- `MODULE_CACHE` stores each skill module after its first successful route request.
- Once a module has been visited online, it can be served offline from the module cache.
- A skill module never visited on that device still requires one online visit before its first offline use.
- Failed dynamic imports show a retry state; the status is reset before a retry.

## Route payload measurements

These are raw file totals and independent gzip estimates for `legacy-core.js` plus the modules needed by each route. They exclude CSS, images, data and other modules already loaded by the historical app.

| Route | Raw JS bytes | Gzip estimate bytes |
|---|---:|---:|
| Dashboard / Game Arena | 539,322 | 161,963 |
| Reading | 548,041 | 165,489 |
| Writing | 560,657 | 170,534 |
| Listening | 580,752 | 174,259 |
| Speaking | 632,604 | 192,559 |
| Vocabulary | 632,426 | 192,231 |

The core remains a compatibility shell because the existing app and earlier stages share state, event handlers and closures. Stage96 does not claim to have eliminated every legacy function or made the app a framework rewrite; it has extracted the four requested skill renderers and related feature helpers into separately installed route modules while preserving that compatibility shell.

## Verification

- Stage96 module QA: **12/12 PASS**.
- Stage96 lazy-data QA: **18/18 PASS**.
- Stage96 data-loader integration: **9/9 PASS**.
- Service Worker simulation: **13/13 PASS**, including route-only module download and offline reuse after first visit.
- Final GOAT CI: **47/47 command groups PASS** in adjacent batches covering every command.
- Stage72 HTTP route smoke: **110/110 PASS**.
- Final GOAT HTTP smoke: **138/138 PASS**.

Live Android-device testing and a public GitHub Pages deployment were not performed in this environment; automated ESM/VM, Service Worker simulation, local HTTP and regression tests were used instead.
