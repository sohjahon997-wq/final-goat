# Stage 115 — Vocabulary manbalari auditi

**Build:** `115.0.0-vocabulary-intelligence`  
**Bazaviy arxiv:** `finally-goat-stage114 (1).zip`  
**Audit sanasi:** 2026-11-26

## Qisqa xulosa

115-stage to‘rtta foydalanuvchi yuborgan manbani bir xil narsa deb qabul qilmaydi. `ACL.pdf` — to‘liq ro‘yxat emas, ACL haqida bir sahifali infografika; 43 sahifali Pearson PDF esa 2,469 yozuvli ro‘yxat. Collins PDF — 20 unitlik IELTS vocabulary kitobi. AWL PDF — 570 word family strukturasini ko‘rsatadigan manba. Platformaga yangi, manbada bo‘lmagan vocabulary, definition yoki example qo‘shilmadi.

| Manba | Tekshirilgan mazmun | 115-stage qarori |
|---|---|---|
| `the_academic_word_list.pdf` | 15 sahifa; 10 sublist; 1–9 sublistda 60 tadan, 10-sublistda 30 family | Mavjud Stage107 importer bilan moslashuv: CSV/TXT/JSON. PDF bevosita import qilinmaydi. |
| `ACL.pdf` | 1 sahifali ACL infografikasi; 2,469 collocation soni va category foiz/namunalari | Ma’lumotnoma sifatida qayd etiladi; to‘liq entry list sifatida ishlatilmaydi. |
| `2021_Teachers_PTE_Academic_Collocation_List.pdf` | 43 sahifali Pearson PTE Academic ACL ro‘yxati | Layout-preserved TXT parseridan o‘tkazildi; 2,469 ID ketma-ketligi va sakkizta POS guruh bo‘yicha PASS. PDF va chiqarilgan to‘liq ro‘yxat ZIP’ga kiritilmadi. |
| `Collins_Vocabulary_for_IELTS.pdf` | 128 sahifa; 20 unit; topic, skill va sahifa xaritasi | Platformadagi mavjud 20-unit locator tekshirildi. Kitobdagi to‘liq vocabulary, definitions, mashqlar va answer key ZIP’ga ko‘chirilmaydi. |

## 1. Academic Word List

Yuborilgan AWL PDF’ning birinchi sahifasi word family modelini va sublist taqsimotini belgilaydi: 60 family × 9 sublist + 30 family = 570 family. Platformadagi Stage107 importer quyidagi formatlarni qabul qiladi: `.csv`, `.txt`, `.json`; AWL import limiti 2 MB. Importer duplicate headword va sublist diapazonini tekshiradi, 570-family taqsimotini alohida belgilaydi. Bu struktura tekshiruvi manbadagi har bir so‘z to‘g‘riligini autentifikatsiya qilmaydi.

Stage115 AWL PDF’ni bevosita parse qildi deb da’vo qilmaydi. AWL source authenticity holati doim `not authenticated` bo‘lib qoladi. Learner o‘zining ruxsatli shaxsiy nusxasidan tayyorlagan CSV/TXT/JSON faylni browser ichida import qiladi. Yangi word family, ta’rif yoki misol model tomonidan to‘ldirilmaydi.

## 2. Academic Collocation List

`ACL.pdf` bitta sahifali infografika bo‘lib, unda ACL 2,469 collocationdan iboratligi, adjective+noun turining 1,773 (72%), verb+noun turining 310 (13%) ekanligi va qolgan POS guruhlari ko‘rsatilgan. U 2,469 qatorning o‘zi emas.

To‘liqroq ro‘yxat — `2021_Teachers_PTE_Academic_Collocation_List.pdf`. Ushbu foydalanuvchi bergan 43 sahifali PDF `pdftotext -layout` yordamida vaqtinchalik ish papkasiga chiqarildi va mavjud Stage103 `parseLayoutText()` / `validateEntries()` orqali tekshirildi. Natija:

- Parse qilingan entry: **2,469**.
- ID diapazoni: **1–2,469**, bo‘shliq va duplicate yo‘q.
- POS category jami: **2,469**.
- Category taqsimoti:
  - `adj-n`: 1,773
  - `v-n`: 310
  - `adv-adj`: 124
  - `adv-vpp`: 124
  - `n-n`: 62
  - `v-adj`: 30
  - `v-adv`: 29
  - `adv-v`: 17
- Aynan yuborilgan Pearson PDF parser acceptance: **2,469/2,469 yozuv** parse qilindi; ID 1–2,469 uzluksiz, duplicate yo‘q, sakkiz category count manifest bilan aynan teng. Bu alohida PDF parser tekshiruvi; Stage103 modul test suite’i esa 17/17 PASS bo‘ldi.

Bu parser va strukturaviy integrity sinovi. Bu IELTS rasmiy savollari yoki IELTS tasdiqlagan “official IELTS list” degani emas. Pearson to‘liq source payload’i public ZIP’ga ko‘chirilmaydi. Learnerning o‘z shaxsiy nusxasini layout-preserved TXT, CSV yoki JSON sifatida Stage103 ACL Lab’ga lokal import qilishi uchun mavjud importer saqlanadi.

## 3. Collins Vocabulary for IELTS

Platformadagi `data/stage88-vocabulary-master.json` manba xaritasi 20 unitni o‘z ichiga oladi. Unit raqami, topic, sahifa va imtihon ko‘nikmasi yuborilgan kitob mundarijasi bilan mos keladi. Kitob kirish qismida u taxminan IELTS 5.0–5.5 darajasidagi, 6.0 yoki undan yuqori natijani ko‘zlagan o‘quvchilar uchun ekanligi yozilgan; har bir unit vocabulary, skill/sub-skill mashqi va exam-practice tuzilishidan foydalanadi.

Platformada hozir **locator metadata** bor. Barcha 20 unitning publisher vocabulary matni, definitions, exercise savollari va answer key to‘liq integratsiya qilingan deb aytilmaydi. Kitobning o‘zi ZIP ichiga joylashtirilmaydi.

## 4. 114 ZIP’dan topilgan oldingi ishlar

- Stage88 Vocabulary Master: 19,000 yozuvli lexical index va 9,000 curated reference qatlami mavjud; Collins 20-unit locator va AWL match metama’lumoti mavjud.
- Stage103 ACL: Pearson formatiga mos lokal import parseri, 8 POS category, ID 1–2,469 continuity check, separate recognition/application progress va Stage89 FSRS-6 ulanishi mavjud.
- Stage107: AWL family importi, duplicate/sublist tekshiruvi va Writing revision ichidagi learner AWL/ACL match’lari mavjud.
- Stage89/104: bitta FSRS-6 scheduler va tanish/qo‘llash o‘qish yo‘nalishi mavjud.

Shuning uchun Stage115 parallel yangi lug‘at bazasi yoki ikkinchi scheduler yaratmaydi. U mavjud modullarni bir learner-facing Vocabulary Intelligence oqimiga bog‘laydi.

## 5. Huquq va paketlash chegarasi

Yuborilgan publisher kitoblarining to‘liq sahifalari, definitions, mashqlar, answer key yoki to‘liq proprietary listni qayta nashr qiladigan ZIP tayyorlanmaydi. Platforma source file’larni avtomatik serverga yubormaydi. AWL/ACL source satrlari learner tomonidan mahalliy import qilinadi; Collins uchun hozircha sahifa/topic/skill locator ko‘rsatiladi. Shunday qilib, repository’ga manba bo‘lmagan vocabulary to‘qib qo‘shilmaydi va publisher content ommaviy paketga joylanmaydi.
