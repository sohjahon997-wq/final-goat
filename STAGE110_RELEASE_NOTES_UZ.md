# Stage 110 — Weekly Mentor Review Export

**Release:** `110.0.0-weekly-mentor-review-export`  
**Final GOAT compatibility contract:** `92.0.0-final-goat`  
**Repository slug:** `final-goat`

## Maqsad

Stage 110 o‘quvchining mavjud Writing va Speaking dalillaridan o‘qituvchiga berish mumkin bo‘lgan haftalik, lokal hisobot paketini tuzadi. Bu modul original draft, baho, transcript yoki audio yozuvini o‘zgartirmaydi.

## Haftalik tanlash qoidasi

- Hafta — browser local timezone bo‘yicha Dushanba 00:00 dan Yakshanba 23:59:59 gacha.
- Writing sana manbasi: Stage 86 draft `savedAt`.
- Speaking sana manbasi: Stage 99 clip `createdAt`.
- Paketga aynan ikki xil Writing draft va bitta Speaking audio kiritiladi.
- Writing AI bahosi faqat aniq `draftId` bilan mos kelsa bog‘lanadi. Human assessment alohida ko‘rsatiladi; mavjud bo‘lmagan ball taxmin qilinmaydi.
- Speaking audio eksportga yaroqli bo‘lishi uchun transcript va Stage 109 tahlili bir xil `attemptId + part + clipId` bilan mos kelishi shart.
- Dalil to‘liq bo‘lmasa, paket to‘liq deb belgilanmaydi; boshqa hafta yozuvi avtomatik qo‘shilmaydi.

## Eksportlar

1. **PDF:** print-ready A4 hisobot. Brauzerning Print oynasida `Save as PDF` ni tanlash kerak; modul printer/PDF faylini foydalanuvchi o‘rniga avtomatik saqlamaydi.
2. **JSON:** tanlangan Writing va Speaking metama’lumotlari, mezon izohlari, transcript, Stage 109 kuzatuvlari va teacher comment. Audio binary JSON ichiga qo‘shilmaydi.
3. **Audio:** tanlangan asl Stage 99 audio klipini alohida yuklab olish.
4. **Offline ZIP:** JSON + print-ready HTML + aynan tanlangan audio blob. ZIP ichidagi audio hajmi konfiguratsiyadagi chegaradan oshmasligi kerak.

## Maxfiylik va ma’lumot xavfsizligi

- Barcha tanlash, hisobot tuzish va teacher comment saqlash jarayonlari lokal.
- Hech qanday avtomatik server upload yoki background share yo‘q.
- Eksportdan oldin foydalanuvchi alohida confirmation checkbox’ni belgilaydi.
- Faqat tanlangan ikki Writing draft va bitta Speaking klip eksport qilinadi.
- Original Stage 86/87/99/106/109 yozuvlari read-only; Stage 110 faqat `stage110MentorReview` namespace’iga o‘zining haftalik metadata va teacher comment’ini saqlaydi.
- JSON audio’ni o‘z ichiga olmaydi; audio faqat alohida audio export yoki foydalanuvchi tanlagan ZIP paketida bo‘ladi.
- Public ZIP ichida shaxsiy progress, audio blob, API secret yoki publisher materiallar bo‘lmaydi.

## Integratsiya

- Stage 86 Writing Studio — draftlar.
- Stage 87 Writing Assessment — aniq draftId bo‘yicha AI/learner evidence.
- Stage 99 Speaking Mock — mavjud IndexedDB audio store va clip blob bridge.
- Stage 106 — human/AI comparison metama’lumotlari.
- Stage 109 — mos transcript va speaking analysis.
- Stage 92 Final Release Gate — Stage 110 readiness majburiy tekshiriladi.

Yangi audio database/object store yaratilmaydi. Stage 99 audio yozuvi ko‘chirilmaydi, nusxalanmaydi yoki o‘chirilmaydi.

## Test natijalari — lokal

- Stage 110 unit: **18/18 PASS**.
- Stage 110 static QA: **20/20 PASS**.
- Stage 110 Chromium browser acceptance: **21/21 PASS**.
- Final GOAT regression: **88/88 command groups PASS** (to‘qqizta uzluksiz batch; 0 failed, 0 skipped).
- Final production preflight: **48/48 PASS**.
- Release check: **9/9 PASS**.
- Service Worker simulation: **14/14 PASS**.
- Local HTTP smoke: **179/179 PASS**.

Browser acceptance deterministic synthetic fixtures, mocked IndexedDB/audio bridge va Chromium print preview’dan foydalanadi. U real foydalanuvchi qurilmasidagi IndexedDB durability, fizik Android install, real mikrofon, live GitHub Pages deployment yoki haqiqiy o‘qituvchiga fayl yuborilishini tasdiqlamaydi.

## Foydalanish

Dashboard yoki Writing/Speaking yo‘nalishidagi **Weekly Mentor Review** entry’ni oching. Local calendar week’ni tanlang, ikki Writing draft va transcript+tahlilga ega bitta Speaking yozuvini tanlang, teacher comment kiriting, export confirmation’ni belgilang. PDF, JSON, audio va ZIP har biri alohida foydalanuvchi harakati orqali yaratiladi.
