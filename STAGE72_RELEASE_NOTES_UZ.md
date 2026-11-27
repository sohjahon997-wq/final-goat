# IELTS Boost — Stage 72 Release Notes

**Release:** `72.0.0-speaking-intelligence`  
**Yo‘nalish:** Speaking Intelligence 2.0  
**GitHub Pages yo‘li:** `/finally-/`

## Asosiy maqsad

Stage 72 mavjud Speaking Studio’ni saqlagan holda unga PDF manba intellekti, kunlik mashg‘ulot oqimi, transcript diagnostikasi, to‘rt mezonli self-review, xato laboratoriyasi va qayta gapirish tizimini qo‘shadi. Savollarni assistent o‘zi to‘qib chiqarmaydi: mashg‘ulotlar foydalanuvchi bergan Cambridge/Barron’s PDF nusxalaridagi Speaking sahifalariga tayangan holda ishlatiladi.

## 1. PDF manbalar — 13 ta vizual tekshirilgan Speaking sahifasi

Quyidagi **PDF page** — PDF viewer ichidagi sahifa indeksidir; **bosma sahifa** — kitob sahifasida yozilgan raqam. Ular bir xil bo‘lishi shart emas.

| Manba | Test | PDF page | Bosma sahifa |
|---|---:|---:|---:|
| Cambridge IELTS 10 | 1 | 33 | 32 |
| Cambridge IELTS 10 | 2 | 57 | 56 |
| Cambridge IELTS 10 | 3 | 80 | 79 |
| Cambridge IELTS 10 | 4 | 104 | 103 |
| Cambridge IELTS 18 Academic | 1 | 33 | 31 |
| Cambridge IELTS 18 Academic | 2 | 56 | 54 |
| Cambridge IELTS 18 Academic | 3 | 79 | 77 |
| Cambridge IELTS 18 Academic | 4 | 100 | 98 |
| Barron’s IELTS, 2nd Edition | 1 | 32 | 23 |
| Barron’s IELTS, 2nd Edition | 2 | 62 | 62 |
| Barron’s IELTS, 2nd Edition | 3 | 94 | 101 |
| Barron’s IELTS, 2nd Edition | 4 | 125 | 141 |
| Barron’s IELTS, 2nd Edition | 6 | 186 | 220 |

Barron’s Test 5 yuklangan nusxada ishonchli Speaking sahifasi sifatida tasdiqlanmadi va faol manbalar ro‘yxatidan chiqarildi. Uning sahifasi taxmin qilinmadi. Har bir faol manba sahifasida Part 1, Part 2 cue card va Part 3 mavjudligi ko‘z bilan tekshirildi.

### PDF’ni xavfsiz tanlash

- Navigator tanlangan manba uchun aniq fayl nomini va PDF page/bosma sahifani ko‘rsatadi.
- PDF nomi katalogdagi fayl nomiga mos kelmasa, preview ochilmaydi. Bu noto‘g‘ri kitobning tasodifan ochilib, noto‘g‘ri savol sahifasiga yo‘naltirilishini oldini oladi.
- PDF `URL.createObjectURL()` orqali faqat brauzer ichida ochiladi; serverga yuklanmaydi.
- Sahifa refresh bo‘lgach PDF’ni qayta tanlash kerak bo‘lishi mumkin.
- Publisher PDF’lari va savol matnlari public ZIP’ga qo‘shilmagan.

## 2. Speaking Studio funksiyalari

- **Manba Navigator:** 13 ta tekshirilgan Cambridge/Barron’s Speaking sahifasi, Test tanlash, PDF/printed page farqi va local PDF viewer.
- **84 kunlik/12 haftalik rotatsiya:** har hafta alohida manba testi; Part 1–3 tartibi va Dushanba–Yakshanba foydalanuvchi bergan mashg‘ulot topshiriqlari.
- **65 daqiqalik o‘quv oqimi:** 5 + 10 + 20 + 15 + 10 + 5 daqiqalik olti blok. Bu asosiy skill sahifasiga qattiq timer sifatida kiritilmagan; checklist sifatida ishlaydi.
- **Part 1:** 10 savol, tabiiy 2–4 jumlali javob, audio/transcript orqali takror va aniqlik tahlili.
- **Part 2:** 1 daqiqa reja, 1–2 daqiqa nutq, transcript, 3 asosiy xatoni tuzatish va qayta gapirish.
- **Part 3:** 6–8 savolni Claim → Reason → Example → Counterpoint/qualification zanjirida rivojlantirish.
- **Transcript Analyzer:** so‘zlar soni, gaplar, fillerlar, ko‘p takrorlangan so‘zlar va yozuv davomiyligi kiritilganda WPM.
- **Self-review:** Fluency & Coherence, Lexical Resource, Grammatical Range & Accuracy va Pronunciation bo‘yicha alohida 0–10 o‘zini baholash. O‘rtacha ko‘rsatkich IELTS band score’iga aylantirilmaydi.
- **Pronunciation guardrail:** transcriptning o‘zi talaffuz, stress yoki intonatsiyani baholamaydi; buni tekshirish uchun audio tinglanishi kerak.
- **Error Lab:** xato turi, o‘quvchining original gapi, tuzatilgan shakl va sabab; 10 ta o‘z gapi bilan repair drill.
- **Vocabulary:** PDF’dagi 100 Essential Words & Phrases uchun saqlanadigan phrase notebook (PDF pp.4–13 bo‘yicha kategoriya xaritasi) va 50 contextual synonym banki. Sinonimlar kontekst tekshiruvisiz o‘zaro almashtirilmaydi.
- **Debate / calibration:** juftlik bilan suhbat, ikki haftada kamida bir marta ustoz bilan Speaking feedback’ni taqqoslash eslatmasi.
- **Core-state persistence:** kunlik checklist, transcript, self-review va error log mavjud Backup & Restore tizimiga mos lokal state’da saqlanadi.

