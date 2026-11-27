# STAGE 64 — 84-Day Curriculum Reconstruction (UZ)

## Maqsad
Stage 60/63 dagi arxitektura va manba auditini saqlagan holda, foydalanuvchi bergan Dushanba–Yakshanba rejasini 84 kunlik asosiy curriculum’ga aylantirish. Kunlik reja sun’iy ravishda 3 soatga to‘ldirilmaydi.

## Kiritilgan curriculum
- 84 kun, 12 hafta; 1–4-hafta poydevor/aniqlik, 5–8-hafta tezlik/murakkablik, 9–12-hafta imtihon rejimi/barqarorlik.
- 1–61-kunlar: 61 Articles for IELTS ichki `library.articles` ma’lumotlariga article ID, sarlavha, bosma sahifa, 12 vocabulary item va original matching/summary vazifalari bilan ulandi.
- 62–84-kunlar: National Geographic January 2026 PDF’ning 23 aniq page-range sessiyasiga ulandi; publisher glossary mavjud emasligi ko‘rsatildi. Stage 65 da 5–8 so‘z/bo‘lak tanlanib tekshiriladi.
- Reading haftalik ketma-ketligi: Mon article + T/F/NG/Matching Headings; Tue AWL/SRS + Matching Information/MCQ; Wed article + completion; Thu deep article + Passage 3; Fri timed mixed passage; Sat paraphrase consolidation; Sun full Reading mock.
- Speaking savollari platforma tomonidan yaratilmaydi. UI Part 1/2/3 uchun official Speaking sample tasks va foydalanuvchining litsenziyali kitob manbasiga yo‘naltiradi; Collins/Barron’s fayli yuklanmaganligi aniq ko‘rsatiladi. 100 ibora banki faqat phrase support, savol banki emas.
- Writing asosiy topshiriqlari Cambridge IELTS 10 dagi tasdiqlangan sahifalar va IELTS.org sample tasks sahifasiga manba havolasi orqali bog‘lanadi. Protected prompt matni ZIP ichiga ko‘chirilmaydi.
- 4 Cambridge testda map/line graph/problem-solution kabi ayrim talab qilingan turlar topilmadi; ular mavjud deb da’vo qilinmaydi. Map/line uchun rasmiy IELTS sample hub ko‘rsatiladi; aniq vizualni o‘quvchi shu rasmiy manbadan tanlaydi.
- Listening 84 qisqa MP3 trekka yordamchi mashq sifatida qoldi; synthetic voice va full mock emas deb belgilanadi. Cambridge PDF ichida audio fayl yo‘q.
- Har bir skill alohida 0–10 ichki sifat shkalasida; IELTS bandiga tenglashtirilmaydi.

## Cambridge IELTS 10 — tekshirilgan Writing sahifalari
| Test | Task 1 (printed / PDF page) | Task 2 (printed / PDF page) |
|---|---|---|
| 1 | Double pie charts · p.30 / p.31 | Two-part opinion · p.31 / p.32 |
| 2 | Table · p.54 / p.55 | Discussion · p.55 / p.56 |
| 3 | Bar charts · p.77 / p.78 | Positive/negative development · p.78 / p.79 |
| 4 | Process · p.101 / p.102 | Advantages/disadvantages · p.102 / p.103 |

**Cheklov:** Cambridge IELTS 10 yuklamasida line graph, map va alohida problem-solution topshirig‘i verifikatsiya qilinmadi. Cambridge Test 1 Task 2 faqat agree/disagree emas, qo‘shimcha “what kind of punishment” komponentini ham so‘raydi; promptning barcha qismlari bajarilishi shart.

## UI integratsiya
- Reading Lab’da kunlik 61 Articles maqolasi, article passage, 12 source words, matching definitions va summary prompt ko‘rsatiladi. National Geographic kunlarida aniq PDF page refs va vocabulary extraction yo‘riqnomasi ko‘rsatiladi.
- Oldingi custom Reading passage faqat supplementary original practice sifatida belgilandi.
- Writing Studio’da original fictional visual/prompt primary task sifatida ko‘rsatilmaydi; Cambridge 10 printed/PDF sahifasi va IELTS.org official sample hub manba kartasi ko‘rsatiladi.
- Speaking Studio’da original AI-generated Part 1/2/3 promptlar active UI’dan chiqarildi; manba promptini foydalanuvchi o‘z nusxasidan kiritadi. Recording, transcript, replay, criteria review saqlanadi. 100-phrase bank kategoriya bo‘yicha qo‘shildi.

## Official IELTS manbalari
- Academic sample tasks: https://www.ielts.org/take-a-test/preparation-resources/sample-test-questions/academic-test
- Writing format: https://ielts.org/take-a-test/test-types/ielts-academic-test/ielts-academic-format-writing
- Writing band descriptors: https://ielts.org/cdn/Guides/ielts-writing-band-descriptors.pdf
- Writing key assessment criteria: https://ielts.org/cdn/ielts-guides/ielts-writing-key-assessment-criteria.pdf
- Speaking sample tasks: https://ielts.org/cdn/ielts-sample-tests/ielts-speaking-sample-tasks-2023.pdf
- Speaking format: https://ielts.org/take-a-test/test-types/ielts-academic-test/ielts-academic-format-speaking

## Yakuniy cheklovlar
1. Collins/Barron’s materiallari hozir yuklanmagan.
2. Cambridge IELTS 10 — faqat 4 test; 4 haftadan keyin test takroriy/review deb belgilanadi.
3. National Geographic maqola/glossary matni public ZIP’ga ko‘chirilmaydi; faqat page refs.
4. Full official Listening audio mavjud emas.
5. Real AI/examiner Writing/Speaking score Stage 67–70 bosqichlari uchun; Stage64 faqat source-led plan va mavjud draft UI’ni tartiblaydi.

Release: `64.0.0-curriculum-reconstruction`
app-data SHA-256: `568f5bb7fa325827cb7909074df091bd49e6894ba3d3feec31044ed6920b3986`
