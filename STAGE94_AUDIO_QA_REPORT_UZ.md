# Stage 94 — Audio QA Report

## Texnik qamrov

- Tekshiruv uchun vaqtincha ajratilgan Listening mock audio memberlari: **64 ta**.
- `ffprobe` muvaffaqiyatli o‘qigan fayllar: **64/64**.
- Har bir fayl uchun SHA-256: **64/64**.
- Codec, sample rate, channel count va duration: **64/64** qayd etildi.
- Extract qilingan source audio Stage 94 repository/ZIP ichiga qo‘shilmadi.

## Manba bo‘yicha trek soni

| Manba | Mock Listening treklar | Testlar |
|---|---:|---:|
| Kaplan Premier | 24 | 6 |
| Collins Practice Tests 2 | 16 | 4 |
| IELTS Trainer 2 | 24 | 6 |
| **Jami** | **64** | **16** |

## Test bo‘yicha raw media davomiyligi

| Manba | Test 1 | Test 2 | Test 3 | Test 4 | Test 5 | Test 6 |
|---|---:|---:|---:|---:|---:|---:|
| Kaplan Premier | 20.4 min | 20.5 min | 27.7 min | 25.1 min | 27.7 min | 28.3 min |
| Collins | 31.6 min | 30.0 min | 30.1 min | 28.6 min | — | — |
| Trainer 2 | 33.0 min | 31.2 min | 29.7 min | 30.2 min | 28.8 min | 29.5 min |

**Kaplan Test 1 va Test 2** uchun manual review belgisi qo‘yildi: raw audio yig‘indisi 20.4/20.5 daqiqa. Bu faqat texnik kuzatuv. Audio qisqaligi avtomatik ravishda fayl kesilganini isbotlamaydi; lekin uni to‘liq imtihon rejimida ishga tushirishdan oldin barcha savol bloklari borligi va yozuvlar to‘liq eshitilishini tekshirish kerak.

Raw media duration — bu test UI taymeri emas. Taymerdagi ko‘rsatmalar, javob uchun pause, section transition yoki transfer vaqti bilan aralashtirilmaydi.

## Mapping dalillari

1. **Kaplan:** kitob sahifalarida “Practice Test N, Track X (Track Y)” ko‘rinishidagi bevosita audio havolasi mavjud; RAR ichidagi `Audio/Track Y.mp3` bilan biriktirildi.
2. **Collins:** audio RAR fayl nomlari “Test N Listening Section M” deb aniq belgilangan. Ular PDF’dagi Test/Section tartibi bilan moslashtirildi.
3. **Trainer 2:** audio ZIP’da trek nomlari umumiy `TRACK NN.mp3`; kitob audioscripti esa `Track NN` va tegishli Test/Listening Part nomini beradi. Crosswalk shu raqamli yorliq asosida tuzildi.

## Nima hali tinglab tekshirilmagan?

Audio fayllar `ffprobe` orqali tekshirildi, ammo har birini boshidan oxirigacha tinglab, transcript bilan gapma-gap solishtirish ushbu stage’da bajarilmadi. Shu sababli `audio_content_verification` barcha yozuvlarda `not_acoustically_verified` holatida qoldi.

Stage 98/99 uchun majburiy QA:
- har section boshidagi va oxiridagi audio qismini tinglash;
- transcriptda birinchi/oxirgi savol mazmuni yozuvda mavjudligini tasdiqlash;
- 10 ta savolning hammasi audio oqimida borligini tekshirish;
- noto‘g‘ri yoki takrorlangan audio bo‘lmasligini tekshirish;
- timestamp’larni faqat real alignment’dan keyin yozish.

**Stage 94 audio qarori:** 64 ta audio faylning texnik identifikatsiyasi va track-reference mapping’i tayyor. Audio-to-transcript akustik verifikatsiyasi ochiq qoladi.
