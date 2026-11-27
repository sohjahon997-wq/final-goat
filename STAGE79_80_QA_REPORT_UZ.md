# IELTS Boost Finally — Stage 79–80 yakuniy QA hisoboti

**Release:** `80.0.0-reading-masterclass`  
**Repository base:** `/finally-/`  
**Scope:** Stage 79 Reading Source Bridge + Stage 80 Reading Studio  
**Holat:** Kod, manba lokatorlari, regressiya va lokal HTTP tekshiruvlari yakunlandi. Public GitHub Pages deploy va real qurilma acceptance hali bajarilmagan.

## 1. Nima qo‘shildi

### Stage 79 — Reading Source Bridge

- 84 kunlik rejaning 1–61-kunlari `61 Articles for IELTS`, 62–84-kunlari `National Geographic UK · January 2026` manbalariga ulandi.
- Har bir maqola uchun PDF sahifa lokatori, printed page, article identifikatori va kunlik 12 ta vocabulary reference saqlandi.
- National Geographic uchun 23 ta sessiya, aniq PDF sahifa diapazonlari va 5 tadan editorial learner-aid vocabulary reference (115 birlik) saqlandi. Bu publisher glossary sifatida ko‘rsatilmaydi.
- O‘quvchi o‘z PDF nusxasini qurilmasidan tanlaydi. PDF vaqtinchalik lokal object URL orqali ko‘riladi; serverga yuklanmaydi va backup fayliga qo‘shilmaydi.
- 30-Day Reading Challenge asosiy 84 kunlik yo‘ldan alohida supplemental resurs bo‘lib qoldi.

### Stage 80 — Reading Studio Masterclass

- Preview → Read for structure → Locate & prove → Review → Repair besh bosqichli Reading sikli.
- Stage78 dagi Dushanba–Yakshanba Reading rotatsiyasi saqlangan; haftaning boshqa skill ustunlari o‘zgartirilmagan.
- Stage70 Reading Intelligence’dagi mavjud xato/evidence ma’lumotlaridan adaptive fokus olinadi. Dalil yetarli bo‘lmasa, platforma o‘quvchiga asossiz zaiflik belgilamaydi.
- 5 mezon × 0–2 = ichki 0–10 sifat bahosi: comprehension, paragraph structure, evidence precision, paraphrase mapping, review/repair.
- 0–10 ichki baho IELTS band score emas. Raw accuracy alohida va ixtiyoriy; faqat real answer key yoki o‘qituvchi tekshiruvi bo‘lganda yoziladi.
- Yangi Reading progress `stage80Reading` namespace’da saqlanadi; avvalgi progress va backup schema migratsiya qilinmagan.

## 2. Manba tekshiruvi

| Tekshiruv | Natija |
|---|---:|
| `61 Articles for IELTS` PDF | 255 sahifa; 61/61 sarlavha va sahifa lokatori mos |
| 61 maqoladagi vocabulary reference | 61 × 12 = 732 reference saqlangan |
| Reference soni izohi | 732 — source reference; unique headword soni emas. Canonical vocabulary index o‘zgartirilmagan. |
| National Geographic UK · Jan 2026 | 126 sahifa; 23/23 sessiya lokatori PDF chegarasida |
| National Geographic learner-aid vocabulary | 23 × 5 = 115 birlik |
| NG vocabulary matn qatlami | 111/115 bevosita topildi; 4 ta satr-defis bo‘linishi sahifa tasvirida vizual tasdiqlandi |
| 30-Day Reading Challenge | Supplemental, core plan’dan alohida |

Vizual qayta tekshirilgan 4 birlik: `repatriating` (PDF p.39), `multigenerational` (p.47), `technology` (p.105), `disagreement` (p.116). Batafsil: `STAGE79_SOURCE_VERIFICATION_UZ.md`.

**Kontent huquqi:** kitob/jurnalning to‘liq matni, publisher savollari, answer key va original PDF fayllari public ZIP’ga ko‘chirilmagan. ZIP faqat bibliografik/sessiya metama’lumotlari, qisqa sarlavha va foydalanuvchiga tegishli sahifa lokatorlarini o‘z ichiga oladi.

## 3. Asosiy saqlanish kafolatlari

