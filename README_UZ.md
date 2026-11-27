# IELTS Boost — Final GOAT (Stage121 Repository & Release Hardening)

**Repository:** `final-goat`  
**Application runtime preserved:** Stage116 · `116.0.0-platform-optimization`  
**Current infrastructure extension:** Stage121 · repository/release hardening; app runtime remains `120.0.0`  
**Compatibility contract:** `92.0.0-final-goat`

Stage117 provides the base CI/CD and Pages acceptance gates; Stage118 adds integrity-checked vocabulary shards and learning contracts; Stage119 adds selective vocabulary consumers, demand-loaded Mock Exam modules, adaptive new-word policy and the Smart Fix Worker contract; Stage120 extracts the large Mock Studio route, replaces the recall game’s full-index load with a selective pool, and adds final architecture acceptance; Stage121 hardens the workflow/release gate, prevents test exports from mutating source docs, and enforces the Node engine at npm install time. The learner-facing HTML/PWA identity remains Stage116 for compatibility.

## Stage117 — Final Independent Acceptance

- `.github/workflows/ci.yml` validates PRs, pushes and manual runs on Node `26.13.1` LTS / Python `3.13`; verifies source hashes; runs the 1–90 historical regression groups, Stage103, Stage111–121 tests and FSRS v6 conformance.
- `.github/workflows/deploy.yml` publishes only after successful CI for a same-repository push to `main`/`master`; it checks out the exact tested SHA, prevents stale deploys, builds a strict public allowlist, tests it, deploys to Pages and checks the real HTTPS site.
- Pages artifact builder includes app runtime resources, two supporting release-check files and exactly `.github/workflows/ci.yml` + `.github/workflows/deploy.yml` because the release-check page verifies both. It excludes tests, tools, internal reports, publisher PDFs, archives, keys and all other `.github` content.
- Stage117 local acceptance: YAML/static workflow QA, artifact construction, Service Worker shell URL checks, all 84 audio HTTP routes, base-path and path-traversal checks.

**Current local Stage121 status:** Stage100/101/102 browser suites are 19/19 + 11/11 + 15/15 (45/45); Stage118/119 regressions pass; Stage120 logic/browser/static suites pass; Stage121 repository/workflow release gate is 26/26. The Stage117 source-hash issue found when tests regenerated docs exports has been corrected: browser exports now use temporary directories, and dead-code reference scans exclude QA docs. The Pages build/HTTP/symlink acceptance is included in final release reruns. The GitHub-hosted workflow, public deployment and physical Android/PWA acceptance remain external gates. The full-app local Chromium boot is blocked by the current sandbox policy (`ERR_BLOCKED_BY_ADMINISTRATOR`); fixture-based browser suites pass. Three Stage113 tests requiring exact local publisher PDF fixtures are SKIP. Node26 FSRS v6 conformance is configured in GitHub Actions but has not yet run remotely; the local sandbox uses Node22. The Cloudflare Smart Fix Worker is not deployed and its endpoint/site key remain blank.

**Dependency lock note:** the repository currently has no `package-lock.json`. Direct npm dependency versions and override are exact and checked by CI, but transitive dependency resolution is not frozen until a reviewed package lock is generated and committed. No fake lock file is included.

## Stage117–121 release links

- `STAGE121_QA_REPORT_UZ.md` — repository/workflow QA, verified tests and external blockers.
- `STAGE121_RELEASE_NOTES_UZ.md` — Stage121 changes and preserved constraints.
- `FINAL_GOAT_GITHUB_ACTIONS_CODE_UZ.md` — workflow file names, installation and deploy instructions.
- `STAGE120_RELEASE_NOTES_UZ.md` — Stage120 changes.
- `STAGE120_ARCHITECTURE_DECISIONS.md` — architectural decisions and preserved compatibility.
- `STAGE120_FINAL_ACCEPTANCE_CHECKLIST_UZ.md` — checked repository gates and unchecked external gates.
- `serverless/cloudflare-worker/STAGE120_DEPLOYMENT_GUIDE_UZ.md` — owner-run Smart Fix Worker deployment steps.
- `STAGE117_QA_REPORT_UZ.md` — Stage117 CI/CD and Pages baseline acceptance.
- `STAGE117_RELEASE_NOTES_UZ.md` — exact changes and limitations.
- `README_GITHUB_ACTIONS_UZ.md` — GitHub workflow and Pages setup.
- `ANDROID_ACCEPTANCE_CHECKLIST_UZ.md` — real Android Chrome/PWA test steps.

## Stage 115 — Vocabulary Intelligence

