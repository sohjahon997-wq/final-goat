# Stage 96 Lazy Data Architecture

## Boot sequence

1. `app-data.json` bootstrap and lightweight 84-day descriptor index load.
2. Stage95 IndexedDB compatibility storage initializes.
3. Stage96 manifest loads and validates release, 84 sequential day entries and expected digest.
4. The selected day is fetched and checked by byte length + SHA-256.
5. The selected day payload is hydrated into the existing app data structures.
6. One next-day shard is requested during idle time; a user can open any other day, which triggers its shard on demand.
7. `patterns.json` is fetched only when the Patterns feature needs it.
8. Legacy compatibility runtime starts after selected-day hydration.

## Cache layout

- Shell cache: HTML, CSS, JavaScript modules, bootstrap, manifest and required static assets.
- Stage96 data cache: accessed `data/days/day-XX.json` shards and `data/patterns.json` only.
- Existing audio cache: daily MP3 remains on-demand; not install-preloaded.

## Integrity contract

`data/stage96-manifest.json` contains each day's relative path, expected byte size and SHA-256. The manifest also stores the old full app-data raw SHA and canonical JSON SHA. Reassembly of the bootstrap plus 84 day shards and Patterns must reproduce the canonical old dataset exactly. Stage93 guard allows only the known `app-data.json` structural split and continues to byte-compare every other protected file.

## Loader API

`window.IELTSBoostStage96Data` exposes the base dataset, selected day loader, day lookup, `ensurePatterns()` and current status. Calls for the same day are de-duplicated. Hash checks use WebCrypto where available; on platforms without the needed crypto capability, the loader reports its verification state rather than pretending an unperformed digest check passed.
