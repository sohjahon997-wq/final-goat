# IELTS Boost Final GOAT — Stage117 o‘rnatish qo‘llanmasi

**Final acceptance:** `117.0.0-final-acceptance`  
**Application runtime:** Stage116 (`116.0.0-platform-optimization`)  
**Compatibility contract:** `92.0.0-final-goat`  
**GitHub repository slug:** `final-goat`

## GitHub Pages

1. `finally-goat-stage117.zip` arxivini oching.
2. Arxiv ichidagi barcha fayl va papkalarni `final-goat` repository rootiga joylang; tashqi `finally-goat-stage117/` katalogini yaratmang.
3. GitHub’da **Settings → Pages → Build and deployment → Source → GitHub Actions** ni tanlang.
4. `main` yoki `master` branch’ga push qiling.
5. `Final GOAT · Pull Request CI` muvaffaqiyatli yakunlangach, `Deploy Final GOAT to GitHub Pages` avtomatik ishlaydi. U aynan tekshirilgan commit’ni, faqat allowlist public fayllarini deploy qiladi.
6. Deploy logidagi post-deploy verifier barcha 171 Service Worker shell yo‘li va 84 audio yo‘lini tekshiradi. So‘ng `https://<OWNER>.github.io/final-goat/` sahifasini oching.

## Ikki GitHub Actions workflow

- `.github/workflows/ci.yml` — push, pull request va manual validation.
- `.github/workflows/deploy.yml` — faqat muvaffaqiyatli, shu repository ichidagi `main`/`master` push’ini Pages’ga chiqaradi.

GitHub Pages source `GitHub Actions` bo‘lishi shart. `github-pages` environment uchun required reviewer/protection qo‘shish tavsiya etiladi. Qo‘shimcha secret yoki PAT talab qilinmaydi.

## Mahalliy server

PWA/Service Worker secure context talab qilgani uchun faylni `file://` orqali emas, HTTP server orqali sinang:

```bash
python3 -m http.server 8000
```

So‘ng `http://localhost:8000/` ni oching. Repository Pages base-path acceptance:

```bash
python3 tools/build_pages_artifact.py --output /tmp/final-goat-pages
python3 tests/run_stage117_pages_smoke.py --site /tmp/final-goat-pages
```

## Android acceptance

Real Android Chrome/PWA tekshiruvlari uchun `ANDROID_ACCEPTANCE_CHECKLIST_UZ.md` ga qarang. Bu sinovlar real telefon talab qiladi; mahalliy sandbox natijalari ularning o‘rnini bosa olmaydi.

## SHA-256

Repository rootida:

```bash
sha256sum --check SHA256SUMS.txt
```

ZIP uchun `finally-goat-stage117.zip.sha256` ham beriladi.

## Muhim

`index.html` va `finally-goat-stage117.html` alohida self-contained ilova emas. HTML `assets/`, `data/`, `audio/`, `icons/`, `sw.js` va boshqa runtime resurslari bilan birga ishlaydi. Publisher PDF’lar repository yoki Pages artifact’iga kiritilmagan; o‘quvchi ularni o‘z qurilmasidan lokal ochadi.
