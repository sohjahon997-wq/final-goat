# IELTS Boost Finally — Stage 65 Master Report (Source-only Release)

**Stage:** 65 — Reading Intelligence Studio  
**Current package compatibility:** `66.0.0-speaking-intelligence-studio`  
**Current entry point:** `index.html`

## 1. Haqiqiy arxitektura

Stage 65 Reading Studio manbaga tayangan o‘qish, paragraf xaritasi, o‘quvchining o‘z lug‘at qaydlari, 7 kunlik qayta eslash va umumiy Error Log’ni birlashtiradi. Ommaviy GitHub paketida nashriyotlarning to‘liq matni, savollari yoki javob kalitlari yo‘q. Ilova foydalanuvchi o‘zida mavjud PDF nusxasini brauzerda lokal ochadi; PDF serverga yuborilmaydi.

Muhim aniqlik: `app-data.json` ichidagi `library.articles` 61 ta maqolaning raqami, nomi, bosma/PDF sahifasi, taxminiy so‘z soni, paragraf soni va source-only holatini saqlaydi. Kitobdagi 732 ta vocabulary count — bibliografik metadata; 732 so‘zli matn ro‘yxati ilova ichida mavjud degani emas.

## 2. 84 kunlik Reading manbalari

### 1–61-kun — 61 Articles for IELTS

Har kunning kartasida maqola nomi, bosma sahifa, foydalanuvchi yuklagan PDF sahifasi, taxminiy uzunlik va paragraf soni ko‘rsatiladi. O‘quvchi o‘z PDF nusxasida quyidagilarni bajaradi:

- Asl maqolani o‘qish va paragraf vazifasini bir jumlada qayd etish.
- Kitobdagi 12 so‘zli word-list’ni o‘z nusxasidan ko‘rib, platformadagi 12 ta bo‘sh source-word maydoniga so‘z, o‘zbekcha ma’no va o‘z misolini kiritish.
- Kitobning B · Match the words va C · Complete the summary mashqlarini o‘z PDF nusxasida bajarish. Platforma savollarni yoki javob kalitlarini ko‘chirmaydi va bu mashqlar uchun avtomatik answer-key bahosi bermaydi.
- Dalil, paragraf, paraphrase va xatolarni shaxsiy qayd sifatida saqlash.

### 62–84-kun — National Geographic UK, January 2026

23 ta Reading mashg‘uloti yuklangan 126 sahifali PDF’ning 1-indexed sahifa oraliqlariga bog‘langan. Har bir mashg‘ulotga 5 tadan — jami 115 ta — tanlangan atama uchun tahririy o‘quv glossariysi berilgan. Bu publisher glossary emas; ma’no va o‘zbekcha izohlar o‘quv yordami sifatida tayyorlangan. O‘quvchi o‘z PDF nusxasida maqolani o‘qib, paragraf va qo‘shimcha so‘z qaydlarini saqlaydi.

Bosma jurnal sahifasi va yuklangan PDF sahifasi har doim alohida ko‘rsatiladi. 72–77-kun sahifa chegaralari PDF sahifalaridan vizual tekshirilib tuzatilgan.

## 3. Reading Studio imkoniyatlari

1. **Article locator:** 61 maqola uchun aniq bibliografik ma’lumot va sahifa navigatsiyasi.
2. **Local PDF preview:** foydalanuvchi shaxsiy PDF’sini qurilma ichida ochadi; fayl serverga yuklanmaydi va backup’ga kiritilmaydi.
3. **Paragraph map:** 1–24 paragraf uchun gist/function qaydi.
4. **Source vocabulary notebook:** 12 ta bo‘sh maydon; foydalanuvchi so‘z, ma’no va o‘z misolini PDF’dan mustaqil kiritadi.
5. **National Geographic word lab:** 23 sessiya × 5 tahririy atama; har sessiyada qo‘shimcha shaxsiy so‘zlar uchun joy.
6. **Seven-day retrieval review:** oldingi maqolada o‘quvchining o‘zi saqlagan dastlabki beshta so‘z qayta eslatiladi; javoblar self-check sifatida belgilanadi.
7. **Unified Error Lab:** L — Vocabulary; P — Paraphrase; T — Distractor; V — Time; F — Format; X — Instruction. Manba va sahifa provenance’i bilan umumiy Error Log’ga yoziladi.
8. **0–10 self-rating:** mashg‘ulot sifati uchun ichki baho; IELTS Reading band score emas.

## 4. Mavjud bo‘lmagan funksiyalarni aniq ajratish

Quyidagilar bu source-only Reading modulida mavjud deb da’vo qilinmaydi:

- 61 maqolaning to‘liq matnini ilova ichida o‘qish.
- Kitobdagi 732 ta so‘zning to‘liq tayyor banki.
- Original matching va summary savollarining ilova ichidagi nusxasi.
- Publisher answer key asosidagi avtomatik natija.

Ushbu topshiriqlar foydalanuvchining o‘z qonuniy PDF nusxasida bajariladi; ilova tayyorgarlik jarayoni va shaxsiy qaydlarni boshqaradi.

## 5. Sifat nazorati (joriy Stage 66 build)

- Reading source-only engine assertions: **396/396 PASS**.
- Reading mock-DOM runtime integration: **14/14 PASS**.
- Curriculum/source and copyright regression: **29/29 PASS**.
- Stage65/66 Service Worker compatibility lifecycle: **11/11 PASS**.
- Stage66 full local HTTP smoke: **106/106 PASS**.
- Stage66 JavaScript syntax: **46/46 PASS**.

Ushbu sinovlar avtomatlashtirilgan yoki mock muhitdagi testlar; real public GitHub Pages va Android/iOS qabul sinovi emas. Chromium visual acceptance bu muhitda `ERR_BLOCKED_BY_ADMINISTRATOR` sabab NOT TESTED.

## 6. Mualliflik huquqi va release qarori

Old monolit `standalone.html` ichida 61 Articles to‘liq passage matnlari, 732 vocabulary yozuvi, matching va summary answer key’lari embed qilingani aniqlandi. U Stage 66 GitHub-ready paketdan chiqarildi. Hozirgi faol HTML — `index.html`; `app-data.json` esa faqat source metadata saqlaydi. National Geographic va Cambridge PDF’lari, 61 Articles to‘liq matni hamda 100 Essential Phrases ro‘yxati public ZIP’ga qo‘shilmaydi.
