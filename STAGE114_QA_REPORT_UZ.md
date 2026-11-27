# Stage 114 — Reading Source Integrity QA hisoboti

**Release:** `114.0.0-final-goat-source-reading-integrity`  
**Repository:** `final-goat`  
**Natija:** lokal avtomatik tekshiruvlar PASS; real Android va public deploy hali tasdiqlanmagan.

## 1. Bosqich maqsadi

Stage 114 Reading yo‘nalishidagi asosiy muammoni tuzatadi: oldingi build’da manba maqolalariga o‘xshatilgan, ammo kitobdan olingani tasdiqlanmagan passage va quiz savollari faol Reading yo‘lida ko‘rinishi mumkin edi. Endi asosiy Reading yo‘li faqat foydalanuvchining o‘z PDF nusxasiga bog‘langan. Public ZIP ichida publisher maqolalari, to‘liq mashqlar yoki javob kalitlari yo‘q.

## 2. 84 kunlik manba xaritasi

| Kunlar | Manba | Platformadagi ishlash usuli |
|---|---|---|
| 1–61 | `61_Articles_for_IELTS.pdf` | Maqola sahifasi, A · Word-list (12), B · Match the words (12 juftlik), C · Complete the summary va maqolaga tegishli answer-key sahifasi |
| 62–84 | `National Geographic UK_Jan 2026.pdf` | Belgilangan sahifani o‘qish, o‘quvchining gist, paragraph role, dalil qaydlari va shaxsiy vocabulary ro‘yxati |

**Muhim metodik chegara:** 61 Articles kitobidagi kunlik mashqlar T/F/NG yoki Matching Headings emas. Ular A/B/C tartibida. Summary bo‘shliqlari maqolaga qarab turlicha bo‘lgani sababli C natijasi sun’iy ravishda 20 savolga cheklanmaydi. National Geographic qismida publisher answer key yo‘q; platforma o‘zi test yoki javob kaliti yasamaydi.

National Geographic uchun 23 sessiyada jami 115 ta editorial learner-aid vocabulary entry mavjud. Bu publisher glossary deb da’vo qilinmaydi; o‘quvchi atamalarni o‘z PDF sahifasi va learner dictionary yordamida tekshiradi. Day 73–74 dagi ikki sahifali spreadning p.77 overlap’i manba tartibiga mos ravishda saqlangan.

## 3. PDF identifikatsiyasi va maxfiylik

Stage65 endi faqat `.pdf` kengaytmasi yoki sahifa raqamiga ishonmaydi. Brauzer `crypto.subtle.digest('SHA-256', ...)` orqali tanlangan faylning byte size va SHA-256 qiymatini tekshiradi. To‘g‘ri manba identifikatsiyasi bo‘lmasa, sahifa preview, source log va kunlik completion tasdiqlanmaydi. Fayl lokal object URL orqali ochiladi; serverga upload qilinmaydi. SHA tekshiruv uchun HTTPS kabi secure context talab qilinadi.

| Manba | PDF sahifalari | Bayt | SHA-256 |
|---|---:|---:|---|
| `61_Articles_for_IELTS.pdf` | 255 | 2,488,675 | `67caf4adbc63db49f0581c56028cab24ea6b127f23068df62acae09fc76a43bc` |
| `National Geographic UK_Jan 2026.pdf` | 126 | 58,555,214 | `91ba52e544ea4d20cb6f3b7f1a29c2ffbd11bad5c6b0436384252c8a1fba8972` |

Boshqa nashr, skan, metadata o‘zgargan nusxa yoki qayta saqlangan PDF byte/hash jihatidan mos kelmasligi mumkin. Bunday fayl ataylab tasdiqlanmaydi. Fayl nomi farq qilishi mumkin, ammo hajm va SHA-256 aynan mos bo‘lishi kerak.

## 4. Progress va baholash

