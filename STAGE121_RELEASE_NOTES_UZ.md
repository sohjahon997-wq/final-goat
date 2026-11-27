# Stage121 — Final GOAT repository audit va CI/CD hardening

## Asosiy o‘zgarishlar

- Stage100/101/102 browser acceptance export’lari `docs/` source evidence fayllarini o‘zgartirmasdan vaqtinchalik katalogga yoziladi.
- Stage120 dead-code scan QA/report hujjatlarini runtime reference sifatida hisoblamaydi; 47 ta tarixiy stage fayli tekshirildi, o‘chirishga yaroqli isbotlangan orphan topilmadi.
- Stage76, Stage87/88, Stage89/90 va Stage99 preflight tekshiruvlari eski reliz/vocabulary arxitekturasi emas, amaldagi Stage120 Service Worker va selective shard-loader kontraktini tekshiradi.
- Stage104 test fixture production dependency order’ni takrorlaydi; Stage104 browser selector aniq panelga toraytirildi.
- Stage111 acceptance app release `116.0.0-platform-optimization` va Service Worker release `120.0.0-lazy-mock-and-selective-recall` identifikatorlarini alohida tekshiradi.
- `.npmrc` `engine-strict=true` bilan Node `>=24.0.0` talabini npm qatlamiga ham qo‘llaydi.
- `tests/run_stage121_release_gate.py` va `npm run test:stage121` CI/deploy permissions, exact action pins, test integrity, credentials, dependency contract va release wiring’ni tekshiradi.
- `.github/workflows/ci.yml` historical 1–90, Stage103, Stage111–121 acceptance’ni pinlangan runner’da bajaradi.
- `.github/workflows/deploy.yml` faqat successful same-repository main/master push’dan, CI’dan o‘tgan aynan o‘sha commit’ni Pages’ga chiqaradi; stale commit rad etiladi.
- `SHA256SUMS.txt` 1,158 ta barqaror source/config/document faylini qamrab oladi.

## Runtime’da ataylab o‘zgartirilmaganlar

- App package/runtime version `120.0.0`, Stage92 compatibility contract va Stage120 Service Worker shell identity o‘zgarishsiz saqlandi.
- 47 ta tarixiy stage fayli isbotlangan holda referenced; ularni avtomatik o‘chirish bajarilmadi.
- Cloudflare Worker secrets va Turnstile qiymatlari bo‘sh qoladi; front-end’ga API secret kiritilmadi.

## Muhim limitation

`package-lock.json` yo‘q. Registry DNS `EAI_AGAIN` sabab npm integrity metadata olinmadi. Fake lockfile qo‘shilmadi. CI exact direct package pin/override va `npm ls` bilan package tree’ni tekshiradi, lekin lockfile-frozen install emas. Network-enabled Node26 muhitida haqiqiy lockfile yaratib, tekshirib, keyin `npm ci` ga o‘tish kerak.

Stage111 browser acceptance joriy sandbox’da `ERR_BLOCKED_BY_ADMINISTRATOR` bilan to‘xtadi; Stage113 uchta PDF exact-page check lokal fixture yo‘qligi sabab SKIP; Node26 FSRS conformance testi ham mahalliy Node22 va o‘rnatilmagan `ts-fsrs` sabab bajarilmadi. Hosted GitHub Actions, public Pages deployment, Cloudflare Worker deploy va Android qurilma acceptance hali bajarilmagan.
