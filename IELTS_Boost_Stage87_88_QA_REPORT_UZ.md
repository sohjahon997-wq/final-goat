# IELTS Boost — Stage 87 + 88 QA Report (Uzbek)

**Release:** `88.0.0-vocabulary-master`  
**Repository target:** `finally-`  
**Scope:** Stage87 Writing AI Assessment Bridge + Stage88 Vocabulary Master; barcha avvalgi skill va progress tizimlari regressiya tekshiruvi.

## 1. Stage 87 — Writing assessment: rasmiy imtihon ramkasi

IELTS Academic Writing formatining rasmiy sahifasi 2026-11-22 kuni qayta tekshirildi.

| Talab | Platformadagi qiymat |
|---|---:|
| Umumiy Writing vaqti | 60 daqiqa |
| Task 1 | taxminan 20 daqiqa, kamida 150 so‘z |
| Task 2 | taxminan 40 daqiqa, kamida 250 so‘z |
| Har bir task ichidagi kriteriyalar | 4 × 25% |
| Umumiy Writing weighting | Task 2 ×2 |

Task 1 kriteriyasi `Task Achievement`; Task 2 kriteriyasi `Task Response`. Qolgan uch mezon ikkala taskda ham `Coherence & Cohesion`, `Lexical Resource`, `Grammatical Range & Accuracy`.

### Assessment bridge nima qiladi?

- Current Writing Studio draft’ini task/source context bilan bog‘laydi.
- Foydalanuvchi tanlagan AI xizmatiga berish uchun strukturali prompt tayyorlaydi; foydalanuvchi promptni qo‘lda nusxalaydi va javobni qo‘lda joylaydi.
- Kutilgan JSON formatini tekshiradi: to‘rtta criterion score, literal evidence quote, criterion explanation, next step, confidence, summary va priority.
- Score scale 0–9, 0.5 qadam. Quote draft matnida aynan mavjud bo‘lishi shart.
- AI yuborgan overall band rad etiladi; criterion mean platformada hisoblanadi. Task 1 va Task 2 ikkalasi mavjud bo‘lsa `(T1 + 2×T2) / 3` formative projection ko‘rsatiladi.
- Draft 150/250 minimumdan qisqa bo‘lsa ham mashq sifatida saqlanadi, ammo underlength holati prompt va review’da ochiq belgilanadi.
- Draft yoki AI javobi avtomatik tashqi serverga yuborilmaydi. Assessment tarixi local core state’da saqlanadi; Stage87 tarixida full prompt yoki essay nusxasi saqlanmaydi — prompt fingerprint/uzunlik va qisqa mezon dalillari saqlanadi. Asosiy draft Stage86’ning mavjud local draft history’sida qoladi.

**Chegara:** Bu examiner-certified baho emas. Tizim external AI’dan qo‘lda olingan, dalil bilan tekshiriladigan mashq feedback’ini tartiblaydi; examiner qarorini yoki IELTS natijasini kafolatlamaydi.

## 2. Stage 88 — Vocabulary Master audit

| Ko‘rsatkich | Tekshirilgan qiymat |
|---|---:|
| Canonical original index | 19,000 yozuv |
| Curated unique ID set | 9,000 |
| 84 kunlik core | 672 ID (8 × 84) |
| 61 Articles source vocab | 668 reference |
| 12 × 61 maqsadga nisbatan shortfall | 64 |
| To‘liq glossary | 677 yozuv |
| AWL families / index match / unmatched | 570 / 425 / 145 |
| Collins Vocabulary for IELTS | 20 unit page/topic/skill map |
| NG learner aids | 115 |
| Stage58 contextual concepts | 50 |

9,000 tanlov recipe: 7,072 base records + 3 daily-core additions + 183 AWL-overlap additions + 3 complete-glossary additions + 1,739 Brown/frequency fill = 9,000. Source group tags overlap qilishi mumkin; UI group counts o‘zaro qo‘shiladigan unique partitions emas.

677 ta complete glossary record’da quyidagi to‘rtta maydonning barchasi bor: English definition, Uzbek meaning, example, part of speech. Boshqa record’lardagi bo‘sh maydonlar sun’iy ravishda to‘ldirilmagan. CEFR taxminiy belgilanishi va eSpeak IPA machine-generated ekanligi label qilinadi.

