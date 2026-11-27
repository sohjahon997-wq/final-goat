# STAGE 63 — Resource Audit & Source Mapping (UZ)

**Package base:** `IELTS_Boost_Finally_Stage60_GITHUB_READY.zip`  
**Stage output:** Resource inventory, 84-day source map, structured Speaking phrase bank and verified source-gap report.  
**Scope:** Audit and mapping only. Runtime navigation, scoring, Adaptive, Game Arena and skill engines are intentionally unchanged in this stage.

## 1. Audit xulosasi

Stage 60 arxivi va joriy suhbatda yuklangan PDFlar tekshirildi. Eng muhim topilma: 61 Articles kutubxonasi allaqachon `data/app-data.json` ichida 61 ta maqola va 732 ta lug‘at birligi bilan mavjud. Har bir maqolada 12 ta vocabulary item, Match the words, Complete the summary va answer key bor. Biroq `data/app-data.json` ichidagi barcha 84 `resources.days[].resources.reading.in_app_article_id` qiymati `null`; asosiy rejaning `article` va `additional_article` maydonlari ham bo‘sh. Shuning uchun 61 Articles hozircha kundalik 84 kunlik reading oqimiga ulanmagan, alohida optional library sifatida ko‘rsatiladi.

## 2. 84 kunlik Reading manba taqsimoti

| Kunlar | Manba | Miqdor | Integratsiya qoidasi |
|---|---|---:|---|
| 1–61 | 61 Articles for IELTS | 61 maqola, 732 lug‘at | App ichidagi mavjud article ID va uning 12 so‘zli ro‘yxati, matching, summary, answer key ishlatiladi. |
| 62–84 | National Geographic UK, January 2026 | 8 asosiy feature maqola, 23 sahifaviy mashg‘ulot | Har bir kun aniq PDF sahifa oralig‘iga bog‘landi. Jurnalning o‘zida kunlik 5–8 so‘zli tayyor glossary yo‘q; so‘zlar aynan o‘sha sahifalardan keyingi Stage 65 da ajratilib tekshiriladi. |

National Geographic 23 session quyidagi sakkizta maqola bo‘ylab bo‘lindi: *Alpha Females Reign Supreme in Meerkat World* (PDF 17–35), *What to Do with an Ancient Maya Pot* (36–40), *Learning from Disasters: Reflections from Los Angeles* (42–56), *Learning from Disasters: Building Back Better* (57–79), *Elephants Talk with Their Trunks* (80–81), *How to Engineer the Perfect Hike* (82–97), *The Industrial Waste Site That Glitters Like a Glacier* (98–103), *Decoding the Lost Scripts of the Ancient World* (104–123). Har bir interval `data/stage63-resource-map.json` va `docs/STAGE63_SOURCE_MAP_84_DAYS_UZ.csv` da alohida qayd etilgan.

## 3. Writing va Speaking manbalari auditi

- **50 Synonyms:** `data/stage58-vocabulary.json` allaqachon foydalanuvchi yuborgan 50 Synonyms PDF manbasini ko‘rsatadi va 50 ta kontekstli elementni saqlaydi. Ma’no farqlari saqlanadi; sinonimlar avtomatik ravishda o‘zaro almashtirilmaydi.
- **100 Essential Words and Phrases:** Stage 60 arxivida bu PDFga mos 100 elementli alohida bank topilmadi. Stage 63 da PDF sarlavhalaridagi 10 kategoriya bo‘yicha 100 qisqa ibora `data/stage63-speaking-phrase-bank.json` ga tuzildi. Bu bank savol banki emas; iboralar sun’iy ravishda javobga tiqishtirilmasligi kerak.
- **Speaking prompts:** mavjud 84 kunlik promptlar IELTS Boost original promptlari. Ular siz talab qilganidek publisher/official manbalardan olingan savollar deb ko‘rsatilmaydi. Rasmiy IELTS Speaking sample tasks PDF tashqi manba sifatida qayd qilindi; 84 kunlik yetarli prompt havzasi uchun Collins/Barron’s materiali kerak bo‘lishi mumkin.
- **Task 1:** mavjud 84 vizual dataset olti turdagi original, fictional practice material. CSV izohlarida ma’lumotlar fictional ekani aniq yozilgan; bular rasmiy IELTS yoki Cambridge savollari emas.
- **Task 2:** mavjud 84 prompt IELTS Boost original promptlari. Rasmiy IELTS sample tasks va Cambridge IELTS 10 testlari source reference sifatida qayd qilindi; keyingi bosqichlarda asosiy prompt banki faqat rasmiy yoki litsenziyalangan topshiriqlarga o‘tkaziladi.
- **Top Universities Personal Statement:** bu alohida admissions essay qo‘llanmasi; IELTS Academic Task 1 yoki Task 2 bilan tenglashtirilmaydi. Asosiy 84 kunlik IELTS prompt bankiga kiritilmaydi. Istalsa, alohida optional writing extension bo‘lib qoladi.
- **Collins/Barron’s:** joriy yuklangan fayllar va Stage 60 ZIP katalogida bunday kitobning PDF/audio fayli topilmadi. Hozircha integratsiya qilingan deb da’vo qilinmaydi.

## 4. Official IELTS Writing kalibrovkasi

