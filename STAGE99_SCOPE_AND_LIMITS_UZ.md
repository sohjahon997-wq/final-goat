# Stage 99 scope va cheklovlar

**Kiritilgan:** original uch qismli Speaking mock banki, 120 unique prompt elementi, examiner voice tanlovi, ixtiyoriy mahalliy mikrofon yozuvi, har bir part uchun transcript, playback/download/delete, Part2 bir daqiqalik prep va 2:05 recording cap, to‘rtta mezon bo‘yicha user reflection, history, JSON export, responsive dialog va Backup Manager schema v3.

**O‘zgartirilmagan:** 84 kunlik curriculum, 61 Reading article va ularning vocabulary crosswalk’i, 84 Listening MP3 va 420 Listening savoli, Stage84 Speaking Studio, Stage97 Computer Mode, Stage98 Listening Mock, FSRS/vocabulary, mavjud progress namespace’lari va GitHub Actions pipeline.

**Cheklovlar:**

- Savollar original practice promptlari, rasmiy IELTS test banki emas.
- SpeechSynthesis natijasi qurilma/OS/brauzerda o‘rnatilgan voice’ga bog‘liq; Female/Male profillar foydalanuvchi tanlaydigan voice URI’lar, avtomatik gender aniqlash emas.
- Speech-to-text, pronunciation analysis, AI examiner va rasmiy band score yo‘q.
- To‘rtta criterion 1–9 raqami user reflection; o‘rtacha qiymat rasmiy band emas.
- Mikrofon uchun HTTPS/localhost, user permission va MediaRecorder qo‘llovi talab qilinadi.
- IndexedDB mavjud bo‘lmasa audio faqat tab xotirasida qoladi; tab yopilganda yo‘qolishi mumkin.
- Browser smoke synthetic adapterlar va opaque origin sababli haqiqiy mikrofon, qurilma ovozi yoki IndexedDB durability’ni isbotlamaydi.
- Real Android PWA, HTTPS IndexedDB, GitHub Pages live deploy alohida acceptance talab qiladi.