Collins resursi faqat 20-unit topic/page/skill xaritasi. AWL ro‘yxati va PTE Academic Collocation list’ning to‘liq tarkibi public ZIP’ga nusxalanmagan; PTE manbasi IELTS rasmiy manbasi emasligi ko‘rsatilgan.

### Vocabulary UX va persistence

- 9K search route mavjud 19K lexical index’ni lazy-load qiladi va hash/count tekshiradi.
- Search English headword, definition, Uzbek meaning, example va POS maydonlarida ishlaydi.
- Filtrlar: all 9K, daily core, article-source words, advanced supplement, complete glossary, saved Wordbook, due review.
- Local Wordbook va yengil Again/Hard/Good/Easy review scheduler mavjud; intervallar 5 min / 1 day / 3 days / 7 days. SM-2 deb da’vo qilinmaydi.
- Wordbook/progress local core state va existing backup bilan ishlaydi.

## 3. Listening audio metadata aniqligi

84/84 MP3 fayllar ffprobe decode/duration tekshiruvidan o‘tdi. Stage71 track metadata’ning barchasida `voice_profile: synthetic_voice` va `official_ielts_audio: false`. Erkak/ayol voice profile yoki navbatlashish metadatasi mavjud emas. Shu sabab ushbu release erkak va ayol narrator alohida qo‘llangan deb da’vo qilmaydi.

## 4. Regression va release QA

| Suite | Natija |
|---|---:|
| Stage87 Writing Assessment | **13/13 PASS** |
| Stage88 Vocabulary Master | **15/15 PASS** |
| Stage87/88 production preflight | **44/44 PASS** |
| Release-check harness | **98 PASS · 0 FAIL · 0 WARN · 1 NOT TESTED** |
| Local HTTPS HTTP smoke | **31/31 PASS** |
| Stage65 Reading | **396/396 PASS** |
| Stage65 runtime integration | **14/14 PASS** |
| Stage69 Resource UI | **11/11 PASS** |
| Stage66 Speaking Studio | **37/37 PASS** |
| Stage70 Reading Intelligence | **16/16 PASS + 25/25 static** |
| Stage71 Listening Intelligence | **25/25 PASS + 31/31 static** |
| Stage72 Speaking Intelligence | **19/19 PASS + 28/28 static** |
| Stage73 Task 1 | **27/27 runtime + 38/38 static PASS** |
| Stage74 Task 2 | **29/29 runtime + 41/41 static PASS** |
| Backup Manager | **14/14 PASS** |
| Stage75 Focus Hub | **32/32 runtime + 37/37 static PASS** |
| Stage77–86 | All listed stage-specific regression tests PASS |
| Listening audio decode | **84/84 PASS** |

Stage72/74/75 static QA assertions that pointed to the previous Stage86 shell namespace were updated to the current Stage88 release while preserving historical module checks. Temporary PDF render images and extracted publisher full-text audit dumps were removed from the deploy tree.

## 5. Protected data / release integrity

- `data/app-data.json` SHA-256 remains `17547948a5d410551ce71cd9c06328d7d7702f72e4dac80fc2951d8fdf02aaa9`.
- `data/vocabulary-index.json` SHA-256 remains `93ede67d828ea7922e45365fd8f5821eea2356053ba7c998a478d88089497051`.
- Existing 84 MP3 assets, source vocabulary references, 84-day route, local progress namespace and backup formats were preserved.
- No publisher PDF, source scan, or extracted full-text audit file is included in the public package.
- Root-level GitHub Pages layout is preserved for `finally-`.

## 6. Not tested in this environment

**1 NOT TESTED**: real Android device install/offline cold-start and public GitHub Pages acceptance. Chromium navigation in this working environment was blocked by `ERR_BLOCKED_BY_ADMINISTRATOR`; therefore real browser acceptance, microphone/device integration and live deploy are not claimed as PASS.

## 7. Official format references

- IELTS Academic Writing format: https://ielts.org/take-a-test/test-types/ielts-academic-test/ielts-academic-format-writing
- IELTS Writing preparation resources: https://ielts.org/take-a-test/preparation-resources/writing-test-resources/
- IELTS scoring detail: https://www.ielts.org/take-a-test/your-results/ielts-scoring-in-detail
- Public Writing band descriptors: https://ielts.org/cdn/ielts-guides/ielts-writing-band-descriptors.pdf
- IELTS key assessment criteria: https://ielts.org/cdn/ielts-guides/ielts-writing-key-assessment-criteria.pdf
