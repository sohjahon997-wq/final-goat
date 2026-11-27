# IELTS Boost — Stage 89–90 QA report

**Release:** `90.0.0-learning-loop`  
**Repository:** `finally-`  
**Scope:** FSRS-6; ErrorLab; Adaptive Route; Practice Arena; 84 dual-voice Listening MP3s; boot/PWA/release integration; all prior-stage regressions.

## New stage suites

| Suite | Result |
|---|---:|
| Stage89 FSRS-6 scheduler | **18/18 PASS** |
| Stage90 Learning Loop | **13/13 PASS** |
| Stage89/90 production preflight | **57/57 PASS** |
| Stage87/88 compatibility preflight | **45/45 PASS** |
| Release-check VM harness | **106 PASS · 0 FAIL · 0 WARN · 1 NOT TESTED** |
| Local HTTP smoke | **41/41 PASS** |

The full cross-stage regression command sequence is recorded in `STAGE89_90_FULL_REGRESSION_FINAL.log`. It includes Reading, Listening, Speaking, Writing Task 1/2, Backup Manager, Focus Hub, Integrity Guard, 84-day curriculum and Stage77–90 suites. All commands exited successfully.

## Listening audio audit

- Existing 84 daily Host/Guest scripts were used as synthesis inputs.
- 84/84 MP3 files exist and pass ffprobe decode/duration checks.
- Every MP3 contains both male and female synthetic British English profiles; odd/even days alternate Host/Guest assignment.
- Engine is eSpeak 1.48.15 offline + FFmpeg; MP3 mono 22,050 Hz, 40 kbps.
- Total duration: 13,318 seconds (~222 minutes); total audio asset bytes 66,632,120.
- `data/listening-voice-manifest.json` stores voice profiles, per-track duration, file size and hashes. `app-data.json` contains per-day audio path, profile roles and MP3/transcript hashes.
- Generator preserves non-label transcript content as its input and treats Host/Guest labels as silent role metadata.
- No claim is made that these are neural or human/native-speaker recordings. They are synthetic and somewhat robotic. They are supplementary IELTS Boost practice, not official IELTS audio.
- ASR or independent human proof-listening was not performed. Hashes validate source text/file identity, not phonetic correctness.

## FSRS-6 implementation notes

- 21 default weights; `w20` is the forgetting-curve decay.
- Default desired retention 0.90, adjustable from 0.80 to 0.97; maximum interval 365 days.
- Retrievability, stability and difficulty updates are implemented with the FSRS-6 equations and same-day short-term term.
- App-specific new-card learning steps: Again 10 minutes, Hard 6 hours, Good 1 day, Easy 3 days; subsequent graduated intervals use FSRS scheduling.
- Default weights are not optimized from this learner's historical reviews. The app uses custom learning-step middleware and does not claim full TS-FSRS package/API parity.
- State and review history use canonical local core / backup storage; no streak penalty or leaderboard.

Official model reference: https://open-spaced-repetition.github.io/ts-fsrs/guide/model/fsrs-6

## Stage90 Learning Loop behaviour

- ErrorLab merges existing skill errors with new evidence-based records.
- Adaptive priority is transparent: due FSRS cards → open evidence errors → weakest recent formative skill → diagnostic practice.
- Practice Arena follows Diagnose → Repair → Transfer → Evidence. Transfer needs learner confirmation and is not a mastery claim.
- No forced timer, leaderboard, competitive streak or invented IELTS prompt.

## Integrity checks

- `data/app-data.json` SHA-256: `2439b9a8eada6629d8c277ccd04b6be7d00dc89b146c8a38d41a76604dc72bf3`.
- `data/vocabulary-index.json` SHA-256 unchanged: `93ede67d828ea7922e45365fd8f5821eea2356053ba7c998a478d88089497051`.
- 84 audio assets referenced in app data match the voice manifest; preflight checks MP3 SHA-256, transcript SHA-256, voice assignment and file presence.
- Public project contains no publisher PDFs, page renders, extracted full-text dumps, temporary WAV files, or temporary TTS directories.
- CI workflow runs preflights, cross-stage regressions, release harness and HTTP smoke before deployment.

## NOT TESTED

One release-check item remains NOT TESTED: Android Chrome/PWA installation, physical-device persistent audio restore, microphone/ASR permission and offline cold-start after public deployment. Browser navigation in this environment is blocked with `ERR_BLOCKED_BY_ADMINISTRATOR`. Local VM and HTTP simulation do not replace live GitHub Pages or physical-device acceptance.

## Conclusion

Stage89/90 code, asset integration, local regression and packaging checks passed. This is a software QA statement, not a guarantee of IELTS score improvement or a substitute for official IELTS material/examiner assessment.
