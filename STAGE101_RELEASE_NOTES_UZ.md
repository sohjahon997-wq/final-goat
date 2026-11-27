# Stage 101 — Full Mock Diagnostic & 7-Day Action Plan

## Maqsad
Stage100 Full Academic Mock tugagandan keyin barcha 4 skill bo‘yicha mavjud dalilni ajratib ko‘rsatish va o‘quvchiga bajarilishi mumkin bo‘lgan 7 kunlik keyingi reja berish. Stage101 yangi mock savollari yoki yana bir progress dashboard emas; u Stage100 yakuniy urinishlarini tahlil qilish qatlamidir.

## Diagnostika qoidalari
- **Faqat to‘liq yakunlangan sessiya:** Listening, Reading, Writing va Speaking native modullarining barchasi `completed` bo‘lmasa, diagnostika va 7 kunlik reja tuzilmaydi. Partial yoki `timed_out` sessiyalar kuchli/zaif skill xulosasi uchun ishlatilmaydi.
- **Listening:** xom natija `/40` ko‘rsatiladi. Agar to‘rtta section score mavjud bo‘lsa, faqat shu mock ichidagi nisbiy farq ko‘rsatiladi; global benchmark yoki band darajasi emas.
- **Reading:** javob kiritilgan savollar `/40` va javobsizlar ko‘rsatiladi. Javoblar to‘g‘riligini answer key’siz taxmin qilmaydi.
- **Writing:** Task 1 va Task 2 so‘z sonlari, 150/250 reference minimum holati alohida ko‘rsatiladi. Bu jarayon indikatori, band score emas.
- **Speaking:** to‘rtta IELTS mezoni bo‘yicha o‘quvchi o‘zi kiritgan 1–9 self-rating ko‘rsatiladi. Examiner bahosi, avtomatik speech recognition yoki pronunciation scoring yo‘q.
- Skill’lar o‘zaro turli shkalada bo‘lgani uchun overall IELTS band, skill’lararo o‘rtacha yoki sun’iy composite priority score hisoblanmaydi.

## 7 kunlik reja
Har bir reja yetti aniq vazifadan iborat: Listening dalil tahlili, Reading pacing/coverage, Writing Task 1, Writing Task 2, Speaking audio/self-review, dalilga ko‘ra tanlangan fokus mashqi va yangi timed Full Mock bilan qayta tekshirish. Focus vazifasi faqat mavjud metric’lardan biri aniq signal berganda tanlanadi; aks holda mixed review deb belgilanadi.

Har bir kun uchun topshiriq, “nega” izohi va manba dalili beriladi. O‘quvchi vazifani bajarilgan deb belgilashi va 600 belgigacha shaxsiy qayd yozishi mumkin. Reja JSON eksport qilinadi, oxirgi 20 reja saqlanadi.

## Privacy / storage
- State `stage101Diagnostic` kalitida Stage95 core `getStateSnapshot` / `updateState` orqali local-first saqlanadi.
- Faqat summary metrics, plan text, status va learner notes saqlanadi. Writing essay/draft yoki Speaking audio blob/clips Stage101 ga nusxalanmaydi.
- Source sifatida faqat oxirgi 10 ta to‘liq yakunlangan Stage100 session ko‘rib chiqiladi.

## Release va QA
- Extension: `101.0.0-mock-diagnostic-action-plan`.
- Service Worker shell: `ielts-boost-final-goat-101-shell-v1`.
- Stage92 compatibility contract: `92.0.0-final-goat`; GitHub Pages repository/base path: `final-goat` / `/final-goat/`.
- Unit: 10/10 PASS; Static: 27/27 PASS; Chromium browser smoke: 11/11 PASS.
- Stage 65–101 full regression CI: **61/61 command groups PASS** (1–20: 20/20; 21–40: 20/20; 41–61: 21/21), 0 failed, 0 skipped.
- Production preflight: 37/37 PASS; local HTTP smoke: 152/152 PASS; Service Worker simulation: 13/13 PASS.
- To‘liq CI va preflight JSON hisobotlari `docs/FINAL_GOAT_CI_REPORT.json` hamda `docs/FINAL_GOAT_PREFLIGHT.json` da. Bular lokal test natijalari; public GitHub Actions run yoki live Pages deployment bajarilganini anglatmaydi.

## Chegaralar
Stage101 IELTS examiner, official score predictor yoki adaptive algorithm orqali ilmiy validatsiya qilingan band model emas. U mavjud app telemetry’sini tekis va cheklangan shaklda taqdim etadi. Reading accuracy uchun answer key, Writing/Speaking haqiqiy examiner scoring’i va audio ASR yo‘q. Browser smoke testlar deterministic fixture va stubbed local-state adapter ishlatadi; haqiqiy Android, IndexedDB durable storage yoki GitHub Pages live deploy uchun alohida acceptance kerak.
