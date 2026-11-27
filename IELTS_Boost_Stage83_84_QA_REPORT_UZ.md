# IELTS Boost Finally — Stage 83 + 84 QA hisoboti

**Release:** `84.0.0-speaking-studio`  
**Repository:** `finally-`  
**Holat:** lokal build va avtomatik regression sinovlari yakunlangan; real qurilma/live deployment sinovi ochiq.

## Stage 83 — Speaking Source Bridge

- 84 kun va 12 haftalik manba xaritasi; kunlar Stage72’dagi mavjud haftalik aylanishga bog‘langan.
- Cambridge IELTS 10/18 va Barron’s’dan 13 ta faol, avval vizual tekshirilgan PDF lokatori.
- IELTS rasmiy Speaking sample PDF’ining Part 1/2/3 lokatorlari: PDF p.3, p.5, p.6.
- Barron’s Test 5 tasdiqlanmagan Speaking sahifasi sabab faol rotation’dan chiqarilgan.
- Collins Speaking loyihada topilmagani ochiq ko‘rsatilgan.
- Nashriyotchi savollari, cue card matnlari, sample answer yoki transcript nusxalanmagan.

## Stage 84 — Speaking Studio Pro

- Mavjud 84 kunlik reja, foydalanuvchining dushanba–yakshanba tartibi va 65 daqiqalik o‘quv bloki saqlangan.
- 6 qadam: prepare → predict → speak → review → repair → re-speak.
- Mikrofon faqat foydalanuvchi Record tugmasini bosib, browser ruxsat berganidan keyin so‘raladi.
- Audio yozuvlar qurilmadagi IndexedDB’da; serverga yuborilmaydi va JSON backup’ga qo‘shilmaydi. Muhim yozuvlarni alohida yuklab olish kerak.
- Transcript qo‘lda kiritiladi; word/filler/repetition/WPM ko‘rsatkichlari yordamchi metrikalar, talaffuz bahosi emas.
- Fluency & Coherence, Lexical Resource, Grammatical Range & Accuracy, Pronunciation — har biri 25%.
- 0–10 baho faqat ichki learner self-reflection; IELTS band’ga avtomatik aylantirilmaydi.
- Pronunciation faqat haqiqiy recording tinglanganda ko‘rib chiqiladi; transcriptdan talaffuz balli chiqarilmaydi.
- Uchta asosiy xatoni dalil, tuzatilgan shakl va keyingi amal bilan qayta ishlash mumkin.

## Avtomatik QA natijalari

| Suite | Natija |
|---|---:|
| Stage83 Speaking Source Bridge | 13/13 PASS |
| Stage84 Speaking Studio | 19/19 PASS |
| Stage84 production preflight | 78/78 PASS |
| Stage84 release-check harness | 88 PASS · 0 FAIL · 0 WARN · 1 NOT TESTED (89 total) |
| Stage84 local HTTP smoke | 26/26 PASS |
| Stage65 Reading | 396/396 PASS |
| Stage66 Speaking legacy Studio | 37/37 PASS |
| Stage70 Reading Intelligence | 16/16 runtime · 25/25 static PASS |
| Stage71 Listening Intelligence | 25/25 runtime · 31/31 static PASS |
| Stage72 Speaking Intelligence | 19/19 runtime · 28/28 static PASS |
| Stage73 Writing Task 1 | 27/27 runtime · 38/38 static PASS |
| Stage74 Writing Task 2 | 41/41 static PASS; runtime suite PASS |
| Stage75 Unified Focus Hub | runtime suite PASS · 37/37 static PASS |
| Stage77 integrity | 10/10 PASS |
| Stage78–84 curriculum/source/studio suites | PASS |
| Backup Manager regression | PASS |

Stage84 Studio testida secure-context, MediaRecorder va IndexedDB oqimi test-double bilan tekshirildi: ruxsat → yozuv → blob saqlash → qayta o‘qish. Bu haqiqiy mikrofon/device acceptance emas.

## Ochiq tekshiruvlar

- Chromium headless orqali localhost UI navigation urinishida muhit `ERR_BLOCKED_BY_ADMINISTRATOR` qaytardi; shu sabab real browser UI acceptance **NOT TESTED**.
- Android Chrome’da PWA install, real microphone permission, uzoq muddatli IndexedDB audio saqlanishi va offline cold-start qurilmada sinovdan o‘tkazilmagan.
- Public GitHub Pages deployment bajarilmagan. ZIP repository rootiga yuklangandan keyin release-check sahifasini live URL’da ishga tushirish kerak.

## Mualliflik huquqi va manba chegaralari

Public ZIP’da Cambridge/Barron’s/IELTS sample PDF, skan sahifalar, nashriyotchi savollari, transcript yoki audio yo‘q. Source bridge faqat foydalanuvchining o‘z nusxasiga mos lokator va rasmiy tashqi havolalarni beradi. Manba sahifasi ko‘rsatilgani, nashriyotchi audio fayli loyihada mavjud degani emas.

## Saqlangan ma’lumotlar

- `data/app-data.json` SHA-256: `17547948a5d410551ce71cd9c06328d7d7702f72e4dac80fc2951d8fdf02aaa9`.
- `data/vocabulary-index.json` SHA-256: `93ede67d828ea7922e45365fd8f5821eea2356053ba7c998a478d88089497051`.
- Stage66 va Stage72 Speaking ma’lumotlari, mavjud Reading/Listening/Writing, Backup Manager va canonical progress sxemasi saqlangan.
