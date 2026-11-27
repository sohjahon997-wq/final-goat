# Stage 69 — QA va qabul hisoboti

**Release:** `69.0.0-resource-intelligence`  
**Bosqich:** Resource Intelligence & Source Audit  
**Holat:** avtomatlashtirilgan tekshiruvlar muvaffaqiyatli; real Android va public GitHub Pages sinovi foydalanuvchi muhitida bajarilishi kerak.

## Stage 69 natijasi

- Yagona manba reyestri: 13 ta asosiy resurs.
- 84 kunlik Reading xaritasi: 61 ta `61 Articles` + 23 ta National Geographic sessiyasi.
- Qo‘shimcha challenge: 30 ta passage.
- Cambridge IELTS 10: avvalgi bosqichlarda vizual tekshirilgan 4 ta Task 1, 4 ta Task 2 va 4 ta Speaking lokatori saqlangan.
- Cambridge IELTS 18: 4 ta Academic test kataloglangan; faqat alohida tekshirilgan PDF sahifalari bevosita lokator sifatida berilgan.
- Barron’s IELTS Practice Exams: 6 ta Academic test; Listening, Reading, Writing, Speaking, answer key va explanation sahifalari mundarija asosida xaritalangan.
- Vocabulary manbalari: 50 ta contextual synonym birligi va 100 ta Speaking iborasi.
- `Resources` oynasida qidiruv, skill filtrlari, manba tafsiloti, 84 kunlik va qo‘shimcha xaritalar, hamda qurilmadagi PDFni sahifaga ochish funksiyasi mavjud.

## Avtomatlashtirilgan test natijalari

| Test to‘plami | Natija |
|---|---:|
| Stage 69 resource/source audit | 42/42 |
| Stage 69 Resource Hub UI/local PDF interaction harness | 11/11 |
| Stage 59 scoring engine | 43/43 |
| Stage 60 Listening engine | 19/19 |
| Stage 60 Backup/Restore engine | 14/14 |
| Stage 60 architecture compatibility contract | 17/17 |
| Stage 64 84-day curriculum regression | 29/29 |
| Stage 65 curriculum regression | 25/25 |
| Stage 65 Reading checks | 396/396 |
| Stage 65 runtime integration | 14/14 |
| Stage 66 compatibility contract | 45/45 |
| Stage 66 Speaking Studio | 42/42 |
| Stage 67 Task 1 compatibility | 42/42 |
| Stage 67 curriculum compatibility | 32/32 |
| Stage 67 Service Worker simulation | 16/16 |
| Stage 67 release/source compatibility contract | 45/45 |
| Stage 68 Task 2 compatibility | 46/46 |
| Stage 69 local HTTP smoke | 118/118 |

**Jami qayd etilgan avtomatlashtirilgan tekshiruvlar: 996/996 PASS.** Bu yig‘indi bir-birini to‘ldiruvchi regression suite’larni sanaydi; takroriy/ustma-ust assertions bo‘lishi mumkin, shuning uchun bu 996 ta mustaqil real-world scenario degani emas.

JavaScript syntax audit (Stage 65–67): 52/52 har bir stage bo‘yicha. Bu natija yuqoridagi umumiy jamiga qo‘shilmagan, chunki sintaksis qamrovi boshqa suite’lar bilan kesishadi.

Natijalar tegishli `docs/*QA*.json` va `docs/STAGE69_HTTP_SMOKE.json` fayllarida ham saqlangan. Test harness nomlarida Stage 64–68 saqlanib qolgan joylar eski modul/regression testlarini anglatadi; joriy global release Stage 69.

Stage 69 UI harness `tests/run_stage69_resource_ui.js` — Node VM mock DOM bilan qidiruv natijasidagi xarita boshqaruvlari, 61+23+30 sahifa tugmalari, noto‘g‘ri PDFni rad etish, lokal `blob:` URL, sahifa fragmenti, file picker va unload cleanup oqimini tekshiradi. Bu haqiqiy Android/browser vizual qabul sinovi emas.

## Ma’lumot yaxlitligi va o‘zgarish chegaralari

- `data/app-data.json` o‘zgartirilmagan; SHA-256: `17547948a5d410551ce71cd9c06328d7d7702f72e4dac80fc2951d8fdf02aaa9`.
- 84 kunlik asosiy curriculum saqlangan.
- Stage 65 Reading, Stage 66 Speaking, Stage 67 Task 1 va Stage 68 Task 2 modullari saqlangan; regression suite’lari yangilangan release ostida o‘tgan.
- Stage 67 Task 1/Stage 68 Task 2 manba banklari Stage 69 da qayta yozilmagan. Cambridge 18/Barron’s Writing topshiriqlarini chuqur tanlash va 84 kunlik faol aylanishga ulash alohida Stage 73–74 ishidir.
- Stage 66 faol Speaking aylanishi saqlangan. Barron’s va Cambridge 18 Speaking lokatorlari kataloglangan; faol savol aylanishiga qo‘shish Stage 72 doirasida.
- 61 ta maqola matni, 732 ta so‘z ro‘yxati va mashq javoblari ZIP ichida bor deb da’vo qilinmaydi. `app-data.json` metadata va PDF lokatorlarini saqlaydi; to‘liq material foydalanuvchining PDF nusxasida.

## Maxfiylik va mualliflik huquqi

- Kitoblarning to‘liq PDF nusxalari, test promptlari, grafik rasmlari, javob kalitlari va audio CD tarkibi public ZIPga qo‘shilmagan.
- PDF tanlash brauzerning lokal `File` obyektidan `blob:` URL yaratadi; serverga upload qilinmaydi. Sahifa yangilangandan so‘ng PDFni qayta tanlash zarur bo‘lishi mumkin.
- Barron’s fizik PDF sahifa lokatorlari mundarijadagi bosma sahifaga `+9` xarita asosida; Test 1 Speaking p.32 vizual tasdiqlangan. Boshqa PDF edition yoki skan variantlarida bosma raqam bilan tekshirish kerak.
- Cambridge IELTS 18 uchun universal bosma/PDF offset qo‘llanmagan. Faqat ko‘rsatilgan sahifalar vizual auditdan o‘tgan.
- Collins kitobi bu chatda yuklanmagan; u integratsiya qilingan deb ko‘rsatilmaydi.

## Bajarilmagan / real muhitda tekshirilishi kerak

- Android Chrome’da vizual layout va touch targetlar.
- GitHub Pages production URL va repository path `/finally-/`.
- Real PWA install, offline cold-start va update lifecycle.
- PDF viewerning turli Android PDF viewer/browserlaridagi ishlashi.
- Mikrofon, audio capture va online ASR consent flow.

Bularni mahalliy testlar o‘rniga bajarilgan deb ko‘rsatmaymiz. Deploydan so‘ng `release-check.html` ni ochib production preflight o‘tkazish kerak.
