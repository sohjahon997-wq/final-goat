# Stage 94 — Resource Registry & Audio Transcript Crosswalk

**Parent release:** `92.0.0-final-goat`  
**Baseline:** Stage 93 protected-scope freeze  
**Stage 94 scope:** Uchta test kitobini va uchta audio arxivini alohida ro‘yxatga olish; 16 ta Academic test nomzodi uchun transcript/track xaritasini yaratish.  
**Muhim chegara:** bu stage’da mavjud UI, 84 kunlik curriculum, 84 ta daily Listening MP3, Reading article vocabulary yoki boshqa runtime modullar o‘zgartirilmadi.

## 1. Yakuniy inventar

| Manba | Kitobdagi testlar | Audio arxivi | Arxivdagi audio a’zolari | Mock uchun xaritalangan Listening treklar |
|---|---:|---|---:|---:|
| Kaplan IELTS Premier (2016) | 6 Academic test | `Audio.rar` | 39 | 24 |
| Collins Practice Tests for IELTS 2 | 4 Academic test | Collins nomlangan RAR | 32 | 16 |
| IELTS Trainer 2 Academic | 6 Academic test | `Telegram Archive.zip` | 34 | 24 |
| **Jami** | **16 Academic test** | **3 alohida arxiv** | **105** | **64** |

Har bir kitobda Listening testlari 4 section va 40 savolga, Academic Reading testlari 3 passage va 40 savolga ega ekanligi savol diapazonlari va test tarkibi asosida ro‘yxatga olindi. Bu **16 ta manba nomzodi** degani; barcha audio treklarning gapma-gap akustik tekshiruvi tugadi degani emas.

## 2. Audio arxivlari: to‘g‘ri ajratish

### A. `Audio.rar` → Kaplan IELTS Premier

RAR arxivida `Audio/Track 1.mp3` dan `Audio/Track 39.mp3` gacha mavjud. Kitobdagi Practice Test 1–6 sarlavhalari quyidagi test treklarini aniq nomlaydi:

| Kaplan test | Listening Section 1–4 |
|---|---|
| Practice Test 1 | Track 16, 17, 18, 19 |
| Practice Test 2 | Track 20, 21, 22, 23 |
| Practice Test 3 | Track 24, 25, 26, 27 |
| Practice Test 4 | Track 28, 29, 30, 31 |
| Practice Test 5 | Track 32, 33, 34, 35 |
| Practice Test 6 | Track 36, 37, 38, 39 |

Track 1–15 ushbu oltita to‘liq testning audio sectionlari emas; ular tayyorgarlik va mashq materiallari sifatida alohida saqlanadi.

### B. Collins RAR → Collins Practice Tests for IELTS 2

Bu RAR arxivida fayl nomlari mazmunini ochiq ko‘rsatadi. To‘rtta Academic testning Listening sectionlari:

| Collins test | Section 1 | Section 2 | Section 3 | Section 4 |
|---|---|---|---|---|
| Test 1 | `001 Introduction to Test 1 and Test 1, Listening Section 1.mp3` | `002 Test 1 Listening Section 2.mp3` | `003 Test 1 Listening Section 3.mp3` | `004 Test 1 Listening Section 4.mp3` |
| Test 2 | `008 Introduction to Test 2 and Test 2, Listening Section 1.mp3` | `009 Test 2 Listening Section 2.mp3` | `010 Test 2 Listening Section 3.mp3` | `011 Test 2 Listening Section 4.mp3` |
| Test 3 | `015 Introduction to Test 3 and Test 3, Listening Section 1.mp3` | `016 Test 3 Listening Section 2.mp3` | `017 Test 3 Listening Section 3.mp3` | `018 Test 3 Listening Section 4.mp3` |
| Test 4 | `022 Introduction to Test 4 and Test 4, Listening Section 1.mp3` | `023 Test 4 Listening Section 2.mp3` | `024 Test 4 Listening Section 3.mp3` | `025 Test 4 Listening Section 4.mp3` |

Qolgan arxiv fayllarining bir qismi Speaking Part 1–3 promptlari, qolganlari esa Speaking model javoblari. Ular Listening Mock audio sifatida ishlatilmaydi.

### C. `Telegram Archive.zip` → IELTS Trainer 2

