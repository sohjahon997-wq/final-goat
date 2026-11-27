# Stage 98 — Listening Mock arxitekturasi

## Fayllar

- `assets/js/stages/stage98-listening-mock-voice.js` — Listening Mock Lab UI, native TTS boshqaruvi, player fallback, attempt state va score logic.
- `assets/css/stage98-listening-mock-voice.css` — modal, test cards, two-voice studio, navigator va responsive style.
- `data/stage98-listening-mocks.json` — 10 curated mock, day catalogue, section ordering va audio durations.
- `data/listening-voice-manifest.json` — 84 MP3 uchun checksum, duration, transcript checksum va Host/Guest voice assignment.

## Ovoz oqimi

1. `speechSynthesis.getVoices()` orqali qurilmadagi inglizcha voice’lar olinadi.
2. O‘quvchi kamida ikkita turli voice’ni Female va Male rollariga tanlaydi; preview tugmalari bilan tekshiradi.
3. Day-shard transkriptidagi `Host:` / `Guest:` label’lari gender profile’ga aylantiriladi. Label’siz keyingi paragraf oldingi rolni davom ettiradi.
4. Har paragraf `SpeechSynthesisUtterance` bilan tanlangan voice’da navbatma-navbat ijro etiladi.
5. Ikki alohida native ovoz mavjud bo‘lmasa, paketlangan MP3 section audio ishlaydi. Bir rol uchun bir xil voice’ni tanlash bloklanadi.

Native speechSynthesis odatda OS/browser TTS paketlariga tayanadi. Shu sababli voice rolining “female/male” nomi foydalanuvchi tomonidan eshitib belgilanadi; native voice naturalness device-specific hisoblanadi.

## Mock tuzilishi

Curated library 10 mock × 4 section × 10 savol = 400 item. Har mock 8 ta kunlik source track’ni ishlatadi; 10 mock’ning 80 ta track’ida overlap yo‘q. Har mock audiosi taxminan 23.67–24.58 daqiqa; exam clock 30 daqiqa. 81–84-kunlar adaptive pool’da saqlanadi. Adaptive practice 84 kun ichidan 8 ta unique day tanlaydi.

## State va offline

State `stage98Listening` nomi bilan Stage 95 `core.getStateSnapshot` / `core.updateState` adapteridan foydalanadi. Yangi PWA shell cache `ielts-boost-final-goat-98-shell-v1`; audio, Stage 96 data va skill module cache nomlari o‘zgarmagan. MP3’lar boshlang‘ich shell precache’ga kiritilmaydi: har bir trek birinchi marta muvaffaqiyatli yuklangach audio cache’ga tushadi va keyingi safar offline ishlashi mumkin. Stage 96 manifest va 84 ta asl day shard Stage 97 baseline bytes bilan saqlangan; Stage 98 audio duration/hash ma’lumotlari alohida voice manifest va mock catalogue’da saqlanadi.
