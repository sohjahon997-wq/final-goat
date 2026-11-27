# IELTS Boost Finally — Stage 81 + 82 Release Notes

**Release:** `82.0.0-listening-masterclass`  
**Stages:** 81 Listening Source Bridge + 82 Listening Studio

## Stage 81 — Listening Source Bridge

- 84 kunning har birini mavjud Stage 71 track ID/duration, 420 practice item count va 84 optional companion reference bilan bog‘laydi.
- 12 haftalik Listening resource checkpoints: IELTS Trainer 2, Collins Practice Tests for IELTS 1, Cambridge IELTS 10, Cambridge IELTS 18 Academic va IELTS official sample.
- Har manba savol PDF sahifasi, audioscript lokatori va alohida audio-asset holati bilan ko‘rsatiladi.
- Qayta ishlatiladigan Week 8/10 materiallari `review-not-unseen` deb belgilangan.
- Source PDF’lar, publisher savollari, transcript, answer key va publisher audio ZIP’ga joylanmagan.

## Stage 82 — Listening Studio

- 5 tab: Today, 84-day map, Weekly plan, Source library, Review & score.
- 6-step learning workflow: Prepare → Predict → Listen → Answer → Verify → Repair.
- 7 kunlik Listening rotatsiyasi: gist/speaker purpose; detail/paraphrase; numbers/spelling/forms; distractor/correction/attitude; one-play mini practice; dictation/shadowing; weekly review.
- 3 fazali 12 haftalik rivojlanish: accuracy; speed/complexity; exam stability.
- 5 mezonli internal quality rubric 0–10. Bu IELTS band score emas; raw accuracy answer key tasdiqlangandagina alohida saqlanadi.
- Local PDF picker faylni yuklamaydi; `file://`/browser cheklovlarida page-jump ishlamasligi mumkin.
- Stage 60 Listening Hub, Stage 71 adaptive strategy/error log va existing CORE backup state bilan integratsiya.

## Audio truthfulness

Mavjud 84 MP3/84 script/420 practice item synthetic-voice supplementary daily drills deb ko‘rsatiladi. Ular official IELTS recordings yoki 4-section full mock emas. Kitoblarning mos original audio fayllari ushbu release worktree’da yo‘q, shuning uchun faqat sahifa lokatorlari beriladi.

## QA

- Stage 81 runtime: 16/16 PASS.
- Stage 82 runtime: 23/23 PASS.
- Stage 82 preflight: 57/57 PASS.
- Stage 82 release-check harness: 85 PASS, 0 FAIL, 0 WARN, 1 NOT TESTED (86 total).
- Stage 82 HTTP smoke: 26/26 PASS.
- Real Android PWA installation/offline cold-start, browser local PDF picker navigation, microphone/device behavior and public GitHub Pages deployment remain NOT TESTED in this environment.

## Data preservation

- `data/app-data.json` SHA-256 unchanged: `17547948a5d410551ce71cd9c06328d7d7702f72e4dac80fc2951d8fdf02aaa9`.
- Vocabulary index SHA-256 unchanged: `93ede67d828ea7922e45365fd8f5821eea2356053ba7c998a478d88089497051`.
- Stage 81/82 introduce new JSON/JS/CSS assets and isolated session-progress history; they do not migrate the canonical daily curriculum, original vocabulary, or old progress stores.
