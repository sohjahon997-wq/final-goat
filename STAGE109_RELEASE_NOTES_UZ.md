# Stage 109 — Speaking Performance Intelligence

**Release:** `109.0.0-speaking-performance-intelligence`  
**Compatibility base:** `92.0.0-final-goat`  
**Source engine:** Stage 99/108 Speaking Mock + Recorder

## Scope delivered

- Part 1/2/3 recording evidence is enhanced in place; Stage 99 `MediaRecorder`, attempt history, IndexedDB database `ielts-boost-stage99-speaking-mock-audio-v1`, and `clips` object store are reused.
- No second audio database or audio copy is created. Stage 109 can read the existing clip through the Stage 99 read-only bridge.
- Local RMS pause estimation works on the device. The default pause threshold is 650 ms and the long-pause threshold is 1,200 ms; leading/trailing edge silence is excluded. Results are estimates, not examiner judgments.
- Transcript-based gross WPM and estimated active WPM are shown separately. If no transcript is available locally, word-rate metrics remain unavailable rather than being fabricated.
- Transcript source is explicit: learner-entered Stage 99 transcript for local-only analysis, or Azure Speech-to-Text only after the optional cloud path is configured and consented.
- AWL family and ACL collocation evidence is derived only from learner-local Stage 107 AWL and Stage 103 ACL imports. Match counts do not prove semantic/grammatical correctness or IELTS band.
- Optional pronunciation assistance uses Microsoft Speech SDK `1.53.0`, unscripted Pronunciation Assessment, and separate STT/pronunciation passes. Default locale is `en-GB`; `en-US` ProsodyScore remains separately labeled. No accent penalty or IELTS band is generated.
- Audio decoding is bounded to 20 MB and 10 minutes per clip to limit browser memory use.
- Local analysis summaries are saved in the Stage 109 progress namespace. Audio remains in the existing Stage 99 database; deleting Stage 109 analysis does not delete the source clip.

## Azure and safeguarding boundary

- Cloud speech is disabled in the public configuration (`enabled: false`), the Worker has `ENABLE_AZURE_SPEECH=false`, and the Worker has no deployed URL or Turnstile site key in this package.
- The Worker accepts only locale, purpose, Turnstile token, and guardian approval code. It does not accept audio, transcript, student ID, or arbitrary metadata; it only returns a short-lived Azure Speech token.
- The audio travels directly from the browser to Microsoft Azure Speech only after a responsible adult/project owner has configured the service, a guardian approval factor is supplied, the learner separately consents to upload that exact clip, and Turnstile passes.
- The guardian approval code is a shared approval factor verified by its server-side SHA-256 hash. It is not independent identity proof; an adult must supervise and retain control of the code. No code or secret is supplied in this repository or in this report.
- The application does not call the Speech SDK audio-logging method. Microsoft documents that real-time speech-to-text audio is processed in Azure server memory and not stored at rest; it also documents no data trace for real-time speech-to-text and pronunciation assessment. Audio/transcription logging is disabled by default but can be enabled separately, so the Azure resource owner must ensure logging remains disabled and must review Microsoft's current terms and local requirements before activation.
- Stage 109 Worker source and setup notes are a deployment handoff only. No live Azure resource, Worker, Turnstile, physical microphone, or third-party cloud upload was exercised in this build.

## Locale and assessment limitations

- Microsoft currently lists `en-GB` and `en-US` as supported pronunciation-assessment locales.
- Microsoft documents that Prosody assessment is available only for `en-US`; therefore the British English (`en-GB`) path never uses `ProsodyScore`.
- Microsoft documents continuous mode for audio longer than 30 seconds and states `EnableMiscue` is unsupported in continuous mode. This implementation uses continuous recognition for the file pipeline and does not claim omission/insertion detection.
- Azure pronunciation metrics, RMS pauses, transcript WPM, and vocabulary matches are practice aids, not IELTS band scores or official examiner judgments.

## Protected compatibility

- Stage 99 audio database/store and existing clip IDs remain unchanged.
- Stage 95 Backup Manager coverage remains unchanged because the existing Stage 99 database is reused.
- Stage 103 ACL, Stage 107 AWL, Stage 108 Speaking Exam Mode, Stage 92 release gate, and Service Worker shell are integrated.
- The 84-day curriculum, `data/app-data.json`, existing Reading article vocabulary, and existing skill modules remain unchanged.
- Public ZIP excludes `.env`, `.dev.vars`, Azure/Turnstile credentials, guardian secrets, private progress, and source publisher PDF/RAR archives.

## QA boundary

Deterministic unit, Worker, static, and Chromium tests use synthetic audio, mocked Worker dependencies, and disabled cloud configuration. They validate local analysis, UI/state, and fail-closed security behaviour; they do not validate real pronunciation scores, an actual Azure resource, a physical microphone, a real Android browser, or deployed GitHub Pages. Those remain external acceptance tasks.
