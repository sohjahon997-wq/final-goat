# Stage 93 — O‘zgarmas scope va himoyalangan qismlar

**Parent release:** `92.0.0-final-goat`  
**Stage:** `93 — Baseline Freeze & Scope Lock`

## Ushbu stage’da bajarilgan ish

Stage 92 ZIP arxivi o‘zgartirilmasdan tekshirildi, alohida ishchi nusxaga ochildi va tarixiy SHA-256 baseline yaratildi. Mavjud runtime kodiga, UI’ga, curriculum’ga, vocabulary yozuvlariga yoki audio fayllarga feature o‘zgarishi kiritilmadi.

## O‘zgartirilmasligi kerak bo‘lgan asosiy qismlar

1. **84 kunlik curriculum:** `data/app-data.json`, `data/stage64-curriculum.json` va ularning mavjud bog‘lanishlari.
2. **Reading article’lar:** `data/stage79-reading-source-bridge.json`, `data/stage80-reading-studio.json`, `data/stage88-vocabulary-master.json` ichidagi article word sets va `data/app-data.json` ichidagi mavjud Article vocabulary yozuvlari.
3. **Article vocabulary:** Stage 92’dagi haqiqiy ma’lumot 61 ta article bo‘yicha 668 ta vocabulary yozuvini ko‘rsatadi. 12 ta atama/article metama’lumoti bor, ammo barcha maqolalarda 12 tadan real yozuv mavjud emas. 64 ta slot yetishmasligi qayd etilgan. Stage 93 bu bo‘shliqlarni to‘ldirmaydi va mavjud so‘zlarni o‘zgartirmaydi.
4. **Daily Listening:** `audio/listening-day-01.mp3` … `audio/listening-day-84.mp3` hamda `data/listening-voice-manifest.json`. Bular kundalik qisqa mashq sifatida qoladi; yangi to‘liq Mock audio ularni almashtirmaydi.
5. **Canonical vocabulary:** `data/vocabulary-index.json` — 19,000 yozuvli asl index. AWL/ACL yangi qatlam sifatida ulanadi; eski indexni jim o‘chirish yoki almashtirish mumkin emas.
6. **Listening studiolari:** Stage 81/82 bridge va studio konfiguratsiyalari. Keyingi mock rejimi mavjud kunlik mashqlar ustiga qo‘shiladi.

To‘liq protected file ro‘yxati va har bir faylning SHA-256 qiymati `docs/STAGE93_BASELINE_MANIFEST.json` ichida saqlangan. `tests/run_stage93_baseline.py` shu himoyalangan fayllar o‘zgarmaganini tekshiradi.

## Keyingi stage’larda ruxsat etiladigan o‘zgarishlar

- Faqat alohida belgilangan yangi modul, yangi data fayl yoki adapter qo‘shish.
- Oldingi modulga tegish zarur bo‘lsa, o‘zgarish tegishli stage scope’i bilan aniq cheklanadi, oldingi testlar yangilanadi va migratsiya/rollback yoziladi.
- Yangi Mock materiallari daily 84 MP3’ga qo‘shib yuborilmaydi.
- Vocabulary AWL/ACL qatlamlari mavjud Reading article vocabulary’ga qo‘shilmaydi va uning tartibini o‘zgartirmaydi.

## Manba va release chegarasi

Stage 92 public ZIP’ida publisher PDF’lari yo‘q. Stage 93 ham shuni saqlaydi. User taqdim etgan manbalar audit va shaxsiy lokal foydalanish uchun xaritalanishi mumkin; ruxsatsiz to‘liq kitob/audio nusxalari public GitHub reliziga kiritilmaydi.


## Stage 96 — yagona hujjatlashtirilgan strukturaviy istisno

Stage 96 da `data/app-data.json` hajmini kamaytirish uchun uning 84 kunlik `plan/core/resources` payloadlari `data/days/day-01.json` … `day-84.json` ga, 864 ta Patterns esa `data/patterns.json` ga ajratildi. Shu sababli `app-data.json` ning fizik SHA-256 qiymati Stage 92 dagi fayl bilan bir xil bo‘lishi shart emas. Biroq bu **mazmunni o‘zgartirishga ruxsat emas**: `tests/run_stage93_baseline.py` barcha 84 shard va Patterns’ni qayta yig‘ib, Stage 92 baseline manifestidagi original raw SHA hamda canonical SHA bilan solishtiradi. Canonical reconstruction mos kelmasa, Stage 93 protected-scope tekshiruvi FAIL bo‘ladi. Qolgan 92 ta protected fayl, 84 ta kundalik MP3, 19K canonical vocabulary va Reading article vocabulary esa baytma-bayt himoyada qoladi.


## Stage 112 va Stage 114 — keyingi bosqichlarning aniq ruxsatlari

- **Stage 112:** `data/stage81-listening-source-bridge.json` va `data/stage82-listening-studio.json` faqat foydalanuvchi bergan Kaplan Premier, Collins Practice Tests 2 va IELTS Trainer 2 audio xaritasini moslashtirish uchun yangilandi.
- **Stage 114:** `data/stage64-curriculum.json`, `data/stage79-reading-source-bridge.json` va `data/stage80-reading-studio.json` manba PDF lokatorlari hamda learner-evidence mezonlari uchun yangilandi.
- Stage114 dagi 84 ta lazy day shard’da faqat `plan.modules.reading` va `core.reading` maydonlari yangilandi: sun’iy Reading passage/question payloadlari faol yo‘ldan olib tashlanib, source-only PDF ko‘rsatmalari joylashtirildi. Har bir shard uchun oldingi Stage113 va joriy Stage114 SHA-256 `docs/STAGE114_READING_TRANSITION_MANIFEST.json` da qayd etilgan.
- `data/stage96-manifest.json` endi joriy Stage114 shard hash/byte qiymatlari va joriy canonical reconstruction fingerprint’ini tasdiqlaydi. `originalAppDataSha256` va `originalCanonicalSha256` esa Stage92 tarixiy provenance sifatida saqlanadi; ular joriy Stage114 canonical hash sifatida talqin qilinmaydi.
- Ushbu istisnolar aniq fayl ro‘yxati va aniq day-shard maydonlari bilan cheklangan. Boshqa Stage93 protected fayllari byte-identical bo‘lib qolishi shart.
