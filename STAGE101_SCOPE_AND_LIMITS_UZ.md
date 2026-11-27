# Stage 101 scope and limits

## Implemented
- Reads only completed 4/4 Stage100 sessions.
- Summarizes raw Listening `/40` and optional within-mock part scores, Reading answer coverage, separate Writing task word counts/minimum flags, and Speaking learner self-ratings.
- Generates editable seven-day plan with task, rationale, evidence, completion status and learner note for each day.
- Stores up to 20 compact plans through the existing Stage95 local state adapter.
- JSON plan export, mobile modal, focus management, Escape and reduced-motion support.

## Not implemented / not claimed
- No official IELTS score prediction, overall band, cross-skill average or validated proficiency model.
- No Reading correctness unless verified answer key exists.
- No Writing/Speaking examiner score; no ASR or automatic pronunciation evaluation.
- No upload or copy of full essays, prompts, transcripts or audio recordings into the diagnostic store.
- No independent clinical/educational validation of the seven-day practice recommendation algorithm.
- Physical Android/IndexedDB durability and public GitHub Pages live deployment remain untested in this environment.