Stage115 mavjud Stage88 Vocabulary Master, Stage89 FSRS-6, Stage103 Pearson ACL, Stage104 Study Plan va Stage107 AWL import tizimlarini yagona learner-facing Vocabulary Intelligence oynasiga bog‘laydi. AWL family recognition va Writing/Speaking sentence application alohida o‘lchanadi; ular bir xil family uchun ham alohida FSRS card ID ishlatadi. Bir xil form bir necha familyga tegishli bo‘lsa, u recognition savoliga kiritilmaydi. Student gapida source family formasi topilmasa yoki mexanik gate talablari bajarilmasa, urinish sababi va word count qurilmada qayd qilinadi; muvaffaqiyatsiz gap matnining o‘zi saqlanmaydi.

**Manba chegaralari:** AWL mavjud Stage107 importer orqali CSV/TXT/JSON (2 MB max) sifatida import qilinadi; PDF bevosita import qilinmaydi va 570/sublist shape check canonical source authenticity emas. Pearson ACL mavjud Stage103 Lab orqali layout-preserved TXT/CSV/JSON sifatida import qilinadi; 2021 Pearson PDF alohida vaqtinchalik parser acceptance testida 2,469 ketma-ket unique ID va sakkiz category taqsimoti bo‘yicha o‘tdi, lekin to‘liq publisher list ZIP’ga qo‘shilmadi. `ACL.pdf` bir sahifali infographic, to‘liq list emas. Collins 20-unit topic/page/skill locator sifatida integratsiya qilingan; kitobning definitions, exercises va answer key to‘liq ko‘chirilmagan. Platforma source fayllarni avtomatik upload qilmaydi. Sentence application gate semantic/grammar expert assessment emas.

QA: Stage115 unit **13/13**, static integration **17/17**, Chromium interaction **8/8**, uploaded Pearson PDF parser check **2,469/2,469 entries; contiguous IDs and exact eight-category totals PASS**. Android real-device/offline, live GitHub Actions/Pages va full final independent acceptance keyingi Stage117 vazifasidir. Batafsil: `STAGE115_RELEASE_NOTES_UZ.md`, `docs/STAGE115_SOURCE_AUDIT_UZ.md`, `docs/STAGE115_QA_REPORT_UZ.md`.

## Stage 114 — Reading manbalarining aniq identifikatsiyasi

Stage114 faol 84 kunlik Reading yo‘lini o‘quvchining o‘z PDF nusxalariga bog‘laydi: 1–61-kunlar `61 Articles for IELTS` va kitobning haqiqiy A/B/C mashqlari (12 birlikli Word-list, 12 juftlikli Match the words, Complete the summary va mos answer-key sahifasi); 62–84-kunlar National Geographic UK January 2026 dan 23 ta sahifa sessiyasi. Sun’iy daily Reading passage yoki generated comprehension quiz bank faol yo‘ldan chiqarildi.

Stage65 sahifa preview yoki source log’dan oldin tanlangan lokal PDF’ning byte hajmi va SHA-256 qiymatini brauzerda tekshiradi. Stage80 va Dashboard completion aynan shu PDF fingerprint hamda besh mezonli ichki evidence rubric’iga tayanadi. PDF qurilmadan tashqariga yuborilmaydi. Publisher PDF va mashqlar public ZIP’ga ko‘chirilmaydi. Ichki 0–10 rubric IELTS bandi emas.

**Ochiq cheklovlar:** standalone article-vocabulary indeksi 732 birlikdan 668 tasiga ega; yetishmayotgan 64 birlik taxmin bilan to‘ldirilmagan. National Geographic uchun 115 ta vocabulary entry tahririy o‘quv yordami, publisher glossary yoki answer key emas. Android real qurilmasida PDF import/offline acceptance va live GitHub Actions/Pages deployment hali NOT RUN. Batafsil: `STAGE114_QA_REPORT_UZ.md` va `STAGE114_RELEASE_NOTES_UZ.md`.

QA: source-reading 61/61, PDF identity 8/8, Stage65 Reading 409/409, runtime 14/14, analytics 16/16, Stage64 29/29, Stage93 16/16, release check 12/12, production preflight 52/52 va Service Worker simulation 17/17 PASS.


## Stage 113 — Writing Evidence Library & Calibration Transparency

Stage 113 Writing Studio ichida source-indexed reference library qo‘shadi: Simon Task 2’dan 36 metodik bo‘lim va 60 mavzu/idea lokatori, Task 1 “Band 9” collection’dan 22 vizual namuna hamda rasmiy IELTS candidate sample hujjatidan 4 butun-task band anchor. O‘quvchi o‘z lokal PDF nusxasini tanlab, tekshirilgan PDF sahifasini ochadi; PDF yoki publisher kontenti serverga yuborilmaydi va public ZIP’ga ko‘chirilmaydi.

