# Stage 111 — Final GOAT yakuniy QA hisoboti

**Release:** `111.0.0-final-goat-acceptance`  
**Repository slug:** `final-goat`  
**NPM identifikatori:** `ielts-boost-final-goat@111.0.0`  
**Compatibility contract:** `92.0.0-final-goat`

## 1. Yakuniy holat

**Natija: 9/10 release candidate. Production acceptance hali to‘liq yopilmagan.** Lokal manba, regressiya, statik release gate va workflow fayllari tekshirildi. Android real qurilma, Stage111 native-browser backup/restore + offline cold-start, GitHub-hosted Actions va live Pages deployment ushbu muhitda tasdiqlanmagan; ular `NOT RUN` hisoblanadi.

## 2. Tasdiqlangan lokal tekshiruvlar

| Tekshiruv | Natija | Izoh |
|---|---:|---|
| Asl Stage110 ZIP CRC | PASS | 1,002 arxiv yozuvi; CRC xatosi yo‘q |
| Asl ZIP SHA-256 manifesti | PASS | 1,001 ta yozuv mos keldi |
| Final GOAT regressiya | **88/88 PASS** | 1–88 guruhlar; 0 fail, 0 skipped |
| Stage103 | 17/17 · 15/15 · 17/17 PASS | Unit · static · browser |
| Stage104 | 12/12 · 26/26 · 11/11 PASS | Unit · static · browser |
| Stage105 | 17/17 · 23/23 · 12/12 PASS | Unit · static · browser |
| Stage106 | 23/23 · 12/12 · 40/40 · 19/19 PASS | Worker · client · static · browser |
| Stage107 | 26/26 · 28/28 · 15/15 PASS | Unit · static · browser |
| Stage108 | 6/6 · 22/22 · 18/18 PASS | Unit · static · browser |
| Stage109 | 16/16 · 16/16 · 26/26 · 12/12 PASS | Unit · worker · static · browser |
| Stage110 | 18/18 · 20/20 · 21/21 PASS | Unit · static · browser |
| Stage111 static release gate | **13/13 PASS** | package, boot, backup schema, PWA, CI/deploy identity |
| Final GOAT production preflight | 48/48 PASS | Routing, compatibility, asset/CI checks |
| Final GOAT release-check | 9/9 PASS | Compatibility and release UI checks |
| Service Worker simulation | 14/14 PASS | Shell install, offline navigation, audio range response |
| Local HTTP smoke | 179/179 PASS | Local HTTP route and asset checks |
| Workflow YAML parse | PASS | Both workflow files parsed by PyYAML |
| Backup manager / adapter regression | 17/17 · 14/14 · 8/8 PASS | Schema-v3 manager · legacy manager · IndexedDB storage adapter |

Stage104–110 ko‘rsatilgan natijalar 88 guruhli regressiya runner ichidagi suite’lar va alohida Stage103 testlari bilan o‘lchangan. Guruh 44–64 vaqt chegarasini hisobga olib 44–52, 53–63 va 64–64 ga bo‘lib bajarildi; 21/21 komandalar muvaffaqiyatli yakunlandi.

Eslatma: `SHA256SUMS.txt` — Stage111 uchun yagona canonical full-repository manifest. `SHA256SUMS_STAGE103.txt` avvalgi Stage103 davridan qolgan tarixiy manifest bo‘lib, joriy Stage111 tree’ni to‘liq tasdiqlash uchun mo‘ljallanmagan va CI’da ishlatilmaydi.

## 3. Stage111 funksional acceptance — statuslar

