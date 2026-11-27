# Stage 108 — Speaking Exam Recording Mode

**Release:** `108.0.0-speaking-exam-recording-mode`  
**Base compatibility contract:** `92.0.0-final-goat`  
**Source engine:** Stage 99 Speaking Mock Engine

## Scope delivered

- Part 1 per-question pacing timer: 30 seconds for each of the 8 prompts.
- Part 3 per-question pacing timer: 45 seconds for each of the 6 prompts.
- Part 2 preparation: 60 seconds.
- Part 2 speaking turn: maximum 120 seconds, with persisted wall-clock deadline.
- Timers do not automatically skip prompts. The learner can restart the current Part 1/3 timer explicitly.
- Part 2 can run as a timed rehearsal without microphone permission. If recording is started, the timer begins after microphone permission and recorder start; timeout stops the recorder and saves the clip locally.
- Existing Stage 99 MediaRecorder, state key, IndexedDB database (`ielts-boost-stage99-speaking-mock-audio-v1`) and `clips` object store are reused. No second audio database or recorder is created.
- Active and historical audio supports playback, download and deletion.
- Stage 92 release gate now requires `stage108-speaking-exam-mode`; core boot initializes it after Stage 84 and verifies the Stage 99 engine contract.

## Compatibility and safety

- Stage 99 module and prompt-bank identities remain unchanged (`99.0.0-speaking-mock-engine`, 8 original mock sets, 120 prompts).
- Existing attempts without Stage 108 timer fields normalize with empty timer arrays; existing clip IDs and history remain readable.
- Stage 95 Backup Manager v3 continues to include the existing Stage 99 audio database.
- Recording starts only from an explicit learner action. Audio is not uploaded.
- The Part 1/3 timers are practice pacing targets, not a claim that the official IELTS examiner allocates exactly these per-question limits.
- No automatic transcript, pronunciation score or IELTS band score is produced by Stage 108.

## Known acceptance boundary

Chromium tests use synthetic `getUserMedia`/MediaRecorder adapters and an in-memory fallback for the opaque test origin. They validate interaction, state, timing, and audio-control flow, but do not validate a physical microphone, real persistent IndexedDB on Android, Bluetooth/headset behaviour, or a deployed GitHub Pages cold start. Those remain Stage 111 physical-device acceptance items.
