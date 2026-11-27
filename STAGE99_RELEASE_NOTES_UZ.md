# Stage 99 — Speaking Mock Engine

**Reliz:** `99.0.0-speaking-mock-engine`  
**Moslik kontrakti:** `92.0.0-final-goat`  
**GitHub Pages yo‘li:** `/final-goat/`

## Maqsad

Stage 84 Speaking Studio kunlik mashq, manba lokatori va alohida yozuvlar uchun mo‘ljallangan. Stage 99 esa shu funksiyalarni almashtirmasdan, uch qismli IELTS-uslubidagi Speaking mock oqimini qo‘shadi.

## Foydalanuvchi imkoniyatlari

- 8 ta original practice mock; jami 120 ta takrorlanmaydigan prompt elementi.
- Har bir mock: Part 1’da ikki mavzu bo‘yicha 8 savol, Part 2 cue card’i va 4 yo‘naltiruvchi band, Part 3’da 6 ta muhokama savoli.
- Part 2 uchun 60 soniyalik tayyorgarlik va 125 soniyagacha yozuv.
- Device-native English examiner voice; Stage 98’dagi Female/Male voice tanlovlari bilan moslashish va ovozni tinglab ko‘rish.
- Mikrofon yozuvi ixtiyoriy. Har bir qism uchun alohida audio dalil yoziladi; brauzer qo‘llasa IndexedDB’da faqat qurilmada saqlanadi.
- Part 1/2/3 uchun alohida qo‘lda kiritiladigan transkript; Part 2 cue-card notes transkriptdan alohida.
- Ovozli yozuvni qayta tinglash, alohida yuklab olish yoki o‘chirish; mock natijasini JSON ko‘rinishida eksport qilish.
- To‘rtta IELTS speaking mezoni bo‘yicha o‘quvchining o‘z-o‘zini tahlil qilishi, kuchli jihat va keyingi maqsadlarni yozishi.
- Faol urinishni davom ettirish va so‘nggi 12 ta yakunlangan urinish tarixini ko‘rish.
- Kichik ekranli moslashuv, dialog semantikasi, Escape yopish, fokusni qaytarish va reduced-motion qo‘llovi.

## Saqlash va moslik

Progress Stage 95 core storage adapter orqali `stage99SpeakingMock` nomi ostida saqlanadi. Audio `ielts-boost-stage99-speaking-mock-audio-v1` IndexedDB bazasida saqlanadi. Shu sababli Stage 95 Backup Manager to‘liq qurilma backup sxemasi **v3** ga kengaytirildi: Main, Advanced Studio, Stage84 Speaking va Stage99 Speaking audio omborlarining to‘rttalasi ham export/restore qilinadi. Eski schema v1 backup Main/Studio ma’lumotlarini import qiladi, joriy qurilmadagi Stage84 va Stage99 audio yozuvlarini saqlab qoladi; schema v2 Stage84 audio’ni ham tiklaydi va Stage99 audio’ni joriy qurilmada saqlaydi; schema v3 ikkala Speaking audio omborini tiklaydi.

Mikrofonga ruxsat faqat foydalanuvchi yozuv tugmasini bosganda so‘raladi. Ishlab chiqarish muhitida yozuv uchun HTTPS yoki localhost kabi secure context, brauzer ruxsati va MediaRecorder qo‘llovi kerak. IndexedDB ishlamasa, yozuv faqat ochiq tab xotirasida qolishi mumkin; bunday holat interfeysda ko‘rsatiladi. Audio serverga yuborilmaydi.

## Baholash chegarasi

To‘rtta mezon bo‘yicha kiritilgan 1–9 qiymatlar — o‘quvchining refleksiyasi; ularning o‘rtachasi rasmiy IELTS band score, examiner bahosi yoki natija prognozi emas. Platforma talaffuzni avtomatik tanimaydi, transcriptni avtomatik yaratmaydi va AI examiner ishlatmaydi. Accentning o‘zi kamchilik sifatida baholanmaydi. Savollar original mashq promptlari; rasmiy IELTS savollari deb taqdim etilmaydi.

## Tekshiruvlar

- Stage 99 unit tests: 6/6 PASS.
- Stage 99 static QA: 27/27 PASS.
- Stage 99 Chromium browser smoke: 18/18 PASS (synthetic TTS/MediaRecorder).
- Stage 95 Backup Manager schema v3: 17/17 PASS.
- To‘liq Final GOAT CI, Stage 65–99: 55/55 command groups PASS; release preflight 37/37 va HTTP smoke 146/146.

Browser smoke test brauzer navigatsiyasi siyosat bilan bloklangan muhitda `about:blank` (opaque origin) ichida bajarildi. Shu sababli test audio uchun xotira fallback’ni sinadi; haqiqiy HTTPS/localhost IndexedDB commit’i ushbu smoke orqali tasdiqlanmagan. Real mikrofon sifati, qurilmadagi ovoz tabiiyligi, jismoniy Android PWA va live GitHub Pages deploy alohida acceptance tekshiruvini talab qiladi.
