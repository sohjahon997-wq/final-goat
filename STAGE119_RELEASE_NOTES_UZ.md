# Stage119 — Release Notes (Uzbek)

**Paket:** `finally-goat-stage119.zip`  
**Package:** `119.0.0`  
**Ilova identifikatori:** Stage116 saqlandi  
**Infratuzilma extension:** `119.0.0-demand-loaded-vocabulary-and-mock-modules`

## Asosiy bajarilgan ishlar

### 1. Vocabulary yuklanishi

- 19 000 ta asl lug‘at yozuvi 19 ta integrity-checked shard sifatida saqlandi.
- Qidiruv uchun ixcham metadata indeks ishlatiladi; foydalanuvchiga ko‘rsatiladigan joriy sahifa uchun odatda 24 ta to‘liq yozuv olinadi.
- `loadSearchIndex()`, `searchRecords()` va `loadIds()` API’lari tashqi consumer’lar uchun eksport qilindi.
- Stage88 Vocabulary Master to‘liq `loadAll()` yo‘lidan chiqdi.
- Eski Vocabulary Lab odatiy qidiruvda metadata + selektiv yozuvlardan foydalanadi.
- To‘liq 19K dataset faqat eski recall-game’ning aniq yoqilgan holatida qolgan.
- Har bir shard hash/byte-length tekshiruvi va parallel yuklash limiti bilan saqlangan.

### 2. Registry va lazy loading

- Registry’dagi dependency failure / retry race tuzatildi.
- Parallel bir xil modul so‘rovlari bitta yuklash va bitta initializer bilan birlashtiriladi.
- Stage97/98/100/101/102 JS va CSS `index.html` dan eager yuklash sifatida chiqarildi.
- Mock Exam ochilganda modullar dependency tartibida yuklanadi; xato bo‘lsa foydalanuvchi qayta urina oladi.
- Service Worker mock JS/CSS’ni faqat talab bo‘yicha cache qiladi.
- PWA diagnostika va offline-audio yordamchi kodi ham `legacy-core.js` ichidan alohida adapterga chiqarildi.

### 3. Adaptiv FSRS

- Eski FSRS scheduler va mavjud progress sxemasi saqlanadi.
- Yangi so‘zlar uchun learner-local adaptiv limit ishlaydi.
- Tarix bo‘lmasa default 8 ta yangi so‘z; yuklama/backlog ko‘tarilsa limit kamayadi.
- Due review’lar cheklanmaydi va o‘chirilmaydi.
- 20 ta yangi so‘z limiti faqat barqaror tarix, past self-reported load va o‘quvchining alohida roziligi bilan yoqiladi.
- `Good/Easy` ko‘rsatkichi mustaqil test aniqligi emas, o‘quvchi bildirgan recall-confidence proksisi sifatida ko‘rsatiladi.

### 4. Writing Smart Fix

- Cloudflare Worker uchun `/api/smart-fix` route va Writing UI harakati qo‘shildi.
- Real task, exact prompt, draft, consent va Turnstile token talab qilinadi.
- Javob faqat asl draftdan olingan aniq quote-span va server hisoblagan offsetlar bilan qabul qilinadi.
- To‘rtta IELTS Writing mezoni, ruxsat etilgan manba, meaning-preservation va human-review cheklovlari tekshiriladi.
- Official descriptor manbasi allowlist qilingan; kitob matni berilmagan holatda undan foydalandim deb da’vo qilinmaydi.
- Live endpoint konfiguratsiyasi bo‘sh qoldirilgan: Worker deploy, API secret, Turnstile, rate-limit binding va endpoint URL owner tomonidan sozlanishi kerak.

### 5. Release va PWA

- Service Worker shell 162/162 asset bilan tekshirildi.
- GitHub Pages build eski 9.18 MiB monolit vocabulary indeksini ommaga chiqarmaydi.
- Pages artefakt 400 fayl, 99,389,131 bayt.
- Local Pages HTTP smoke 25/25 PASS.
- ZIP ichida Stage119 QA, release notes va architecture decisions qo‘shildi.

## Acceptance natijalari

| Tekshiruv | Natija |
|---|---:|
| Vocabulary selective loading | 5/5 |
| Vocabulary legacy compatibility | 6/6 |
| Extracted PWA utilities | 5/5 |
| Registry retry/dedup | 3/3 |
| Mock demand-loader | 7/7 |
| Adaptive FSRS policy | 5/5 |
| Smart Fix Worker validation | 5/5 |
| Stage88 Vocabulary regression | 16/16 |
| Stage118 shard regression | 7/7 |
| Stage118 learning contract | 9/9 |
| Stage118 static QA | 28/28 |
| Stage97 static QA | 23/23 |
| Stage98 static QA | 27/27 |
| Stage100 static QA | 29/29 |
| Stage101 static QA | 27/27 |
| Stage102 static QA | 27/27 |
| Stage111 static QA | 13/13 |
| Stage116 static QA | 20/20 |
| Stage119 static QA | 30/30 |
| Final GOAT release check | 14/14 |
| Final GOAT preflight | 55/55 |
| Stage103 browser smoke | 17/17 |
| Stage115 Chromium smoke | 8/8 |
| Stage116 Chromium smoke | 10/10 |
| Stage113 Chromium local-reference smoke | 5 PASS, 3 SKIP |
| Pages HTTP smoke | 25/25 |

## Halol cheklovlar — bajarildi deb hisoblanmagan

1. **`legacy-core.js` to‘liq bo‘linmagan.** Hajmi 552,848 baytdan 542,271 baytga tushdi (10,577 bayt / 1.91%). Vocabulary va PWA yordamchi qismlari chiqarildi, ammo qolgan katta tarixiy IIFE Stage120’da dependency xaritasi bilan bosqichma-bosqich refactor qilinishi kerak.
2. **Eski recall-game** maxsus yoqilganda hamon 19K yozuvni to‘liq yuklashi mumkin. Oddiy qidiruv va ko‘rinadigan natijalar selektiv.
3. **Dead code**: eski nomli stage fayllarini dalilsiz o‘chirish amalga oshirilmadi. Hozirgi graph 55 modul, missing dependency 0, cycle 0; lekin bu har bir tarixiy fayl orphan emasligini isbotlamaydi.
4. **Live Smart Fix** hali yoqilmagan: Cloudflare Worker/secret/Turnstile/endpoint sozlanishi zarur.
5. Stage111 persistent-Chromium acceptance localhost navigatsiyasi `ERR_BLOCKED_BY_ADMINISTRATOR` bilan bloklangani sabab PASS emas.
6. Stage104 `ts-fsrs` v6 conformance testi lokalda ishlamadi: Node 22.16.0 va `ts-fsrs` paketi yo‘q. CI Node 26.13.1 bilan sozlangan.
7. Stage113 exact-page PDF oqimlari uchun 3 ta shaxsiy PDF fixture ushbu runtime’da mavjud bo‘lmagani sabab SKIP.
8. Real Android PWA, live GitHub Actions va public GitHub Pages deployment hali bajarilmagan.

**Xulosa:** Stage119’ning selektiv Vocabulary, registry retry/dedup, Mock lazy loading, adaptiv FSRS policy va Smart Fix validatsiya qatlamlari local acceptance’dan o‘tdi. Bu live Cloudflare AI, real Android yoki to‘liq legacy-core decomposition tayyor degani emas. Stage120 yakuniy mustaqil qabul bosqichida aynan shu ochiq bandlar yopilishi yoki rasmiy ravishda release blocker sifatida qolishi kerak.