**Muhim aniqlik:** Simon mundarijasidagi 60 birlik 60 ta ekspert baholagan essay emas, “Ideas for IELTS Writing Task 2” bo‘limlari. Rasmiy sample hujjati to‘rtta butun-task band anchor beradi, lekin to‘rtta mezon bo‘yicha alohida numeric gold labels bermaydi. Criterion-level gold labels: 0; shuning uchun Stage113 statistik kalibrlash yoki examiner equivalence da’vo qilmaydi. To‘liq QA: `STAGE113_QA_REPORT_UZ.md`; release tafsilotlari: `STAGE113_RELEASE_NOTES_UZ.md`.

Stage113 local tests: unit **19/19** va static **24/24**. Oldingi qaydda Chromium local-PDF smoke **8/8** deb ko‘rsatilgan; Stage115 tekshiruvida unga kerak bo‘lgan source PDF fixture’lar yo‘qligi sababli qayta tasdiqlanmadi. Historical Final GOAT CI command groups **90/90** PASS natijasi Stage115’dan oldingi baseline’ga tegishli, joriy Stage115 full regression natijasi emas. Stage111 full localhost Chromium acceptance `ERR_BLOCKED_BY_ADMINISTRATOR` sabab NOT RUN; Android real-device/offline acceptance, live GitHub Actions/Pages deployment va live AI endpoint hali tekshirilmagan.


## Stage 106 — Calibrated Writing AI Scoring
Stage 106 Stage 87 Writing Assessment va Stage 105 Guardrails ustiga rozilik asosidagi serverless AI baholashni qo‘shadi. Task 1 va Task 2 uchun to‘rtta IELTS mezoni alohida baholanadi; har mezonda draft ichidan tekshiriladigan qisqa evidence quote, izoh va keyingi qadam talab qilinadi. Band Descriptors (May 2023) qisqa parafrazalari mezon panelida ko‘rsatiladi. Server quote’larni tekshiradi, so‘z sonini draft’dan qayta hisoblaydi, task mean’ni o‘zi hisoblaydi hamda heuristic uncertainty beradi. AI’ga yuborish alohida rozilik, Turnstile va tugma bosishni talab qiladi; API kaliti Cloudflare Worker Secret’da qoladi. Inson bahosi bilan solishtirish faqat lokal va modelni qayta o‘qitmaydi. Yuklangan sample javoblar faqat butun Task bandi anchorlari (4, 5.5, 6, 7.5); mezon-level gold labels yo‘q, shuning uchun statistik kalibrlash da’vo qilinmaydi. Tafsilotlar: `STAGE106_RELEASE_NOTES_UZ.md`, `docs/STAGE106_QA_REPORT_UZ.md`, `docs/STAGE106_CLOUDFLARE_DEPLOYMENT_UZ.md`. Muhim: Worker source va deployment handoff tayyor, ammo live Cloudflare/AI endpoint hali loyiha egasi tomonidan sozlanmagan; endpoint va Turnstile public key bo‘sh, AI tugmasi shu sabab o‘chiq.

## Stage 109 — Speaking Performance Intelligence
Stage 109 mavjud Stage99 audio omborini qayta ishlatadi. Mahalliy RMS pauza taxmini, transcript asosidagi gross/active WPM va learner-local AWL/ACL leksik dalilini ko‘rsatadi. Ixtiyoriy Azure Speech yo‘li faqat loyiha egasi tomonidan konfiguratsiya qilinganda, adult/guardian approval va aynan shu clip uchun alohida rozilikdan keyin paydo bo‘ladi; public config hamda Worker default holatda o‘chiq. Audio brauzerdan to‘g‘ridan-to‘g‘ri Azure’ga uzatiladi; token Worker audio yoki transcript qabul qilmaydi. `en-GB` default; Azure ProsodyScore faqat `en-US` uchun, shuning uchun `en-GB` natijaga qo‘shilmaydi. >30 soniyali audio continuous recognition bilan tahlil qilinadi va `EnableMiscue` ishlatilmaydi. RMS pauza, WPM, AWL/ACL match va Azure pronunciation metrikalari IELTS band yoki examiner bahosi emas. Tafsilotlar: `STAGE109_RELEASE_NOTES_UZ.md`, `docs/STAGE109_SPEECH_INTELLIGENCE_ARCHITECTURE_UZ.md`, `docs/STAGE109_AZURE_PRIVACY_AND_GUARDIAN_UZ.md`, `docs/STAGE109_QA_REPORT_UZ.md`.

