# Stage 99 texnik arxitekturasi

## Integratsiya

`assets/js/stages/stage99-speaking-mock.js` mustaqil stage moduli bo‘lib, `window.IELTSBoostStage99SpeakingMock` orqali ishga tushadi. U ilova launcher’ini mavjud Mock Exam interfeysiga o‘rnatadi; Stage 84 Speaking Studio, Stage 97 Computer Mode va Stage 98 Listening Mock alohida qoladi.

`data/stage99-speaking-mocks.json` — release identifikatori va schema v1 bilan validatsiya qilinadigan prompt bank. Har bir 8 testning tuzilmasi: 8 Part 1 savoli, Part 2 cue card + to‘rt band, 6 Part 3 savoli. 120 ta prompt elementi dublikat emas.

## State modeli

Stage95 core adapter orqali `stage99SpeakingMock` state namespace ishlatiladi. `activeAttempt` ichida phase, indekslar, Part2 prep timestamp, typed transcriptlar, notes, clip metadata va review maydonlari saqlanadi. Yakunlangan tarix 12 ta yozuv bilan chegaralangan. Audio blob metadata’dan alohida IndexedDB’da turadi.

## Audio

- DB: `ielts-boost-stage99-speaking-mock-audio-v1`
- Store: `clips`, keyPath `id`.
- Browser API: `navigator.mediaDevices.getUserMedia` + `MediaRecorder`.
- Yozuv foydalanuvchi bosganidan keyin boshlanadi; ishlab chiqarish muhitida `isSecureContext` talab qilinadi.
- Har bir Part uchun bitta audio yozuv; Part2 limiti 125,000 ms, Part1/3 limiti 8 daqiqa. Har bir clip uchun 20 MB yuqori hajm chegarasi bor.
- Playback `URL.createObjectURL`, foydalanuvchi boshqaruvida download/delete.
- Audio kontenti tarmoqqa yuborilmaydi. IndexedDB ishlamasa memory fallback vaqtinchalik bo‘lib, tab yopilganda yo‘qolishi mumkin.

## Examiner voice

SpeechSynthesis va SpeechSynthesisUtterance ishlatiladi. Stage98’dagi voice URI afzalliklari mavjud bo‘lsa qayta ishlatiladi. `Female` va `Male` — foydalanuvchi belgilaydigan qurilma voice profillari; brauzer voice metadata’si jinsni ishonchli aniqlamasligi sabab avtomatik gender klassifikatsiyasi yo‘q. Qurilmada mavjud English voice to‘plami tabiiylik va aksentni belgilaydi.

## Review

Matn tahlili faqat so‘zlar soni, filler va ketma-ket takrorlangan so‘zlar kabi sodda kuzatuvlar beradi. Fluency & Coherence, Lexical Resource, Grammatical Range & Accuracy, Pronunciation bo‘yicha 1–9 refleksiya o‘quvchi tomonidan kiritiladi. Tizim bu raqamlarni rasmiy IELTS bandiga aylantirmaydi.

## Backup v3

`assets/js/modules/backup-manager.js` endi schema v3. To‘rtta IndexedDB audio manbasi: Main, Advanced Studio, Stage84 Speaking va Stage99 Speaking. Schema v1/v2 importida yangi yoki eski qurilmaga tegishli bo‘lmagan Stage99 audio jim o‘chib ketmasligi uchun joriy qurilmadagi yozuvlar saqlanadi. Schema v3 Stage99 audio’ni ham import qiladi. Import/restore jarayoni muvaffaqiyatsiz bo‘lsa eski snapshot bo‘yicha rollback qoladi.

## PWA va offline

Stage99 JS, CSS va prompt JSON service-worker’ning talab qilinadigan shell assetlari ichiga qo‘shilgan. Audio yozuvlar shell cache’ga kiritilmaydi va service worker ularni keshlamaydi; ular IndexedDB’da lokal saqlanadi. Shell cache: `ielts-boost-final-goat-99-shell-v1`.
