# IELTS Boost — Stage 105 Release Notes (Uzbek)

**Release:** `105.0.0-writing-programmatic-guardrails`  
**Bosqich:** Stage 105 — Writing Programmatic Guardrails  
**Oldingi baza:** Stage 104 — FSRS-6 Exam Study Plan  
**Repository identity:** `final-goat` (mavjud Stage 92 release kontrakti saqlangan)

## Maqsad

Writing amaliyotiga IELTS Writing Key Assessment Criteria va May 2023 Writing Band Descriptors ruhiga mos, deterministik va ehtiyotkor dasturiy tekshiruvlar qo‘shildi. Ushbu tekshiruvlar yordamchi ogohlantirishdir; ular IELTS band score, examiner hukmi yoki semantik jihatdan to‘liq tekshiruv emas.

## Amalga oshirilgan imkoniyatlar

- Academic Writing Task 1 uchun kamida 150 so‘z; Task 2 uchun kamida 250 so‘z chegarasini tekshirish.
- Javobning to‘liq bog‘langan matn shaklida yozilganini tekshirishga yordam beruvchi bullet/numbered-list va note-form heuristics.
- Academic Task 1 uchun visual type tanlash: chart/graph, table, process, map yoki other.
- O‘quvchi o‘zi transcribe qilgan visual data brief bilan javobdagi raqamlarni solishtirish; mos kelmagan qiymatlarni manual source check uchun belgilash.
- Task 1 overview va visual turiga mos asosiy xususiyat/trend signallarini tekshirish.
- Visual brief/prompt'da ko‘rsatilmagan bo‘lishi mumkin bo‘lgan sababiy izohlarni ehtimoliy speculation sifatida belgilash.
- Ko‘p raqam sanalib, taqqoslash signallari kam bo‘lganda mechanical number-listing ogohlantirishi.
- Task 1 : Task 2 vaznini 1:2, ya'ni mos ravishda 1/3 va 2/3 tarzida ko‘rsatish. Bu loyiha qabul qoidasi; rasmiy IELTS mezon hujjatida Task 2 ko‘proq vaznga ega ekani aytiladi, ammo unda aynan 1/3–2/3 formulasi berilmagan.
- Stage 87 Writing Assessment bilan integratsiya; AI promptga heuristic natijalar va manba-chegarasi haqidagi izoh qo‘shiladi.
- O‘quvchi yozgan draft, prompt yoki visual brief Stage 105 tomonidan avtomatik serverga yuborilmaydi va yangi review history'ga to‘liq nusxalanmaydi.

## Manba bilan muvofiqlik

Amaldagi rasmiy IELTS materiallaridagi quyidagi talablar tekshiruvlar uchun asos bo‘ldi:

- Task 1 minimum 150 words; Task 2 minimum 250 words.
- Task 2 Writing baholashda Task 1 dan ko‘proq vaznga ega.
- Bullet points va note form to‘liq bog‘langan javob o‘rnini bosa olmaydi.
- Academic Task 1 vizualdagi faktik ma'lumot bilan cheklanadi; berilmagan sabablar va tashqi taxminlar yozilmasligi kerak.
- Overview, asosiy xususiyatlar/trendlar va ma'lumotlarni to‘g‘ri taqdim etish muhim.

Sample Candidate Writing Responses PDF'dagi Task 1 (Band 4, Band 6) va Task 2 (Band 5.5, Band 7.5) namunalari test dizayniga yordamchi misol sifatida ko‘rildi. Ular to‘rtta criterion bo‘yicha alohida inson belgilagan to‘liq benchmark dataset emas.

## O‘zgartirilgan asosiy fayllar

- `assets/js/stages/stage105-writing-guardrails.js`
- `data/stage105-writing-guardrails.json`
- `assets/css/stage105-writing-guardrails.css`
- `assets/js/stages/stage87-writing-assessment.js`
- `assets/js/core/boot.js`
- `index.html`, `manifest.webmanifest`, `sw.js`
- `release-check.html`, `assets/js/release-check.js`
- Final GOAT CI/preflight tests and GitHub Actions workflows

## Saqlangan chegaralar

- 84-day curriculum va Reading article'dagi 12 daily vocabulary yozuvlari o‘zgartirilmagan.
- `data/app-data.json` Stage 104 bilan bir xil SHA-256 qiymatiga ega.
- Publisher PDF va audio arxivlar public ZIP ichiga qo‘shilmagan.
- Stage 103/104 funksiyalari va mavjud modullar regression orqali tekshirildi.

## Ma'lum cheklovlar

- Visual data brief o‘quvchi tomonidan qo‘lda kiritiladi; Stage 105 rasm/grafikni o‘zi OCR yoki computer vision bilan o‘qimaydi.
- Raqamlarni solishtirish, overview, speculation va mechanical listing tekshiruvlari heuristic/advisory. Ular barcha parafraz, matematik derivatsiya, kontekst yoki semantik ma'noni to‘liq tushunmaydi.
- Word count minimumdan past bo‘lsa, bu mashqni bloklamaydi va avtomatik band deduction qilmaydi.
- Stage 105 yangi AI scoring backend yaratmaydi; Stage 87 dagi mavjud manual AI feedback jarayoni saqlanadi.
- Haqiqiy Android qurilma va public GitHub Pages acceptance Stage 111 doirasida qoladi.