IELTS.org sahifasiga ko‘ra Academic Writing 60 daqiqa va ikki topshiriqdan iborat. Task 1 uchun kamida 150 so‘z va taxminan 20 daqiqa; Task 2 uchun kamida 250 so‘z va taxminan 40 daqiqa tavsiya etiladi. Task 2 Writing natijasiga Task 1 dan ikki baravar ko‘p hissa qo‘shadi. Har bir topshiriq o‘zining to‘rtta mezoni bo‘yicha baholanadi: Task 1 — Task Achievement, Task 2 — Task Response, ikkalasida Coherence and Cohesion, Lexical Resource, Grammatical Range and Accuracy. Rasmiy manbalar mapping JSON ichida saqlangan.

Official sources:
- Academic Writing format: https://ielts.org/take-a-test/test-types/ielts-academic-test/ielts-academic-format-writing
- Academic sample tasks: https://ielts.org/take-a-test/preparation-resources/sample-test-questions/academic-test
- Writing band descriptors: https://ielts.org/cdn/ielts-guides/ielts-writing-band-descriptors.pdf
- Speaking format: https://ielts.org/take-a-test/test-types/ielts-academic-test/ielts-academic-format-speaking
- Speaking sample tasks: https://ielts.org/cdn/ielts-sample-tests/ielts-speaking-sample-tasks-2023.pdf

## 5. Cambridge IELTS 10

Yuklangan Cambridge IELTS 10 PDF mundarijasida to‘rtta test ko‘rsatilgan (Test 1 — printed p.10; Test 2 — p.33; Test 3 — p.57; Test 4 — p.80). Testlar keyingi Writing va to‘liq mock kalibrovkasi uchun litsenziyali foydalanuvchi manbasi sifatida qayd etildi. To‘liq savol matnlari, audiolar yoki sahifalar ommaviy GitHub arxiviga ko‘chirilmaydi. Exact Task 1/Task 2 sahifalari Stage 67–68 da alohida sahifa ko‘rigi bilan belgilanadi.

## 6. Listening source status

Arxivda 84 ta `listening-day-XX.mp3` mavjud. `STAGE47_336_SKILL_RESOURCE_AUDIT_UZ.csv` ularni original synthetic-voice practice deb belgilaydi; ular official IELTS recordings emas. Cambridge PDF muqovasida audio material borligi ko‘rsatilgan, lekin foydalanuvchi yuklagan yagona PDF ichida audio fayllar ko‘rinmaydi. Keyingi bosqichda synthetic drills va lawful official/publisher audio alohida nomlanadi.

## 7. GitHub va mualliflik huquqi

Stage 63 ZIPiga National Geographic/Cambridge/Personal Statement PDFlarning to‘liq nusxalari kiritilmadi. Ularning nomi, sahifa diapazoni, manba ID va foydalanish qoidalari saqlandi. Bu yondashuv manba izchilligini ta’minlaydi, lekin nashriyot matnlarini ruxsatsiz ommaviy qayta tarqatmaydi. 61 Articles user-supplied collectioni lokal app-data ichida mavjud; ommaviy tarqatishdan oldin mualliflik huquqi/permission shartlari alohida tekshirilishi kerak.

## 8. Test natijalari

| Test | PASS | FAIL |
|---|---:|---:|
| Stage 60 Architecture & Contract regression | 17 | 0 |
| Stage 60 Backup / Restore regression | 14 | 0 |
| JSON parse sweep | 84 | 0 |
| Stage 63 resource-map integrity checks | 12 | 0 |

Runtime JavaScript/CSS/HTML o‘zgartirilmagan. Shu sababli Stage 63 regression tekshiruvlari ma’lumot, manba xaritasi va oldingi Stage 60 contract/backup testlariga qaratildi. Bu public GitHub Pages deployment yoki real Android/iOS qurilma testining o‘rnini bosmaydi.

## 9. Stage 63 acceptance checklist

- [x] Stage 60 ZIP katalogi va ma’lumotlar bazasi ko‘rildi.
- [x] 61 Articles: 61 maqola / 732 lug‘at elementi tasdiqlandi.
- [x] 84 kundagi Reading article pointer bo‘shligi hujjatlashtirildi.
- [x] National Geographic 8 feature maqolasi 23 aniq PDF sahifa sessiyasiga xaritalandi.
- [x] 50 Synonyms banki ZIPda allaqachon borligi tasdiqlandi.
- [x] 100 Speaking phrases uchun strukturali JSON bank qo‘shildi.
- [x] Speaking prompt provenance muammosi aniq qayd etildi.
- [x] Task 1/Task 2 dagi 168 original promptning rasmiy emasligi qayd etildi.
- [x] Collins/Barron’s fayli joriy upload setda yo‘qligi qayd etildi.
- [x] Personal Statement resursi IELTS task bankidan ajratildi.
- [x] Copyright-safe source references va Stage 64–69 handoff yozildi.
- [ ] Runtime integration: Stage 64–69 da bajariladi.

**Stage 63 natijasi:** source inventory va 84-day reading map tayyor. Asosiy foydalanuvchi kutgan o‘zgarish — maqolalarni daily Reading UI ga kiritish — Stage 64–65 da amalga oshiriladi; bu bosqichda source truth avval qat’iylashtirildi.


### Stage 66 nashr tuzatishi
Stage 63 dastlab 100 ta ibora matnini JSON bankiga kiritgan edi. Stage 66 public GitHub paketi uchun bu matnlar `data/stage63-speaking-phrase-bank.json` va `app-data.json` nusxalaridan olib tashlandi. Endi faqat 10 kategoriya, 100 ta raqamlangan manba joyi va PDF sahifa lokatorlari saqlanadi; o‘quvchi iboralarni o‘z nusxasidan shaxsiy lokal daftariga kiritadi.
