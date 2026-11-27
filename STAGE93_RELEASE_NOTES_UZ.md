# Stage 93 — Baseline Freeze & Scope Lock

**Parent release:** `92.0.0-final-goat`  
**Repository slug:** `final-goat`  
**Stage type:** read-only baseline + regression guard; no runtime feature changes.

## Bajarilgan ishlar

- Original Stage 92 ZIP arxivi integrity va CRC tekshiruvidan o‘tkazildi.
- 650 ta original file uchun tarixiy SHA-256 inventar yaratildi.
- 95 ta protected path (core content, Reading source maps, canonical vocabulary, 84 daily MP3 va tegishli manifestlar) avtomatik guard’ga qo‘shildi.
- 84 kunlik curriculum, 61 ta Article mapping va 84 ta daily Listening audio bazaviy holat sifatida qayd etildi.
- Existing vocabulary ma’lumotlarining haqiqiy sonlari aniq qayd etildi: 19K canonical index, 9K curated IDs, 672 daily core entries, 668 article source word references va 677 complete bundled glossary records.
- Reading Article bo‘yicha 12 ta so‘z/article metadata va real mavjud 668 yozuv o‘rtasidagi 64 ta slot shortfall ochiq qayd qilindi; Stage 93 bu farqni o‘zgartirmadi.
- Protected-file regression test qo‘shildi.
- `SHA256SUMS.txt` yangilandi.

## O‘zgarmagan qismlar

Mavjud runtime JS/CSS, curriculum, user progress schema, 84 MP3 va Reading Article vocabulary ma’lumotlariga funksional o‘zgarish kiritilmadi. Stage 92 release identifikatori o‘zgartirilmadi.

## QA

To‘liq test komponentlari alohida ishga tushirildi: mavjud Stage 65–92 test guruhlari, stage-specific preflight, production gate, Service Worker simulation, release check, local preflight va HTTP smoke. Stage 93 uchun yangi protected-scope test ham qo‘shildi.

Aggregate CI orchestrator joriy sandbox’da yakuniy preflight bosqichida barqaror tugamadi, garchi shu preflight mustaqil ishga tushirilganda 25/25 PASS, HTTP smoke mustaqil ishga tushirilganda 134/134 PASS bo‘ldi. Shu sababli bu stage report aggregate wrapper’ni “fresh 40/40” deb noto‘g‘ri ko‘rsatmaydi.

## Yakuniy maqsad

Keyingi stage’larda platformaning mavjud kuchli tomonlarini buzmasdan yangi Listening/Reading Mock, Writing calibration, vocabulary learning, Speaking assessment va performance modullarini xavfsiz qo‘shish uchun ishonchli baseline yaratildi.
