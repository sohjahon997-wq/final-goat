# Stage 108 arxitektura va ma'lumot oqimi

## Mavjud tizimdan foydalanish

Stage 108 yangi recorder yoki IndexedDB yaratmaydi. Uning timed extension qismi Stage 99 Speaking Mock Engine (`assets/js/stages/stage99-speaking-mock.js`) ichiga qo'shilgan. Stage 99 ning public module versiyasi, mock banki va audio DB identifikatori o'zgarmagan.

- Progress state: `stage99SpeakingMock`
- Audio database: `ielts-boost-stage99-speaking-mock-audio-v1`
- Object store: `clips`
- Backup: Stage 95 Backup Manager v3 dagi mavjud `stage99` adapter

## Timer modeli

Part 1 va Part 3 savollarining har biri uchun `startedAt`, `endsAt`, `completedAt`, `elapsedMs`, `timedOut`, `runs` maydonlari saqlanadi. Deadline wall-clock bo'lgani uchun modal yopilib qayta ochilsa ham vaqt o'tishi davom etadi. Timer tugashi keyingi savolni avtomatik ochmaydi.

Part 2 preparation `part2PrepEndsAt` bilan 60 soniya yuradi. Speaking turn `part2SpeechStartedAt` va `part2SpeechEndsAt` orqali 120 soniya chegaralanadi. Mic bilan recording boshlansa, speaking deadline `MediaRecorder.start()` dan keyin o'rnatiladi. Mikrofonsiz rehearsal ham qo'llab-quvvatlanadi.

## Audio hayot sikli

1. Learner explicit Start tugmasini bosadi.
2. HTTPS/localhost va MediaRecorder mavjudligi tekshiriladi.
3. `getUserMedia` ruxsati so'raladi.
4. Blob mavjud Stage 99 `clips` store'iga yoziladi; test originida IndexedDB bo'lmasa, session-memory fallback ishlatiladi.
5. Review UI playback/download/delete beradi. Tarixdagi o'chirish ham state metadata va blobni olib tashlaydi.

## Final release integration

Core boot Stage 108 ni Stage 84 Speaking Studio dependency'sidan keyin init qiladi. Stage 92 `required_modules` ro'yxatida Stage 108 majburiy. Service Worker shell Stage108 JS/CSS/config'ni cache qiladi va shell cache `ielts-boost-final-goat-108-shell-v1` ga yangilangan.
