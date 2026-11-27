# Stage 102 — Scope va chegaralar

## Nima qiladi
- Stage100’dan faqat to‘liq 4/4 yakunlangan mock’larni o‘qiydi.
- Oxirgi 10 ta mock’ni timeline’da ko‘rsatadi.
- Har bir skill’ni o‘zining haqiqiy o‘lchov birligida taqqoslaydi.
- Faqat ikki yoki undan ko‘p mock’da takrorlangan ayrim process/self-report signallarini ajratadi.
- Qisqa learner note va compact JSON/CSV eksportni qo‘llaydi.

## Nima qilmaydi
- Rasmiy IELTS band, overall score, predicted score yoki skill’lararo o‘rtacha hisoblamaydi.
- Turli yoki adaptive Listening test formalarining raw score’larini o‘sish sifatida taqqoslamaydi.
- Bir xil test formasi retake familiarity’ni nazorat qiladi deb da’vo qilmaydi.
- Reading javobining to‘g‘riligini answer key’siz bilmaydi.
- Writing sifatini, grammar, coherence yoki task response’ni avtomatik baholamaydi.
- Speaking pronunciation/fluency’ni avtomatik eshitib baholamaydi; o‘quvchi self-rating’ini examiner hukmi deb ko‘rsatmaydi.
- Partial yoki timed-out Full Mock’dan to‘liq trend yaratmaydi.

## Data/privacy
- Local-first Stage95 state adapter; `stage102MockProgress` alohida namespace.
- Essays, Writing drafts, Speaking transcripts/audio blobs bu modulga nusxalanmaydi.
- Export faqat kompakt summary metrics va comparison method’ni o‘z ichiga oladi.
- Oxirgi 10 mock, har sessiya uchun 600 belgigacha note.

## Qurilma acceptance
Local Chromium browser smoke deterministic fixture va stubbed core storage adapter bilan o‘tdi. Haqiqiy Android install, uzoq muddatli IndexedDB persistence, public Pages URL va fizik qurilmadagi storage pressure alohida acceptance talab qiladi.
