# Final GOAT Stage121 — GitHub Actions va Pages qo‘llanmasi

Repository slug: `final-goat`  
ZIP: `finally-goat-stage121.zip`

## Repository ichidagi workflow fayllari

| Fayl nomi | Vazifasi |
|---|---|
| `.github/workflows/ci.yml` | Push, pull request va manual validation; Node26/Python3.13; SHA-256; tarixiy 1–90 regressiya; Stage103 va Stage111–121 acceptance; FSRS v6 conformance |
| `.github/workflows/deploy.yml` | Faqat muvaffaqiyatli, aynan shu repository’dan `main`/`master` push CI’dan keyin Pages deploy; aniq commit tekshiruvi; allowlisted artifact; live HTTPS smoke |

To‘liq YAML kodlari ZIP ichida ushbu nomlar bilan tayyor. Ularni boshqa fayl nomiga o‘zgartirmang, chunki `deploy.yml` `ci.yml` workflow nomi va workflow-run event’iga bog‘langan.

## Bir martalik GitHub sozlamasi

1. Repository slug aynan `final-goat` bo‘lsin.
2. ZIP ichidagi fayllarni repository root’iga chiqaring; tashqi papkani ichma-ich upload qilmang.
3. **Settings → Pages → Build and deployment → Source** bo‘limida **GitHub Actions** ni tanlang.
4. `main` yoki `master` ga push qiling.
5. **Actions** ichida avval **Final GOAT · Pull Request CI**, keyin muvaffaqiyatli push bo‘lsa **Deploy Final GOAT to GitHub Pages** ni kuzating.

PR va `workflow_dispatch` faqat test qiladi, avtomatik publish qilmaydi. Deploy faqat muvaffaqiyatli, same-repository push’dan keyin ishlaydi va CI tekshirgan SHA branch’ning hozirgi HEAD’i ekanini qayta tekshiradi. PAT shart emas.

## Toolchain va npm

- Node `26.13.1`; loyiha talabi `>=24.0.0`. `.npmrc` `engine-strict=true` bilan eski Node’da install’ni to‘xtatadi.
- Python `3.13`, `playwright==1.65.2`, `PyYAML==6.0.3`.
- npm: `ts-fsrs@6.0.1`, `srs-kit@1.0.1` exact override.

**Lockfile holati:** hozircha `package-lock.json` yo‘q. CI exact direct dependency + override o‘rnatadi va `npm ls` bilan haqiqiy versiyalarni tekshiradi. Ushbu muhitda npm registry DNS `EAI_AGAIN` xatosi bergani uchun haqiqiy integrity hash’li lockfile yaratib sinashning imkoni bo‘lmadi; qo‘lda soxta lockfile qo‘shilmadi. To‘liq lockfile reproducibility uchun keyin network-enabled Node26 muhitida `npm install --package-lock-only`, lockfile review, commit va CI’da `npm ci` ga o‘tish talab etiladi.

## Lokal ishga tushirish

```bash
sha256sum --check SHA256SUMS.txt
python3 -m pip install -r requirements-ci.txt
python3 -m playwright install --with-deps chromium
npm install --ignore-scripts --no-audit --no-fund --no-package-lock --no-save
npm ls ts-fsrs @open-spaced-repetition/srs-kit
npm test
```

`npm test` tarixiy regression va Stage117–121 yakuniy acceptance’ni bajaradi. Uni Node `>=24` bilan ishlating.

## Ochiq qolgan tashqi acceptance

GitHub Actions hosted run, public Pages deploy, Cloudflare Worker secrets/live Smart Fix va real Android qurilma sinovi faqat repository egasi yoki real qurilmada bajariladi. ZIP ichidagi lokal test PASS natijasi bu tashqi ishlar bajarilganini anglatmaydi.
