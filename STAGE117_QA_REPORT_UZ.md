# Stage117 — Final Independent Acceptance QA Report

## 1. Release identifikatsiyasi

- **Repository slug:** `final-goat`
- **Final acceptance package:** `117.0.0-final-acceptance`
- **App runtime saqlangan:** Stage116 · `116.0.0-platform-optimization`
- **Canonical compatibility contract:** `92.0.0-final-goat`
- **Yakuniy artefaktlar:** ZIP repository + `index.html` asosidagi alohida HTML nusxa

Stage117 yangi o‘quv funksiyalarini qo‘shish bosqichi emas. Bu Stage116 ilovasini saqlab, CI/CD, source integrity, public Pages artifact, post-deploy va yakuniy qabul jarayonlarini mustahkamlash bosqichi.

## 2. Stage117’da amalga oshirilgan ishlar

1. `.github/workflows/ci.yml` qayta tuzildi: push, pull request va manual dispatch; Node.js 26.13.1; Python 3.13; Playwright Chromium; FSRS v6; tarixiy regression guruhlari 1–90; Stage103 va Stage111–117 testlari.
2. `.github/workflows/deploy.yml` xavfsiz deploy oqimiga o‘tkazildi: faqat muvaffaqiyatli `push`; faqat shu repository; faqat `main`/`master`; tekshirilgan `head_sha`; yangi push chiqqan bo‘lsa eski commit deploy qilinmaydi.
3. Pages deploy butun repository rootini ochmaydi. `tools/build_pages_artifact.py` strict allowlist bo‘yicha faqat app runtime fayllarini va release-check uchun kerak bo‘lgan ikkita qo‘shimcha manbani yig‘adi.
4. Testlar, ichki QA reportlar, tool’lar, publisher PDF/arxivlar, key va lokal konfiguratsiya public Pages artifact’ga kiritilmaydi. Release-check sahifasi ularni tekshirishi uchun faqat `.github/workflows/ci.yml` va `.github/workflows/deploy.yml` ning o‘zi public allowlist’da bor; boshqa `.github` kontenti chiqarilmaydi. Live verifier deploy’dan keyin shu ikki workflow URL’ini ham HTTP 200 bilan tasdiqlaydi.
5. Local Pages HTTP smoke Service Worker shell, 84 audio yo‘li, PWA manifest, `.nojekyll`, path traversal va public tree exclusion’larini tekshiradi. Public runtime papkalari ichidagi nested symlink’lar ham build’dan oldin rad etiladi; bu tashqi fayllarning tasodifan Pages’ga ko‘chib ketishini to‘sadi.
6. Deploy’dan so‘ng live HTTPS verifier Pages URL, barcha Service Worker shell fayllari va 84 Listening MP3 route’larini tekshiradi.
7. GitHub upload bo‘yicha o‘zbekcha qo‘llanma va real Android Chrome/PWA acceptance checklist qo‘shildi.

## 3. Lokal tekshiruvlar

| Tekshiruv | Natija | Talqin |
|---|---:|---|
| Workflow YAML parse | PASS | `ci.yml` va `deploy.yml` YAML sifatida o‘qiladi |
| Stage117 static QA | 34/34 PASS | Workflow, permission, hash contract, Pages allowlist va release policy |
| Pages artifact build | PASS | Allowlist bilan 355 fayl, 97,122,230 bytes |
| Service Worker shell | 171/171 | Shell URL’larning barchasi artifact’da mavjud va HTTP orqali served |
| Local Pages HTTP smoke | 22/22 PASS | 84 audio route, PWA manifest, base-path, `.nojekyll`, traversal va exclusions |
| Nested symlink exfiltration guard | 1/1 PASS | Runtime papkadan tashqi faylni symlink orqali public artifact’ga olib kirishga urinish rad etildi |
| Release-check Node test | 14/14 PASS | Final GOAT release UI va deploy gate checks |
| Production preflight | 55/55 PASS | Mavjud ilova, PWA, module, audio, Stage115/116 va Stage117 workflow contracts |
| ZIP CRC | PASS | Yakuniy ZIP ichida CRC error yo‘q |
| SHA-256 manifest | PASS | Repository source fayllariga yakuniy manifest qayta hisoblangan |

**Qo‘shimcha qayta yugurtirilgan regressiyalar:** Stage103 ACL **17/17 unit + 15/15 static**; Stage111 static **13/13**; Stage112 static **17/17** va browser smoke **7/7**; Stage113 Writing **19/19 unit + 24/24 static**, local-PDF browser **5 PASS / 3 SKIP**; Stage114 source-reading **61/61**, PDF identity **8/8**, Reading **409/409**, runtime **14/14**, analytics **16/16**, curriculum **29/29**, baseline **16/16**; Stage115 **13/13 unit + 17/17 static + 8/8 browser**; Stage116 storage **25/25**, Service Worker **8/8**, static **20/20**, browser **10/10**. Stage111 full Chromium/IndexedDB acceptance sandbox blokirovkasi tufayli lokalda qayta o‘tkazilmadi.

