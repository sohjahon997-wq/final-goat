# IELTS Boost Finally — Stage 81 + 82 QA hisoboti
> **Tarixiy hisobot:** bu hujjat Stage 81/82 paytidagi dastlabki manba xaritasini qayd etadi. Collins Practice Tests 1 va Cambridge locator’lari haqidagi eski haftalik mapping Stage 112 da superseded qilindi. Joriy 12 haftalik manba xaritasi uchun `STAGE81_SOURCE_VERIFICATION_UZ.md` va `STAGE81_WEEKLY_LISTENING_SOURCE_MAP.csv` ni ishlating.


**Release:** `82.0.0-listening-masterclass`  
**Scope:** Listening Source Bridge + Listening Studio, avvalgi skill modullari bilan regressiya  
**Muhit:** Linux/Node/Python local runtime, Node VM release-check harness va local HTTP server.

## Natija

- Stage 81 Source Bridge runtime: **16/16 PASS**.
- Stage 82 Listening Studio runtime: **23/23 PASS**.
- Stage 81–82 production preflight: **57/57 PASS**.
- Release-check harness: **85 PASS / 0 FAIL / 0 WARN / 1 NOT TESTED** (86 checks).
- GitHub Pages base-path local HTTP smoke: **26/26 PASS**.

## Oldingi modullar bilan regressiya

| Suite | Natija |
|---|---:|
| Stage 65 Reading tests | 396/396 |
| Stage 65 runtime integration | 14/14 |
| Stage 69 Resource UI | 11/11 |
| Stage 70 Reading Intelligence | 16/16 |
| Stage 70 static integration | 25/25 |
| Stage 71 Listening Intelligence | 25/25 |
| Stage 71 static/source/audio checks | 31/31 |
| Stage 72 Speaking static | 28/28 |
| Stage 72 Speaking runtime | 19/19 |
| Stage 73 Writing Task 1 runtime | 27/27 |
| Stage 73 static | 38/38 |
| Stage 74 Writing Task 2 runtime | 29/29 |
| Stage 74 static | 41/41 |
| Backup Manager | 14/14 |
| Stage 75 Unified Focus runtime | 32/32 |
| Stage 75 static | 37/37 |
| Stage 77 integrity | 10/10 |
| Stage 78 curriculum route | PASS |
| Stage 79 Reading Source Bridge | PASS |
| Stage 80 Reading Studio | PASS |
| Stage 81 Listening Source Bridge | 16/16 |
| Stage 82 Listening Studio | 23/23 |

Stage71 audio audit: **84/84 MP3** fayl ffprobe bilan dekodlandi va duration qaytardi; 84 ta faylning har biri o‘ziga xos digestga ega. Audio jamlanmasi synthetic-voice supplementary practice deb belgilangan, official IELTS recordings deb emas.

## Stage81 source integrity

- 84 kunning har biri Stage71 audio track index va Stage47 optional companion bilan moslandi.
- 12 haftalik manba checkpointi qo‘shildi.
- IELTS Trainer 2: Test 1–6 Listening question page blocks PDF 2–25; audioscript blocks PDF 110–130.
- Collins Practice Tests for IELTS 1: Test 1 Listening PDF 2–8.
- Cambridge IELTS 10: Test 1 Listening PDF 11–17.
- Cambridge IELTS 18 Academic: Test 1 Listening PDF 12–17.
- Mos original CD/MP3 audio fayllari ushbu ishchi papkada topilmadi. Shuning uchun audio mavjudligi har bir manbada ochiq ko‘rsatilgan; transcript yoki savol PDF audio o‘rnida ishlatilmaydi.
- Week 8 Collins Test 1 va Week 10 Cambridge 10 Test 1 — takrorlash; unseen first attempt emas.
- Week 12 IELTS official Academic Listening sample practice tashqi sahifaga yo‘naltiriladi; uning audio fayli platforma ichiga yuklanmagan.

## Stage82 funksional tekshiruv

- 84-day map, 7-day Listening rotation va 6-step workflow.
- 5 mezon × 0–2 = 0–10 internal score; IELTS bandga aylantirilmaydi.
- Raw accuracy answer key tasdiqlangandagina alohida saqlanadi.
- Session evidence/checklist validation; bo‘sh yoki yetarli bo‘lmagan yozuv rad etiladi.
- Stage60 player, Stage71 adaptive review, Dictation & Shadowing, CORE progress/backup integratsiyasi.
- Ikkinchi urinish avvalgi attempt’ni overwrite qilmaydi, tarixga qo‘shadi.
- Local PDF picker source bytes’ni serverga upload qilmaydi.

## Data integrity

- `data/app-data.json` SHA-256: `17547948a5d410551ce71cd9c06328d7d7702f72e4dac80fc2951d8fdf02aaa9` — unchanged.
- `data/vocabulary-index.json` SHA-256: `93ede67d828ea7922e45365fd8f5821eea2356053ba7c998a478d88089497051` — unchanged.
- Stage81/82 alohida JSON, JS, CSS modullarini va `state.stage82Listening` isolated progress namespace’ini qo‘shadi; canonical app-data, kunlik vocab, eski progress store yoki backup schema migratsiya qilinmagan.

## Bajarilmagan real-muhit sinovlari

1. **Physical-device acceptance** — Android Chrome’da PWA install, offline cold-start, cache update, real audio playback/restore va microphone/ASR: **NOT TESTED**.
2. **Real-browser local PDF selection/page jump** — automated unit/VM logic tekshirildi, lekin browserda `file://` picker va turli PDF viewerlar bilan fizik qabul sinovi: **NOT TESTED**.
3. **Public GitHub Pages deploy** — workflow va base-path local HTTP tekshirildi; haqiqiy repository deploy va HTTPS acceptance: **NOT TESTED**.

Bu cheklovlar release-check’da yashirilmagan; local testlar real device yoki deploy o‘rnida ko‘rsatilmagan.

## Release artefaktlari

- `IELTS_Boost_Finally_Stage82_GITHUB_READY.zip`
- `IELTS_Boost_Stage82_index.html` (launcher; assets/data/audio/icons bilan birga ishlatiladi)
- `STAGE81_82_RELEASE_NOTES_UZ.md`
- `docs/STAGE81_SOURCE_VERIFICATION_UZ.md`
- `docs/STAGE81_WEEKLY_LISTENING_SOURCE_MAP.csv`
- `docs/STAGE82_BUILD_PREFLIGHT.json`
- `docs/STAGE82_RELEASE_CHECK_HARNESS.json`
- `docs/STAGE82_HTTP_SMOKE.json`

Publisher PDFs, question scans, publisher transcripts, answer keys yoki audio fayllari public ZIP’ga kiritilmagan. O‘quvchi o‘z qonuniy PDF nusxasini lokal tanlashi mumkin; ilova faylni serverga yuklamaydi.
