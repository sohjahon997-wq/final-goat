# Stage 66 Release Notes — Speaking Intelligence Studio

**Release:** `66.0.0-speaking-intelligence-studio`  
**Repository target:** `finally-`

## Yangi modul

Stage 66 source-only Speaking Studio qo‘shadi. Cambridge IELTS 10’ning to‘rtta Speaking manbasi, IELTS.org sample task va rasmiy Band Descriptors uchun aniq PDF/printed page lokatorlari mavjud. Savol matnlari paketga ko‘chirilmaydi; o‘quvchi o‘z PDF nusxasidan foydalanadi.

## Asosiy funksiyalar

- 12 haftalik source rotation; 84 ta noyob savol bor deb da’vo qilinmaydi.
- IELTS.org official sample: Part 1 p.3, Part 2 p.5, Part 3 p.6.
- Foydalanuvchi Cambridge PDF’ni lokal ochadigan preview; PDF serverga yuborilmaydi.
- Dushanba uchun ikkita mustaqil Part 2 urinish: alohida notes, audio IndexedDB slot, transcript va reflection.
- Part 1/2/3 va 12 daqiqalik full rehearsal timerlari.
- 100 raqamlangan phrase-reference slot, 10 kategoriya, PDF p.4–13 lokatorlari. Himoyalangan iboralar matni ZIP’da yo‘q; o‘quvchi o‘z nusxasidan shaxsiy daftariga kiritadi.
- Phrase notebook global 84 kunlik progress bilan saqlanadi; eski kunlik yozuvlardan one-time migration bor.
- Band 5–9 uchun to‘rtta rasmiy Speaking mezonining o‘zbekcha mazmuniy paraphrase’lari.
- ASR target mapping, manual transcript fallback, transcript coach va pronunciation evidence guard.
- Ikkinchi Part 2 transcript umumiy evidence gate va transcript hisobotiga qo‘shiladi.

## O‘zgarmagan modullar

Stage 58 Adaptive, Stage 59 Scoring, Stage 60 Listening, Stage 65 source-only Reading, Backup/Restore va 84 kunlik curriculum saqlangan. `data/app-data.json` o‘zgarmagan.

## Manba va copyright

- Cambridge/IELTS savol matnlari, 100 phrase qo‘llanmasining to‘liq ro‘yxati hamda Reading maqolalari ZIP ichida qayta nashr qilinmaydi.
- Stage 65 Reading faqat 61 maqola metadata va sahifa lokatorlarini saqlaydi; to‘liq matn, lug‘at ro‘yxati, mashq va answer key’lar paketga kiritilmagan.
- Collins va Barron's fayllari yuklanmagan; ular Stage 66 manbasi sifatida ko‘rsatilmaydi.

## Ma’lum cheklovlar

- SpeechRecognition browser va tarmoqka bog‘liq; qo‘lda transcript fallback mavjud.
- Pronunciation uchun avtomatik IELTS band chiqarilmaydi.
- Audio IndexedDB’da qoladi va progress JSON backup’iga qo‘shilmaydi; muhim audio yozuvni alohida saqlash kerak.
- Chromium vizual acceptance ushbu muhitda `ERR_BLOCKED_BY_ADMINISTRATOR` sabab NOT TESTED. Real Android/iOS brauzer acceptance talab etiladi.

## Legacy standalone chiqarilishi

Old monolithic `standalone.html` ommaviy release’dan chiqarildi: u 61 Articles kitobining to‘liq passage matnlari, 732 vocabulary birligi va matching/summary answer key’larini embed qilgan edi. Faol HTML entry point — `index.html`; u source-only lokatorlar bilan ishlaydi.

## Vocab bank redistribution note

`data/stage58-vocabulary.json` 50 Synonyms qo‘llanmasidan hosil qilingan 50 birlikli contextual practice bankni saqlaydi. PDFning o‘zi yo‘q; public GitHub release’dan oldin ushbu hosila tanlov uchun tarqatish huquqi tasdiqlanishi yoki bank source-locator slotlariga almashtirilishi kerak.
