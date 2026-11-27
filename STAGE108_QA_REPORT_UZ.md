# IELTS Boost — Stage 108 QA hisoboti

**Release:** `108.0.0-speaking-exam-recording-mode`  
**Compatibility contract:** `92.0.0-final-goat`  
**Manba:** Stage 107 to‘liq loyiha ZIP’i  
**Holat:** lokal unit, static, browser va oldingi bosqichlar regression tekshiruvlari PASS

## 1. Scope va integratsiya

Stage 108 mavjud Stage 99 Speaking Mock Engine’ni imtihon tartibidagi vaqtli recording/rehearsal oqimiga kengaytiradi. Yangi audio recorder yoki ikkinchi IndexedDB yaratilmagan.

- Part 1: Stage 99 mock bankidagi 8 savolning har biri uchun 30 soniyalik practice pacing timer.
- Part 2: 60 soniya tayyorgarlik, so‘ng 120 soniyagacha uzluksiz speaking turn.
- Part 3: Stage 99 mock bankidagi 6 savolning har biri uchun 45 soniyalik practice pacing timer.
- Part 1/3 timerlari savolni avtomatik almashtirmaydi; o‘quvchi keyingi promptga o‘zi o‘tadi.
- Deadline va elapsed evidence wall-clock timestamp’lar bilan saqlanadi; modal yopilishi timer muddatini pauza qilmaydi.
- Part 2 yozuv ishlatilganda mikrofonga ruxsat olingach va `MediaRecorder.start()` chaqirilgach 120 soniyalik speaking clock boshlanadi.
- 120 soniyada faol recording avtomatik to‘xtaydi va audio lokal store’ga yoziladi. Mikrofonsiz ham aynan shu vaqt bilan rehearsal mavjud.
- Part 2 tugamaguncha Part 3 bloklanadi.
- Audio playback, download va delete mavjud.

Part 1/3 dagi 30/45 soniya — mashq uchun pacing target; bu rasmiy IELTS examiner har bir savolga shuncha vaqt ajratadi degan da’vo emas.

## 2. Saqlash va eski ma’lumotlar bilan moslik

Quyidagi mavjud identifikatorlar saqlangan:

- State key: `stage99SpeakingMock`
- IndexedDB: `ielts-boost-stage99-speaking-mock-audio-v1`
- Object store: `clips`
- Stage 99 module identity: `99.0.0-speaking-mock-engine`
- Stage 99 original mock bank: 8 ta mock set, 120 ta prompt elementi

Legacy attempt’larda Stage 108 timer maydonlari bo‘lmasa, ular xavfsiz normalizatsiya qilinadi. Mavjud clip ID’lari va history yozuvlari qayta nomlanmaydi. Stage 95 Backup Manager v3 avvalgi Stage 99 audio DB’ni zaxiralashda davom etadi.

## 3. Fokus testlari

| Tekshiruv | Natija |
|---|---:|
| Stage 108 Unit | **6/6 PASS** |
| Stage 108 Static QA | **22/22 PASS** |
| Stage 108 Chromium browser | **18/18 PASS** |
| Stage 99 unit regression | **6/6 PASS** |
| Stage 99 static regression | **27/27 PASS** |
| Stage 99 browser regression | **18/18 PASS** |

Browser acceptance covers:

1. Stage 108 contract haqiqiy Stage 99 engine bilan init bo‘lishi.
2. Part 1 timer 30 soniyada tugashi, ogohlantirishi va promptni avtomatik almashtirmasligi.
3. Restart va keyingi savol uchun yangi mustaqil timer.
4. 8 ta Part 1 promptdan Part 2 cue card’ga o‘tish.
5. Part 2 60 soniyalik preparation.
6. 60 soniya tugagach recording boshqaruvining ochilishi.
7. Recording timer’ining mikrofon ruxsati va recorder start’dan keyin boshlanishi.
8. 120 soniyada recorder auto-stop va lokal audio saqlanishi.
9. Part 3 faqat Part 2 yakunlangach ochilishi; har savolga 45 soniya berilishi.
10. History playback va audio delete.
11. Mikrofon ishlatilmagan holatda ham Part 2 timer/rehearsal.
12. 390px mobil viewport va Escape modal yopilishi.
13. Browser console’da uncaught xato yo‘qligi.

## 4. To‘liq loyiha regressiyasi va release gates

| Tekshiruv | Natija |
|---|---:|
| Final GOAT CI command groups | **81/81 PASS** |
| Final GOAT production preflight | **48/48 PASS** |
| Final GOAT release-check | **9/9 PASS** |
| Service Worker simulation | **14/14 PASS** |
| HTTP smoke | **173/173 PASS** |

81 command group quyidagi yetti diapazonda ketma-ket bajarilgan va merge qilingan: `1–22`, `23–43`, `44–64`, `65–70`, `71–74`, `75–78`, `79–81`.

Service Worker simulyatsiyasida ixtiyoriy icon asset mavjud bo‘lmagani haqida warning chiqishi mumkin; ixtiyoriy icon install’ni to‘xtatmaydi. Required shell resource’lar esa tekshirildi.

## 5. Himoyalangan ma’lumotlar

- `data/app-data.json` SHA-256: `22377d879f5d087a96a11f8f4e6723b7d416a4dc3d08cbffa56e705ab179d44d`.
- `data/vocabulary-index.json` SHA-256: `93ede67d828ea7922e45365fd8f5821eea2356053ba7c998a478d88089497051`.
- 84 kunlik curriculum va Reading article’dagi 12 ta kundalik so‘z saqlangan.
- Stage 103 ACL va Stage 104 FSRS ma’lumotlari o‘zgartirilmagan.
- Stage 105/106/107 modullari saqlangan.
- Public ZIP’ga foydalanuvchining shaxsiy progressi, audio bloblari, `.env`, `.dev.vars`, API secret, PDF yoki RAR manba arxivlari kiritilmagan.

## 6. Ma’lum cheklovlar va Stage 111 acceptance

- Chromium testlarida `getUserMedia` va `MediaRecorder` synthetic adapter bilan almashtirilgan. Bu browser flow, state transition, timeout va clip-control xatti-harakatlarini tekshiradi; fizik mikrofon sifati yoki qurilma drayverini tekshirmaydi.
- Test originida real persistent IndexedDB mavjud bo‘lmagani uchun in-memory fallback ishlatilgan. Static contract mavjud Stage 99 IndexedDB nomi/store’ini qayta ishlatishini tasdiqlaydi, lekin haqiqiy Android qurilmada saqlashni isbotlamaydi.
- Haqiqiy Android Chrome/Browser, Bluetooth headset, permission-denied/revoked qurilma holatlari, live GitHub Pages cold start va fizik mikrofon acceptance Stage 111 da bajariladi.
- Recording uchun secure context (HTTPS yoki localhost), browser MediaRecorder qo‘llab-quvvatlashi va foydalanuvchining mikrofon ruxsati kerak. Ruxsat bo‘lmasa mikrofonsiz timed rehearsal ishlaydi.
- Stage 108 audio’ni tashqi serverga yubormaydi; transcript, pronunciation assessment yoki IELTS band chiqarmaydi.

## 7. Xulosa

Stage 108 scope’ida belgilangan timerlar, mavjud recorder/IndexedDB bilan integratsiya, audio boshqaruvlari, mobil browser oqimi va eski Stage 99 mosligi lokal test muhitida tekshirildi. To‘liq 81-guruh regression va release gate’lar PASS. Haqiqiy qurilma acceptance Stage 111 ga qoldirilgan va bajarildi deb ko‘rsatilmaydi.