| Talab | Holat | Dalil / cheklov |
|---|---|---|
| IndexedDB backup/restore kod yo‘li | PASS (statik + unit regression) | Schema v3, 4 audio DB; Stage95 storage adapter 8/8, schema-v3 full backup/restore manager 17/17, legacy backup manager 14/14 PASS |
| Native Chromium IndexedDB backup → restore → reload | NOT RUN | Yangi Stage111 browser acceptance skripti tayyor, lekin localhost navigatsiyasi host policy tomonidan `ERR_BLOCKED_BY_ADMINISTRATOR` bilan bloklandi; app assertion’lari bajarilmadi |
| Offline PWA cold-start native browser | NOT RUN | Stage111 acceptance script ichida CacheStorage/Service Worker, offline reopen va 390px viewport tekshiriladi; lokal host restriction sabab bajarilmadi |
| Service Worker simulyatsiyasi | PASS 14/14 | Simulyatsiya; native cold-start bilan bir xil emas |
| Android real-device acceptance | NOT RUN | Jismoniy Android qurilma ulanmagan; checklist alohida berilgan |
| GitHub Actions CI/CD | CONFIGURED, REMOTE NOT RUN | Workflow tayyor; GitHub repository’ga push qilinmagan va remote runner natijasi yo‘q |
| GitHub Pages deploy | NOT RUN | `deploy.yml` faqat muvaffaqiyatli CI’dan keyin aynan o‘sha commit’ni chiqaradi; live URL hali tasdiqlanmagan |
| SHA-256 source integrity | PASS — 1,012/1,012 files | Canonical `SHA256SUMS.txt` tekshiruvdan to‘liq o‘tdi; ZIP tashqi SHA-256 alohida beriladi |
| `final-goat` identity | PASS (source audit) | package, index, PWA manifest, Service Worker va GitHub Pages base path mos |
| ZIP + HTML entrypoint | PASS | 1,013 ZIP entries, CRC PASS, inner SHA 1,012/1,012; `index.html` ZIP rootida. HTML to‘liq platforma uchun `assets/`, `data/`, `audio/` va boshqa fayllar bilan birga bo‘lishi kerak |

## 4. Muhim kod tuzatishlari

1. `assets/js/core/boot.js`: Backup Manager `schemaVersion` tekshiruvi 2 dan 3 ga moslandi. Backup Manager o‘zi schema 3 e’lon qilgan, eski boot guard esa uni rad etardi.
2. `package.json`: package `ielts-boost-final-goat@111.0.0`, Node engine `>=24.0.0`; test scripts Stage103, 88 regression groups, Stage111 static/browser va FSRS v6 conformance testini qamrab oladi.
3. `index.html`, `manifest.webmanifest`, `sw.js`, `release-check.html` va release config: Stage111/Final GOAT identity va GitHub Pages relative path bilan moslandi.
4. `.github/workflows/ci.yml`: Node 24.22.3, Python 3.13, pinned Playwright/Chromium, SHA check, 88 regressiya guruhlari, Stage103 va Stage111 gates.
5. `.github/workflows/deploy.yml`: `workflow_run` orqali CI muvaffaqiyatli tugaganidan keyin aynan tekshirilgan `head_sha` checkout qilinadi; Pages deploy CI’dan oldin ishlamaydi va push vaqtida regressiya testini ikki marta takrorlamaydi.
6. Stage111 acceptance test synthetic learner ma’lumotlari va Blob’lardan foydalanadi; haqiqiy learner DB yoki mikrofonni ochmaydi.

## 5. Node / dependency muhiti

Ushbu ishchi container Node `22.16.0` bilan ishladi. Stage111 GitHub CI Node `24.22.3` ni o‘rnatadi. Mahalliy muhitda `npm install` registry tarmog‘i mavjud bo‘lmagani uchun bajarilmadi; shu sabab `ts-fsrs` v6 Node24 conformance testi lokalda bajarilmadi. Workflow’da dependency install va `tests/run_stage104_ts_fsrs_v6.mjs` tekshiruvi qo‘shilgan. Remote Actions muvaffaqiyati hali mavjud emas.

## 6. Android qabul sinovi — majburiy keyingi gate

`FINAL_GOAT_PRODUCTION_CHECKLIST_UZ.md` ichida Android Chrome orqali install, Reading/Listening/Writing/Speaking progress, test audio, backup export, restore, app restart, airplane-mode cold-start va qayta online update bosqichlari bor. Bu sinovlar GitHub Pages HTTPS deploy’dan keyin haqiqiy qurilmada bajarilishi shart.

## 7. Halol yakun

Stage111 kod va paket darajasidagi ish yakunlangan release candidate holatida. 88/88 historical regression va 13/13 Stage111 static gate PASS. Ammo “hamma narsa production’da to‘liq tasdiqlangan” deyish noto‘g‘ri bo‘ladi: Android real-device, Stage111 native-browser acceptance, live Actions va live Pages hali `NOT RUN`. Shu tashqi darvozalar ham PASS bo‘lgandagina release production-accepted hisoblanadi.
