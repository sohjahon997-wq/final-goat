# IELTS Boost Finally — Stage 68 QA Report

**Release:** `68.0.0-academic-writing-task2-masterclass`  
**Jami:** **845 / 845 avtomatik tekshiruv PASS**. Bu yig‘indi kod kontrakti, manba xaritasi, regressiya, service-worker VM simulyatsiyasi, lokal HTTP smoke va JavaScript sintaksis testlarini qamrab oladi. Bu public GitHub Pages yoki fizik qurilma qabul testi emas.

| Suite | Passed | Total |
|---|---:|---:|
| Stage 68 Task 2 source/workflow/rubric contract | 46 | 46 |
| Stage 67 Task 1 backward compatibility | 42 | 42 |
| Stage 68 release/source/rights contract | 45 | 45 |
| Stage 68 Service Worker VM simulation | 16 | 16 |
| Stage 59 scoring engine | 43 | 43 |
| Stage 60 Listening engine | 19 | 19 |
| Stage 65 Reading engine | 396 | 396 |
| Stage 65 Reading runtime integration | 14 | 14 |
| Stage 66 Speaking Studio | 42 | 42 |
| Backup/Restore | 14 | 14 |
| Local `/finally-/` HTTP smoke | 118 | 118 |
| JavaScript syntax (`node --check`) | 50 | 50 |
| **Jami** | **845** | **845** |

## Tekshirilgan asosiy natijalar

- Cambridge IELTS 10’dagi Task 2 uchun 4 ta savol sahifasi vizual tasdiqlandi: Test 1 bosma p.31/PDF p.32; Test 2 p.55/56; Test 3 p.78/79; Test 4 p.102/103.
- 84 kunlik xaritada 60 ta Task 2 sessiyasi bor. 4 prompt har biri 15 martadan qayta ishlatiladi. Birinchi ko‘rilgandan keyin takrorlar review/retest/rewrite/mock deb belgilanadi; “60 ta yangi prompt” deb ko‘rsatilmaydi.
- Seshanba mini-lab 3 ta turli Cambridge source’dan tezkor plan; payshanba mini-lab 2 xil source’dan paraphrased Introduction va Conclusion juftligini saqlaydi. Ikkalasi ham mavjud manbalarni qayta ishlatadi; savol matni to‘qilmaydi.
- To‘liq essay uchun 250 so‘z minimumi; 40 daqiqalik timer ixtiyoriy.
- Task Response, Coherence & Cohesion, Lexical Resource, Grammatical Range & Accuracy alohida self-review qilinadi. To‘rtta descriptor anchor, 0–9 rating va matndan dalil talab qilinadi. 10 bandli checklist IELTS Band emas; Scoring Engine natijasi rasmiy examiner bahosi emas.
- Task2 ning Task1’dan ikki baravar vazni faqat formative practice score’lar uchun `(Task1 + 2 × Task2) / 3` formulasi bilan ko‘rsatiladi; rasmiy overall Writing score sifatida taqdim etilmaydi.
- Task2 draft, reja, seshanba/payshanba mini-lab, rubric anchor, rewrite va Error Lab local progress storage’da saqlanadi.
- Stage 59–66 modullari, Stage 67 Task 1 Masterclass va PWA offline shell regressiya testlaridan o‘tdi.

## Rasmiy IELTS kalibrovkasi

IELTS Task 2 formati kamida 250 so‘z va taxminan 40 daqiqa bilan tavsiflanadi; baholash to‘rtta mezon bilan amalga oshiriladi va Task 2 Writing natijasida Task 1’dan ikki baravar vaznga ega. Ilovadagi descriptor anchor’lar rasmiy descriptorlarning qisqa mazmuniy bayoni; asl PDF link orqali ochiladi. Rasmiy candidate-response PDF’dagi Band 5.5 va Band 7.5 Task 2 namunalari faqat kalibrovka uchun, esselar ko‘chirilmagan.

Rasmiy URL’lar:
- https://ielts.org/take-a-test/test-types/ielts-academic-test/ielts-academic-format-writing
- https://ielts.org/take-a-test/preparation-resources/writing-test-resources
- https://ielts.org/cdn/ielts-guides/ielts-writing-band-descriptors.pdf
- https://ielts.org/cdn/Guides/ielts-key-assessment-criteria.pdf
- https://ielts.org/cdn/computer-delivered-sample-tests-academic-writing/ielts-academic-writing-example-responses-to-parts-1-and-2-with-band-scores-and-examiner-comments.pdf
- https://ielts.org/take-a-test/preparation-resources/sample-test-questions/academic-test

## NOT TESTED va ochiq cheklovlar

- Chromium vizual qabul sinovi ushbu muhitda administrator blokirovkasi (`ERR_BLOCKED_BY_ADMINISTRATOR`) sabab bajarilmadi.
- Android/iOS fizik qurilma, public GitHub Pages deployment, offline cold-start, real PDF render va mikrofon/ASR sinovlari ushbu build muhitida bajarilmadi.
- Hozirgi foydalanuvchi yuklamalarida tekshirilgan Cambridge IELTS 10 Task 2 savollari to‘rtta; boshqa savol turlari o‘zimizdan yaratilmagan. IELTS official sample hub tashqi havola sifatida ko‘rsatiladi.
- Collins/Barron’s kitobining to‘liq fayli yuklanmagan.

## Manba va mualliflik huquqi

ZIP ichiga Cambridge PDF, uning sahifa rasmlari, promptlarning to‘liq matni, official candidate essays yoki to‘liq descriptor jadvali kiritilmagan. “Top Universitetlar Insho Tayyorgarligi” admissions Personal Statement manbasi IELTS Task 2 prompti sifatida ishlatilmaydi. Eski monolit `standalone.html` release tarkibida yo‘q.
