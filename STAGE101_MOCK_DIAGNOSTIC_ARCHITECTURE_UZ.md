# Stage 101 architecture — evidence-based diagnostic and 7-day plan

## Components
- Runtime: `assets/js/stages/stage101-mock-diagnostic.js`.
- Styles: `assets/css/stage101-mock-diagnostic.css`.
- Contract: `data/stage101-mock-diagnostic.json`.
- Source: `IELTSBoostStage100FullMock.getState().history`.
- Storage: Stage95 `core.getStateSnapshot()` / `core.updateState()` under `stage101Diagnostic`.

## Data flow
1. Select only a Stage100 history row with status `completed` and all four skill sections completed.
2. Extract the result object per skill; never inspect/duplicate Stage97 drafts or Stage99 audio blobs.
3. Normalize ranges and nullable metrics before diagnostic generation.
4. Generate findings that retain their source scale: raw, relative-within-mock, coverage, process check or learner self-report.
5. Generate seven tasks; the Day 6 focus chooses a skill only from an explicit available signal. No cross-skill arithmetic is used.
6. Save plan metadata, rationale, evidence, done flags and learner notes locally; export the selected plan as JSON on request.

## Persistence schema
`stage101Diagnostic` contains `schemaVersion`, `activePlanId`, and up to 20 plans. Each plan references only a source session ID/date and contains a compact diagnostic summary plus exactly seven action records. Notes are capped at 600 characters. Essay drafts, prompts, transcripts and audio clips are not stored.

## Guardrails
- Partial/timed-out/in-progress records are excluded.
- Missing metric is shown as unavailable, not inferred.
- Listening sub-scores only support within-mock relative comparison.
- Reading answer count does not imply correctness.
- Writing word count does not imply band achievement.
- Speaking self-rating does not imply examiner score.
- No overall band, cross-skill average, leader board or external upload.

## UI / accessibility
Dashboard launcher mounts after the Stage100 card. Modal uses dialog semantics, Escape close, focus trapping/restoration, responsive layout and reduced-motion support. All user-visible text is escaped before HTML rendering.
