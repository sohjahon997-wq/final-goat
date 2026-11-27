# Final GOAT Stage117 — Android Chrome / PWA Acceptance Checklist

**Target repository:** `final-goat`  
**Expected Pages path:** `https://<OWNER>.github.io/final-goat/`  
**App runtime:** Stage116 (`116.0.0-platform-optimization`)  
**Acceptance release:** Stage117

> Bu ro‘yxat real Android telefon va Chrome talab qiladi. Emulyator yoki lokal Chromium natijasi fizik qurilmadagi acceptance o‘rnini bosmaydi. Har bir qadamda qurilma modeli, Android versiyasi, Chrome versiyasi, sana va natijani yozib boring. Hozirgi paketdan oldindan PASS deb belgilangan real-device natijasi yo‘q.

## A. Deployment va birinchi ochilish

- [ ] GitHub Actions’dagi `Final GOAT · Pull Request CI` muvaffaqiyatli tugadi.
- [ ] `Deploy Final GOAT to GitHub Pages` muvaffaqiyatli tugadi.
- [ ] Workflow ichidagi post-deploy HTTPS acceptance barcha checks’ni PASS qildi.
- [ ] Android Chrome’da `/final-goat/` URL ochildi; `release-check.html` release preflight’i xatosiz tugadi.
- [ ] Address bar HTTPS ekanini tasdiqlang; `file://` yoki tasodifiy subpath ishlatilmagan.

## B. PWA installation va cold start

- [ ] Chrome menyusida Install app / Add to Home screen mavjud.
- [ ] O‘rnatilgan PWA ikonka, nom va splash ko‘rinishini tekshiring.
- [ ] PWA’ni yopib qayta oching; asosiy dashboard yuklanadi.
- [ ] Refresh va back navigation sinovlari ishlaydi.
- [ ] Service Worker `activated` holatiga o‘tganini Chrome DevTools/remote inspection orqali tasdiqlang.

## C. Responsive va accessibility

- [ ] 360–390 px viewport’da gorizontal scroll yo‘q.
- [ ] 412–430 px viewport’da dashboard, skill kartalari va modal ishlaydi.
- [ ] Portrait/landscape o‘zgartirishda kontent yo‘qolmaydi.
- [ ] Touch target’lar bosishga qulay; modal yopish va back tugmalari ishlaydi.
- [ ] Android system font scaling bilan matn kesilmaydi.
- [ ] Reduced motion va klaviatura/focus holatlari platformaga mos.

## D. Student workflow va progress saqlanishi

- [ ] Reading, Listening, Writing, Speaking va Vocabulary sahifalarini oching.
- [ ] Bitta mashqni bajaring; javob, natija va progress saqlanganini tekshiring.
- [ ] Sahifani refresh qiling; progress yo‘qolmasin.
- [ ] AWL/ACL progress va recognition/application ko‘rsatkichlarini tekshiring.
- [ ] Speaking recording ruxsatini faqat test uchun, aniq rozilik bilan bering; yozuv playback/delete amallarini tekshiring.

## E. Offline acceptance

1. Avval online paytda PWA’ni bir marta to‘liq oching.
2. Offline’da ishlashi kutilgan sahifa va audio treklarni oldindan bir marta online ochib oling. 84 audio trek birinchi install vaqtida majburan yuklanmaydi.
3. [ ] Airplane mode yoqing yoki Wi-Fi/mobile data’ni o‘chiring.
4. [ ] PWA cold-start’dan ochiladi.
5. [ ] Asosiy dashboard va oldindan keshlangan shell sahifalari ochiladi.
6. [ ] Oldindan yuklangan audio treklar offline eshitiladi.
7. [ ] Avval yuklanmagan audio/offline bo‘lmagan kontent uchun tushunarli xabar ko‘rsatiladi; soxta muvaffaqiyat ko‘rsatilmaydi.
8. [ ] Internetni qayta yoqing; app normal holatga qaytadi.

## F. Backup / restore va ma’lumotlar xavfsizligi

- [ ] Backup export yaratiladi va fayl qurilmaga tushadi.
- [ ] Backup ichida kerakli progress va mavjud local audio metadata bor.
- [ ] Restore’ni test nusxada bajarib, progress qayta tiklanganini tasdiqlang.
- [ ] Noto‘g‘ri yoki buzilgan backup rad qilinadi; amaldagi ma’lumot jim o‘chirib yuborilmaydi.
- [ ] Restore’dan oldin mavjud progressni alohida backup qiling.
- [ ] Private PDF yoki audio fayllar kutilmagan tarzda serverga yuborilmasligini tekshiring.

## G. Yakuniy dalil yozuvi

Quyidagi ma’lumotlarni `ANDROID_ACCEPTANCE_EVIDENCE.md` nomli alohida faylda qayd eting:

- Sana/vaqt va timezone
- Telefon modeli va Android versiyasi
- Chrome versiyasi
- Deployed commit SHA va Pages URL
- A–F bo‘limlaridagi PASS / FAIL / SKIP hamda xato matnlari
- Offline cold-start va backup/restore uchun qisqa video yoki ekran tasviri (shaxsiy ma’lumotlarsiz)

**Acceptance qoidasi:** real telefon sinovi bajarilmaguncha Android/PWA real-device statusi `NOT RUN` bo‘lib qoladi. Browser smoke yoki CI PASS uni almashtirmaydi.
