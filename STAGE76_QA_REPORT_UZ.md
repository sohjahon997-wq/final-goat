# IELTS Boost — Stage 76 yakuniy QA hisoboti

**Release:** `76.0.0-production-final`  
**Target repository:** `finally-`  
**GitHub Pages yo‘li:** `/finally-/`  
**QA turi:** build-time statik audit, runtime regressiya, Node VM Service Worker simulyatsiyasi va local HTTP smoke. Bu hisobot public hosting yoki fizik Android qurilma natijasi emas.

## 1. Stage 76 production hardening

- Global release identifikatori `76.0.0-production-final` qilib birxillashtirildi: `index.html`, manifest, contract, boot, module registry, release-check va Service Worker.
- Service Worker shell cache `ielts-boost-finally-76-shell-v1` ga ko‘tarildi. Audio va 19K vocabulary uchun umumiy cache nomlari saqlanadi.
- `sw.js` dagi 70 ta precache resursi parse qilindi va barcha 70 faylning loyiha ichida mavjudligi tasdiqlandi.
- `.github/workflows/deploy.yml` qo‘shildi. `main`/`master` push yoki manual dispatch orqali preflight → GitHub Pages build → deploy bosqichlarini bajaradi.
- `tests/run_stage76_preflight.py` GitHub Actions deploy’dan oldin release metadata, relative PWA yo‘llari, manifest, SW precache, app-data/vocabulary SHA-256, 84 audio, publisher materiallari, JSON parse va JavaScript syntax’ni tekshiradi.
- O‘quvchi progress saqlash nomlari, backup formati va canonical app-data/vocabulary SHA-256 o‘zgartirilmadi.
- Stage 59–75 modullarining o‘z ichki versiyalari saqlab qolindi; faqat global shell identifikatori 76 ga ko‘tarildi.

## 2. Stage 76 asosiy testlari

| Test | Natija |
|---|---:|
| Build-time production preflight | **21/21 PASS** |
| Release-check Node VM simulyatsiyasi | **81 PASS / 0 FAIL / 0 WARN / 1 NOT TESTED** (82) |
| Service Worker lifecycle + Cache API + MP3 range simulyatsiyasi | **11/11 PASS** |
| Stage 76 local `/finally-/` HTTP smoke | **120/120 PASS** |
| JavaScript syntax audit | **20/20 PASS** |
| Service Worker precache resurslari | **70/70 mavjud** |
| Audio assetlar | **84/84 mavjud va bo‘sh emas** |
| Publisher PDF / sahifa screenshotlari | **0 PDF / 0 JPEG screenshot** |

`1 NOT TESTED` band — fizik Android qurilmada PWA install/update, offline cold-start, audio/IndexedDB va mikrofon/ASR qabul testi. Bu FAIL emas; tegishli qurilma va deploy muhiti mavjud bo‘lmagani sabab bajarilmadi.

## 3. Oldingi modullar regressiyasi

Quyidagi natijalar oldingi bosqichlarning o‘z test to‘plamlari. To‘plamlar mazmunan qisman kesishishi mumkin; natijalarni bitta “unique test count” sifatida qo‘shib yubormang.

| Bosqich | Runtime / contract | Static / curriculum | Local HTTP |
|---|---:|---:|---:|
| Stage 59 Scoring | 43/43 | — | — |
| Stage 60 Listening + architecture + backup | 19/19; 17/17; 14/14 | — | — |
| Stage 64 Curriculum + SW | — | 29/29; SW 11/11 | 110/110 |
| Stage 65 Reading | 396/396; integration 14/14 | curriculum 25/25 | 117/117 |
| Stage 66 Speaking | 37/37; contract 45/45 | — | 109/109 |
| Stage 67 Task 1 | 42/42; release contract 45/45 | curriculum 32/32 | 121/121 |
| Stage 68 Task 2 | contract 46/46; release 45/45 | — | — |
| Stage 69 Resource Intelligence | audit 42/42; UI 11/11 | — | — |
| Stage 70 Reading Intelligence | 16/16 | 25/25 | — |
| Stage 71 Listening Intelligence | 25/25 | 31/31 | 99/99 |
| Stage 72 Speaking Intelligence | 19/19 | 28/28 | 110/110 |
| Stage 73 Task 1 Ultimate | 27/27 | 38/38 | 127/127 |
| Stage 74 Task 2 Ultimate | 29/29 | 41/41 | 115/115 |
| Stage 75 Unified Focus | 32/32 | 37/37 | Stage 76 shell smoke 120/120 |

## 4. Data integrity va copyright tekshiruvlari

- `data/app-data.json` SHA-256: `17547948a5d410551ce71cd9c06328d7d7702f72e4dac80fc2951d8fdf02aaa9` — contract bilan bir xil.
- `data/vocabulary-index.json` SHA-256: `93ede67d828ea7922e45365fd8f5821eea2356053ba7c998a478d88089497051` — contract bilan bir xil.
- 84 kunlik curriculum va har bir stage moduli joyida.
- Cambridge/Barron’s publisher PDF’lari, test sahifasi screenshotlari yoki nashriyot savol matnlari public ZIP’ga qo‘shilmagan.
- Platforma o‘quvchining o‘z PDF faylini lokal browser object URL orqali ochadi; serverga yuklamaydi.
- 84 ta Listening audio fayli platforma ichidagi synthetic practice audio sifatida belgilangan; rasmiy IELTS audio deb ko‘rsatilmaydi.

## 5. Qolgan real-world acceptance

Quyidagilarni avtomatik local testlar bilan “PASS” deb ko‘rsatib bo‘lmaydi:

1. GitHub repository’ga push va real `github.io/finally-/` deploy.
2. GitHub Pages’da `release-check.html` ni ishga tushirish va public HTTPS yo‘lini tekshirish.
3. Fizik Android Chrome’da PWA install/update, offline cold-start, Service Worker almashtirish, audio range va backup/restore.
4. Real mikrofon va ASR ruxsatlari / brauzer xulqi.
5. Turli o‘quvchilar bilan usability pilot.

Ushbu muhitda Chromium brauzerining `localhost` navigatsiyasi `ERR_BLOCKED_BY_ADMINISTRATOR` bilan bloklandi. Shu sabab haqiqiy browser-render screenshot yoki mobil UI acceptance o‘tkazilmadi; bu platforma testidagi kod xatosi sifatida qayd etilmadi, `NOT TESTED` deb qoldirildi.

## Yakun

Stage 76 local build, regressiya, precache va release-check simulyatsiyalaridan o‘tdi. Paket GitHub Actions bilan deploy qilishga tayyorlangan, lekin public deploy va fizik qurilma acceptance bajarilmaguncha uni “real production’da to‘liq tasdiqlangan” deb atash to‘g‘ri bo‘lmaydi.