## Stage 108 — Speaking Exam Recording Mode
Stage 108 mavjud Stage99 MediaRecorder va IndexedDB omborini saqlab, Part 1 uchun 8 ta 30 soniyalik practice pacing timer, Part 3 uchun 6 ta 45 soniyalik timer, Part 2 uchun 60 soniya tayyorgarlik va 120 soniya gapirish oqimini qo‘shadi. Timerlar Part 1/3 savollarini avtomatik almashtirmaydi. Part 2 audio yozuvi 120 soniyada to‘xtaydi va shu Stage99 `clips` store’iga lokal saqlanadi. Playback, download va delete mavjud. Part1/3 vaqtlari rasmiy examiner tomonidan belgilangan alohida limitlar degani emas. Tafsilotlar: `STAGE108_RELEASE_NOTES_UZ.md`, `docs/STAGE108_ARCHITECTURE_UZ.md`, `docs/STAGE108_QA_REPORT_UZ.md`.

## Stage 107 — Writing Revision & Lexical Intelligence
Stage 107 eng ustuvor paragrafni, prompt echo va takrorlarni ko‘rsatadi; kontekstual paraphrase, ACL/AWL signal’lari, grammatik advisory, paragraph coaching va before/after revision history beradi. O‘zgartirish faqat o‘quvchi tasdiqlagan paragrafga qo‘llanadi. Bu priority band emas, grammar matcher to‘liq grammar checker emas, AWL importi strukturani tekshiradi, canonical manbani autentifikatsiya qilmaydi. Insho va AWL lokalda qoladi. Tafsilotlar: `STAGE107_RELEASE_NOTES_UZ.md`, `docs/STAGE107_AWL_IMPORT_GUIDE_UZ.md`, `docs/STAGE107_QA_REPORT_UZ.md`.

## Stage 105 — Writing Programmatic Guardrails
Stage 105 Task 1/2 word minima, connected text, list/note-form, Academic Task 1 overview/features, visual brief grounding, possible speculation va mechanical number listing bo‘yicha advisory checks beradi. Bu tekshiruvlar hech qachon avtomatik IELTS band deduction qilmaydi.

## Stage 104 — FSRS-6 Exam Study Plan
Stage 104 mavjud FSRS-6 scheduler’ni saqlaydi, review history’ni append-only qiladi, `Tanish` va `Qo‘llash` kartalarini alohida yuritadi hamda 90% fresh-profile retention va 84 kunlik exam-date rejasini qo‘shadi.

## Stage 103 — Pearson ACL Collocation Lab
Stage 103 Academic Collocation List importi va mashq tizimini qo‘shadi. To‘liq ACL ro‘yxati foydalanuvchining o‘z nusxasidan lokal import qilinadi; publisher ro‘yxati public ZIP’ga ko‘chirilmagan.



## Stage 102 — Mock Progress Timeline & Evidence Comparison
Stage 102 oxirgi 10 ta to‘liq Stage100 Full Mock’ni timeline’da ko‘rsatadi va baseline/target sessiyalarini skill-specific dalil bo‘yicha solishtiradi. Listening raw /40 faqat bir xil exact non-adaptive test form ID bo‘lsa taqqoslanadi; turli formalar `Not comparable`. Reading faqat javob qamrovi, Writing Task 1/2 faqat so‘z soni va reference minimumlari, Speaking esa learner self-rating sifatida ko‘rsatiladi. Kamida ikki mock’da takrorlangan jarayon signallari, shaxsiy qaydlar, kompakt JSON va UTF-8 CSV eksporti bor. Overall band yoki skill’lararo score yaratilmaydi; essay/audio ma’lumotlar bu modulga nusxalanmaydi. Tafsilotlar: `STAGE102_RELEASE_NOTES_UZ.md`, `docs/STAGE102_MOCK_PROGRESS_ARCHITECTURE_UZ.md`, `docs/STAGE102_MOCK_PROGRESS_QA_REPORT_UZ.md` va `docs/STAGE102_SCOPE_AND_LIMITS_UZ.md`.

## Stage 101 — Full Mock Diagnostic & 7-Day Action Plan
Stage 101 faqat Stage100’da 4/4 bo‘limi to‘liq yakunlangan sessiyalarni tahlil qiladi. Listening raw /40 va mavjud bo‘lsa faqat shu mock ichidagi part taqqoslanishi, Reading javob qamrovi, Writing Task 1/2 so‘z sonlari va reference minimumlari, Speaking esa o‘quvchining 4 mezonli self-rating’i alohida ko‘rsatiladi. Dalil, sabab, bajarilish holati va shaxsiy qaydga ega tahrirlanadigan 7 kunlik reja hamda JSON eksport mavjud. Overall IELTS band, skill’lararo o‘rtacha va avtomatik examiner bahosi yo‘q; essay/audio Stage101 store’ga ko‘chirilmaydi. Tafsilotlar: `STAGE101_RELEASE_NOTES_UZ.md`, `docs/STAGE101_MOCK_DIAGNOSTIC_ARCHITECTURE_UZ.md`, `docs/STAGE101_MOCK_DIAGNOSTIC_QA_REPORT_UZ.md`, `docs/STAGE101_SCOPE_AND_LIMITS_UZ.md`.

