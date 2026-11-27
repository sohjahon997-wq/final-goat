# Stage 71 — QA va release hisoboti

**Release:** `71.0.0-listening-intelligence`  
**Maqsad:** Stage 60 Listening Hub ustiga Listening Authentic Intelligence 2.0 qatlamini qo‘shish; oldingi modullarni saqlash.  
**GitHub Pages base:** `/finally-/`

## 1. Stage 71 tekshiruvlari

| Suite | Natija | Izoh |
|---|---:|---|
| Stage 71 runtime logic | 25/25 PASS | 10 task group, adaptive review, Stage 60 bridge, 84-day track index |
| Stage 71 static/integration/privacy | 31/31 PASS | boot order, PWA shell, data integrity, privacy, mobile styles, release contract |
| Stage 71 local HTTP smoke | 99 endpoint/fayl tekshiruvi | 15 ta asosiy fayl + 84 MP3; `/finally-/` path shim orqali |
| MP3 audit | 84/84 PASS | 84 unikal fayl; codec/container va duration `ffprobe` bilan tekshirilgan |

Jami 84 MP3 uzunligi **14,384 soniya (taxminan 239 daqiqa 44 soniya)**. Bu texnik fayl/codec tekshiruvi, audio talaffuzining IELTS examiner yoki tabiiy aksent darajasida ekaniga sertifikat emas.

## 2. Oldingi bosqichlar uchun regressiya

Quyidagi asosiy regression suite’lar Stage 71 global release/cache kontrakti ostida qayta tekshirildi:

| Saqlangan qism | Natija |
|---|---:|
| Stage 59 Scoring Engine | PASS |
| Stage 60 Listening Engine | 19/19 PASS |
| Stage 60 architecture contract | 17/17 PASS |
| Stage 60 Service Worker + Backup/Restore simulations | 11/11 + 14/14 PASS |
| Stage 60 Service Worker simulation | PASS |
| Stage 64 curriculum | 29/29 PASS |
| Stage 64 Service Worker simulation | 11/11 PASS |
| Stage 64 local HTTP | 110/110 PASS |
| Stage 65 Reading source QA | 396/396 PASS |
| Stage 65 runtime integration | 14/14 PASS |
| Stage 65 curriculum | 25/25 PASS |
| Stage 65 Service Worker simulation | 11/11 PASS |
| Stage 65 Service Worker simulation | PASS |
| Stage 66 compatibility | 45/45 PASS |
| Stage 66 Speaking Studio | 42/42 PASS |
| Stage 66 Service Worker simulation | 15/15 PASS |
| Stage 66 local HTTP | 109/109 PASS |
| Stage 67 Task 1 compatibility | 42/42 PASS |
| Stage 67 release contract | 45/45 PASS |
| Stage 67 curriculum | 32/32 PASS |
| Stage 67 Service Worker simulation | 16/16 PASS |
| Stage 67 local HTTP | 121/121 PASS |
| Stage 68 Task 2 contract | 46/46 PASS |
| Stage 68 Service Worker simulation | 16/16 PASS |
| Stage 69 resource/source audit | 42/42 PASS |
| Stage 69 Resource Hub UI | 11/11 PASS |
| Stage 70 Reading Intelligence logic | 16/16 PASS |
| Stage 70 static integration | 25/25 PASS |

Bu son regressiya aylanishida bir nechta eski test skriptlarining “current release” deb Stage 70 cache/version kutishi aniqlandi. Faqat test kontraktlari Stage 71 global release/cache’iga yangilandi; Stage 65 Reading va boshqa skill modullarining o‘quv mantig‘i o‘zgartirilmadi.

## 3. Production preflight simulyatsiyasi

Release-check scriptida **65 ta production check** ro‘yxatlangan. Node VM harness tomonidan ishga tushirilgan 55 ta tekshiruvdan:

- 53 PASS
- 0 FAIL
- 1 WARN — review log foydalanuvchi kiritgan task-level dalilga tayanadi; avtomatik task-type taxmini qilmaydi
- 1 NOT TESTED — haqiqiy qurilmadagi acceptance talab qilinadi

Bu VM simulyatsiyasi public GitHub Pages deploy testi emas.

## 4. Ma’lumotlar, copyright va privacy

- `data/app-data.json` o‘zgarmagan. SHA-256: `17547948a5d410551ce71cd9c06328d7d7702f72e4dac80fc2951d8fdf02aaa9`.
- Stage 65 Reading Studio manba fayli o‘zgartirilmagan.
- Stage 70 Reading Intelligence va Stage 60 Listening Hub saqlangan.
- 84 MP3 — sintetik ovozli, original IELTS Boost mashq audiosi. Ular rasmiy IELTS recordings, verified natural-accent bank yoki to‘liq mock test emas.
- Stage 71 review qaydlari mavjud local-first progress/backup state’da saqlanadi. Stage 71 review log mikrofon talab qilmaydi va audio upload qilmaydi.
- Cambridge/Barron’s/Collins/National Geographic publisher PDF’lari, test matnlari, javob kalitlari yoki publisher audio public ZIP’ga kiritilmagan.
- Raw exercise scores rasmiy IELTS band score yoki band prediction sifatida ishlatilmaydi.

## 5. Tashqi muhitda hali bajarilmagan testlar

**NOT TESTED** Headless Chromium mobil UI testini boshlashga urinishda muhit `ERR_BLOCKED_BY_ADMINISTRATOR` qaytardi (127.0.0.1 lokal HTTP sahifasiga navigatsiya bloklangan). Shu sababli Chromium UI natijalari PASS deb belgilanmadi.

Quyidagilar hali GitHub Pages deploy va haqiqiy Android qurilmada bajarilishi kerak:

- Public `https://<username>.github.io/finally-/` sahifasida release-check’ni to‘liq bajarish.
- Android Chrome’da PWA install va offline cold-start.
- Haqiqiy qurilmada 84 trekdan bir nechtasini ijro etish, pause/resume va saqlangan holatni qayta ochish.
- Qurilma/brauzer PDF viewer’ini tekshirish.

## 6. Release qarori

**Paket avtomatlashtirilgan source, runtime, integration, regression va local HTTP tekshiruvlaridan o‘tdi.** GitHub uchun root-ready ZIP tayyor. Fizik qurilma va public deployment testlari bajarilmaganligi alohida qoldirilgan; ularni bajarilgan deb da’vo qilinmaydi.