- Stage65 source log manba ID, tekshirilgan PDF SHA-256, byte hajmi, sahifa, vaqt va learner evidence qayd qiladi.
- Stage80 besh mezonli ichki rubrika (har biri 0–2) aynan shu Stage65 PDF fingerprint’iga bog‘lanadi.
- Dashboard/84 kunlik completion faqat manba qaydi va rubrika bir xil PDF hash’iga mos bo‘lgandagina tugallangan deb hisoblaydi.
- Stage80 0–10 — ichki o‘quv progress ko‘rsatkichi; IELTS bandi yoki examiner bahosi emas.
- National Geographic sessiyalarida source evidence va learner-created summary ishlatiladi; rasmiy raw accuracy yoki publisher answer key ko‘rsatilmaydi.
- Oldingi synthetic Reading quiz urinishlari o‘chirilmaydi, lekin tarixiy/arxiv holatida qoladi va faol scored analytics’ga qo‘shilmaydi.

## 5. Legacy va progress migratsiyasi

84 ta kunlik shard’da faqat `plan.modules.reading` va `core.reading` maydonlari o‘zgartirildi. Har bir shard uchun Stage113 oldingi SHA, Stage114 joriy SHA, byte hajmi va ruxsat etilgan field list `docs/STAGE114_READING_TRANSITION_MANIFEST.json` ichida qayd etilgan. Stage92 tarixiy fingerprint’lari alohida saqlanadi. Writing, Listening va Speaking day-shard payload’lari bu migratsiya doirasida o‘zgartirilmagan.

Eski tekshirilmagan Stage65 log’lari va Stage80 natijalari o‘chirilmaydi. Ular yangi Reading completion uchun yetarli emas; learner o‘z PDF nusxasini qayta tanlab SHA-256 tekshirishi kerak.

## 6. QA natijalari

| Sinov | Natija |
|---|---:|
| Stage114 source-reading integrity | 61/61 PASS |
| Stage65 PDF identity unit | 8/8 PASS |
| Stage65 Reading regression | 409/409 PASS |
| Stage65 runtime integration | 14/14 PASS |
| Stage114 Reading analytics | 16/16 PASS |
| Stage70 Reading intelligence | 16/16 PASS |
| Stage79 Source Bridge | PASS |
| Stage80 Reading Studio | PASS |
| Stage64 curriculum QA | 29/29 PASS |
| Stage93 protected-scope guard | 16/16 PASS |
| Final release-check | 12/12 PASS |
| Production preflight | 52/52 PASS |
| Service Worker simulation | 17/17 PASS |

Stage114 source-integrity va fingerprint o‘zgarishlaridan keyin to‘liq Final GOAT CI qayta ishga tushirildi: **90/90 command group PASS, 0 FAIL**. Batch’lar: 1–22 (22/22), 23–43 (21/21), 44–64 (21/21), 65–70 (6/6), 71–74 (4/4), 75–78 (4/4), 79–81 (3/3), 82–85 (4/4), 86–88 (3/3), 89–90 (2/2). Bundan tashqari Stage114 source-specific test suite va preflight qayta bajarildi.

## 7. Ochiq cheklovlar

1. Haqiqiy Android qurilmada 58.6 MB National Geographic PDF’ini tanlash, SHA tekshirish, iframe preview va offline cold-start hali tekshirilmagan.
2. Lokal `localhost` browser acceptance sandbox `ERR_BLOCKED_BY_ADMINISTRATOR` bilan bloklangan. Playwright browser binary mavjud bo‘lmagan holatlar ham kuzatilgan. Bu sinovlar PASS deb hisoblanmaydi.
3. GitHub Actions va GitHub Pages’ga live deployment bajarilmagan.
4. Mavjud standalone article-vocabulary index 732 kutilgan birlikdan 668 tasini o‘z ichiga oladi; 64 tasi yetishmaydi. Ular taxmin bilan to‘ldirilmagan. Har bir maqolaning kitobdagi A word-list’i esa foydalanuvchining aniq PDF nusxasidan ko‘riladi.
5. National Geographic 115 ta learner-aid entry rasmiy publisher glossary emas; ular tahririy o‘quv yordami.

## 8. Copyright va release tarkibi

Public ZIP ichiga publisher PDF, RAR/ZIP audio arxiv, maqola matni, savol to‘plami yoki answer-key ko‘chirilmagan. Platforma foydalanuvchining o‘z nusxasini lokal ochish, aniq PDF identifikatsiyasi, learner notes va progress metadata’sini saqlash uchun mo‘ljallangan.
