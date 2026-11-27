# Stage120 Release Notes — Final GOAT 120.0.0

## Release mazmuni

- Stage31 Mock Studio (88,017 bayt) `legacy-core.js`dan alohida `stage120-mock-studio.js` moduliga ko‘chirildi.
- Modul Mock route ochilganda lazy-load qilinadi; Service Worker shell’ga oldindan kiritilmaydi, runtime cache orqali saqlanadi.
- Compatibility core 460,549 baytga tushdi (Stage119 baseline’dan 81,722 bayt / 15.07% kichik).
- `vocabNote` uchun kanonik resolver qo‘shildi; eski Stage35 wrapper endi aniqlangan funksiya ustiga ishlaydi.
- Recall-game standart yo‘li 19K to‘liq yozuvni yuklamaydi; metadata index’dan tanlangan 5 ta to‘liq yozuv bilan ishlaydi.
- FSRS due review’lari cheklanmaydi; yangi so‘z limiti natija/yuklama proksisiga moslanadi va 20/kun uchun opt-in talab qilinadi.
- Stage100–102 browser testlari registry `init()` kontraktiga moslashtirildi.
- Stage107, 112, 114 tarixiy QA shartlari Stage120 cache/package identifikatorlariga yangilandi; Stage116 learner-facing app identity va Stage92 baseline o‘zgartirilmadi.
- GitHub Actions Stage120 acceptance’ni qo‘shadi va Node26’da pinned FSRS v6 conformance’ni ishga tushiradi.

## QA

- Stage120: browser 19/19 + 11/11 + 15/15; unit/integration 9/9, 6/6, 9/9, 6/6; static 30/30; release 14/14; preflight 55/55.
- Stage117 CI/CD acceptance: static 36/36, Pages artifact 401 files / 99,399,518 bytes, Service Worker shell 162/162, HTTP smoke 25/25, symlink guard 1/1.
- Stable `SHA256SUMS.txt`: 1,154 source/config/document files; only two explicitly declared self-generated Stage117 reports are excluded.
- Stage118 regression: 7/7 + 9/9 + 28/28.
- Stage119 regression suites va 30/30 static QA PASS.
- Stage103, 105–116 tarixiy browser/static/unit acceptance’lari hisobotda keltirilgan natijalarga ko‘ra PASS.

## Ochiq deployment talablari

Cloudflare Worker secrets, origin/hostname va unique rate-limit namespace, `endpoint_url`, Turnstile public site key, GitHub Actions remote run, public Pages verification, Node26 ts-fsrs v6 conformance va real Android acceptance hisob egasi/CI muhitida yakunlanishi kerak. Bu paket ularni bajarilgan deb ko‘rsatmaydi.

## Fayl siyosati

- 47 ta tarixiy `stage*.js` fayli o‘chirilmagan: barchasida runtime literal reference mavjud.
- Publisher PDF/RAR yoki API secret qo‘shilmagan.
- Learner progress, IndexedDB schema va localStorage namespace’lar ataylab migratsiya qilinmagan.
