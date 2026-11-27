# Stage 103 — Academic Collocation Lab

## Tasdiqlangan vazifa

Pearson Academic Collocation List (ACL) asosida 2,469 collocation uchun strukturali o‘quv oqimi: POS pattern bo‘yicha ko‘rish, gapdagi bo‘sh joyni to‘ldirish/tanlash, Writing va Speaking uchun original kontekstda qo‘llash hamda tanish va qo‘llash dalillarini alohida saqlash.

## Manba va metodologik aniqlik

- Manba: *The Academic Collocation List (ACL)*, Pearson PTE Academic / 2021 Teachers PTE Academic Collocation List.
- Mualliflar: Kirsten Ackermann va Yu-Hua Chen.
- Korpus: Pearson International Corpus of Academic English (PICAE).
- To‘liq ro‘yxat: 2,469 raqamlangan birlik.
- ACL IELTS tashkilotlari tomonidan ishlab chiqilgan rasmiy IELTS listi emas; u akademik ingliz tili uchun yordamchi manba.
- `ACL.pdf` infografikasidagi POS taqsimoti: adjective+noun 1,773; verb+noun 310; adverb+adjective 124; adverb+past participle 124; noun+noun 62; verb+adjective 30; verb+adverb 29; adverb+verb 17. Jami 2,469.

## Public package va import siyosati

Public ZIP ichiga Pearson’ning to‘liq 2,469 elementli publisher ro‘yxati ko‘chirilmagan. Ilova foydalanuvchining o‘zida mavjud qonuniy nusxadan `.txt` (PDF layout saqlangan holda alohida export qilingan), `.csv` yoki JSON formatida lokal import qilish imkonini beradi. PDF faylining o‘zi hozircha to‘g‘ridan-to‘g‘ri import qilinmaydi. Import brauzerda bajariladi; ma’lumot tashqi serverga yuborilmaydi. Importdan so‘ng to‘liq holat faqat quyidagi shartlarda tasdiqlanadi:

1. ID'lar aynan 1–2469 oralig‘ida bo‘lishi;
2. barcha ID'lar yagona va uzluksiz bo‘lishi;
3. POS kodlari qo‘llab-quvvatlanadigan sakkiz pattern oilasidan bo‘lishi;
4. barcha sakkiz kategoriya bo‘yicha sonlar manba taqsimotiga mos bo‘lishi.

Qisman import mashq/test uchun ishlaydi, lekin to‘liq ACL deb ko‘rsatilmaydi. Parenthetical addition/prefix/suffix va POS maydonlari parserda alohida saqlanadi. Parser materialni grammatik yoki semantik jihatdan o‘zboshimchalik bilan tuzatmaydi.

## O‘quv oqimi

- **Library:** qidirish, POS kategoriya bo‘yicha filtrlash, shakl va progressni ko‘rish.
- **Recognition practice:** komponentni tanlash bo‘yicha 10 tagacha multiple-choice gap mashqi.
- **Application:** o‘quvchi Writing yoki Speaking kontekstini tanlaydi, o‘zining to‘liq gapini yozadi va ma’no/grammatika/original kontekst self-review bandlarini belgilaydi.
- **Progress:** recognition, learner-confirmed application, ikkalasi bo‘yicha dalil va FSRS due holatini alohida ko‘rsatadi.
- **Review:** alohida scheduler yaratilmaydi. ACL kartalari mavjud Stage 89 FSRS-6 API'siga `acl:<id>` card ID bilan ulanadi.

## Avtomatik tekshiruv chegarasi

Application validator kollokatsiyaning ikki leksik komponenti gap ichida bir butun, uzluksiz ketma-ketlikda kelishini (parentheses ichidagi optional additions tanlanishi yoki tashlab ketilishi mumkin), gap kamida olti so‘z bo‘lishini va maksimum 1,200 belgi chegarasini tekshiradi. Bu grammatika yoki ma’noning to‘g‘riligini isbotlamaydi. O‘quvchi self-review'i ham mustaqil examiner tekshiruvi emas. Ilova IELTS Band score chiqarmaydi va Pearson ACL'ni rasmiy IELTS mezoni sifatida ko‘rsatmaydi.

## Mavjud ma’lumotni saqlash

- Stage 103 progress faqat `state.stage103Acl` ichida yoziladi.
- Stage 88 Vocabulary Master, 19K canonical vocabulary index, mavjud Article vocabulary, 12 daily Reading-source entry, boshqa skill state va eski FSRS history ustiga yozilmaydi.
- Import qilingan source listni o‘chirishda recognition/application progress va Stage 89 FSRS history saqlanadi.
- Stage 95 core save/backup yo‘li orqali Stage 103 state ham mavjud state snapshot tarkibida qoladi.

## Original starter practice

`data/stage103-original-practice.json` ichida 16 ta mustaqil yozilgan boshlang‘ich mashq bor. Bular Pearson ACL'dan ko‘chirilmagan va to‘liq ACL import o‘rnini bosmaydi. To‘liq manba bilan ishlash uchun shaxsiy nusxani import qilish zarur.
