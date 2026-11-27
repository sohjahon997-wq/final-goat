# Stage 69 · Manbalar auditi (UZ)

## Asosiy xulosalar

- **61 Articles for IELTS**: kitobning o‘zida 61 maqola, 732 so‘z (har maqolada 12), Match, Summary Completion va javob kalitlari bor. Ilovaning `data/app-data.json#/library/articles` qismi esa maqola matnlarini saqlamaydi: 61 ta bibliografik metadata va PDF sahifa lokatori xolos.
- **National Geographic Jan 2026**: Stage65 dagi 23 sessiya 84 kunlik rejadagi 62–84-kunlar bilan bog‘langan. 115 vocabulary birligi o‘quvchi uchun tahliliy yordam, jurnalning rasmiy lug‘ati emas.
- **30-Day Reading Challenge**: TOC 30 passage ko‘rsatadi; answer explanations bosma p.128, word list p.248 dan boshlanadi. Asosiy 84 kunlik reja bilan bir-birini bosmaydigan qo‘shimcha challenge sifatida xaritalandi.
- **Cambridge IELTS 10**: 4 Academic test. Stage66/67/68 da allaqachon tekshirilgan Speaking, Task1 va Task2 locatorlar saqlanadi. PDF ichida alohida audio fayllar yo‘q.
- **Cambridge IELTS 18**: 4 Academic test TOC start bosma sahifalari 10, 33, 57, 80. Stage69 da kataloglandi; promptlar nusxalanmadi. Test1 Task1/Task2/Speaking va Test3 Task2/Speaking uchun ayrim PDF sahifalari alohida vizual tasdiq bilan ko‘rsatildi.
- **Barron’s IELTS Practice Exams**: Dr. Lin Lougheed nomi bilan ko‘rsatilgan upload, 362 PDF sahifa. TOC 6 Academic testni beradi; Listening, Reading, Writing, Speaking, answer sheets, keys va explanations bosma/PDF page map bilan kiritildi. Bu Collins emas. Alohida audio file mavjud emas.
- **50 Synonyms** va **100 Essential Words/Phrases**: avvalgi in-app strukturali banklar saqlanadi. Birinchi bankdagi variantlar to‘liq sinonim emas; ikkinchisi phrase bank bo‘lib, savol banki emas.

## Xatolarni tuzatish

| Oldingi nomuvofiqlik | Stage 69 qarori |
|---|---|
| 61 maqola matni `app-data.json` ichida bor deb ko‘rsatilgan | Noto‘g‘ri da’vo olib tashlandi; faqat metadata/locator bor |
| Barron’s yo‘q deb ko‘rsatilgan | Barron’s yuklangan va 6 Academic test kataloglandi |
| Collins/Barron’s ikkalasi yo‘q deb ko‘rsatilgan | Collins yo‘q; Barron’s bor |
| 30-Day Challenge xaritada yo‘q | 30 passage qo‘shimcha Reading yo‘li sifatida kiritildi |
| Cambridge 18 xaritada yo‘q | 4 test TOC lokatorlari va vizual tekshirilgan PDF sahifalari kiritildi |
| NatGeo glossary deb taxmin qilinishi mumkin | Learner vocabulary aid deb aniq belgilandi |

## Raqamlar va sahifalar haqida

`data/stage69-resource-intelligence.json` canonical locator fayli. Unda printed page va PDF page alohida turadi. 30-Day kitobda PDF page = printed page + 1 (Day 1 fizik PDF p.7 da boshlanishi tekshirilgan). Barron’s Academic TOC uchun PDF page = printed page + 9; bu mapping uchun PDF page 32 (Test 1 Speaking, printed p.23) vizual tekshirilgan. Cambridge 18 bo‘yicha universal offset ishlatilmaydi.

## Birlashgan sahifa xaritasi

`docs/STAGE69_RESOURCE_MAP_UZ.csv` 219 qatorli katalog bo‘lib, 84 kunlik Reading, 30 kunlik qo‘shimcha challenge, 23 National Geographic sessiyasi, Cambridge 10/18, Barron’s Academic bo‘limlari, vocabulary banklari va rasmiy IELTS sahifalarini bitta qidiriladigan jadvalga jamlaydi. `map_type` ustuni orqali guruhlanadi.

## Public ZIP huquq siyosati

Publisher PDF, test matni, diagramma, maqola body, answer key va audio trek public GitHub ZIPga ko‘chirilmaydi. Katalogdagi title, test soni, bibliografik metadata, learner-authored label va sahifa raqami original sahifani topish uchun ishlatiladi. PDF picker faqat brauzerning lokal object URL mexanizmidan foydalanadi.
