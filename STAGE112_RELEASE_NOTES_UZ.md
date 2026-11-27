# Stage 112 — manba audio integratsiyasi va source-map aniqligi

## Maqsad

Stage 112 shaxsiy qonuniy nusxaga ega bo‘lgan IELTS kitoblarining audio treklarini kitob/test/savol bo‘limi bilan bog‘lash va platformada lokal import qilish imkonini qo‘shadi. Mavjud Stage60 IndexedDB ombori qayta ishlatiladi; yangi audio database ochilmaydi, o‘quvchi progressi migratsiya qilinmaydi.

## Listening manbalari

Uchta audio arxivi inventari tekshirildi: Kaplan Premier `Audio.rar` — 39 member; Collins Practice Tests 2 RAR — 32 member; IELTS Trainer 2 `Telegram Archive.zip` — 34 member. Jami 105 member nomi/hajmi Stage94 inventory bilan mos. Collins `(2).rar` fayli oldingi qayd etilgan nusxaning byte-identical nusxasi (SHA-256 bilan tasdiqlangan), shu sababli takroriy resurs sifatida qo‘shilmagan.

| Manba | Academic Listening testlar | Audio bo‘limlari | PDF sahifa lokatori |
|---|---:|---:|---|
| IELTS Trainer 2 | 6 | 24 | Test 1–4: 2–5, 6–9, 10–13, 14–17; test 5–6 manifestda mavjud |
| Collins Practice Tests 2 | 4 | 16 | Test 1–4: 32–39, 54–61, 75–82, 97–101 |
| Kaplan IELTS Premier | 6 Academic | 24 | Test 1–4: 250–256, 284–291, 316–321, 336–341 |
| **Jami** | **16** | **64** | |

84 kunlik Listening rejasida 12 ta haftalik checkpoint ishlatiladi; 12 checkpoint 12 ta noyob Academic testga bog‘langan. Uch kitobda jami 16 ta Academic Listening test paketi mavjud. Shuning uchun bu 84 kun uchun 84 ta alohida rasmiy test bor degani emas. Har bir kunning asosiy 5 savolli supplementary audio mashqi alohida, original IELTS test audio emas.

## Speaking manbalari

Collins Practice Tests 2 PDF’ning Speaking bo‘limlari vizual tekshirildi: Test 1 PDF p.53 (bosma p.52), Test 2 p.74 (p.73), Test 3 p.96 (p.95), Test 4 p.115 (p.114). Har bir manba Part 1, Part 2, Part 3 ni o‘z ichiga oladi. 12 ta prompt audio (3 ta/test) va 4 ta model-answer audio Stage112 manifestida tegishli packlarga bog‘langan. Stage84 Speaking Studio selectorida 4 qo‘shimcha manba qo‘lda tanlash uchun ko‘rinadi. Avvalgi 84 kunlik automatic rotation o‘zgartirilmagan.

## Lokal audio import va maxfiylik

RAR/ZIP arxivi brauzer ichida ochilmaydi. O‘quvchi uni o‘z qurilmasida extract qiladi, platformada kerakli audio fayllarni tanlaydi. Import faqat learner rights confirmation’dan keyin mavjud Stage60 audio storage API orqali amalga oshadi. Fayllar server/GitHub’ga yuklanmaydi. ZIP’ga publisher PDF, MP3, savollar, transcript, answer key yoki model answer matni kiritilmagan; faqat metadata, fayl identifikatorlari, hashlar mavjud bo‘lgan joylarda va sahifa lokatorlari bor.

Listening audio treklar uchun manifestda fayl nomi, hajmi va SHA-256 qayd qilingan; bu byte-integrity darajasidagi moslikdir, akustik mazmunni tasdiqlamaydi. Speaking RAR memberlari nom/hajm bilan mos; ular uchun member SHA-256 yoki akustik tekshiruv mavjud emas. Importdan so‘ng audio boshlanishi/oxiri va mos audioscript bilan qo‘lda solishtirilishi kerak.

## O‘zgarishlar doirasi

- Stage81 Listening Source Bridge va Stage82 Source Library uchta haqiqiy kitob manbasiga moslashtirildi.
- Stage82 yangi Stage112 local audio importer’ni ochadi.
- Stage60 mavjud `IELTSBoostPlanA_Audio_v1` IndexedDB store’iga source metadata bilan importni qabul qiladi.
- Stage83/84 Speaking source selectoriga 4 Collins Practice Tests 2 sahifa lokatori qo‘shildi; automatic rotation va Stage72 canonical source registry o‘zgarmadi.
- GitHub Actions eski release testlaridagi eskirgan deploy-preflight taxminlari CI-before-deploy modeliga moslashtirildi.
- Eski 84 kunlik curriculum, Reading manbalari, Writing prompt xaritasi va core progress kalitlari bu bosqichda qayta yozilmadi.

## QA dalillari

- Full regression: 90/90 command group PASS; 0 failure, 0 skipped. 44–64 oralig‘i runtime limit sabab 44–52, 53–58 va 59–64 bo‘lib alohida ishga tushirilib, yagona reportga birlashtirilgan.
- Stage112 importer unit: 14/14 PASS.
- Stage112 static QA: 17/17 PASS.
- Stage112 Chromium UI smoke: 7/7 PASS (synthetic metadata-matched `File` objects va mock storage adapter).
- Stage81 Listening source bridge: 19/19 PASS; Stage82 Listening Studio: 25/25 PASS.
- Stage83 Speaking source bridge: 13/13 PASS; Stage84 Speaking Studio: 21/21 PASS.
- GitHub Pages shell paths va JavaScript/JSON static checks Stage112 suite’da PASS.

## Qolgan, bajarilmagan verifikatsiya

Haqiqiy 150–200 MB RAR/ZIP’dan ajratilgan barcha MP3 fayllarni browserga yuklab, real IndexedDB persistence’ga yozish/ochish va audio mazmunini transcript bilan tinglab solishtirish bu lokal QA’da bajarilmadi. Stage112 browser smoke synthetic fixture bilan ishladi. Android qurilma testi, real GitHub-hosted Actions run, live GitHub Pages deployment va Service Worker offline cold-start bu muhitda tasdiqlanmagan. Ular bajarildi deb da’vo qilinmaydi.
