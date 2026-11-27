# IELTS Boost — Stage118 Release Notes (Uzbek)

**Bosqich:** 118 — Foundation Reconstruction  
**Release ID:** `118.0.0-vocabulary-shards`  
**PWA / application identity:** avvalgi Stage116 identifikatori saqlangan  
**Maqsad:** 19K vocabulary manbasini xavfsiz bo‘laklarga ajratish, takroriy monolit yuklash yo‘llarini umumiy loader’ga birlashtirish va Stage119 uchun adaptiv ta’lim hamda Smart Fix kontraktlarini tayyorlash.

## Amalga oshirilgan ishlar

### 1. Vocabulary ma’lumotlari

- Asl `data/vocabulary-index.json` fayli o‘zgartirilmagan: 19,000 yozuv, 9,627,303 bayt, SHA-256 `93ede67d828ea7922e45365fd8f5821eea2356053ba7c998a478d88089497051`.
- Production foydalanishi uchun `data/vocabulary/manifest.json` va 19 ta JSON shard yaratildi; har bir shard ko‘pi bilan 1,000 yozuvni saqlaydi.
- Eng katta shard 578,053 bayt; har bir shard eski monolit hajmining taxminan 6 foizidan kichik.
- 19 ta sharddagi yozuvlar asl indeks bilan 19,000/19,000 tartibida solishtirildi. ID, maydonlar va yozuv tarkibi o‘zgarmagan.
- Manifest va har bir shard uchun byte length hamda SHA-256 saqlanadi. Loader schema, ID oralig‘i, ketma-ketlik va hashni tekshiradi.
- Asl monolit audit/regression uchun source ZIP’da saqlanadi, lekin GitHub Pages production artefaktiga chiqarilmaydi.

**Muhim aniqlik:** shard fayllarning jami hajmi 9,628,935 bayt; JSON shard metadata sabab bu monolitdan biroz kattaroq. Stage118 transfer hajmini kamaytirgan deb da’vo qilmaydi. Uning foydasi: bitta 9.18 MiB javob o‘rniga alohida, talab bo‘yicha olinadigan, hash bilan tekshiriladigan va kichik parse birliklari mavjud bo‘lishi.

### 2. Yagona Vocabulary Loader

Yangi `assets/js/core/vocabulary-shard-loader.js` quyidagilarni beradi:

- lazy manifest fetch;
- `loadShard()`, `loadRange()`, `getWordById()` va `loadAll()` API’lari;
- takroriy parallel so‘rovlarni birlashtirish;
- `loadAll()` uchun bir vaqtning o‘zida ko‘pi bilan 3 shard yuklash;
- manifest/shard schema, ID, hajm va SHA-256 verifikatsiyasi;
- progress/status holati va tushunarli xato qaytarish.

Stage88 Vocabulary Master va Stage96/Stage56 Vocabulary Lab endi umumiy loader’dan foydalanadi. Boot yangi loader’ni datasetni yuklamasdan ishga tayyorlaydi.

### 3. GitHub Pages va Service Worker

- Service Worker `118.0.0-vocabulary-shards` release/cache identifikatoridan foydalanadi.
- Manifest va shardlar alohida vocabulary cache’ga faqat so‘ralgandan keyin qo‘shiladi; ular shell precache ro‘yxatiga kiritilmagan.
- Pages build `data/vocabulary-index.json` monolitini chiqarib tashlaydi va manifest/shardlar mavjudligini tekshiradi.
- Production release-check barcha 19K yozuvni va shard yaxlitligini tekshira oladi.
- PWA/app’ning tarixiy identifikatori va mavjud foydalanuvchi storage nomlari o‘zgartirilmadi.

### 4. Adaptiv o‘rganish va Smart Fix kontrakti

Yangi `learning-intelligence-contract.js` va unga mos JSON siyosati Stage119 integratsiyasi uchun xavfsiz kontrakt beradi:

- yetarli tarix bo‘lmaganda kunlik yangi so‘zlar default limiti — 8;
- standart yuqori ishchi limit — 15;
- og‘ir yuklama yoki sust recall holatida limit 5–6 gacha tushadi;
- 20 ta yangi so‘zga chiqish faqat foydalanuvchining aniq roziligi va kamida 3 barqaror yuqori natijali sessiya, past backlog va past sezilgan yuklama bilan ruxsat etiladi;
- muddati kelgan FSRS takrorlashlari o‘chirib yuborilmaydi va yangi so‘zlardan ustun turadi.