- Canonical `data/app-data.json` SHA-256 o‘zgarmagan: `17547948a5d410551ce71cd9c06328d7d7702f72e4dac80fc2951d8fdf02aaa9`.
- `data/vocabulary-index.json` SHA-256 o‘zgarmagan: `93ede67d828ea7922e45365fd8f5821eea2356053ba7c998a478d88089497051`.
- Stage78 learning route, 84 kunlik 4-skill curriculum va Stage65 maqola vocabulary manbalari saqlangan.
- Listening, Speaking, Writing Task 1/2, ErrorLab/Focus Hub, Adaptive, backup-manager va PWA resurslari regressiya sinovlaridan o‘tdi.
- Service Worker Stage80 shell cache’dan foydalanadi; 80/80 precache yo‘li mavjud.

## 4. Test natijalari

| Test to‘plami | Natija |
|---|---:|
| Stage79–80 build preflight | **41/41 PASS** |
| Production release-check VM harness | **84 PASS · 0 FAIL · 0 WARN · 1 NOT TESTED** |
| Local HTTP smoke `/finally-/` | **20/20 PASS** |
| Stage65 curriculum source QA | 25/25 PASS |
| Stage65 Reading source-only QA + runtime integration | 396/396 + 14/14 PASS |
| Stage69 Resource UI | 11/11 PASS |
| Stage70 Reading Intelligence | 16/16 runtime + 25/25 static PASS |
| Stage71 Listening Intelligence | 25/25 runtime + 31/31 static PASS; 84/84 audio fayl dekodlandi |
| Stage72 Speaking Intelligence | 19/19 runtime + 28/28 static PASS |
| Stage73 Writing Task 1 | 27/27 runtime + 38/38 static PASS |
| Stage74 Writing Task 2 | 29/29 runtime + 41/41 static PASS |
| Backup Manager | 14/14 PASS |
| Stage75 Unified Focus Hub | 32/32 runtime + 37/37 static PASS |
| Stage77 Integrity Guard | 10/10 PASS |
| Stage78 curriculum validator | 84 kunlik marshrut validatsiyasi PASS |
| Stage79 Source Bridge | 84 kun, 61 article, 23 NG, 732+115 vocabulary references PASS |
| Stage80 Reading Studio | 84 kun, 7 kunlik rotatsiya, 5×0–2 rubric, evidence gates PASS |

Stage80 preflight 24 ta JS modul sintaksisini, barcha JSON fayllarini va 80 ta Service Worker precache yo‘lini tekshirdi.

## 5. Ochiq qolgan tekshiruvlar

1. **Real browser acceptance — NOT TESTED.** Avtomatlashtirilgan browser muhiti localhost navigatsiyasini `ERR_BLOCKED_BY_ADMINISTRATOR` bilan to‘xtatdi. Shu sabab haqiqiy ekranda PDF file chooser, PDF sahifasiga jump va touch UX tasdiqlangan deb ko‘rsatilmaydi.
2. **Android PWA install/offline cold-start — NOT TESTED.** Haqiqiy Android qurilma va o‘rnatilgan ilova kerak.
3. **Public GitHub Pages deployment — NOT TESTED.** Workflow konfiguratsiyasi ZIP ichida bor; ammo bu muhitdan repository’ga push yoki live deploy qilinmadi.
4. **Mikrofon/ASR — ushbu Reading bosqichining qamrovida emas va real qurilmada qayta sinov qilinmagan.**

Release-check harness’dagi yagona `NOT TESTED` ham real qurilma/PWA qabul sinoviga tegishli. Lokal HTTP va VM testlari live hosting qabul sinovining o‘rnini bosmaydi.

## 6. GitHub Pages’ga joylash

ZIP ichidagi fayllarni repository root’iga (qo‘shimcha ichki papka yaratmasdan) joylashtirish kerak. Repository nomi `finally-` bo‘lsa, `/finally-/` base path allaqachon sozlangan. GitHub Actions push yoki manual `workflow_dispatch` orqali pre-deploy QA’dan so‘ng Pages deploy’ni bajaradi.

`index.html` alohida berilgan launcher nusxasi; u self-contained bitta HTML emas. Ishlashi uchun yonida `assets/`, `data/`, `audio/`, `icons/`, `manifest.webmanifest` va `sw.js` bo‘lishi shart.