ZIP ichida `TRACK 00.mp3` … `TRACK 33.mp3` nomli 34 ta fayl bor. Bu nomlar o‘zicha kitob yoki testni bildirmaydi. Ularni IELTS Trainer 2 audioscriptida yozilgan aniq track raqamlari bilan moslashtirdim:

| Trainer 2 test | Listening Part 1–4 Exam Practice treklar | Script lokatori |
|---|---|---|
| Test 1 | 05, 07, 09, 10 | PDF physical pages 110–114; book audioscript pages 1–5 |
| Test 2 | 12, 14, 16, 17 | PDF physical pages 115–118; book audioscript pages 6–9 |
| Test 3 | 18, 19, 20, 21 | PDF physical pages 119–120; book audioscript pages 10–11 |
| Test 4 | 22, 23, 24, 25 | PDF physical pages 121–122; book audioscript pages 12–13 |
| Test 5 | 26, 27, 28, 29 | PDF physical pages 123–126; book audioscript pages 14–17 |
| Test 6 | 30, 31, 32, 33 | PDF physical pages 127–130; book audioscript pages 18–21 |

Track 01–04, 06, 08, 11, 13 va 15 audioscriptda Training sifatida ishlatiladi, ular to‘liq Exam Practice testlariga qo‘shilmadi. `TRACK 00.mp3` maqsadi hozircha tasdiqlanmagan; u mocklardan chetda qoladi.

**Muhim aniqlik:** Trainer 2 mapping’ining asosiy dalili — kitob audioscriptidagi test va track yorliqlari. ZIP’dagi generik `TRACK xx` nomi mustaqil dalil emas. Shuning uchun manifestda `track_reference_matched` ishlatiladi, `audio_content_verified` emas.

## 3. 16 ta Academic testning sahifa xaritasi

Sahifa raqamlari PDF faylning physical page raqamlari. Kitobning o‘zida bosilgan sahifa raqami ulardan farq qilishi mumkin.

### Kaplan IELTS Premier

| Test | Listening savol/audio sahifalari | Academic Reading | Answer key |
|---|---|---|---|
| 1 | 250–256; Track 16–19 | 257–266; P1 1–14, P2 15–27, P3 28–40 | 460–463 |
| 2 | 284–291; Track 20–23 | 292–301; P1 1–13, P2 14–26, P3 27–40 | 471–474 |
| 3 | 316–321; Track 24–27 | 322–335; P1 1–14, P2 15–28, P3 29–40 | 481–486 |
| 4 | 336–341; Track 28–31 | 342–350; P1 1–13, P2 14–27, P3 28–40 | 488–493 |
| 5 | 354–358; Track 32–35 | 359–369; P1 1–13, P2 14–28, P3 29–40 | 495–500 |
| 6 | 374–378; Track 36–39 | 379–389; P1 1–13, P2 14–26, P3 27–40 | 502–505 |

Practice Test 1 va 2 da qo‘shimcha General Training Reading/Writing bo‘limlari ham bor. Registry faqat shu testlarning **Academic Reading** modulini tanlaydi.

### Collins Practice Tests for IELTS 2

| Test | Listening | Academic Reading | Answer key |
|---|---|---|---|
| 1 | 32–39; audio 001–004 | 40–50; P1 1–14, P2 15–26, P3 27–40 | 176–178 |
| 2 | 54–60; audio 008–011 | 62–72; P1 1–13, P2 14–26, P3 27–40 | 176–178 |
| 3 | 74–82; audio 015–018 | 83–94; P1 1–12, P2 13–26, P3 27–40 | 176–178 |
| 4 | 96–100; audio 022–025 | 102–114; P1 1–13, P2 14–26, P3 27–40 | 176–178 |

Kitob mundarijasi to‘rtta to‘liq Academic test va ikkita General Training Reading/Writing test borligini bildiradi. Registry faqat to‘rtta Academic testni oladi.

### IELTS Trainer 2 Academic

