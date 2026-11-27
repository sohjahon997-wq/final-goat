# Stage 103 — Yakuniy QA hisoboti

**Release:** `103.0.0-academic-collocation-lab`  
**Parent compatibility release:** `92.0.0-final-goat`  
**Boshlang‘ich loyiha:** Stage 102 progress timeline ZIP  
**Holat:** Stage 103 lokal implementatsiyasi va qayta tekshiruvlar PASS; real Android qurilma va live GitHub Pages deployment bu bosqichda tasdiqlanmagan.

## Stage 103 acceptance sinovlari

| Suite | Natija | Tekshiruv doirasi |
|---|---:|---|
| Parser + unit + taqdim etilgan Pearson PDF audit | **17/17 PASS** | Import formatlari, 1–2469 ID, duplicate, 8 POS pattern, optional additionlar, uzluksiz phrase matching, progress izolyatsiyasi va shared FSRS |
| Static QA | **15/15 PASS** | Manifest, copyright/import chegarasi, boot, Stage 88/89 izolyatsiyasi, Service Worker shell va JS syntax |
| Chromium browser smoke | **15/15 PASS** | Launcher, modal/focus, library, Writing/Speaking cue, application evidence, quiz, FSRS, partial CSV import, data preservation, 375px viewport |
| Service Worker simulation | **14/14 PASS** | Offline cache, Stage103 assetlari, update/activate, fallback navigation va audio range request |
| Stage93 protected baseline guard | **14/14 PASS** | Himoyalangan eski curriculum, vocabulary, article data va baseline pathlar saqlanishi |
| Final GOAT preflight | **43/43 PASS** | Release gate, asset va konfiguratsiya tekshiruvlari |
| Final GOAT HTTP smoke | **159/159 PASS** | Server orqali asosiy HTML, JS, CSS, data va asset endpointlari |

## Stage 92–102 regression

Avvalgi 64 ta command group diapazonlarga bo‘lib qayta ishga tushirildi: 1–46 va 48–64 natijalari **63/63 PASS**. CI ichidagi 47-guruh HTTP smoke alohida ishga tushirildi va **159/159 PASS** berdi. Demak, 64 regression group bo‘yicha natija 64/64; alohida HTTP smoke komandasi ham o‘zining 159 tekshiruvini to‘liq o‘tdi.

Muhim regressiya natijalari:

- Stage 88 Vocabulary Master: 15/15 PASS.
- Stage 89 FSRS-6: 18/18 PASS.
- Stage 90 Learning Loop: 13/13 PASS.
- Stage 91 Production Hardening: 11/11 PASS.
- Stage 92 Final Release Gate: 10/10 PASS.
- Stage 97 Computer Mode: 15/15 unit va 23/23 static PASS.
- Stage 98 Listening: 11/11 unit, 27/27 static, 16/16 browser PASS.
- Stage 99 Speaking: 6/6 unit, 27/27 static va browser smoke PASS.
- Stage 100 Full Mock: 29/29 unit, 29/29 static, 19/19 browser PASS.
- Stage 101 Diagnostic: 10/10 unit, 27/27 static, 11/11 browser PASS.
- Stage 102 Progress Timeline: 10/10 unit, 27/27 static, 15/15 browser PASS.

## Haqiqiy Pearson ACL manbasi bo‘yicha parser audit

Foydalanuvchi yuklagan 43 sahifalik `2021_Teachers_PTE_Academic_Collocation_List.pdf` dan layout-preserved text ajratilib Stage103 parseriga berildi. Natija:

- 2,469 ta yozuv aniq topildi.
- ID 1–2469 uzluksiz va yagona.
- POS taqsimoti: adj+n 1,773; v+n 310; adv+adj 124; adv+vpp 124; n+n 62; v+adj 30; v+adv 29; adv+v 17.
- Taqsimot ACL infografikadagi umumiy ko‘rsatkich bilan mos.
- Parenthetical addition, prefix va suffix maydonlari import formatida saqlanadi.

PDF’dan ajratilgan to‘liq publisher ro‘yxati, source PDF va vaqtinchalik parser matni public ZIP ichiga kiritilmagan. Public ZIP foydalanuvchining o‘zida mavjud qonuniy nusxadan lokal import qilish parseri, schema va integrity gate'larini o‘z ichiga oladi.

## Implementatsiya doirasi

- Vocabulary Master ichidan ochiladigan Stage103 modal.
- 8 POS pattern oilasi uchun manifest va aggregate countlar.
- Layout-preserved TXT, CSV va JSON import.
- Qisman import va to‘liq 2,469 importni alohida belgilash.
- Original, mustaqil yozilgan 16 starter item.
- Library search/filter va recognition quiz.
- Writing/Speaking uchun original context cues.
- Gapda target collocation componentlari uzluksiz ketma-ket kelishini tekshirish; parentheses ichidagi optional additions variantlari qo‘llanadi.
- Recognition va learner self-reviewed application alohida progress sifatida saqlanadi.
- Stage89 FSRS-6 yagona scheduler sifatida ishlatiladi; yangi scheduler yaratilmagan.
- Stage103 state faqat `stage103Acl` namespace ichida yoziladi.

## Ochiq cheklovlar — yashirilmagan

1. Fresh install’da 2,469 bandli to‘liq ACL avtomatik mavjud emas: 16 original starter item bilan ochiladi. To‘liq ACL foydalanuvchi o‘z nusxasidan import qilgandan keyin ochiladi.
2. PDF bevosita import qilinmaydi; PDF layout saqlangan `.txt`, CSV yoki JSON kerak.
3. Application check faqat collocation komponentlarining uzluksiz ketma-ketligi va gap uzunligini tekshiradi. Ma’no va grammatika to‘g‘riligini isbotlamaydi. Uch self-review bandi learner confirmation, mustaqil examiner bahosi emas.
4. Stage103 Chromium smoke haqiqiy Stage103 JS/CSS ni deterministic Core/FSRS stublari bilan tekshiradi. Bu real qurilma yoki live GitHub deployment testi emas.
5. Android real-device acceptance, public GitHub Pages release acceptance va boshqa Stage111 shartlari keyingi final bosqichda bajariladi.

## Saqlangan moslik

Stage103 `stage103Acl` nomli alohida progress namespace ishlatadi. Stage88 Vocabulary Master, canonical 19K vocabulary index, 12 daily Reading article vocabulary, Stage89 scheduler implementation va mavjud audio bankni o‘zgartirmaydi. Importni olib tashlashda learner progress va FSRS history saqlanadi.
