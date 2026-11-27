# Stage 100.1 — Scope and limits

## Implemented
- Four native skill engines in one persistent Full Mock session.
- Timed 164-minute mode and untimed practice mode.
- Strict Listening → Reading → Writing → Speaking unlock sequence.
- Manual pause/resume; automatic pause when tab/app is hidden or the conductor is closed.
- Timeout archives a truthful `timed_out` partial report and closes the active skill overlay while preserving its native local progress.
- Fresh evidence attribution tied to the section’s first launch in the current session.
- Schema v1 session migration to untimed mode.

## Not implemented / not claimed
- This is not an official IELTS exam client, secure browser or proctoring system.
- Browser JavaScript cannot prevent the learner from opening standalone skill practice outside the Full Mock Centre.
- Timeout closes the active module UI but does not disable standalone skill modules globally.
- No overall band prediction, cross-skill average or official examiner rating is generated.
- Reading accuracy is unavailable unless an answer key is available; current report provides answer coverage only.
- Writing word-count minimums are process checks, not Writing band scores.
- Speaking ratings are learner reflections, not examiner scoring or automatic speech analysis.
- No publisher PDF/audio/test paper is bundled.
- Physical Android, microphone, HTTPS IndexedDB and public GitHub Pages deployment have not been device-accepted here.
