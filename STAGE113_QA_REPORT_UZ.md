# Stage 113 — Writing Evidence Library & Calibration Transparency QA

**Release:** `113.0.0-final-goat-writing-evidence-calibration`  
**Repository:** `final-goat`  
**Compatibility contract:** `92.0.0-final-goat`  
**Baseline:** Stage 112 ZIP; existing Writing modules and learner data namespaces retained.

## 1. Maqsad va qamrov

Stage 113 yangi essay, prompt, chart yoki test savollarini o‘ylab topmaydi. U foydalanuvchi taqdim etgan Writing manbalarini aniq PDF sahifa lokatorlari bilan kataloglaydi, Writing Studio ichidan o‘quvchining o‘z lokal PDF nusxasini kerakli sahifada ochadi va mavjud AI baholash tizimining kalibrlash cheklovlarini oshkora ko‘rsatadi.

## 2. Manba inventari (PDF’lar bevosita tekshirildi)

| Manba | Kataloglangan birliklar | Izoh |
|---|---:|---|
| Simon IELTS Task 2 — Section A | 36 metodik bo‘lim | Fizik PDF sahifalari 6–41 |
| Simon IELTS Task 2 — Section B | 60 mavzu/idea bo‘limi | Fizik PDF sahifalari 42–101; 60 ta ekspert baholagan essay emas |
| Simon Task 1 Band 9 Collection | 22 vizual namuna | 5 line graph, 4 bar chart, 4 table, 2 pie chart, 4 map, 3 process; fizik PDF sahifalari 2–26 |
| Official IELTS candidate samples | 4 butun-task anchor | Task 1 Band 6, Task 1 Band 4, Task 2 Band 5.5, Task 2 Band 7.5; manba PDF sahifalari 2–5 |
| Official writing criteria / descriptors | 3 rasmiy marking manbasi | Task 1/2 mezonlari va 2023-yil may band descriptorlari uchun reference |

**Muhim aniqlik:** Simon PDF mundarijasidagi 60 birlik “Ideas for IELTS Writing Task 2” bo‘limiga tegishli. Bu 60 ta alohida, ekspert tomonidan baholangan essay to‘plami emas. Rasmiy candidate-sample PDF’da 4 ta umumiy task-band sample bor, ammo Task Achievement/Response, Coherence & Cohesion, Lexical Resource va Grammatical Range & Accuracy uchun alohida raqamli examiner label’lari mavjud emas. Shuning uchun criterion-level gold labels soni **0**.

Simon Task 1 to‘plamining “Band 9” nomi har bir alohida misol mustaqil examiner tomonidan tasdiqlanganini isbotlamaydi. To‘plam model/reference sifatida ishlatiladi, scored gold dataset sifatida emas.

## 3. Implementation

- `data/stage113-writing-reference-index.json` — source-index, 36 + 60 + 22 + 4 count’lari, PDF page locators, calibration/rights contract.
- `assets/js/stages/stage113-writing-calibration.js` — Writing Studio reference panel; lokal PDF tanlash, filename/PDF-signature validatsiyasi, sahifa lokatori bo‘yicha local object URL ochish.
- `assets/css/stage113-writing-calibration.css` — responsive Writing reference UI.
- Stage86 Writing Studio Today paneliga reference library integratsiyasi.
- Core boot registry’da Stage113 modulining dependency/readiness tekshiruvi.
- Service Worker’da Stage113 CSS, JS va JSON mandatory shell assets sifatida precache qilinadi; release/cache identity `113.0.0-final-goat-writing-evidence-calibration` ga ko‘tarildi.
- Mavjud Stage112 audio importer, Stage60 progress storage, Stage92 compatibility contract va oldingi skill modullari saqlandi.
- Manba kitoblarining matni, promptlari, grafiklari, essaylari, answer key’lari yoki audio fayllari public ZIP’ga ko‘chirilmagan. Foydalanuvchi o‘z lokal PDF nusxasini o‘zi tanlaydi; fayl serverga yuborilmaydi.