## Stage 100.1 — to‘liq Academic Full Mock (yakunlangan)
Stage100 yakuniy versiyasi 164 daqiqalik global timer, Listening → Reading → Writing → Speaking tartibi, pause/resume, auto-pause, timeout partial hisobot va har bir modulning aynan shu sessiyadan boshlangan yangi Finish/Submit dalilini qo‘shadi. Tafsilotlar: `STAGE100_RELEASE_NOTES_UZ.md`, `docs/STAGE100_FULL_MOCK_ARCHITECTURE_UZ.md`, `docs/STAGE100_SCOPE_AND_LIMITS_UZ.md`.

## Stage 100 — to‘liq Academic Full Mock
Stage 100.1 to‘rtta native skill engine’ni bitta tartibli sessiyaga ulaydi: 164 daqiqalik timed countdown yoki untimed practice, Listening → Reading → Writing → Speaking qat’iy ketma-ketligi, pause/resume, tab yashirilganda auto-pause, timeout’da `timed_out` partial report va launch’dan keyingi yangi submit dalili. Oldingi schema v1 sessiyalari untimed holatda saqlanadi. Listening raw /40, Reading answer coverage, Writing word count va Speaking learner self-ratings alohida ko‘rsatiladi — umumiy IELTS band uydirilmaydi. Tafsilotlar: `STAGE100_RELEASE_NOTES_UZ.md`, `docs/STAGE100_FULL_MOCK_ARCHITECTURE_UZ.md`, `docs/STAGE100_SCOPE_AND_LIMITS_UZ.md`.

## Stage 99 — Speaking Mock Engine

Stage 99 adds eight original three-part Speaking practice mocks: each has eight Part 1 questions, one Part 2 cue card with four prompts, and six Part 3 discussion questions (120 unique prompt elements total). The mock flow includes a one-minute Part 2 preparation period, an optional local recording for each part, playback/download/delete of saved clips, separate learner-entered transcripts, resume/history, JSON attempt export, and reflective review across the four IELTS Speaking criteria. The browser-native examiner voice selector reuses the Stage98 Female/Male device voice preferences where available; actual voice quality depends on installed OS/browser voices.

Speaking recordings are stored locally in the Stage99 IndexedDB database when a secure context and IndexedDB are available. The Stage95 full-device backup manager is upgraded to schema v3 and includes Main, Advanced Studio, Stage84 Speaking and Stage99 Speaking audio stores. Schema v1/v2 imports preserve Stage99 recordings already on the current device. The criteria ratings are learner reflections, not an official IELTS band prediction; there is no automatic speech recognition, pronunciation engine or AI examiner. See `STAGE99_RELEASE_NOTES_UZ.md` and `docs/STAGE99_SPEAKING_MOCK_ARCHITECTURE_UZ.md`, `docs/STAGE99_SPEAKING_MOCK_QA_REPORT_UZ.md` and `docs/STAGE99_SCOPE_AND_LIMITS_UZ.md`.

## Stage 98 — Listening Mock + dual voice engine

Stage 98 adds 10 complete 40-question Listening mock tests (4 sections, 8 source tracks per test), with one-play section playback, a 30-minute timer, question navigation, flags, raw-score review and adaptive 40-question tests drawn from the 84-day Listening bank. Female and male speaker roles can use two separately selected English voices installed on the learner’s device through browser-native speech synthesis; preview and assign the roles manually because voice metadata does not reliably identify gender. When two distinct native voices are unavailable, the 84 bundled dual-profile MP3 tracks remain the fallback; each track is cached for offline replay after its first successful fetch. The native voice naturalness depends on each device/OS/browser. The bundled eSpeak tracks are synthetic and can sound robotic; they are not human/neural or official IELTS recordings.

All 84 original audio tracks and 420 source questions are retained. The Stage98 curated library uses 80 tracks for 10 non-overlapping sets (400 questions); the other 4 days remain available in adaptive mode. This practice shell preserves the authored four-option question format and shows raw results only, not an official IELTS band score. See `STAGE98_RELEASE_NOTES_UZ.md`, `docs/STAGE98_LISTENING_MOCK_ARCHITECTURE_UZ.md`, `docs/STAGE98_LISTENING_MOCK_QA_REPORT_UZ.md` and `docs/STAGE98_SCOPE_AND_LIMITS_UZ.md`.

