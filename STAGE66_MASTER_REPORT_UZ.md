# IELTS Boost — Stage 66 Master Report (Uzbek)

**Release:** `66.0.0-speaking-intelligence-studio`  
**Repository target:** `finally-`  
**Base:** Stage 65 GitHub-ready package  
**Scope:** Speaking source navigation, recording/transcript workflow, two-attempt Part 2 practice, 100-slot phrase notebook, timers, descriptor reference, PWA and regression QA.

## 1. Stage 66 maqsadi va natijasi

**Speaking Intelligence Studio** mavjud Speaking sahifasini almashtirmaydi. U Stage 60 audio/IndexedDB yozuv tizimi, Stage 36 transcript coach, Stage 59 scoring/evidence oqimi va Stage 64–65 kundalik curriculum/Reading qatlamlariga manba asosidagi Speaking ish jarayonini qo‘shadi.

Asosiy tamoyil — savollarni sun’iy generatsiya qilmaslik. Ilova foydalanuvchi yuklagan Cambridge PDF va IELTS rasmiy sample materiallaridagi sahifalarni ko‘rsatadi; o‘quvchi o‘z nusxasini ochib, aynan o‘sha savol bilan mashq qiladi.

## 2. Manbalar va savol provenance’i

### Cambridge IELTS 10

| Source ID | Test | Yuklangan PDF sahifasi | Kitobdagi bosma sahifa |
|---|---:|---:|---:|
| `cambridge_ielts_10_test_1` | 1 | 33 | 12 |
| `cambridge_ielts_10_test_2` | 2 | 57 | 56 |
| `cambridge_ielts_10_test_3` | 3 | 80 | 79 |
| `cambridge_ielts_10_test_4` | 4 | 104 | 103 |

Sahifa lokatorlari foydalanuvchi yuklagan PDF skanlari orqali vizual tekshirildi. To‘liq savol matni yoki cue-card matni ZIP ichiga ko‘chirilmagan.

### IELTS rasmiy manbalari

- IELTS.org Speaking Sample Tasks: Part 1 — PDF p.3; Part 2 — p.5; Part 3 — p.6.
- IELTS Speaking Band Descriptors: rasmiy ochiq descriptor PDF, p.1–3.
- Speaking format va baholash haqidagi rasmiy sahifalar moduldа havola ko‘rinishida beriladi.

### 12 haftalik manba aylanishi

12 haftalik rotation — mavjud manbalarni ishlatish va qayta tekshirish jadvali; 84 ta noyob cue card banki emas. Dastlabki 4 hafta Cambridge IELTS 10 Test 1–4; 5–8-haftalarda qayta mashq va zaiflikka yo‘naltirilgan review; 9-haftada IELTS.org sample; 10–12-haftalarda retest, qayta yozish/qayta gapirish va kalibrovka ishlatiladi.

Collins va Barron's materiallari ushbu suhbatda PDF sifatida yuklanmagan. Shu sababli ularning savollari integratsiya qilingan deb ko‘rsatilmaydi.

## 3. Speaking Studio funksiyalari

1. **Source Navigator:** haftalik manba aylanishi, Cambridge Test tanlash, PDF/printed page lokatorlari va IELTS.org Part 1/2/3 namunalari.
2. **Local PDF viewer:** foydalanuvchi o‘z Cambridge PDF faylini brauzerda lokal ko‘rishi mumkin. PDF serverga yuklanmaydi; vaqtinchalik object URL sahifadan chiqishda bekor qilinadi.
3. **84 kunlik kunlik fokus:** Part 1, Part 2, Part 3, qayta gapirish, mini mock va review kunlari Stage 64 rejasiga ulanadi.
4. **Dushanba — ikki Part 2 urinish:** birinchi va ikkinchi cue card uchun alohida tayyorgarlik yozuvlari, audio klip, transcript va reflection saqlanadi. Ikkinchi urinish `part2b` IndexedDB slotida birinchisidan mustaqil turadi.
5. **ASR bridge:** Part 1, Part 2, ikkinchi Part 2 va Part 3 uchun alohida transcript target’lari. Browser SpeechRecognition mavjud bo‘lsa ishlatiladi; qo‘lda transcript kiritish doimiy fallback.
6. **Rehearsal timerlari:** Part 1 — 4 daqiqa; Part 2 tayyorgarlik — 1 daqiqa; long turn — 2 daqiqa; Part 3 — 4 daqiqa; full rehearsal — 12 daqiqa.
7. **100 Essential Phrases notebook:** 10 kategoriya, 100 raqamlangan source slot va yuklangan qo‘llanmaning PDF p.4–13 lokatorlari. Kitobdagi iboralar ro‘yxati ZIP ichida qayta chop etilmaydi. O‘quvchi iborani o‘z PDF nusxasidan lokal shaxsiy daftariga kiritadi, o‘z misolini yozadi va practiced holatini belgilaydi. Eski per-day progress bir marta global 84 kunlik daftarga migratsiya qilinadi.
8. **Official criterion review:** Fluency & Coherence, Lexical Resource, Grammatical Range & Accuracy, Pronunciation uchun Band 5–9 tavsiflarining o‘zbekcha mazmuniy bayonlari.
9. **Error / transcript integration:** ikkala Part 2 urinish transcripti umumiy transcript coach, evidence gate va so‘z hisoblagichiga ulanadi. Game Arena ham o‘quvchi manbadan kiritgan prompt asosida ishlaydi; tizim o‘zi cue-card savoli yasamaydi.
10. **Audio storage:** audio kliplar brauzer IndexedDB’da saqlanadi; audio blob’lar progress JSON backup’iga kirmaydi.