## 4. Baholash / kalibrlash da’volari

Joriy holat: `reference-anchored-not-statistically-calibrated`.

Mumkin bo‘lgan da’volar: source-grounded practice feedback, descriptor references, butun-task example anchors, bir xil draft uchun learner/reviewer va AI natijalarini lokal solishtirish.

Mumkin bo‘lmagan da’volar: statistik kalibrlash, examiner equivalence, rasmiy IELTS band prediction yoki 60 ta ekspert-marked essay benchmarki.

Kelajakda statistik validation uchun kamida 30 ta Task 1 va 30 ta Task 2 skript kerak. Har bir skript to‘rtta tegishli mezon bo‘yicha mustaqil numeric examiner score, examiner comments va reviewer qualification/provenance bilan belgilanishi, hamda tuning/validation uchun alohida held-out split ishlatilishi kerak. Stage113 bu gold set mavjud deb da’vo qilmaydi.

## 5. Test natijalari

| Test | Natija |
|---|---:|
| Stage113 unit / source index | 19/19 PASS |
| Stage113 static QA | 24/24 PASS |
| Stage113 Chromium local-PDF workflow smoke | 8/8 PASS |
| Stage111 release static gate | 13/13 PASS |
| Final GOAT historical CI runner | 90/90 command groups PASS, batched ranges |
| Stage112 source-audio static regression | 17/17 PASS |
| Stage112 source-audio unit regression | 14/14 PASS |
| Stage92 compatibility contract | 10/10 PASS |
| Stage104 FSRS Study Plan | 12/12 unit; 26/26 static; 11/11 browser |
| Stage105 Writing Guardrails | 17/17 unit; 23/23 static; 12/12 browser |
| Stage106 AI Writing | 23/23 Worker; 12/12 client; 40/40 static; 19/19 browser |
| Stage107 Writing Revision | 26/26 unit; 28/28 static; 15/15 browser |
| Stage108 Speaking Exam Mode | 6/6 unit; 22/22 static; 18/18 browser |
| Stage109 Speaking Intelligence | 16/16 unit; 16/16 Worker; 26/26 static; 12/12 browser |
| Stage110 Mentor Review | 18/18 unit; 20/20 static; 21/21 browser |
| Production preflight / release gate | 48/48; 9/9 PASS |
| Service Worker simulation | 16/16 PASS |

Stage113 Chromium smoke is an isolated browser harness for the Writing panel and local PDF blob/page navigation. It is not a full real-device PWA cold-start acceptance.

## 6. Not run / environment limits

- Stage111 full localhost Chromium acceptance could not complete: Playwright navigation to `127.0.0.1` was blocked by the environment (`ERR_BLOCKED_BY_ADMINISTRATOR`), even when `/usr/bin/chromium` was supplied. Treat as **NOT RUN / environment blocker**, not PASS.
- Android physical device and real Chrome PWA offline cold-start were not tested.
- Live GitHub Actions and GitHub Pages deployment were not executed; the repository CI/deploy definitions are present.
- Live Cloudflare Worker / AI provider endpoint remains unconfigured and intentionally disabled until owner configuration and acceptance.
- Local runtime is Node 22.16.0 while project CI pins Node 24.22.3 and package engine is `>=24.0.0`. The Node 24 `ts-fsrs` conformance command therefore remains a hosted-CI check, not a local PASS.
- Actual learner-owned PDF opening was tested with browser file fixtures in isolated smoke; a physical learner Android device was not involved.

## 7. Release decision

**Stage113 local package: PASS with explicit external/device acceptance outstanding.**  
This means code, source index, isolated Chromium local-PDF workflow and historical regression suites passed in the available environment. It does not mean live GitHub deployment, Android offline acceptance, external AI scoring, or statistical Writing calibration has been independently proven.
