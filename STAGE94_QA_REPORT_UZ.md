# IELTS Boost — Stage 94 QA Report

**Stage:** 94 — Resource Registry & Audio Transcript Crosswalk  
**Parent:** `92.0.0-final-goat`  
**Baseline:** Stage 93 — Baseline Freeze & Scope Lock

## 1. Stage 94 natijasi

Stage 94’da uchta manba kitobi, uchta audio arxiv, 16 ta Academic test nomzodi va 64 ta Listening section trek xaritasi yaratildi. Arxivlarning barcha 105 MP3 memberi alohida inventarizatsiya qilindi. Original audio va publisher PDF materiallari repository ichiga ko‘chirilmagan.

| Ko‘rsatkich | Natija |
|---|---:|
| Manba kitoblari | 3 |
| Academic Listening/Reading test nomzodi | 16 |
| Listening 40-savollik section mapping | 16 × 4 = 64 |
| To‘liq audio arxiv inventari | 105 MP3 member |
| Audio metadata/ffprobe | 64/64 |
| Registry contract | 19/19 PASS |
| Stage 93 protected baseline | 13/13 PASS |

## 2. Arxivlarning final tasnifi

| Audio arxivi | Mock Listening | Boshqa audio | Jami |
|---|---:|---:|---:|
| Kaplan `Audio.rar` | 24 | 15 Training/preparatory | 39 |
| Collins Practice Tests 2 RAR | 16 | 12 Speaking prompt + 4 model answer | 32 |
| `Telegram Archive.zip` | 24 | 9 Training + 1 unclassified | 34 |
| **Jami** | **64** | **41** | **105** |

`TRACK 00.mp3` Trainer 2 audio ZIP’ida mavjud, ammo uning maqsadi kitob audioscriptida ishonchli ravishda aniqlanmadi. U mock testga qo‘shilmadi.

## 3. Test va audio runtime QA

- Har test Listening 4 section × 10 savol = 40 savol deb ro‘yxatga olindi.
- Har test Academic Reading 3 passage × 40 savol deb ro‘yxatga olindi.
- Reading passage question boundaries testlar o‘rtasida farq qiladi; har birining original diapazoni registry’da saqlanadi.
- Barcha 64 source audio memberi ffprobe bilan o‘qildi; SHA-256, duration, codec, sample rate va channel count yozildi.
- Kaplan Test 1 va 2 raw audio yig‘indisi 20.4/20.5 minut bo‘lgani sababli manual duration/completeness review talab qiladi. Bu avtomatik ravishda fayl kesilganini anglatmaydi.
- Audio-to-transcript acoustic listening tekshiruvi tugamagan; buni yakunlangan deb ko‘rsatmaymiz.

## 4. Regression va production QA

| Tekshiruv | Natija |
|---|---:|
| Stage 94 Resource Registry | 19/19 PASS |
| Stage 93 protected baseline | 13/13 PASS |
| Final GOAT CI oldingi 38 command group | 38/38 PASS |
| Final GOAT preflight (alohida run) | 25/25 PASS |
| Final GOAT HTTP smoke (alohida run) | 134/134 PASS |

To‘liq `run_final_goat_ci.py` aggregate jarayoni 39-guruhdagi Production Preflight bosqichiga yetganda sandbox vaqt chegarasiga urildi. Shu sababli bu hisobot **40/40 aggregate PASS** deb yozmaydi. 39-guruh preflight va 40-guruh HTTP smoke mustaqil qayta ishga tushirilib, mos ravishda 25/25 va 134/134 PASS natija berdi. Barcha mavjud command guruhlari alohida natija sifatida muvaffaqiyatli bajarilgan.

## 5. Stage 93 scope himoyasi

Stage 93 regression guard 13/13 PASS qaytardi. 650 ta Stage 92 original faylning inventari va 93 ta protected file hash’i Stage 93 baseline manifest bilan solishtirildi. Mavjud curriculum, 84 daily MP3, Reading article so‘zlari, canonical vocabulary index va runtime modullariga Stage 94 feature o‘zgarishi kiritilmadi.

## 6. Release tarkibi

Yangi fayllar:
- `data/stage94-resource-registry.json`
- `data/stage94-audio-crosswalk.json`
- `data/stage94-audio-archive-inventory.json`
- `docs/STAGE94_RESOURCE_AUDIT_UZ.md`
- `docs/STAGE94_AUDIO_QA_REPORT_UZ.md`
- `docs/STAGE94_DATA_CONTRACT.md`
- `docs/STAGE94_RELEASE_NOTES_UZ.md`
- `docs/STAGE94_TEST_RESULTS.json`
- `tests/run_stage94_resource_registry.py`

Source PDF/RAR/ZIP materiallari Stage 94 package’ga kiritilmagan. Original fayl nomlari, archive member nomlari, hashlar va page lokatorlar keyingi stage’lar uchun registry ko‘rinishida saqlangan.

## 7. Yakuniy hukm

**Stage 94 scope bajarildi.** Manba registri, barcha arxiv treklarining to‘liq inventari, 16 ta Academic test candidate va 64 section audio crosswalk tayyor. Stage 98’da test bankiga aylantirishdan oldin har bir audio/transcript mosligi, savol to‘liqligi va answer key’lar alohida QA’dan o‘tishi shart.
