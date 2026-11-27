# Stage 87 + 88 · Release notes (Uzbek)

## Stage 87 — Writing AI Assessment Bridge

- Writing Studio ichida alohida evidence-first AI assessment tab qo‘shildi.
- IELTS Academic Writing formatiga mos: 60 min; Task 1 taxminan 20 min / kamida 150 so‘z; Task 2 taxminan 40 min / kamida 250 so‘z.
- Task 1: Task Achievement; Task 2: Task Response; qolgan uch mezon ikkala taskda ham alohida baholanadi.
- Har bir task ichida mezonlar 25% dan. Umumiy Writing natijasida Task 2 ikki baravar vaznga ega.
- To‘rtta mezon uchun 0–9 half-band score input; har biri uchun draft ichida literal mavjud dalil quote, mezon izohi va aniq next-step talab etiladi.
- AI tomonidan yuborilgan overall band e’tiborga olinmaydi; ilova to‘rtta mezon o‘rtachasini hisoblaydi. Ikki task bo‘lsa `(Task 1 + 2×Task 2)/3` formative projection chiqadi.
- AI alohida tanlangan tashqi vositada qo‘lda ishlatiladi. Ilovada embedded AI inference ham, essay’ni serverga avtomatik yuborish ham yo‘q.
- Assessment history lokal core state’da saqlanadi; natija examiner-certified yoki official IELTS score sifatida ko‘rsatilmaydi.

## Stage 88 — Vocabulary Master

- Canonical `data/vocabulary-index.json` 19,000 yozuv holida saqlangan; uning ustiga 9,000 noyob ID asosidagi curated search route qo‘shildi.
- Selection recipe: 7,072 base records + 3 daily-core additions + 183 AWL-overlap additions + 3 complete-glossary additions + 1,739 Brown/frequency fill = 9,000.
- `groups` ichidagi source tag’lar qisman overlap qiladi; ko‘rinadigan group count’larni qo‘shib curated total chiqarilmaydi.
- 84 kun × 8 = 672 daily core ID curated selection ichida to‘liq bor.
- 61 Articles for IELTS uchun 668 source vocabulary reference saqlandi; 12×61=732 maqsadga nisbatan 64 ta yetishmaydigan slot bor. Ular sun’iy to‘ldirilmagan.
- 19K original indeksda 677 ta to‘liq glossary yozuvi bor: English definition + Uzbek meaning + example + part of speech. Boshqa yozuvlarga ta’rif/misol to‘qilmaydi.
- AWL: 570 source families, 425 headword match, 145 not matched. To‘liq AWL ro‘yxati qayta nashr qilinmagan.
- Collins Vocabulary for IELTS: 20 unit topic/page/skill map; publisher wordlists/definitions/exercises yo‘q.
- 2021 Teachers PTE Academic Collocation List IELTS rasmiy manba emas, supplementary PTE manba sifatida label qilingan.
- National Geographic 115 learner aids va Stage58 50 contextual concepts alohida qavatda saqlangan.
- Wordbook va Again/Hard/Good/Easy local review scheduler mavjud; interval 5 min / 1 day / 3 days / 7 days. Bu lightweight scheduler, to‘liq SM-2 algoritmi emas.

## Listening media aniqligi

- 84 ta mavjud MP3 saqlangan va 84/84 ffprobe bilan decode/duration tekshirilgan.
- Manba metadata’dagi voice profile `synthetic_voice`; erkak/ayol speaker label yoki narrator alternation jadvali yo‘q. Shuning uchun male/female voice rotation bor deb da’vo qilinmaydi.

## Limitations

- AI baholash qo‘lda copy/paste; examiner sertifikati yoki band kafolati yo‘q.
- 9K curated subset record ID’lardan iborat; har bir yozuv to‘liq glossary emas. 677 tasi to‘rt glossary maydonining barchasiga ega.
- Haqiqiy Android/PWA install, offline cold-start va jonli GitHub Pages deployment real qurilmada sinov talab qiladi.
- PDF scan, review render va extracted full-text audit dump’lari public ZIP’dan olib tashlangan.