**Reliz:** `112.0.0-final-goat-stage112-source-audio`  
**Compatibility contract:** `92.0.0-final-goat`  
**GitHub repository slug:** `final-goat`  
**GitHub Pages base path:** `/final-goat/`  
**O‘quv yo‘li:** 84 kun · 12 hafta · Reading, Listening, Speaking va Writing

Final GOAT Stage112 — Stage111 bazasidagi source-audio integratsiyasi. U Kaplan Premier, Collins Practice Tests 2 va IELTS Trainer 2 audio inventarini kitob/test/section metama’lumotlari bilan bog‘laydi; learner-owned audio fayllarini mavjud Stage60 IndexedDB omboriga lokal import qiladi. Collins 2 Speaking Test 1–4 uchun qo‘shimcha verified PDF sahifa lokatorlari ham qo‘shilgan. Avvalgi 84 kunlik curriculum va core progress tizimi saqlangan; Stage92 compatibility contract ataylab o‘zgartirilmagan.

## Asosiy funksiyalar

- **Reading:** 61 ta Articles for IELTS va 23 ta National Geographic sessiyasi 84 kunlik reja bilan bog‘langan. Publisher PDF’lari public ZIP’ga qo‘shilmagan; o‘quvchi o‘z qurilmasidagi nusxani ochadi.
- **Listening:** 84 kunlik qo‘shimcha mashq, 420 ta savol va transcript bilan bog‘langan 84 ta synthetic MP3. Bundan alohida 3 ta user-owned arxiv orqali 16 ta Academic test (64 section audio) uchun source locator va lokal import mavjud; 12 haftalik checkpoint xaritasi 12 ta noyob testni aylantiradi, 84 ta rasmiy full test emas. Har bir MP3’da erkak va ayol British English synthetic voice profillari bor; Host/Guest rollari kunlar bo‘yicha almashadi. Bular rasmiy IELTS audio emas.
- **Speaking:** 17 ta user-owned PDF manba lokatori (Collins Practice Tests 2 Speaking Test 1–4 ham kiradi), recording, transcript review, to‘rtta mezon bo‘yicha self-review va audio’ni qurilmada lokal saqlash.
- **Writing:** Task 1 va Task 2 alohida workflow, rasmiy Academic Writing vaqt/so‘z cheklovlari, dalilga asoslangan formative review va qo‘lda AI prompt yuborish.
- **Vocabulary Master:** mavjud 19,000 yozuvli canonical index o‘zgarmagan; uning ustida 9,000 unique ID’lik saralangan indeks, 84 kunlik core, Wordbook va FSRS review ishlaydi.
- **FSRS-6:** 21 ta default weight va 90% default desired retention bilan lokal takrorlash.
- **Learning Loop:** yagona ErrorLab, shaffof Adaptive Route va dalilga asoslangan Practice Arena.
- **Production hardening:** release kontrakti, majburiy/ixtiyoriy precache, offline navigation fallback, MP3 Range response va PWA diagnostikasi.

## GitHub’ga joylash

1. GitHub’da repository slug’ini aynan **`final-goat`** qilib yarating.
2. ZIP’ni ochib, ichidagi fayl va papkalarni repository rootiga to‘g‘ridan-to‘g‘ri joylang. Qo‘shimcha `project/` yoki boshqa ichki papka yaratmang.
3. Repository **Settings → Pages** bo‘limida publishing source sifatida **GitHub Actions**’ni tanlang.
4. `main` yoki `master` branch’ga push qiling. CI workflow barcha acceptance testlarini ishga tushiradi; deploy workflow faqat CI muvaffaqiyatli bo‘lgan aynan shu commit’ni GitHub Pages’ga chiqaradi.
5. Deploy tugagach `/final-goat/` yo‘lida `release-check.html` sahifasini ochib browser preflight’ni bajaring.

Kutiladigan URL shakli: `https://<GITHUB_USERNAME>.github.io/final-goat/` (custom domain o‘rnatilmagan bo‘lsa).

## GitHub Actions fayllari

- `.github/workflows/ci.yml` — push, pull request va qo‘lda ishga tushiriladigan to‘liq CI; `contents: read` bilan cheklangan.
- `.github/workflows/deploy.yml` — CI muvaffaqiyatli tugagach, aynan tekshirilgan commit’ni `github-pages` environment’iga deploy qiladi.

Workflow Node.js `26.13.1`, Python `3.13`, Playwright `1.65.2` va quyidagi aniq action tag’laridan foydalanadi: `actions/checkout@v7.0.1`, `actions/setup-node@v7.1.0`, `actions/setup-python@v7.1.0`, `actions/configure-pages@v6.0.0`, `actions/upload-pages-artifact@v5.0.0`, `actions/deploy-pages@v5.0.1`. CI testlardan oldin va deploy tree tayyorlashdan oldin SHA-256 yaxlitligini tekshiradi.

