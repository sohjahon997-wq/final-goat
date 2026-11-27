# Stage 96 — Skill Module Architecture

## Design

The runtime is split into a shared compatibility core and route-specific ES modules. The core owns the canonical application state, route handling, shared persistence, and stable delegated event dispatchers. Feature modules receive a bounded context object and install only when a matching route is entered.

## Context bridge

`legacy-core.js` builds `S96_SKILL_SCOPE` from explicit `S96_GETTERS` and `S96_SETTERS` maps. Module reads use getters; writes use the setter map. This keeps the extracted modules independent of implicit `window` state and allows automated checks to detect missing context bindings. There is no `eval` or `new Function` bridge.

## Module contract

Each `assets/js/modules/skill-*.js` file exports:

- `id`: stable module identifier;
- `version`: Stage96 module version;
- `install(ctx)`: installs the module against the shared context and returns its API.

Imports are de-duplicated with a promise map. Module states are tracked as `idle`, `loading`, `ready` or `failed`. If loading fails, the promise is removed and the route renders a retry affordance.

## Routing

The legacy UI uses `page === 'practice'` and `state.practiceSkill` for the four skill tabs. The Stage96 selector translates that real route into module dependencies. Writing and Speaking also request Reading first because the extracted Stage64 source helpers are shared. Patterns and Game Arena do not request the five skill modules.

## Offline lifecycle

All five modules are excluded from the Service Worker install-time shell. The module fetch handler stores a module in `ielts-boost-final-stage-96-skill-modules-v1` after a successful online request. This respects on-demand downloading while keeping modules previously opened by the learner available offline. First-ever offline access to an uncached skill module is not guaranteed.

## Data lifecycle

The 84 daily JSON shards and Patterns retain the separate Stage96 data-cache policy. Daily MP3 files remain demand-cached by the existing audio cache. The skill module cache does not contain day JSON or audio resources.

## Preserved boundaries

- Existing app state and progress storage remain governed by Stage95.
- The 84-day canonical content, Reading article vocabulary, 84 MP3 assets and 19K vocabulary index remain protected.
- Earlier stage render enhancements continue through compatibility wrappers.
- The legacy core remains the shared startup runtime, not a deleted or rewritten app shell.
