# Stage 65 Release Notes — Reading Intelligence Studio (Source-only)

## Reading oqimi
- 1–61-kun: 61 Articles for IELTS uchun metadata, bosma/PDF sahifa lokatori va foydalanuvchining o‘z PDF nusxasini lokal ochish.
- 62–84-kun: National Geographic January 2026 uchun 23 sahifa sessiyasi va 115 ta tahririy atama.
- Paragraph map, shaxsiy 12-so‘zli vocabulary qaydi, source evidence, 7-day recall, Error Lab va 0–10 self-rating.

## Aniq cheklov
61 Articles kitobining to‘liq matni, 732 so‘zning tayyor ro‘yxati, matching/summary savollari va answer key ilovada yo‘q. O‘quvchi bularni o‘z PDF nusxasida bajaradi; platforma shaxsiy qayd va review progress’ini saqlaydi. National Geographic 115 atama izohi tahririy yordamdir, publisher glossary emas.

## Copyright / old standalone
Eski monolit `standalone.html` ichida to‘liq article matni, vocabulary va answer key’lar embed qilingani uchun public release’dan chiqarilgan. Hozirgi faol entry point `index.html`; `app-data.json` source-only metadata saqlaydi.

## Test
Current build regression: Reading 396/396, runtime integration 14/14, curriculum/source 29/29, Service Worker compatibility 11/11, local HTTP 106/106, JavaScript syntax 46/46 PASS. Chromium visual acceptance `ERR_BLOCKED_BY_ADMINISTRATOR` sabab NOT TESTED.
