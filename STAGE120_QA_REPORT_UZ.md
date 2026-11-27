# STAGE120 — Final Architecture & Learner-Flow QA hisoboti

## Qamrov

Stage120 Stage119 hisobotida ochiq qolgan ishlarni yopish uchun bajarildi: `legacy-core.js` ichidagi mustaqil Mock Studio blokini ajratish, eski recall-game uchun 19K lug‘atni to‘liq yuklash yo‘lini olib tashlash, `vocabNote` runtime xatosini tuzatish, tarixiy mock modullarining haqiqiy `init()` kontraktini browser acceptance’da tekshirish, CI/release identifikatorlarini birlashtirish va barcha qolgan tarixiy stage fayllari uchun konservativ dead-code auditi.

## Haqiqiy kod o‘zgarishlari

1. **Stage31 Mock Studio core’dan ajratildi.** Yangi `assets/js/compat/stage120-mock-studio.js` — 88,017 bayt; u faqat `Mock` route ochilganda yuklanadi, initializer idempotent, Service Worker uni runtime’da keshlaydi va eager shell’ga kiritmaydi.
2. **Compatibility core qisqardi.** `legacy-core.js` hozir 460,549 bayt. Stage119 bazasi 542,271 bayt bo‘lgan; farq 81,722 bayt (15.07%). Bu muhim qisqarish, lekin core hali ham monolit IIFE — uni to‘liq modul arxitekturasi deb da’vo qilmaymiz.
3. **Vocabulary Recall selektiv ishlaydi.** Oddiy qidiruv sahifa natijalari uchun metadata + kerakli to‘liq yozuvlarni oladi. Recall-game uchun 19,000 to‘liq yozuvni xotiraga ko‘tarmasdan, tekshirilgan 5 ta tanlangan yozuv yuklanadi. `WORDS` va `S56_FULL_VOCABULARY_LOADED` flaglari pool tomonidan almashtirilmaydi. Eski to‘liq yuklash API’si faqat backward-compatibility uchun ochiq qoladi; avtomatik game yo‘li undan foydalanmaydi.
4. **`vocabNote` boshlang‘ich resolveri qo‘shildi.** Eski core’da `const p35OldVocabNote=vocabNote` wrapper’i mavjud edi, lekin boshlang‘ich funksiya aniqlanmagan edi. Kanonik resolver original lug‘at yozuvi va foydalanuvchi tekshirgan lokal override’ni xavfsiz birlashtiradi; noma’lum so‘z uchun minimal note qaytaradi.
5. **FSRS adaptiv yuklamasi integratsiya qilindi.** Due review kartalari limitlanmaydi. Yangi so‘zlar tarixi yetarli bo‘lmaganda 8/kun konservativ default; yuqori yuklama/backlog’da kamayadi; barqaror tarixda 15 gacha, 20 gacha oshirish esa alohida opt-in talab qiladi. `Good/Easy` javoblar recall-confidence proksisi, IELTS bilim darajasining mustaqil o‘lchovi emas.
6. **Dead-code auditi.** 47 ta `stage*.js` faylining 47 tasida runtime manbalarida literal reference topildi; 0 ta orphan nomzod aniqlandi. Hech bir stage fayli o‘chirilmadi. Bu scan butun faylga reference bor-yo‘qligini tekshiradi; referenced fayl ichidagi har bir funksiya ishlatilishini isbotlamaydi.
7. **Release/CI.** Package versiyasi `120.0.0`; Service Worker shell/cache Stage120. O‘quvchi ilovasining Stage116 identifikatori va Stage92 compatibility contract ataylab saqlandi. CI Node 26 bilan FSRS v6 conformance testini va Stage117–120 acceptance’ni bajarishi uchun sozlandi.

## Tekshiruv natijalari

### Stage120 focused acceptance

| Suite | Natija |
|---|---:|
| Stage100 browser conductor | 19/19 PASS |
| Stage101 browser diagnostic | 11/11 PASS |
| Stage102 browser timeline | 15/15 PASS |
| Stage120 Mock Studio lazy module | 9/9 PASS |
| Stage120 canonical `vocabNote` | 6/6 PASS |
| Stage120 Vocabulary Recall selective pool | 9/9 PASS |
| Stage120 FSRS/new-word policy | 6/6 PASS |
| Stage120 static QA | 30/30 PASS |
| Stage117 CI/CD static acceptance | 36/36 PASS |
| Pages artifact build | 401 fayl / 99,399,518 bayt; shell 162/162 |
| Pages HTTP smoke + symlink guard | 25/25 + 1/1 PASS |
| Final GOAT release check | 14/14 PASS |
| Final GOAT preflight | 55/55 PASS |

