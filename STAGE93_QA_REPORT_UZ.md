# IELTS Boost — Stage 93 QA hisoboti

**Stage:** 93 — Baseline Freeze & Scope Lock  
**Parent release:** `92.0.0-final-goat`  
**Repository slug:** `final-goat`  
**Natija:** <badge color="success">13/13 Stage 93 baseline checks PASS</badge>

## 1. Original ZIP tekshiruvi

| Tekshiruv | Natija |
|---|---:|
| Original ZIP | `IELTS_Boost_final-goat_GITHUB_READY.zip` |
| ZIP ichidagi fayllar | 650 |
| ZIP entry’lari (papkalar bilan) | 650 entries total |
| Uncompressed hajm | 90,317,450 bytes |
| ZIP CRC tekshiruvi | PASS |
| Original ZIP SHA-256 | `9efa2bc727fa3c9d7c16f6febae13a4fadb29a9a25e9ef4425a8d565478fe146` |
| Stage 92 SHA256SUMS baseline | Dastlabki auditda PASS |
| Original 650 faylni ZIP’dan tiklagandan keyingi hash mosligi | 650/650 exact match |

`docs/STAGE93_BASELINE_MANIFEST.json` ichida 650 ta original faylning path, hajm va SHA-256 qiymati mavjud. Bu Stage 92 nusxasining tarixiy snapshot’i hisoblanadi.

## 2. Himoyalangan scope

Stage 93 avtomatik hash guard bilan 93 ta faylni himoyalaydi:

- `data/app-data.json`, Stage64 curriculum, Stage79/80 Reading bridge va studio;
- Stage88 Vocabulary Master va 19K canonical vocabulary index;
- Listening source bridge/studio va voice manifest;
- `audio/listening-day-01.mp3` … `audio/listening-day-84.mp3`.

Barcha 84 ta daily audio faylning o‘lchami, MP3 header/signature, SHA-256 va male/female voice assignment’i manifest bilan mos.

## 3. Vocabulary va Reading bo‘yicha topilgan real holat

Bu stage’da mavjud ma’lumotni o‘zgartirmasdan tekshirish natijasi:

| Ko‘rsatkich | Mavjud holat |
|---|---:|
| 84 kunlik curriculum | 84 kun |
| Reading source sessions | 84 (61 Articles + 23 National Geographic) |
| Article metadata’dagi kutilgan vocabulary target | 61 × 12 = 732 slot |
| Haqiqiy mavjud Article vocabulary yozuvlari | 668 |
| Yetishmayotgan slotlar | 64 |
| Daily core vocabulary | 84 × 8 = 672 |
| Canonical vocabulary index | 19,000 yozuv |
| Curated vocabulary IDs | 9,000 |
| Complete bundled glossary records | 677 |
| AWL oilalari | 570 (index’da 425 match, 145 unmatched) |

**Muhim:** `672 daily core words` va `668 Article source vocabulary references` — ikki xil mavjud to‘plam. 12 ta/maqola ko‘rsatkichi Reading metadata’sida target sifatida qayd etilgan, lekin hozirgi real Article vocabulary ba’zi maqolalarda 6–11 ta. Stage 93 yetishmayotgan 64 ta so‘zni yaratmadi va mavjud so‘zlarni o‘zgartirmadi.

## 4. Test natijalari

| Test qatlam | Natija |
|---|---:|
| Stage 93 protected-scope regression | 13/13 PASS |
| Stage 87/88 compatibility preflight | 45/45 PASS |
| Stage 89/90 compatibility preflight | 57/57 PASS |
| Stage 91 production hardening | 11/11 PASS |
| Stage 92 final release gate | 10/10 PASS |
| Final GOAT Service Worker simulation | 11/11 PASS |
| Final GOAT release check | 9/9 PASS |
| Final GOAT preflight | 25/25 PASS |
| Final GOAT local HTTP smoke | 134/134 PASS |
| Stage 65–90 old feature harnesses | Orchestrator [1–30] guruhlari xatosiz o‘tdi |
| Stage 93 protected scope | 13/13 PASS |

Barcha 40 ta mavjud CI komponent komandasi bajarildi va alohida tekshiruvlarda muvaffaqiyatli yakunlandi. Lekin joriy sandbox’da `tests/run_final_goat_ci.py` aggregate runner’i yakuniy preflight bosqichida barqaror tugamadi; o‘sha preflight va HTTP smoke alohida qayta ishga tushirilganda 25/25 va 134/134 PASS berdi. Shu sababli aggregate runner’ning ushbu sessiyadagi yakunini fresh 40/40 aggregate natija deb ko‘rsatmaymiz. ZIP ichidagi avvalgi QA hisobotida 40/40, 28.14 soniyalik oldingi lokal run qayd qilingan; bu Stage 93 sessiyasidagi yangi run sifatida talqin qilinmaydi.

## 5. Stage 93’da o‘zgartirilgan va o‘zgartirilmagan narsalar

**Yangi qo‘shilgan:** baseline manifest, protected-scope hujjati, release notes, Stage 93 QA hisoboti va protected hash test skripti.

**O‘zgartirilmagan:** mavjud app HTML/JS/CSS, 84 kunlik curriculum, Reading article vocabulary, 19K canonical word index, FSRS state, Writing/Speaking modullari, 84 MP3 va Stage 92 production release identity.

## 6. Ochiq qolgan real-device tekshiruvlari

- Public GitHub Actions hosted run va GitHub Pages live URL.
- Android Chrome PWA install va offline cold-start.
- Real qurilmadagi microphone permission, recording restore va audio playback.
- Yangi full mock audio’larning audioscript bilan tinglab tekshirilishi.

Bu narsalar Stage 93 baseline’ining muvaffaqiyatsizligi emas; ular hali real muhitda bajarilmagan acceptance testlardir.

## 7. Stage 94 uchun tayyor holat

Stage 94’da resurs registry va audio/transcript crosswalk qurish mumkin. Stage 93 manifestida protected scope allaqachon belgilangan: yangi mock audiosi alohida saqlanadi, 84 ta daily MP3’ga tegilmaydi, Reading vocabulary esa o‘zgarmas qoladi.
