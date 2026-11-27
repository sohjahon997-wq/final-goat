# IELTS Boost — Stage 76 Release Notes

**Release:** `76.0.0-production-final`

## Nimalar yakunlandi

- Barcha global release label va versiyalar yagona Stage 76 identifikatoriga keltirildi.
- Service Worker shell cache yangi release namespace’iga ko‘tarildi; shared audio va vocabulary cache nomlari saqlandi.
- 70 ta precache resursi build preflight orqali tekshiriladi.
- GitHub Pages uchun `.github/workflows/deploy.yml` qo‘shildi.
- Deploy’dan oldin 21 ta release/build nazorati ishlaydi.
- Release-check harness 82 bandli simulyatsiyada 81 PASS, 0 FAIL, 0 WARN va bitta fizik-qurilma `NOT TESTED` qaytardi.
- Curriculum, learner progress storage, backup schema va Stage 59–75 modullarining ichki versiyalari saqlab qolindi.

## Deploy

1. ZIP tarkibini `finally-` GitHub repository rootiga joylashtiring.
2. **Settings → Pages → Build and deployment → Source → GitHub Actions** ni tanlang.
3. `main` yoki `master` branch’ga push qiling.
4. Actions workflow tugagach `https://<account>.github.io/finally-/release-check.html` sahifasini oching.
5. Real Android Chrome’da PWA/offline/audio/backup tekshiruvlarini bajaring.

## Cheklovlar

- `index.html` to‘liq multi-file ilovaning entry sahifasi; `assets/`, `data/`, `audio/`, `icons/` bilan birga bo‘lishi kerak. Bu mustaqil bitta HTML fayl emas.
- Public GitHub Pages deploy va fizik Android qabul testi bajarilmagan.
- Publisher PDF va prompt screenshotlari ZIP ichiga qo‘shilmagan.