## Tekshiruv natijasi

Stage112 audio inventari: Trainer 2 Telegram Archive — 34, Collins Practice Tests 2 RAR — 32, Kaplan Premier Audio.rar — 39; jami **105/105 arxiv a’zosi nomi/hajmi** inventar bilan mos. Bu audio mazmuni tinglab tasdiqlandi degani emas.


Barcha testlarni bir buyruq bilan bajarish:

```bash
python3 tests/run_final_goat_ci.py
```

Final GOAT tarixiy regression: **90/90 command group PASS**; 1–90 oralig‘idagi har bir guruh aynan bir marta qayd etilgan, failed guruh yo‘q. Stage116 maxsus sinovlari: storage fallback **25/25**, Service Worker worker-pool **8/8**, static/dependency/accessibility **20/20**, isolated Chromium **10/10**; Final GOAT Service Worker simulation **17/17**, release-check **12/12**, production preflight **52/52**, local HTTP smoke **191/191**. Stage115 Vocabulary Intelligence **13/13 unit, 17/17 static, 8/8 browser**; Stage114 source-reading **61/61**. Stage113 local-PDF Chromium acceptance **5 PASS, 3 SKIP** — aniq sahifani ochish uchun kerakli shaxsiy PDF fixture’lar ushbu ish muhitida yo‘q edi; SKIP’lar PASS sifatida hisoblanmagan. Full app Chromium boot sandbox tomonidan `ERR_BLOCKED_BY_ADMINISTRATOR` bilan to‘silgan. Node 26-only FSRS v6 conformance, Android real qurilma/PWA offline, live GitHub Actions va live Pages deployment hali **NOT RUN**. 90 guruhli historical CI bu yakuniy qurilma va deploy tekshiruvlarining o‘rnini bosmaydi.

## Ochiq qolgan real-qurilma sinovlari

- 84 ta Listening MP3 offline eSpeak synthetic voice bilan yaratilgan. Har birida erkak va ayol British English profillari mavjud, lekin ovozlar robotik/kompyuterda sintez qilingan; inson yoki neural voice emas va rasmiy IELTS audio hisoblanmaydi.
- Audio treklar birinchi muvaffaqiyatli online tinglashdan keyin cache qilinadi. Offline tinglash kerak bo‘lsa, kerakli treklarni oldindan online ochib chiqing.
- Publisher PDF va sahifa skanlari public ZIP ichida yo‘q. PDF preview o‘quvchining o‘z qurilmasidan tanlangan fayl bilan ishlaydi.
- Writing AI feedback — manual copy/paste ko‘prigi; rasmiy examiner yoki avtomatik cloud scoring emas.
- Android PWA install va haqiqiy qurilmadagi offline cold-start hozircha NOT RUN. GitHub Actions va public GitHub Pages deploy repository yuklangandan keyin alohida dalil bilan tasdiqlanadi. Mikrofon/ASR permission qurilma va owner konfiguratsiyasiga bog‘liq.

Batafsil tekshiruvlar va ochiq acceptance gate’lari: `STAGE111_QA_REPORT_UZ.md` hamda `FINAL_GOAT_PRODUCTION_CHECKLIST_UZ.md`.

## SHA-256 yaxlitlik tekshiruvi

Repository rootida:

```bash
sha256sum -c SHA256SUMS.txt
```

`SHA256SUMS.txt` o‘zidan tashqari repository fayllarini ro‘yxatga oladigan yagona canonical manifest (joriy infrastructure extension: Stage121; learner-facing app identity: Stage116). `SHA256SUMS_STAGE103.txt` — eski Stage103 audit manifesti; yangi release uchun ishlatmang. ZIP arxivining alohida checksum fayli ham beriladi.

## GitHub Actions workflow kodlari

To‘liq `ci.yml` va `deploy.yml` namunasi hamda o‘rnatish bosqichlari: [FINAL_GOAT_GITHUB_ACTIONS_CODE_UZ.md](FINAL_GOAT_GITHUB_ACTIONS_CODE_UZ.md). Workflow manbalari `.github/workflows/ci.yml` va `.github/workflows/deploy.yml` ichida mavjud.

## Stage 95 · IndexedDB Migration & Storage Safety

Stage 95 learner progress, Advanced Studio drafts/SRS, Stage 58 fallback state and Error Log data uchun IndexedDB-first storage adapterini qo‘shadi. Legacy progress keylari faqat IDB read-back tekshiruvidan keyin localStorage’dan olib tashlanadi. Yozuv xatosida compatibility shadow saqlanib, diagnostics `degraded` holatini ko‘rsatadi. `StorageManager.persist()` so‘raladi, quota estimate ko‘rsatiladi, lekin browser grant hech qachon mutlaq saqlanish kafolati deb talqin qilinmaydi.