## 4. Baholash chegaralari va maxfiylik

- Platformaning 0–10 ichki mashq shkalasi IELTS Band Score emas.
- IELTS Speaking rasmiy formatida 3 qism va 11–14 daqiqalik suhbat mavjud; rasmiy baholash Fluency & Coherence, Lexical Resource, Grammatical Range & Accuracy va Pronunciation mezonlariga tayanadi.
- Descriptor kartalari rasmiy deskriptorlarning qisqa o‘zbekcha mazmuniy bayoni; rasmiy deskriptor matnining o‘rnini bosmaydi.
- Pronunciation transcriptdan ishonchli chiqarilmaydi va modul unga avtomatik band bermaydi. Audio tinglash yoki malakali inson fikri kerak.
- Transcript coach heuristik mashq yordami; u sertifikatlangan examiner bahosi emas.
- Mikrofon browser ruxsati va secure context (odatda HTTPS/localhost) talab qiladi.
- SpeechRecognition qo‘llab-quvvatlashi turlicha; ayrim browserlar nutqni online servisga uzatishi mumkin. Foydalanuvchiga bu cheklov ko‘rsatiladi; qo‘lda transcript fallback mavjud.
- Offline shell Stage 66 JS/CSS/registry va phrase notebook locator’larini keshlaydi. Mikrofon va online ASR offline rejimda kafolatlanmaydi.

## 5. Manba huquqi va Reading bilan moslik

61 Articles for IELTS va National Geographic to‘liq matnlari, Cambridge topshiriqlari va 100 Essential Phrases qo‘llanmasining to‘liq iboralari ommaviy ZIP ichida qayta nashr qilinmaydi. Stage 65 Reading’da 61 ta maqola uchun faqat bibliografik metadata va PDF sahifa lokatorlari bor; maqola matnlari, 732 ta source word list, savollar yoki answer key’lar paketlanmagan. 7-day review faqat o‘quvchining o‘zi kiritgan so‘zlar bilan ishlaydi. O‘quvchi o‘zining qonuniy PDF nusxasini lokal ochib, shaxsiy eslatmalarini ilovada saqlaydi.

## 6. Legacy standalone audit

Eski `standalone.html` Stage 52 monolitini alohida tekshirishda 61 Articles kitobining to‘liq passage matnlari, 732 vocabulary yozuvi, 61 matching answer set va 61 summary answer set embed qilingani aniqlandi. U Stage 66 public/GitHub ZIP’dan butunlay chiqarildi. Faol app `index.html` orqali ishlaydi; `data/app-data.json` ichida 61 ta maqola uchun faqat metadata va source-only PDF lokatorlari bor, matn yoki javob kalitlari yo‘q. Bu qaror public repoda himoyalangan kitob materiallarini qayta tarqatmaslik uchun qabul qilindi.

## 7. QA natijalari

Yakuniy joriy build: **734/734 avtomatik assertion PASS**. Batafsil suite jadvali `QA_REPORT_UZ.md` va mashina-o‘qiydigan hisob `docs/STAGE66_QA_SUMMARY.json` faylida. Qo‘shimcha Node syntax: **46/46 PASS**; u 734 funksional assertion ichiga qo‘shilmagan. Chromium vizual acceptance `ERR_BLOCKED_BY_ADMINISTRATOR` sabab NOT TESTED.

Chromium vizual acceptance ushbu muhitda `ERR_BLOCKED_BY_ADMINISTRATOR` sabab **NOT TESTED**. Android/iOS real brauzerida mikrofon ruxsati, live ASR, audio restore va offline cold-start ham ushbu build muhitida tekshirilmagan. Mahalliy HTTP/VM/mocked DOM sinovlari real qurilma qabul sinovini almashtirmaydi.

## 8. Stage 66’da yangilangan asosiy fayllar

- `assets/js/stages/stage66-speaking-studio.js`
- `assets/css/stage66-speaking.css`
- `data/stage66-speaking-source-registry.json`
- `data/stage63-speaking-phrase-bank.json` (faqat manba lokatorlari; ibora matni yo‘q)
- `assets/js/compat/legacy-core.js` (ikkinchi Part 2 audio/transcript/evidence bridge)
- `assets/js/core/boot.js`, `contract.js`, `module-registry.js`
- `sw.js`, `index.html`, `manifest.webmanifest`, `release-check.html`, `assets/js/release-check.js`
- Stage 65 source-only Reading metadata/runtime va tegishli regression tests

`data/app-data.json` o‘zgartirilmagan; uning SHA-256 kontrakti saqlangan.
