# Stage118 Architecture Decisions

## ADR-118-01 — Immutable vocabulary source

**Decision:** Keep `data/vocabulary-index.json` byte-identical in source control/archive; derive production shards from it and pin both source and manifest fingerprints in `assets/js/core/contract.js`.

**Reason:** Preserve provenance and make exact record-by-record regression possible. Never regenerate definitions, examples, translations or IDs as part of splitting.

**Trade-off:** The source ZIP still contains the 9.18 MiB original fixture. The public Pages artifact excludes it. Source distribution therefore remains larger than the public site.

## ADR-118-02 — 19 bounded JSON shards

**Decision:** Split the 19,000 records into 19 sequential shards of 1,000 records each.

**Integrity:** Each manifest row pins file path, ID interval, record count, byte length and SHA-256. Runtime also validates each record's one-based contiguous ID and non-empty headword.

**Trade-off:** The full 19-shard dataset is about 9.18 MiB total; this is not a compression optimization. It creates bounded parse/download units and allows range/single-record loading. Consumer-level selective loading remains incomplete until Stage119.

## ADR-118-03 — Shared loader API

**Decision:** Stage88 and Stage56/96 consumers use one API: `IELTSBoostVocabularyShardLoader`.

**Guarantees:** Lazy manifest, in-flight deduplication, max three concurrent shards in `loadAll`, range and ID APIs, progress and explicit failure state.

**Security note:** SHA-256 verification is reported as `unavailable` where WebCrypto is unavailable (for example, an insecure non-local context). It is never mislabeled as `verified`. GitHub Pages is HTTPS and supports WebCrypto.

## ADR-118-04 — Public publishing boundary

**Decision:** GitHub Pages builder excludes the canonical monolith and publishes only manifest/shards. Service Worker keeps them in a separate on-demand cache; they are not in shell precache.

**Compatibility:** Existing application/PWA identity and persistent storage keys remain unchanged. The Stage118 release cache uses a new versioned name.

## ADR-118-05 — No speculative dead-code deletion

**Decision:** Do not delete historical stage files in Stage118.

**Evidence:** The preceding audit found references for all 47 `assets/js/stages/stage*.js` files. A file's age or stage number is not proof that it is unused. Stage119 will build a more complete consumer/dependency map and remove only code proven unreachable in production and tests.

## ADR-118-06 — Separate learning policy from production integration

**Decision:** Stage118 ships a pure contract, not an active adaptive scheduler or AI feature.

**Policy baseline:** 8 default new words/day; 5–15 common working range; up to 20 only with explicit opt-in and stable high performance; due FSRS reviews are preserved.

**Smart Fix:** Require actual task prompt and draft, all four IELTS Writing criteria, exact draft spans, allowed evidence references, explanation and learner transfer task; reject claims of official IELTS scoring.

**Deferred:** Stage119 connects performance signals to FSRS/learning UI and integrates a real server-side AI endpoint with validation, privacy, quotas and failure handling.