**Eslatma:** yuqoridagi lokal natijalar Stage117 implementatsiyasi va local Pages artifact’iga taalluqli. Ular GitHub-hosted runner yoki public deployment natijasi emas.

## 4. GitHub Actions workflow dizayni

### `ci.yml`

- `push` → `main` yoki `master`
- `pull_request` → `main` yoki `master`
- `workflow_dispatch` → qo‘lda validation
- CI permissions: faqat `contents: read`
- Node `26.13.1`, Python `3.13`
- Python browser dependencies exact version bilan pin qilingan
- Source SHA-256 testdan oldin va keyin tekshiriladi
- Tarixiy Final GOAT 1–90 guruh, Stage103 va Stage111–117 testlari ishlaydi

### `deploy.yml`

- Named CI workflow tugagandan keyin ishga tushadi.
- Faqat `conclusion == success`, event `push`, same repository va `main`/`master` shartlari bajarilsa deploy qiladi.
- Exact successful `head_sha` checkout qilinadi.
- Remote branch SHA tekshiriladi; stale commit deploy qilinmaydi.
- Pages permission deploy job doirasida `pages: write` va `id-token: write` bilan cheklangan.
- Public allowlist artifact quriladi va lokal HTTP acceptance’dan o‘tadi.
- Deploy’dan keyin public HTTPS test bajariladi.
- Oldingi workflow’dan artifact yuklanmaydi.

## 5. Haqiqiy ochiq cheklovlar — yashirilmagan

### A. GitHub-hosted Actions va public Pages — NOT RUN

Bu ish sessiyasida foydalanuvchining GitHub hisobiga push qilish yoki repository Settings’ni o‘zgartirish mumkin emas. Workflow fayllari tayyor va YAML/static acceptance’dan o‘tgan, lekin GitHub-hosted runner natijasi hamda public deploy faqat repository’ga commit/push qilingandan keyin olinadi.

### B. Android real qurilma / PWA offline cold-start — NOT RUN

Bu uchun haqiqiy Android telefon zarur. `ANDROID_ACCEPTANCE_CHECKLIST_UZ.md` real qurilmada tekshirilishi kerak bo‘lgan oqimlarni o‘z ichiga oladi. Isolated Chromium test real Android qurilma acceptance o‘rnini bosmaydi.

### C. Full app browser boot — lokal sandbox block

Avvalgi Stage116 tekshiruvlarida localhost browser boot `ERR_BLOCKED_BY_ADMINISTRATOR` bilan bloklangan. GitHub Actions runner Playwright Chromium’ni o‘zi o‘rnatadi va Stage111 browser acceptance’ni qayta bajaradi. Hozirgi sandbox’da full-app boot PASS deb ko‘rsatilmaydi.

### D. FSRS v6 conformance — Node26 runner talab qiladi

Lokal konteyner Node22 muhitida; loyiha `ts-fsrs` v6 uchun Node26 talab qiladi. Workflow Node26.13.1 ishlatadi va `tests/run_stage104_ts_fsrs_v6.mjs` ni bajaradi. Shu sababli bu test workflow ishga tushmaguncha `NOT RUN locally / CI-configured`.

### E. Stage113 personal PDF fixtures

Exact-page Writing browser testlari uchun foydalanuvchining shaxsiy PDF fixture’lari kerak. Ular hozirgi ish papkasida bo‘lmagani uchun shu fixture’ga bog‘langan testlar SKIP bo‘lib qoladi; test natijasini sun’iy PASS qilinmaydi.

### F. npm package-lock — reproducibility debt

Repository’da `package-lock.json` mavjud emas. `package.json` ichidagi direct `ts-fsrs` versiyasi va `srs-kit` override aniq pin qilingan, CI `npm ls` bilan tekshiradi, ammo transitive npm dependency graph lockfile bilan muzlatilmagan. Internetga ega Node26 muhitida lockfile generatsiya qilinib, ko‘rib chiqilgach commit qilinishi va CI `npm ci` ga o‘tkazilishi tavsiya etiladi. Sun’iy/fake lockfile kiritilmadi.

## 6. Yakuniy status

- **Stage117 code/config implementation:** DONE.
- **Local Stage117 static + Pages artifact QA:** PASS.
- **ZIP CRC + SHA-256:** PASS.
- **GitHub Actions hosted run:** PENDING USER REPOSITORY PUSH.
- **GitHub Pages live verification:** PENDING SUCCESSFUL DEPLOY.
- **Physical Android PWA acceptance:** NOT RUN.
- **Final independent acceptance overall:** CONDITIONAL — tashqi CI, public Pages va real Android bosqichlari hali dalil talab qiladi.

Bu hisobot butun platformani avtomatik ravishda IELTS 9/10 metodologik bahosiga tenglashtirmaydi. Stage117 release engineering va texnik acceptance holatini baholaydi; IELTS pedagogik samaradorligi uchun o‘quvchi natijasi va mustaqil metodologik audit alohida kerak.