Smart Fix request/result kontrakti real IELTS Task 1/2 prompti, o‘quvchi drafti, May 2023 Writing descriptor versiyasi, 4 mezon, draft ichidagi aynan mos xato parchasi, sabab, kontekstga mos tuzatish, ma’no saqlanishi va manba allowlist’ini talab qiladi. Natija rasmiy IELTS examiner score deb taqdim etilmasligi va inson ko‘rib chiqishi kerakligi majburiy.

**Bu Stage118’da live AI feature emas.** Bu bosqichda AI endpoint chaqirilmaydi, o‘quvchi state’i yozilmaydi. FSRS scheduler’iga ulash, real Worker endpoint, autentifikatsiya/rate-limit va Smart Fix UI/inference Stage119 vazifasidir.

## Tekshiruv

Stage118 maxsus testlari:

- Vocabulary shard loader: 7/7 PASS.
- Learning Intelligence contract: 9/9 PASS.
- Stage88 Vocabulary Master regression: 15/15 PASS.
- Stage118 static QA: 28/28 PASS.
- Avvalgi Final GOAT regression command groups: 90/90 PASS.
- Stage87/88 preflight: 45/45 PASS.
- Stage89/90 preflight: 61/61 PASS.
- Final GOAT preflight: 55/55 PASS.
- Final GOAT HTTP smoke: 194/194 PASS.
- Stage117 static CI/CD QA: 34/34 PASS.
- Stage117 public Pages HTTP smoke: 25/25 PASS; symlink-exfiltration guard: 1/1 PASS.
- Public Pages artefact: 377 files, 97,158,224 bytes; Service Worker shell 173/173 present.
- Final GOAT release check: 14/14 PASS; Final GOAT preflight: 55/55 PASS.
- Stage115 Chromium interaction: 8/8 PASS.
- Stage116 Chromium smoke: 10/10 PASS.
- Stage113: 5 browser checks PASS, 3 ta lokal publisher PDF yo‘qligi sabab SKIP.

Stage111 persistent-Chromium acceptance ushbu ish muhitida localhost navigatsiyasi `ERR_BLOCKED_BY_ADMINISTRATOR` bilan bloklanganligi sabab bu run’da yakunlanmadi. Bu test PASS deb hisoblanmaydi; GitHub Actions’dagi browser acceptance alohida bajarilishi kerak.

## Stage119/120 uchun ochiq ishlar

1. `legacy-core.js` Stage118’da o‘zgartirilmagan: 548,101 bayt (535.25 KiB). Uni xavfsiz ajratish uchun global function/closure va real consumer dependency xaritasi, keyin bosqichma-bosqich code-splitting kerak.
2. Stage88 va Stage56’ning ayrim consumer’lari hali `loadAll()` chaqiradi. Demak, Vocabulary sahifasi yoki to‘liq vocabulary game ochilganda hamma 19K yozuv yuklanishi mumkin. `loadRange()`/`getWordById()` selektiv API’lari tayyor, ammo qidiruv indeksi va UI’ni paginated/selective qilish Stage119’da bajariladi.
3. Stage fayllarini keng ko‘lamda o‘chirish amalga oshirilmadi: Stage117 auditida 47 stage JS faylining barchasi kamida bitta faol reference bilan bog‘langan. Stage119 real dead-code evidence va registry asosida refactor qiladi; taxmin asosida o‘chirmaydi.
4. FSRS policy hali amaldagi scheduler’ga ulanmagan; Smart Fix esa live AI emas, validatsiya kontrakti.
5. Real Android qurilmalarida, deploy qilingan GitHub Pages URL’da va sozlangan Cloudflare/AI endpoint’da tashqi acceptance foydalanuvchi muhitida bajarilishi lozim.

## Xavfsizlik va ma’lumotlarni saqlash

- IndexedDB/localStorage state key’lari va backup schema Stage118’da o‘zgartirilmadi.
- Asl 19K lexical record o‘zgarmadi.
- Eski monolit production Pages artifact’dan chiqarildi; source ZIP’da audit uchun saqlandi.
- Bu bosqich foydalanuvchi progressini migratsiya qilmaydi yoki tozalamaydi.
