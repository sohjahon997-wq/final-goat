# Stage 100.1 — Full IELTS Academic Mock Conductor (completion release)

## Stage 100 ni to‘liq yakunlash
Stage 100 ning dastlabki relizida Stage97 Reading/Writing, Stage98 Listening va Stage99 Speaking bitta sessiyaga bog‘langan edi. 100.1 yakunlovchi relizida real Full Mock oqimi uchun ikki muhim qatlam qo‘shildi: yagona 164 daqiqalik umumiy countdown va majburiy bo‘limlar ketma-ketligi.

## Yangi funksiyalar
- **Timed mock:** Listening 30 + Reading 60 + Writing 60 + Speaking 14 = 164 daqiqa. Qolgan vaqt `HH:MM:SS` ko‘rinishida dashboard dialogida va barcha skill modullaridan yuqorida turuvchi ixcham timer pill’da ko‘rinadi.
- **Untimed practice:** vaqt cheklovisiz to‘liq ketma-ketlikni mashq qilish.
- **Strict progression:** Listening → Reading → Writing → Speaking. Keyingi bo‘lim faqat oldingi modul yangi Finish/Submit dalilini saqlagandan keyin ochiladi. Avvalgi bo‘limlar qayta ochilmaydi; o‘z skill history’sida ko‘rish mumkin.
- **Pause / resume:** timer qo‘lda pauza qilinadi va davom ettiriladi. Tab yashirilganda, boshqa ilovaga o‘tilganda, sahifa yopilganda yoki Full Mock Centre’dan chiqqanda timed sessiya avtomatik pauza qilinadi.
- **Time expiry:** 164 daqiqa tugasa sessiya `timed_out` partial report sifatida saqlanadi; faol Stage97/98/99 oynasi xavfsiz yopilib, o‘sha modulning o‘z saqlash mexanizmi orqali kiritilgan ish qoldiriladi.
- **Evidence provenance:** bo‘lim natijasi hisoblanishi uchun o‘quvchi avval shu bo‘limni Full Mock Centre’dan ochgan bo‘lishi va yangi Finish/Submit/complete attempt aynan shu launch’dan keyin yuz berishi kerak. Oldin yakunlangan yoki sessiya tashqarisida qilingan mashqlar yangi Full Mock’ga qo‘shilmaydi.
- **Old data migration:** avvalgi schema v1 active sessiyalari `untimed` holatida saqlanadi, shuning uchun upgrade ularni sun’iy ravishda tugatib yubormaydi.
- Speaking hisobotida to‘rtta learner self-rating alohida saqlanadi; u examiner score emas.

## Natija talqini
Listening xom `/40` va to‘rtta bo‘lim natijasini ko‘rsatadi. Reading javob qamrovini ko‘rsatadi, ammo answer key bo‘lmagani sabab accuracy hisoblamaydi. Writing Task 1/2 word count va reference minimum indikatorlarini ko‘rsatadi. Speaking to‘rtta learner self-rating’ni ko‘rsatadi. Umumiy IELTS band yoki skill’lararo o‘rtacha chiqarilmaydi.

## Saqlash va release
- Session `stage100FullMock` kalitida core `getStateSnapshot` / `updateState` orqali local-first saqlanadi.
- Stage100 schema v2. Schema v1 sessiyalari xavfsiz ravishda untimed sifatida migrate qilinadi.
- Extension: `100.1.0-full-mock-timed-sequence`.
- Service Worker shell: `ielts-boost-final-goat-100-shell-v2`.
- Final GOAT base contract `92.0.0-final-goat`, repository `final-goat` va `/final-goat/` GitHub Pages yo‘li o‘zgarishsiz.

## QA
- Unit: 11 test group PASS.
- Static: 29/29 PASS.
- Chromium browser smoke: 19/19 PASS.
- Full CI: 58/58 command group PASS; batch’lar 1–20 (20/20), 21–35 (15/15), 36–58 (23/23).
- Browser smoke Stage97/98/99 uchun deterministic engine adapters’dan foydalanadi; u real Android/mikrofon, TTS ovoz sifati yoki public GitHub Pages acceptance o‘rnini bosmaydi.

## Amaliy cheklovlar
Timed global timer Full Mock session oqimini nazorat qiladi, section modullarining o‘z timerlari esa alohida ishlaydi. Bu proctoring yoki rasmiy IELTS secure browser emas. O‘quvchi sessiyani pauza qilishi mumkin. Timeout bo‘lganda faol modul yopiladi, lekin standalone skill modullar keyinchalik mustaqil ishlatilishi mumkin. Jismoniy Android qurilma, HTTPS IndexedDB va live deploy acceptance alohida bajarilishi kerak.
