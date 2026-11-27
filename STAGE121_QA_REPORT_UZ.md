# Stage121 — Final GOAT yakuniy audit va release acceptance hisoboti

## 1. Qamrov va chiqarish qarori

Stage121 — Stage120 ilovasiga yangi IELTS funksiyasi qo‘shish emas, balki butun `final-goat` repository’sining CI, acceptance testlari, source-integrity va GitHub Pages release jarayonini qattiqlashtirish bosqichi. Ilovaning amaldagi runtime identifikatori `120.0.0` bo‘lib qoldi; GitHub Pages’da ishlatiladigan HTML app identifikatori `116.0.0-platform-optimization`, Service Worker identifikatori `120.0.0-lazy-mock-and-selective-recall`.

**Natija: lokal source va Pages release-check’lari o‘tdi. GitHub hosted CI, Node26 FSRS conformance, Stage111 to‘liq real browser acceptance, Cloudflare Smart Fix deployment va Android qurilma sinovi esa hali tashqi muhitda bajarilishi kerak. Shu sabab ushbu ZIP — kuchli tekshirilgan release candidate; public production deploy bo‘ldi deb da’vo qilinmaydi.**

## 2. Aniqlangan xatolar va tuzatishlar

1. **Stage100/101/102 browser testlari source `docs/` fayllarini o‘zgartirardi.** JSON/CSV eksport endi test uchun vaqtinchalik katalogga yoziladi. Fixture va hujjat eksportlari CI ishga tushishi bilan tasodifan o‘zgarmaydi.
2. **Stage120 dead-code audit QA hujjatlarini runtime reference sifatida hisobga olardi.** Audit `docs/` evidence va test natijalarini runtime reference scan’dan chiqaradi. 47 ta tarixiy stage fayli tekshirildi; 47/47 referensli, tasdiqlangan orphan yo‘q. Xavfsiz isbot bo‘lmagani uchun fayllar o‘chirilmadi.
3. **Tarixiy preflight’larda eski runtime kontraktlari qolgan edi.** Stage76 Service Worker identity Stage120’ga, Stage87/88 va 89/90 preflight’lari vocabulary shard/selective loader’ga, Stage99 preflight esa lazy boot wiring’ga moslandi. Asosiy funksiyani olib tashlamasdan tekshiruv sharti yangilandi.
4. **Stage111 acceptance testida release identifikatorlari aralashib ketgan edi.** Test endi HTML app uchun `116.0.0-platform-optimization`, Service Worker uchun `120.0.0-lazy-mock-and-selective-recall` qiymatini alohida tekshiradi. Browser ishga tushishi esa joriy sandbox administrator blokiga urildi; bu qism PASS deb ko‘rsatilmaydi.
5. **Stage104 browser fixture production boot dependency tartibini takrorlamasdi.** Learning-intelligence contract fixture’da ham oldindan init qilinadi; noaniq `.s90-stats` selector aniq panelga bog‘landi.
6. **Release workflow uchun mustaqil Stage121 gate yo‘q edi.** `tests/run_stage121_release_gate.py`, `npm run test:stage121` va CI’dagi alohida Stage121 qadam qo‘shildi.
7. **Node engine talabi qat’iy o‘rnatilmagan edi.** `.npmrc` ichiga `engine-strict=true` qo‘shildi; `package.json` dagi Node `>=24.0.0` sharti saqlandi.

## 3. Tekshiruv natijalari

| Tekshiruv | Natija |
|---|---:|
| Tarixiy Final GOAT CI guruhlari 1–90 | **90/90 PASS** |
| Stage103 ACL: browser / static | **17/17**, **15/15 PASS** |
| Stage104: unit / static / browser | **12/12**, **26/26**, **11/11 PASS** |
| Stage105: unit / static / browser | **17/17**, **25/25**, **12/12 PASS** |
| Stage106: client / static / browser | **12/12**, **40/40**, **19/19 PASS**; Worker suite PASS |
| Stage107: unit / static / browser / handoff | **26/26**, **28/28**, **15/15**, **7/7 PASS** |
| Stage108: unit / static / browser | **6/6**, **22/22**, **18/18 PASS** |
| Stage109: unit / Worker / static / browser | **16/16**, **16/16**, **26/26**, **12/12 PASS** |
| Stage110: unit / static / browser | **18/18**, **20/20**, **21/21 PASS** |
| Stage111 static acceptance | **13/13 PASS** |
| Stage111 haqiqiy IndexedDB + Service Worker browser acceptance | **BLOCKED** — `ERR_BLOCKED_BY_ADMINISTRATOR` localhost sahifasini yuklashga yo‘l qo‘ymadi |
| Stage112: static / source-audio / browser | **17/17**, **14/14**, **7/7 PASS** |
| Stage113: Writing / static / browser | **19/19**, **24/24**, **5 PASS / 3 SKIP** |
| Stage114 source-reading va unga bog‘liq unit/integratsiya testlari | **PASS** |
| Stage115: static / Chromium interaction | **17/17**, **8/8 PASS** |
| Stage116: storage / SW / static / browser | **25/25**, **8/8**, **20/20**, **10/10 PASS** |
| Stage117: static / Pages HTTP / symlink security | **36/36**, **25/25**, **1/1 PASS** |
| Stage118: shard / learning contract / vocabulary master / static | **7/7**, **9/9**, **16/16**, **28/28 PASS** |
| Stage119 integratsiya | **PASS**; static QA **30/30 PASS** |
| Stage120: Stage100–102 browser | **19/19**, **11/11**, **15/15 PASS** |
| Stage120: Mock Studio / vocabNote / Recall / FSRS policy | **9/9**, **6/6**, **9/9**, **6/6 PASS** |
| Stage120 static QA / dead-code audit | **30/30 PASS** / **47/47 referenced, 0 candidate orphan** |
| Final GOAT release-check / preflight | **14/14**, **55/55 PASS** |
| Stage121 repository and workflow gate | **26/26 PASS** |
| JavaScript source syntax | **183/183 PASS** |
| Python compileall / GitHub Actions YAML | **PASS / 2 files parse** |