## 3. 84 kunlik Speaking rejasi

- **Dushanba:** 8–10 tabiiy ibora; manbadan 2 ta Part 2 cue card; 1 daqiqalik tayyorgarlik, 1–2 daqiqalik nutq, transcript va qayta gapirish.
- **Seshanba:** 6–8 Part 3 savoli; fikr–sabab–misol–qarshi nuqtai nazar; eng qiyin javobni tuzatish.
- **Chorshanba:** 10 Part 1 savoli + 1 Part 2 cue card; takror va grammatik xatolarni qayta ishlash.
- **Payshanba:** Part 3 + relative clauses, although/whereas va conditionals kabi tuzilmalar; 10 gap aniqligi.
- **Juma:** manbadagi to‘liq Part 1–3 mini-mock; keyin 3 asosiy grammatik/leksik xatoni tuzatish.
- **Shanba:** manba mavzusi bo‘yicha debate; top-3 xatoni 10 yangi o‘z gapida to‘g‘rilash; eng zaif Part 2’ni qayta yozib olish.
- **Yakshanba:** ilgari ishlatilmagan manba testi bilan to‘liq mock; avval o‘zini baholash, keyin AI/ustoz feedback’i bilan kalibrovka va keyingi haftaning 3 nishoni.

12 haftalik o‘sish xaritasi: 1–4-hafta poydevor va aniqlik; 5–8-hafta ravonlik va murakkablik; 9–12-hafta ko‘rilmagan promptlarda imtihon rejimi va barqarorlik.

## 4. Vocabulary PDF integratsiyasi

- **100 Essential Words and Phrases for Band 7–9 Success:** 10 mavzu/kategoriya sahifasi PDF pp.4–13 bo‘yicha indekslangan. Ibora matnlari to‘liq ko‘chirilmadi; o‘quvchi o‘z PDF nusxasidan tanlagan iboralarini phrase notebook’ga kiritadi. Ibora yodlab, har javobga majburan tiqilmasligi kerak.
- **50 Synonyms That Actually Boost Your Score:** mavjud 50 ta kontekstual vocabulary item qidiriladi va o‘quvchining o‘z og‘zaki misoli bilan saqlanadi. Har bir muqobil so‘zning ma’no nozikligi alohida hisobga olinadi.

## 5. Oldingi bosqichlar

Stage 69 Resource Hub, Stage 70 Reading Intelligence 2.0, Stage 71 Listening Intelligence 2.0, Stage 65 Reading Studio, Stage 66 Speaking Studio, Stage 67 Task 1, Stage 68 Task 2, 84 kunlik curriculum va core app-data o‘z holicha saqlangan. Stage 66’ning recording/transcript/ASR komponentlari qoladi; yangi PDF navigatori Stage 72 panelida birlashtirilgan.

## 6. Huquq va maxfiylik

ZIP ichida Cambridge, Barron’s yoki boshqa publisher’larning to‘liq PDF’i, Speaking savol matni, cue card nusxasi, javob kaliti yoki audio yozuvi yo‘q. Faqat bibliografik ma’lumot va sahifa lokatorlari saqlanadi. Local PDF viewer qurilmadagi foydalanuvchi nusxasini brauzerda ko‘rsatadi. Mikrofon avtomatik yoqilmaydi; audio yozish mavjud Stage 66 funksiyasi va browser ruxsatiga bog‘liq.

## QA

Avtomatik testlar, statik audit, oldingi stage regressiyalari va `/finally-/` local HTTP smoke natijalari `docs/STAGE72_QA_REPORT_UZ.md` ichida berilgan. Real Android qurilma, public GitHub Pages deploy, mic/ASR device test va PWA offline cold-start alohida qo‘lda tekshirilishi kerak; bajarilmagan sinovlar PASS deb belgilanmagan.
