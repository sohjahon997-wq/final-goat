# IELTS Boost — Stage 79 + 80 release notes (Uzbek)

## Stage 79 — Reading Source Bridge

- 84 kunlik canonical reja bilan manba lokatorlari bog‘landi: 1–61 kunlar — `61 Articles for IELTS`, 62–84 kunlar — `National Geographic UK · January 2026`.
- 61 maqola uchun PDF fizik sahifasi, kitobdagi printed page, article number, kutilgan so‘z soni va 12 ta source vocabulary reference saqlandi.
- 732 — source vocabulary reference soni; bu unique headword soni emas. Canonical vocabulary index o‘zgartirilmagan.
- 23 National Geographic sessiyasi uchun alohida physical PDF page range va 5 tadan editorial learner-aid vocabulary reference saqlandi (115 jami). Bu publisher glossary emas.
- PDF’ni o‘quvchining o‘z qurilmasida tanlab ochish mumkin; object URL faqat sessiya davomida ishlaydi. File upload, server transfer yoki backup ichiga PDF qo‘shish yo‘q.
- 30-Day Reading Challenge qo‘shimcha manba sifatida alohida qoldi; 84 kunlik core ketma-ketlikka aralashtirilmadi.
- Audit: 61/61 maqola sarlavhasi belgilangan PDF sahifasiga mos. National Geographic PDF 126 sahifa; 23/23 ranges uning ichida. 115 vocabulary termdan 111 tasi text layer’da topildi; 4 tasi hyphen-line wrap sabab text search’da chiqmagan, sahifa tasvirida tekshirildi.

## Stage 80 — Reading Studio Masterclass

- 5 bosqichli Preview → Read for structure → Locate & prove → Review → Repair mashq sikli qo‘shildi.
- Stage 78 dagi Dushanba–Yakshanba Reading rotatsiyasi saqlandi va bugungi kun bilan bog‘landi.
- Stage 70 dagi haqiqiy Reading xato/evidence ma’lumotlaridan adaptive focus olinadi; ma’lumot yo‘q bo‘lsa zaiflik taxmin qilinmaydi.
- 0–10 ichki sifat bahosi: 5 mezon × 0–2 (gist/comprehension, paragraph structure, evidence precision, paraphrase mapping, error repair/reflection).
- Raw accuracy alohida va optional: faqat haqiqiy answer key yoki o‘qituvchi tekshiruvi mavjud bo‘lsa kiritiladi; u 0–10 sifat balliga qo‘shilmaydi.
- `stage80Reading` yangi state namespace’da saqlanadi; avvalgi progress maydonlari va backup schema o‘zgartirilmagan.

## Preserved

- `data/app-data.json`, `data/stage64-curriculum.json`, `data/vocabulary-index.json`, 61 Articles article mapping, 61 × 12 vocabulary references, 23 National Geographic sessions, Listening audio, Speaking, Writing, Stage77 integrity guard and Stage78 route.
- Contract SHA-256 digests for canonical app-data and vocabulary index.

## Rights and limitations

Source PDFs are not included in the public ZIP. This package stores bibliographic metadata, short labels and user-owned page locators, and opens a PDF selected locally by the learner. The National Geographic editorial vocabulary is an educational aid, not a publisher-provided glossary. A 0–10 internal quality score is not an IELTS band score. Android/GitHub Pages live deployment and real-device offline acceptance remain post-deployment checks.
