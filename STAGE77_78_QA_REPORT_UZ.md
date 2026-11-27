# IELTS Boost — Stage 77 + 78 QA hisoboti

**Release:** `78.0.0-curriculum-protected`  
**GitHub Pages yo‘li:** `/finally-/`  
**Scope:** mavjud Stage76 bazasiga minimal, additive va orqaga mos qo‘shimchalar. Asosiy `app-data.json`, vocabulary index va learner progress sxemasi qayta yozilmadi.

## 1. Stage 77 — Integrity Guard

Stage 77 ishga tushishda quyidagi invariantlarni tekshiradi: 84 kunlik plan/core curriculum; 61 ta Article manba lokatori va har biriga tegishli 12 vocabulary reference; 23 ta National Geographic sahifa sessiyasi; 61 ta publisher article metadata yozuvi; 672 ta daily core vocabulary yozuvi; 84 ta vocabulary review set; har kuni Reading, Writing, Speaking va Listening slotlari; progress storage identifikatorlari va backup schema; avvalgi Stage58–75 modullari holati.

Guard `read-only` rejimda. U progressni migratsiya qilmaydi, saqlangan natijalarni tozalamaydi, data fayllarini o‘zgartirmaydi. Integrity tekshiruvi muvaffaqiyatsiz bo‘lsa boot aniq xato bilan to‘xtaydi.

**Natija:** Node runtime va fail-closed negative test — **10/10 PASS**.

## 2. Stage 78 — 84 kunlik o‘quv yo‘l xaritasi

Yangi `data/stage78-learning-route.json` — canonical Stage64 manba xaritasini o‘zgartirmaydigan alohida overlay. Unda:

- **84 kun / 12 hafta**, har kuni to‘rtta skill fokusi, maqsad, manba lokatori va topshiriladigan dalil;
- **3 faza:** 1–4-hafta Poydevor va aniqlik; 5–8-hafta Tezlik va murakkablik; 9–12-hafta Imtihon rejimi va barqarorlik;
- **5 checkpoint:** 1-, 4-, 8-, 10- va 12-haftalar;
- foydalanuvchi tasdiqlagan Dushanba–Yakshanba sikli;
- 1–61-kunlar uchun 61 Articles locatorlari va 62–84-kunlar uchun 23 National Geographic page-session locatorlari.

84-kunlik Plan sahifasida uch faza progressi, bugungi kun fokuslari, reading manbasi, checkpointlar va skill bo‘yicha dalil talablari aks etadi. `Complete` faqat real topshiriq, reflection/dalil va 0–10 ichki sifat bahosi bilan; bu IELTS band score emas.

Listening bo‘limidagi 84 MP3 avvalgi qisqa synthetic-support treklar bo‘lib qoladi. Ular rasmiy IELTS audiosi yoki to‘liq Listening mock sifatida ko‘rsatilmaydi. To‘liq imtihon simulyatsiyasi faqat qonuniy to‘liq manba audio mavjud bo‘lsa belgilanadi.

## 3. Himoyalangan ma’lumotlar

| Nazorat | Natija |
|---|---|
| `data/app-data.json` SHA-256 | `17547948a5d410551ce71cd9c06328d7d7702f72e4dac80fc2951d8fdf02aaa9` — o‘zgarmagan |
| `data/vocabulary-index.json` SHA-256 | `93ede67d828ea7922e45365fd8f5821eea2356053ba7c998a478d88089497051` — o‘zgarmagan |
| 84 kunlik canonical curriculum | O‘zgarmagan; Stage78 alohida overlay |
| Article / National Geographic lokatorlari | 61 + 23 yozuv, canonical mapping saqlangan |
| Storage keys / backup schema | O‘zgarmagan; migration yo‘q |
| PWA | Yangi Stage78 shell namespace; 74 ta precache yo‘li tekshirildi |
| Publisher PDF va test savollari | Public ZIP ichiga ko‘chirilmagan |

## 4. Testlar

- Stage78 build preflight: **30/30 PASS**, 0 FAIL; 22 JavaScript fayl syntax tekshiruvidan o‘tgan; 74/74 Service Worker resurs yo‘llari mavjud.
- Stage77 integrity runtime: **10/10 PASS**.
- Stage78 84-day route validation va plan-panel injection unit simulation: **PASS**.
- Stage64 curriculum compatibility: **29/29 PASS**.
- Stage65 Reading: **396/396** assertions va runtime integration **14/14 PASS**. Curriculum QA: **24/25 PASS, 0 FAIL, 1 NOT TESTED**.
- Stage66 Speaking: **37/37 PASS**; kontrakt QA **45/45 PASS**.
- Stage67 Task1 compatibility **42/42 PASS**; curriculum **32/32 PASS**; release contract **45/45 PASS**.
- Stage68 Task2 contract **46/46 PASS**; release contract **45/45 PASS**.
- Stage69 Resource Intelligence: **42/42 PASS**.
- Stage70 Reading Intelligence: runtime **16/16 PASS**, static **25/25 PASS**.
- Stage71 Listening Intelligence: runtime **25/25 PASS**, static **31/31 PASS**.
- Stage72 Speaking Intelligence: runtime **19/19 PASS**, static **28/28 PASS**.
- Stage73 Writing Task1: runtime **27/27 PASS**, static **38/38 PASS**.
- Stage74 Writing Task2: runtime **29/29 PASS**, static **41/41 PASS**.
- Stage75 Unified Focus: runtime **32/32 PASS**, static **37/37 PASS**.
- Release-check VM simulation: **84 jami; 83 PASS, 0 FAIL, 0 WARN, 1 NOT TESTED**.

## 5. Ochiq qolgan tasdiqlar

1. Stage65 auditida National Geographic UK January 2026 original PDF ushbu ishchi muhitda bo‘lmagani sababli 23 sessiyaning sahifa matni bilan yakuniy vizual/content tekshiruv **NOT TESTED**. Mavjud 23 sahifa lokatori va 115 ta learner vocabulary mapping saqlangan; PDF tarkibi qayta tasdiqlandi deb da’vo qilinmaydi.
2. Release-check’dagi yagona `NOT TESTED` — deploy qilingandan keyingi real Android Chrome PWA install, offline cold-start, IndexedDB/audio restore va mikrofon/ASR qurilma sinovi. Node VM va lokal testlar buni almashtirmaydi.
3. GitHub Pages’ga haqiqiy deploy ushbu bosqichda amalga oshirilmagan. ZIP GitHub-ready tayyorlangan; live deployment tasdiqlanmagan.

## 6. Yakuniy xulosa

Stage77 va Stage78 kod, data-integrity, curriculum map, PWA precache va regression testlari bo‘yicha yakunlandi. Eng muhim himoya qarori — oldingi learner progress, backup sxemasi va canonical curriculum saqlangan. Stage78 faqat qo‘shimcha overlay va reja sahifasidagi tushuntiruvchi panel sifatida ishlaydi.

**QA bahosi:** Stage77/78 texnik acceptance — **PASS**. Live hosting va fizik qurilma acceptance esa yuqorida ko‘rsatilganidek hali tekshirilmagan.
