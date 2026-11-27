# Stage 114 — Release Notes

**Build:** `114.0.0-final-goat-source-reading-integrity`  
**Repository:** `final-goat`

## Asosiy o‘zgarishlar

- 84 kunlik asosiy Reading yo‘li qayta manbalashtirildi: 1–61 kun `61 Articles for IELTS`, 62–84 kun `National Geographic UK · January 2026`.
- 61 Articles kunlari kitobdagi haqiqiy A/B/C mashq tuzilmasiga moslashtirildi: 12 birlikli Word-list, 12 juftlikli Match the words, Complete the summary va mos answer-key locator.
- National Geographic sessiyalari PDF sahifa lokatorlari, gist, paragraph role, evidence note va shaxsiy vocabulary bilan ishlaydi; avtomatik publisher answer key yoki sun’iy comprehension savoli yo‘q.
- Eski generated Reading passage/question bank faol o‘quv yo‘lidan chiqarildi. Eski urinishlar o‘chirilmasdan tarixiy yozuv sifatida qoldi va faol game/score analytics’dan chiqarildi.
- Stage65 local PDF picker exact file-size + SHA-256 identity tekshiruvini bajaradi. Faqat ro‘yxatdagi manbaning aniq byte-identik nusxasi tasdiqlanadi; upload yo‘q.
- Stage65 source log, Stage80 5×0–2 evidence rubric va Dashboard completion bir xil PDF fingerprint bilan bog‘landi.
- 84 kunlik shardlar uchun oldingi/keyingi SHA-256, byte size va ikki maydonli allow-list migratsiya manifestiga kiritildi. Stage92 tarixiy fingerprints saqlandi.
- PWA shell yangi Reading source registry, bridge, rubric va Stage65/80 modullarini precache qiladi.

## Moslik va cheklovlar

- Stage92 Final GOAT compatibility contract saqlangan.
- Publisher PDF va arxivlar public ZIP’ga kiritilmagan.
- Stage80 ichki 0–10 rubric IELTS bandi emas.
- 64/732 standalone article vocabulary entry yetishmaydi; ular taxmin bilan yaratilmagan.
- Real Android, katta PDF offline cold-start, hosted Actions va Pages deploy hali NOT RUN.

## QA

Stage114 source-reading 61/61, Stage65 PDF identity 8/8, Stage65 core regression 409/409, runtime 14/14, analytics 16/16, Stage64 29/29, Stage93 16/16, release-check 12/12, preflight 52/52 va Service Worker simulation 17/17 PASS. Batafsil: `STAGE114_QA_REPORT_UZ.md`.
