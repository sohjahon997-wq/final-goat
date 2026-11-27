# Stage 65 Reading Studio — Source-only QA

**Compatibility release:** `66.0.0-speaking-intelligence-studio`

| Suite | Result | Mazmuni |
|---|---:|---|
| Reading source-only engine | 396/396 PASS | Maqola metadata, source-only locator, paragraph/vocabulary note, 7-day retrieval va error structure |
| Reading runtime integration | 14/14 PASS | 61 maqola va 23 NG sessiyasi, lokal PDF oqimi, review recall va umumiy Error Log |
| Curriculum/source integrity | 29/29 PASS | 84 kun, 61 article locator, 23 NG session, source-only Speaking/Writing va copyright checks |
| Stage65/66 Service Worker compatibility | 11/11 PASS | Stage66 shell install/activation, eski cache cleanup, demand-loaded vocabulary va audio range |
| HTTP smoke | 106/106 PASS | Mahalliy `/finally-/` path simulation; public deployment acceptance emas |
| JavaScript syntax | 46/46 PASS | Joriy Stage66 paketidagi JS manba va test fayllari |

## Source-only chegaralari

- `app-data.json` ichida 61 maqola uchun faqat metadata va PDF sahifa lokatorlari bor.
- To‘liq article text, 732 ta source word list, matching/summary prompt va answer key ilovaga ko‘chirilmagan.
- O‘quvchi o‘z PDF nusxasini lokal ochadi va platformada faqat o‘z qaydlarini saqlaydi.
- 115 National Geographic atamasi tahririy learner aid; publisher glossary deb ko‘rsatilmaydi.

## Not tested

- Chromium visual acceptance: `ERR_BLOCKED_BY_ADMINISTRATOR` sabab NOT TESTED.
- Android/iOS physical device, microphone, live ASR va offline cold-start qabul sinovlari bajarilmagan.
- Local HTTP va Service Worker VM sinovlari real deployment yoki real browser o‘rnatilishini anglatmaydi.