| Test | Listening Exam Practice | Academic Reading | Answer key/explanations |
|---|---|---|---|
| 1 | 2–5; audio 05, 07, 09, 10 | 26–31; P1 1–13, P2 14–26, P3 27–40 | 62–109 |
| 2 | 6–9; audio 12, 14, 16, 17 | 32–37; P1 1–13, P2 14–26, P3 27–40 | 62–109 |
| 3 | 10–13; audio 18–21 | 38–43; P1 1–13, P2 14–26, P3 27–40 | 62–109 |
| 4 | 14–17; audio 22–25 | 44–49; P1 1–13, P2 14–26, P3 27–40 | 62–109 |
| 5 | 18–21; audio 26–29 | 50–55; P1 1–13, P2 14–26, P3 27–40 | 62–109 |
| 6 | 22–25; audio 30–33 | 56–61; P1 1–13, P2 14–26, P3 27–40 | 62–109 |

Trainer 2 PDF’da key va izohlar 62–109 sahifalarda, audioscriptlar 110–130 sahifalarda. Reading/Listening candidate testlari uchun answer key bo‘limlari manba bo‘yicha mavjud.

## 4. Audio texnik tekshiruvi

64 ta tanlangan audio member vaqtincha ajratib olindi va `ffprobe` bilan tekshirildi. Har biri uchun SHA-256, byte size, duration, codec, sample rate va channel count qayd etildi. Ajratilgan publisher audio fayllari Stage 94 ZIP ichiga kiritilmadi.

| Manba/test | 4 sectionning raw audio jami |
|---|---:|
| Kaplan 1 | 20.4 min |
| Kaplan 2 | 20.5 min |
| Kaplan 3 | 27.7 min |
| Kaplan 4 | 25.1 min |
| Kaplan 5 | 27.7 min |
| Kaplan 6 | 28.3 min |
| Collins 1 | 31.6 min |
| Collins 2 | 30.0 min |
| Collins 3 | 30.1 min |
| Collins 4 | 28.6 min |
| Trainer 2 — Test 1 | 33.0 min |
| Trainer 2 — Test 2 | 31.2 min |
| Trainer 2 — Test 3 | 29.7 min |
| Trainer 2 — Test 4 | 30.2 min |
| Trainer 2 — Test 5 | 28.8 min |
| Trainer 2 — Test 6 | 29.5 min |

Kaplan Test 1 va 2 audio jamlanmasi boshqalardan ancha qisqa. Bu avtomatik ravishda audio nuqsoni degani emas, lekin ular Stage 98’da 30 daqiqalik timed mock sifatida ishlatilishidan oldin alohida tekshirilishi shart. Xom audio davomiyligi test UI taymeri yoki pauza vaqtlariga teng emas.

## 5. Nima tasdiqlandi, nima hali ochiq?

### Tasdiqlangan

- 3 ta PDF va 3 ta audio arxivning identifikatsiyasi va SHA-256 qiymati qayd qilindi.
- 16 ta Academic test nomzodi topildi: Kaplan 6, Collins 4, Trainer 2 — 6.
- 64 ta Listening audio member test/section/question-range bilan xaritalandi.
- 64 ta audio faylning file integrity va media metadata tekshirildi.
- Listening uchun har testdagi 4×10 savol diapazoni; Reading uchun 3 passage/40 savol diapazoni registry’ga yozildi.
- Training va Speaking treklar full Listening mock treklaridan ajratildi.
- Public app paketiga publisher PDF/RAR/audio materiallari qo‘shilmadi.

### Hali bajarilishi kerak (keyingi stage’lar uchun aniq gate)

1. Har bir section boshidan/oxiridan tinglab, audio mazmuni transcript bilan mosligini tasdiqlash.
2. Audio ichidagi savol bloklari to‘liq eshitilishini va gaplar uzilmaganini tekshirish.
3. Answer key’larni mashq data’ga import qilishdan oldin savol diapazoni va javob formatlarini qayta solishtirish.
4. Har bir savolga audio timestamp yaratishdan oldin transcript/audio forced alignment yoki manual alignment bajarish.
5. 12 ta to‘liq mock uchun final tanlovni Stage 98/100’da audio va answer-key QA natijasiga qarab qilish.

**Stage 94 yakuniy hukmi:** manba va track identifikatsiyasi/metadata crosswalk tayyor. Hali “64 audio hammasi tinglab transcript bilan tekshirildi” yoki “16 testning hammasi production mockga tayyor” degan da’vo qilinmaydi.
