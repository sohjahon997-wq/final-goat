# Stage 103 — Pearson ACL lokal import yo‘riqnomasi

## Qaysi fayl kerak?

Stage103 to‘liq Pearson ACL uchun 2,469 ID va sakkiz POS oilasini tekshiradi. Public ZIP ichida Pearson’ning to‘liq publisher ro‘yxati yo‘q. O‘zingdagi qonuniy PDF nusxasini lokal import uchun tayyorlashing mumkin.

**PDF to‘g‘ridan-to‘g‘ri import qilinmaydi.** Quyidagilardan birini tanla:

- layout saqlangan `.txt`;
- `id,prefix,component1,pos1,component2,pos2,suffix` ustunli `.csv`;
- `docs/STAGE103_IMPORT_SCHEMA.json` dagi envelope bilan mos `.json`.

## Desktop: PDF'dan layout saqlangan TXT olish

Agar kompyuteringda Poppler `pdftotext` mavjud bo‘lsa, terminalda quyidagini ishga tushir:

```bash
pdftotext -layout "2021_Teachers_PTE_Academic_Collocation_List.pdf" "pearson-acl-layout.txt"
```

`-layout` ustun joylashuvini saqlashga yordam beradi. Natijadagi `.txt` faylni PDF bilan yonma-yon tekshir; OCR yoki noto‘g‘ri export natijasini ilova to‘liq ro‘yxat deb qabul qilmasligi kerak.

## Ilova ichida

1. IELTS Boost → Vocabulary Master → Stage 103 Academic Collocation Lab.
2. **Import** bo‘limini och.
3. `.txt`, `.csv` yoki `.json` faylni tanla.
4. To‘liq import uchun ID 1–2469 uzluksiz, duplicate yo‘q, sakkiz POS count manbaga mos bo‘lishi kerak.
5. Status `complete` bo‘lmaguncha library to‘liq Pearson ACL deb ko‘rsatilmaydi.

## Xavfsizlik va data saqlanishi

Import brauzer ichida bajariladi va avtomatik tashqi serverga yuborilmaydi. Progress Stage95 backup/state yo‘liga kiradi. Importni almashtirish yoki o‘chirishdan oldin shaxsiy backup saqlab qo‘yish tavsiya etiladi. Import qilingan ro‘yxatni o‘chirish recognition/application dalillari yoki Stage89 FSRS history'ni o‘chirmaydi.

## Muhim metodik cheklov

Parser ID, ustunlar, POS va to‘liqlikni tekshiradi; u manbadagi so‘zlarni semantik jihatdan qayta yozmaydi. Application checker target componentlar gapda yonma-yon kelishini tekshiradi, lekin gapning ma’no yoki grammatik jihatdan to‘g‘riligini mustaqil isbotlamaydi. Bu qism learner/teacher review talab qiladi.
