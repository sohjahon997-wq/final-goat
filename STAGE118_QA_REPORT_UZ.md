# Stage118 — Mustaqil QA hisoboti

## Yakuniy holat

**Stage118 source-tree acceptance:** muvaffaqiyatli.  
**Release:** `118.0.0-vocabulary-shards`.  
**Stage118 maxsus tekshiruvlari:** 7 + 9 + 15 + 28 ta PASS.  
**Tarixiy Final GOAT test guruhlari:** 90/90 PASS.

Bu hisobot Stage118’da o‘zgartirilgan kod va hozir bajarilgan tekshiruvlarni qayd qiladi. U Stage119/120 ishlarini tugallangan deb ko‘rsatmaydi.

## A. Maxsus test natijalari

| Test | Natija | Nimani tekshiradi |
|---|---:|---|
| Vocabulary shard loader | 7/7 PASS | Lazy manifest, duplicate fetch dedup, range, max 3 concurrency, 19K aynan tengligi, hash/tamper rejection |
| Learning Intelligence contract | 9/9 PASS | Performance limitlar, explicit opt-in, Smart Fix request/result kontrakti, soxta span/manba rad etilishi |
| Stage88 Vocabulary Master | 15/15 PASS | Curated IDlar, daily core, 61 article manbasi, 677 to‘liq glossary, AWL audit, qidiruv, wordbook, local review |
| Stage118 static QA | 28/28 PASS | Source/manifest/shard hash, runtime loader, boot order, SW, Pages chiqarish, carry-forward holatlari |

## B. Regression natijalari

- Final GOAT tarixiy test command group’lari: 90/90 PASS.
- Stage87/88 preflight: 45/45 PASS.
- Stage89/90 preflight: 61/61 PASS.
- Final GOAT preflight: 55/55 PASS.
- Final GOAT HTTP smoke: 194/194 PASS.
- Stage117 static CI/CD QA: 34/34 PASS.
- Stage117 public Pages HTTP smoke: 25/25 PASS; symlink-exfiltration guard: 1/1 PASS.
- Pages artifact: 377 files / 97,158,224 bytes; Service Worker shell 173/173 present.
- Final GOAT release check: 14/14 PASS.
- Final GOAT preflight: 55/55 PASS.
- Final GOAT release checker: 14/14 PASS.
- Stage91 production hardening: 11/11 PASS.
- Stage92 release: 10/10 PASS.
- Stage93 baseline/scope: 17/17 PASS.
- Service Worker simulation: 19/19 PASS.
- Stage116 static QA: 20/20 PASS.
- Stage116 Storage fallback: 25/25 PASS.
- Stage116 Chromium smoke: 10/10 PASS.
- Stage115 Chromium interaction: 8/8 PASS.
- Stage113 browser checks: 5 PASS, 3 SKIP (publisher PDF assets were not available in this checkout).

## C. Browser test cheklovi

Stage111 persistent-Chromium acceptance’ni ushbu container’da ishga tushirishga urinishda browser navigatsiyasi `net::ERR_BLOCKED_BY_ADMINISTRATOR` qaytardi. Bu holat PASS emas va ilova xatosi deb ham tasniflanmagan; browser sandbox siyosati sabab test yakunlanmagan. Shu acceptance GitHub Actions yoki haqiqiy test host’da alohida bajarilishi lozim.

## D. Hajm va yaxlitlik dalillari

| O‘lchov | Natija |
|---|---:|
| Asl vocabulary index | 9,627,303 bayt (9.181 MiB) |
| Canonical yozuvlar | 19,000 |
| Shardlar soni | 19 |
| Har bir sharddagi maksimal yozuv | 1,000 |
| Eng katta shard | 578,053 bayt (~565 KiB) |
| Shardlar jami | 9,628,935 bayt |
| `legacy-core.js` | 548,101 bayt (535.25 KiB) — o‘zgarmadi |

**Talqin:** har bir javob/parse bo‘lagi sezilarli kichikroq, lekin to‘liq datasetning jami bayti kamaymagan. Stage88/56 consumer’lari `loadAll()` ishlatadigan joylarda barcha yozuvlar hali ham yuklanadi. Bu ish Stage119’da selektiv index va consumer paging bilan yakunlanishi kerak.

## E. Production publishing

GitHub Pages build quyidagilarni talab qiladi:

- `data/vocabulary/manifest.json`;
- 19 ta shard;
- Service Worker shell asset’lari;
- release-check JavaScript.

Build `data/vocabulary-index.json` ni publish qilmaydi va public artefaktda uning mavjud emasligini test qiladi. Stage117 acceptance script Pages artifact’ni vaqtinchalik papkaga qurib, 19 shard endpointini va symlink-exfiltration guard’ni tekshiradi.

## F. Ochiq risklar va keyingi gate’lar

1. Legacy core splitting bajarilmagan; 535.25 KiB compatibility bundle Stage119’da dependency-led extraction talab qiladi.
2. Historical stage cleanup/dead-code deletion bajarilmagan; faol references mavjud bo‘lgan fayllar xavfsizlik uchun saqlangan.
3. Stage88/56 barcha consumer’lari lazy range API’ga o‘tmagan; 19K heap footprint ayrim vocabulary oqimlarida saqlanadi.
4. Adaptiv yangi-so‘z siyosati real FSRS scheduler’ga ulanmagan.
5. Smart Fix live AI endpoint emas; faqat request/result validatsiya kontrakti. Haqiqiy AI response, server-side security, latency/quotas, evaluator kalibrlash va UI Stage119/120’da tekshiriladi.
6. Ishlab turgan GitHub Pages URL, real Android qurilma va production Worker bilan tashqi acceptance hali bajarilishi kerak.

## Qat’iy xulosa

Stage118 uchala muammoning **asosiy poydevorini** yaratdi, ammo ularning barchasini yakuniy yechib bo‘lmadi. Stage118 natijasini “to‘liq RAM muammosi hal bo‘ldi”, “legacy core bo‘lindi” yoki “Smart Fix ishlayapti” deb talqin qilish noto‘g‘ri bo‘ladi. Bu uchta vazifa keyingi Stage119/120 uchun aniq va test qilinadigan holatda qoldirilgan.
