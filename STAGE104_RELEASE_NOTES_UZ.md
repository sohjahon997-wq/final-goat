# IELTS Boost — Stage 104 Release Notes

**Release:** `104.0.0-fsrs6-study-plan`  
**Bosqich:** FSRS-6 migration safety, separate learning dimensions, 84-day exam plan  
**Asosiy qoida:** yangi scheduler yaratmasdan, mavjud Stage 89 FSRS-6 scheduler'ini kengaytirish.

## Amalga oshirilgan ishlar

1. **Bitta scheduler.** Stage 104 alohida scheduling algoritmi yaratmaydi. U Stage 89 FSRS-6 runtime'ining policy va migration qatlami hisoblanadi.
2. **Nondestructive migration.** `stage89FSRS` schema 2 ga ko'tariladi; noma'lum property'lar, mavjud card ID'lar, card obyektlari va barcha review rows saqlanadi. Review history endi 500 yozuv bilan kesilmaydi.
3. **Tanish va Qo'llash.** ACL recognition card ID `acl:<id>` bo'lib qoladi. Application card ID `acl:<id>:application`. Ularning card state, due date, review history va counters alohida yuritiladi, ammo ikkalasi ham bir Stage 89 scheduler orqali boshqariladi.
4. **Rating.** Again, Hard, Good, Easy mavjud FSRS grade mapping'i bilan saqlanadi.
5. **Retention.** Yangi profilning boshlang'ich desired retention qiymati 90%. Avvaldan mavjud foydalanuvchining retention afzalligi migratsiya vaqtida reset qilinmaydi. UI'da ruxsat etilgan diapazon 80–97%.
6. **84 kunlik reja.** Imtihon kuni ham oynaga kiradi; oyna imtihon sanasidan 83 kun oldin boshlanadi. Imtihon sanasi learner-local date (`YYYY-MM-DD`) sifatida yoziladi. Rejalashtirilgan keyingi due date imtihon kunining oxiridan o'tmaydi.
7. **Tarixni ko'rish.** Review history filter va pagination bilan o'qiladi; ko'rsatish limiti tarix yozuvlarini o'chirmaydi.
8. **CI conformance.** `ts-fsrs@6.0.1` va `@open-spaced-repetition/srs-kit@1.0.1` aniq versiyada pinlandi. Node.js `24.22.3` muhitida FSRS-6 modelini explicit tanlaydigan conformance testi GitHub Actions workflow'lariga qo'shildi. Bu paket CI tekshiruvi uchun; browser runtime'da ikkinchi scheduler yaratmaydi.

## O'zgartirilgan asosiy fayllar

- `assets/js/stages/stage89-fsrs-scheduler.js`
- `assets/js/stages/stage104-fsrs-study-plan.js`
- `assets/js/stages/stage90-learning-loop.js`
- `assets/js/stages/stage103-acl-collocation.js`
- `assets/js/core/boot.js`
- `data/stage89-fsrs.json`
- `data/stage104-fsrs-study-plan.json`
- `data/stage92-final-release.json`
- `data/stage91-production-hardening.json`
- `sw.js`, `index.html`, `manifest.webmanifest`, `release-check.html`
- `.github/workflows/ci.yml`, `.github/workflows/deploy.yml`
- Stage 103/104 va Final GOAT test/CI fayllari.

## Ma'lumot migratsiyasi haqida

Stage 104 eski kartalarni qayta nomlamaydi va review logni qayta yozmaydi. `acl:<id>` kartalari Recognition/Tanish sifatida interpretatsiya qilinadi; Application/Qo'llash uchun yangi, alohida ID ishlatiladi. Application dalillari Stage 88 Vocabulary Master state'ini almashtirmaydi.

Test fixture'da 725 legacy review rows va barcha card'lar migratsiyadan oldingi holatiga byte-for-byte mazmunan mos saqlanishi tekshirildi; migratsiyadan so'ng 520 qo'shimcha review qo'shib 500-record trimming yo'qligi tekshirildi. Bu test fixture natijasi; foydalanuvchining real qurilmasidagi backup hali alohida acceptance jarayonida tekshirilishi kerak.

## Chegaralar va ochiq tekshiruvlar

- Lokal ish muhiti Node 22.16 bo'ldi; npm registry DNS ulanishi ishlamagani sababli `ts-fsrs@6.0.1` real package install va uning Node 24 conformance script'i lokalda bajarilmadi.
- GitHub Actions Node 24.22.3 workflow'i va conformance komandasi tayyorlandi, ammo bu chatdan haqiqiy GitHub remote workflow run ishga tushirilmadi. Shuning uchun remote Node 24 conformance natijasi hozircha **kutilmoqda**, PASS deb belgilanmagan.
- Android fizik qurilma va public GitHub Pages acceptance Stage 111 doirasida.
- ZIP ichiga Pearson ACL'ning mualliflik huquqi bilan himoyalangan to'liq 2,469-item ro'yxati qo'shilmagan. Stage 103 import vositasi foydalanuvchining o'zidagi ruxsatli nusxadan foydalanish uchun qoladi.