Stage 95 dastlab backup schema v2 bilan Main, Advanced Studio va Stage84 Speaking audio omborlarini qamrab olgan. Stage 99 da bu mexanizm schema v3 ga kengaydi: Main, Advanced Studio, Stage84 Speaking va Stage99 Speaking audio omborlari birga saqlanadi. Schema v1/v2 backup importida joriy qurilmadagi Stage99 audio yozuvlari saqlanib qoladi; schema v3 ularni ham tiklaydi. Tafsilotlar: `docs/STAGE95_STORAGE_ARCHITECTURE_UZ.md`, `docs/STAGE95_MIGRATION_POLICY_UZ.md` va `docs/STAGE95_BACKUP_FORMAT_V2_UZ.md`.


## Stage 96 — Lazy Loading

The 84-day curriculum is stored in `data/days/day-01.json` through `day-84.json`; the bootstrap `data/app-data.json` retains only the lightweight index and descriptors. `data/patterns.json` (864 Patterns) is loaded on demand. The Stage96 loader verifies the manifest/shard integrity and prefetches one next-day shard only while idle. Existing Reading articles, article vocabulary, 84 MP3 tracks, 19K vocabulary index and Stage95 storage remain protected. See `STAGE96_RELEASE_NOTES_UZ.md` and `docs/STAGE96_QA_REPORT_UZ.md`.

Stage96 is complete: the 84-day curriculum and Patterns use verified lazy loading, and Reading/Listening/Writing/Speaking plus the independent Vocabulary layer are route-loaded ES modules. The compatibility core is 20.32% smaller; five modules are cached only after their feature is first opened, then available offline. See `STAGE96_RELEASE_NOTES_UZ.md` and `docs/STAGE96_MODULE_ARCHITECTURE_UZ.md`.


## Stage 97 — IELTS on Computer practice interface

Stage 97 introduced a separate Computer Mode launcher inside the existing Mock Exam page; the original mini-checkpoint and all prior Studios remain available. Stage 98 subsequently added the independent Listening Mock Lab. Reading practice uses a desktop split pane (passage and questions), three learner-provided passages, 40 answer slots, an answered/unanswered/flagged navigator, selectable text highlighting, passage notes, text-size controls and a 60-minute timer with 20-minute passage reminders. Mobile layouts switch between Passage and Questions panes.

Writing practice provides separate Academic Task 1 and Task 2 prompts/drafts, a live word counter (150/250-word reference minimums), 20/40/60-minute timer presets and a local Task 1 image preview. The writing textarea disables browser spellcheck/autocorrection; native copy, paste and undo shortcuts are left untouched. Optional synthetic keyboard ambience is OFF by default. Progress is stored through the Stage95 core storage adapter under `stage97Computer`; learner content can be exported as JSON.

This is an interface simulator, not an official IELTS exam client or examiner score. The public package does not bundle publisher question papers, prompts, screenshots or audio. Learners enter content from sources they are permitted to use. Browser smoke testing was performed locally; Android physical-device installation and live GitHub Pages acceptance remain separate release checks. See `STAGE97_RELEASE_NOTES_UZ.md`, `docs/STAGE97_COMPUTER_MODE_ARCHITECTURE_UZ.md`, `docs/STAGE97_COMPUTER_MODE_QA_REPORT_UZ.md` and `docs/STAGE97_SCOPE_AND_LIMITS_UZ.md`.


## Stage 106 production activation

The Stage 106 Worker code and owner deployment checklist are included, but live Cloudflare/OpenAI activation is not performed by this repository build. Follow `docs/STAGE106_FINAL_HANDOFF_UZ.md`; do not commit API keys or learner essays.


## Stage 110 — Weekly Mentor Review Export

Stage110 haftalik mentor paketini browser-local timezone bo‘yicha Dushanba–Yakshanba kalendar haftasidan tuzadi: aynan ikki xil Stage86 Writing draft va bitta Stage99 Speaking audio. Writing baholari faqat aniq `draftId` bilan bog‘lanadi; Speaking audio esa transcript va mos Stage109 tahlili (`attemptId + part + clipId`) bo‘lsagina eksport qilinadi. Teacher comment Stage110 alohida lokal namespace’da saqlanadi. PDF native browser Print → Save as PDF orqali, JSON audio binary’siz, ZIP esa JSON + print-ready HTML + tanlangan audio bilan yaratiladi. Hech qanday avtomatik upload yo‘q. Batafsil: `STAGE110_RELEASE_NOTES_UZ.md`, `docs/STAGE110_QA_REPORT_UZ.md`, `docs/STAGE110_USER_GUIDE_UZ.md`.