### Avvalgi stage regressiyalari

- Stage96 skill-module bridge: 12/12 PASS.
- Stage97/98/100/101/102 static QA: 23/23, 27/27, 29/29, 27/27, 27/27 PASS.
- Stage103 ACL: unit/browser/static 15/15, 17/17, 15/15 PASS.
- Stage105 guardrails: unit/browser/static suite PASS; browser 12/12.
- Stage106 Worker/client/static/browser suites: PASS; browser 19/19.
- Stage107 revision/browser/static: 15/15 browser va 28/28 static PASS.
- Stage108 Speaking browser 18/18 PASS; Stage109 Worker/intelligence/browser 16/16, 16/16, 12/12 PASS.
- Stage110 mentor/report browser 21/21 PASS.
- Stage112 source-audio browser/static 7/7 va 17/17 PASS.
- Stage113 writing calibration 19/19 va static 24/24 PASS; uchta aniq publisher PDF lokator sinovi local PDF fixture’lari yo‘qligi sabab SKIP.
- Stage114 source-reading integrity 61/61 PASS.
- Stage115 vocabulary/static/browser PASS; Stage116 storage/SW/static/browser 25/25, 8/8, 20/20 PASS.
- Stage118 shard/learning/static: 7/7, 9/9, 28/28 PASS.
- Stage119 vocabulary/compat/PWA/registry/feature/adaptive/Smart Fix: 5/5, 6/6, 5/5, 3/3, 7/7, 5/5, 5/5; Stage88 16/16; Stage119 static 30/30 PASS.

## Source checksum siyosati

`SHA256SUMS.txt` 1,154 ta barqaror source/config/document faylini qamrab oladi. Faqat acceptance runner har safar qayta yaratadigan `docs/STAGE117_STATIC_QA.json` va `docs/STAGE117_PAGES_SMOKE.json` chiqarilgan; ularni hash qilish self-referential manifest hosil qilardi. Stage117 static gate bu ikkita istisnoni aniq nom bilan nazorat qiladi, qolgan barcha barqaror fayllar checksum bilan qoplanadi.

## Ochiq va tashqi tekshiruv talab qiladigan holatlar

1. **Smart Fix live deploy qilinmagan.** Cloudflare Worker kodi va unit testlari mavjud, lekin `OPENAI_API_KEY`, `TURNSTILE_SECRET`, `ALLOWED_ORIGINS`, `TURNSTILE_HOSTNAMES`, Worker deployment va front-end `endpoint_url`/Turnstile public site key hisob egasi tomonidan sozlanishi kerak. Konfiguratsiya bo‘shligicha qoldi; demo/live deb noto‘g‘ri ko‘rsatilmaydi.
2. **FSRS v6 rasmiy kutubxona conformance testi lokalda bajarilmadi.** Ishchi muhit Node 22.16.0; loyiha Node >=24 talab qiladi va `ts-fsrs@6.0.1` yo‘q edi. `npm install` tarmoq timeout bo‘ldi. GitHub Actions Node 26.13.1’da dependency o‘rnatib `tests/run_stage104_ts_fsrs_v6.mjs`ni ishga tushiradi. Lokal integratsiya testlari o‘tdi, rasmiy kutubxona conformance esa CI natijasini kutadi.
3. **Persistent-browser/real Android acceptance lokalda tasdiqlanmadi.** To‘g‘ridan-to‘g‘ri `http://127.0.0.1` navigatsiyasi `ERR_BLOCKED_BY_ADMINISTRATOR`; fixture-based browser acceptance’lar o‘tdi. Haqiqiy Android qurilmasi va public Pages deployment’ni ushbu ish muhiti o‘rniga tekshira olmaymiz.
4. **Dead code fayl darajasida yopilmadi, chunki 47/47 fayl reference qilingan.** Literal scan dynamic string, CSS class, runtime lookup va ichki function-level reachability’ni to‘liq isbotlamaydi. Shuning uchun o‘chirish qilmadik.
5. **`legacy-core.js` hali 460 KB.** 86 KB atrofidagi mustaqil Mock Studio chiqarildi, qolgan closure-coupled core esa to‘liq bo‘linmagan. Bu Stage120’dan keyingi eng katta ichki texnik qarz.

## Xulosa

Stage120’da test bilan tasdiqlangan kod o‘zgarishlari va browser fixture regressiyalari bajarildi. Biroq Cloudflare live endpoint, Node26 FSRS v6 conformance, public GitHub Pages deployment va real Android acceptance tashqi muhitda bajarilishi kerak. Ushbu cheklovlar yopilmaguncha platformani yakuniy 9/10 yoki live-ready deb baholash asosli emas.