**Stage113 SKIP izohi:** uchta exact PDF page-flow tekshiruviga tegishli publisher/reference PDF fixture’lari lokal muhitda mavjud emas. Ular test failure emas, fixture yo‘qligi sabab SKIP; manba PDF’lar ommaviy ZIP’ga noqonuniy yoki keraksiz ko‘chirilmagan.

## 4. Source integrity va Pages artifact

- `SHA256SUMS.txt` **1,158 ta** barqaror source/config/document faylini qamrab oladi.
- Manifestdan faqat o‘zini o‘zi xeshlash muammosini keltiradigan `docs/STAGE117_STATIC_QA.json` va `docs/STAGE117_PAGES_SMOKE.json` acceptance report’lari istisno qilingan; manifestning o‘zi ham tabiiy ravishda o‘z ro‘yxatiga kiritilmaydi.
- Pages builder **401 fayl / 99,399,683 bayt** chiqardi.
- Service Worker offline shell **162/162** asset bilan qoplangan.
- Pages local HTTP smoke **25/25 PASS**.
- Nested symlink orqali tashqi faylni public artifact’ga olib kirish urinishini builder rad etdi: **1/1 PASS**.
- Legacy monolithic `data/vocabulary-index.json` Pages artifact’ga kiritilmaydi; vocabulary shard/selected-record yo‘li ishlatiladi.

## 5. Ochiq cheklovlar — yashirilmagan

1. **Node/npm lokal muhiti:** lokal Node `22.16.0`; loyiha `>=24.0.0` talab qiladi, CI esa `26.13.1` pin qiladi. `ts-fsrs@6.0.1` paketi bu konteynerda o‘rnatilmagan; `tests/run_stage104_ts_fsrs_v6.mjs` lokal ishga tushganda `ERR_MODULE_NOT_FOUND` berdi.
2. **npm registry / lockfile:** `registry.npmjs.org` DNS `EAI_AGAIN` bo‘lgani sabab lockfile’ni haqiqiy registry integrity hash’lari bilan yaratib tekshirishning imkoni bo‘lmadi. `package-lock.json` ataylab uydirib yozilmadi. Exact `ts-fsrs@6.0.1` pin va `@open-spaced-repetition/srs-kit@1.0.1` override bor; CI `npm ls` bilan paket daraxtini tekshiradi, lekin lockfile-frozen dependency tree deb da’vo qilinmaydi.
3. **Stage111 browser acceptance:** localhost Chromium navigatsiyasi sandbox siyosati bilan bloklandi. Test kodi app va Service Worker identifikatorlariga moslandi, lekin bu real browser sinovining o‘rnini bosmaydi.
4. **Stage113 PDF fixture:** 3 ta exact source-page tekshiruvi SKIP bo‘ldi; tegishli PDF’lar lokal test fixture sifatida berilmagan.
5. **GitHub:** hosted Actions workflow hali foydalanuvchi repository’sida ishga tushirilmagan; remote CI natijasi yo‘q. GitHub Pages deployment ham amalga oshirilmagan.
6. **Cloudflare Smart Fix:** Worker deploy, endpoint, OpenAI API key, Turnstile secret/site key va CORS owner konfiguratsiyasi yo‘q. Smart Fix server endpoint live deb ko‘rsatilmaydi.
7. **Android:** real Android qurilmada install, offline cold start, audio, backup/restore va update acceptance bajarilmagan.

## 6. Release qarori

Source darajasidagi regression, statik tekshiruvlar, Pages artifact qurilishi, HTTP smoke, workflow sintaksisi va SHA integrity lokal muhitda muvaffaqiyatli. Lekin 2–7-bandlardagi tashqi/cheklangan testlar sabab **public production release tasdiqlanmagan**. ZIP’ni GitHub repository root’iga yuklab, avval `Final GOAT · Pull Request CI` workflow natijasini ko‘rish kerak. U to‘liq PASS bo‘lgandan keyingina main/master push deploy workflow’ni ishga tushiradi.
