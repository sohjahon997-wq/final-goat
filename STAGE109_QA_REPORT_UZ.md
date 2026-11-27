# IELTS Boost — Stage 109 QA Report

**Release:** `109.0.0-speaking-performance-intelligence`  
**Parent compatibility:** `92.0.0-final-goat`  
**Stage:** Speaking Performance Intelligence  
**Status:** Local implementation and automated QA complete. Live Azure deployment and physical-device acceptance remain pending.

## 1. Delivered scope

Stage 109 adds speaking-performance analysis on top of Stage 108 / Stage 99 without creating a second recorder or audio store:

- Local RMS pause-duration estimates using 20 ms analysis frames, a 650 ms pause threshold and a 1,200 ms long-pause threshold. Leading and trailing clip-edge silence is excluded from pause counts.
- Transcript-based gross WPM and estimated active-speech WPM. The transcript source is the learner's Stage 99 manual transcript unless an adult-configured and consented Azure transcription pass is enabled.
- Learner-local AWL word-family and ACL collocation matches. Match counts indicate lexical evidence only; they do not prove semantic appropriacy, grammatical correctness, pronunciation quality or IELTS proficiency.
- Optional Azure Speech-to-text and Unscripted Pronunciation Assessment. Public configuration is disabled by default.
- A Cloudflare Worker token broker that issues only a short-lived Azure Speech token. It does not accept or process audio, transcript text or student identifiers.
- Local analysis summaries stored in the `stage109SpeakingIntelligence` namespace. Audio remains in the existing Stage 99 IndexedDB database `ielts-boost-stage99-speaking-mock-audio-v1`, store `clips`; Stage 109 does not copy or delete the source recording.

## 2. Test evidence

| Test suite | Result |
|---|---:|
| Stage 109 unit / audio-analysis contract | 16/16 PASS |
| Stage 109 Worker security tests | 16/16 PASS |
| Stage 109 static / architecture QA | 26/26 PASS |
| Stage 109 Chromium browser smoke | 12/12 PASS |
| Stage 108 regression (unit + static + browser) | 46/46 PASS |
| Stage 99 recorder regression (unit + static + browser) | 51/51 PASS |
| Historical Final GOAT regression, command groups 1–81 | 81/81 PASS |
| Final GOAT production preflight | 48/48 PASS |
| Final GOAT release-check harness | 9/9 PASS |
| HTTP smoke | 176/176 PASS |
| Service Worker simulation | 14/14 PASS |

The 81/81 historical regression count is the existing Stage 65–108 CI suite. Stage 109's 70 focused assertions (16 + 16 + 26 + 12) are separately reported and are also wired into `.github/workflows/ci.yml`.

## 3. Azure language and processing rules

- Default pronunciation locale is `en-GB`.
- Azure Pronunciation Assessment supports `en-GB`; Azure Prosody Assessment is only enabled for `en-US`. The `en-GB` path explicitly omits `ProsodyScore` and never substitutes an `en-US` prosody result.
- Audio longer than 30 seconds uses continuous recognition. `EnableMiscue` is not used in the continuous path; omission/insertion claims are not inferred from this feature.
- The optional workflow uses two separate Azure passes: speech-to-text and unscripted pronunciation assessment. This is disclosed in the per-clip consent text.
- Azure outputs are pronunciation / transcript practice aids, not IELTS band scores, official examiner judgements or accent penalties.

## 4. Privacy and safety defaults

- `data/stage109-speaking-intelligence.json` sets `cloud.enabled` to `false`; public configuration contains no real endpoint, Turnstile site key, token, Azure key or guardian secret.
- The Worker uses `ENABLE_AZURE_SPEECH=false` by default and exact HTTPS origin allowlisting. It requires rate limiting, Turnstile verification and a guardian approval-code hash before issuing a token.
- The guardian approval code is a shared approval factor, not independent identity verification. A parent/guardian must control the code and supervise any activation. Learners must not enable cloud processing independently.
- A separate, explicit consent is required for each exact audio clip. The browser then sends audio directly to Azure; the token Worker never receives audio or transcript data.
- Azure Speech SDK audio logging is not enabled by this implementation. Azure resource owners must keep logging disabled and review their region, endpoint and service terms before any activation.
- The implementation does not call `enableAudioLogging()` and does not use a custom Speech endpoint.
- Audio decode is capped at 20 MB and 10 minutes to bound browser memory use.
- No actual audio was sent to Azure during development or QA. Browser tests use synthetic audio and local/mock dependencies.

## 5. Protected data and package audit

- `data/app-data.json` SHA-256: `22377d879f5d087a96a11f8f4e6723b7d416a4dc3d08cbffa56e705ab179d44d` — unchanged.
- `data/vocabulary-index.json` SHA-256: `93ede67d828ea7922e45365fd8f5821eea2356053ba7c998a478d88089497051` — unchanged.
- All 84 existing Listening MP3 files remain present.
- No publisher PDF/RAR, `.env`, `.dev.vars`, personal progress export, Azure credential or live token is included in the public package.
- Existing Stage 99 audio database/store and Stage 108 recorder remain in place.

## 6. Not yet accepted / external dependencies

These are not claimed as PASS:

1. A project owner has not deployed the Cloudflare Worker or configured Azure Speech, Turnstile, exact production origin, rate-limit binding and secrets.
2. No live Azure token round trip or real pronunciation assessment was run.
3. No physical Android microphone / Bluetooth headset acceptance, real-device IndexedDB persistence or GitHub Pages cold-start was run; those remain Stage 111 release acceptance items.
4. Browser tests use synthetic audio and test adapters; they validate local algorithms, wiring, consent gates and UI behaviour, not microphone capture quality or live provider accuracy.
5. When cloud is disabled, transcript-derived WPM and lexical analysis rely on the learner-entered Stage 99 transcript. There is no automatic offline speech recognition claim.

## 7. Final decision

**Stage 109 source implementation and local QA are complete.** The optional cloud feature remains fail-closed and unavailable until a responsible adult project owner completes the external deployment and configuration. Final production acceptance is deferred to the real Android / GitHub Pages / provider checks in Stage 111.
