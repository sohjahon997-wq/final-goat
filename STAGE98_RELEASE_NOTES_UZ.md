# Stage 98 — Listening Mock + ikki alohida ovoz

**Release:** `98.0.0-listening-mock-voice`  
**Compatibility contract:** `92.0.0-final-goat`  
**Qo‘shimcha:** Stage 97 Computer Mode va oldingi barcha Studio’lar saqlangan.

## Nimalar qo‘shildi

- 10 ta curated Listening mock: har birida 4 bo‘lim, jami 40 savol va 8 original kunlik audio trek. 10 mock o‘zaro takrorlanmaydigan 80 trekdan tuzilgan.
- Har bir bo‘lim audiosi bir marta ijro etiladi; 30 daqiqalik imtihon taymeri, 40 savolli navigator, javob saqlash, flag, bo‘lim kesimidagi raw natija va urinishlar tarixi mavjud.
- Adaptive 40-savollik mashq 84 kunlik bankdan 8 ta takrorlanmaydigan kunni tanlaydi. Curated mock’da ishlatilmagan 81–84-kunlar adaptiv mashq uchun ochiq qoladi.
- Female va Male rollari uchun qurilmada mavjud ikkita alohida inglizcha `speechSynthesis` ovozini qo‘lda tanlash, preview qilish va rollarni almashtirish mumkin. `Host:` / `Guest:` transkript belgilariga qarab dialog navbatma-navbat tegishli ovozda o‘qiladi.
- Native ovoz topilmasa, bir xil voice ikki rolga tanlansa yoki brauzer TTS yo‘q bo‘lsa, paketlangan 84 ta MP3 fallback ishlaydi; har bir trek birinchi marta muvaffaqiyatli yuklangach Service Worker cache orqali offline qayta ishlatiladi.
- 84 MP3 asset qayta checksum tekshiruvidan o‘tdi. Oldin juda qisqa bo‘lib qolgan 16 ta trek qayta yaratildi; endi davomiyliklar 171.34–193.65 soniya oralig‘ida.
- Stage 95 state adapteri orqali `stage98Listening` namespace’da progress, javoblar va urinishlar saqlanadi. Eski Stage 97 `stage97Computer` state’i o‘zgarmaydi.
- Stage 98 CSS/JS/mock manifesti PWA shell’ga qo‘shildi; audio cache va Stage 96 lazy day-shard cache nomlari saqlanib qoldi.

## Sifat va cheklovlar

Brauzer-native TTS ovozining tabiiyligi qurilmaga o‘rnatilgan ovoz paketi, operatsion tizim va brauzerga bog‘liq. Female/Male belgisi brauzer metadata’sidan ishonchli aniqlanmagani uchun foydalanuvchi ikkala preview’ni tinglab rollarni o‘zi tayinlaydi. Paketlangan MP3’lar eSpeak 1.48.15’ning synthetic Britaniya inglizchasi; ular haqiqiy inson ovozi yoki neural TTS emas va ayrim qurilmalarda robotik eshitilishi mumkin. Bir xil tabiiy ovoz barcha qurilmalarda kafolatlanmaydi.

Mock’lar platformaning o‘z practice kontenti; rasmiy IELTS imtihoni, rasmiy IELTS audio yoki band-score kalkulyatori emas. Natijalar faqat raw correct/40 hamda bo‘limlar bo‘yicha ko‘rsatiladi. Publisher materiallari ZIP’ga qo‘shilmagan.

## Tekshiruv

- Stage 98 unit: 11/11 PASS
- Stage 98 static QA: 27/27 PASS
- Stage 98 Chromium browser smoke: 16/16 PASS
- Stage 97 unit/static regression: 15/15 va 23/23 PASS
- Final GOAT CI: 52/52 command group PASS (1–20, 21–35, 36–52)
- Final GOAT preflight: 37/37 PASS
- Final GOAT HTTP smoke: 143/143 PASS
- Stage 93 original content guard: 14/14 PASS

Chromium browser smoke testida SpeechSynthesis ovozlari test adapteri orqali alohida Female/Male ID sifatida berilgan; bu real Android yoki har bir foydalanuvchi qurilmasining TTS sifati tekshirildi degani emas. Android fizik qurilmasidagi yakuniy ovoz sifati va GitHub Pages live deploy tekshiruvi alohida acceptance bosqichi bo‘lib qoladi.
