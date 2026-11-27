# Stage 89 + 90 release notes

## Stage 89 — FSRS-6

- 21 weight’li FSRS-6 stability/difficulty/forgetting curve model.
- Default desired retention 90%; user setting range 80–97%.
- First-learning steps: Again 10 min, Hard 6 h, Good 1 day, Easy 3 days; subsequent intervals use FSRS retention scheduling.
- New review types: Vocabulary Master, learner-created cards, verified error-repair cards.
- Local core state, backup-compatible review log, no streak penalty or leaderboard.
- The app uses documented FSRS-6 equations/default weights but custom short-term learning middleware; not claimed as full TS-FSRS package parity or user-trained model.

## Stage 90 — ErrorLab, Adaptive Route, Practice Arena

- Unifies legacy Stage75 skill errors and new evidence-based errors.
- Adaptive priority: due FSRS cards, open evidence errors, weakest recent formative skill, then diagnostic practice.
- Arena cycle: diagnose, repair, transfer, evidence; learner confirms transfer; completion is not mastery.
- No forced timer, leaderboard, competitive streak, or generated IELTS prompts.

## Listening audio repair

- Rebuilt 84 daily MP3s from existing 84 Host/Guest transcripts.
- Every track uses both male and female British English synthetic eSpeak voices; odd/even days alternate Host/Guest gender assignment.
- eSpeak 1.48.15 offline; FFmpeg MP3 mono 22,050 Hz / 40 kbps.
- Total 13,318 seconds, about 222 minutes.
- Transcript hash, MP3 hash, duration and voice assignment stored in `data/listening-voice-manifest.json` and `data/app-data.json`.
- Voices are synthetic and somewhat robotic; not neural, human narrator, or official IELTS recordings. No external AI voice cloning.
- ASR/human proof-listening was not run; hashes validate the exact text source and audio asset bytes, not phonetic correctness.

## QA

- Stage89 FSRS: 18/18 PASS.
- Stage90 Learning Loop: 13/13 PASS.
- Stage89/90 preflight: 57/57 PASS.
- Stage87/88 compatibility preflight: 45/45 PASS.
- Release harness: 106 PASS / 0 FAIL / 0 WARN / 1 NOT TESTED.
- HTTP smoke: 41/41 PASS.
- Cross-stage suite log: `STAGE89_90_FULL_REGRESSION_FINAL.log`.
- Android/PWA physical acceptance and public GitHub Pages live deployment remain NOT TESTED.
