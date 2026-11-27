# Platform Quality Evaluation — Stage 74 (Evidence-based)

## Current measured score

**Umumiy platforma tayyorligi: 8.94/10 (ko‘rsatishda 8.9/10).**  
**Stage 74 kod/paket bo‘yicha funksional sifat: 9.3/10.**

Bu IELTS band score emas, o‘quvchi natijasini bashorat qilmaydi va mustaqil examiner bahosi emas. Bu — aniq test dalillari va hali bajarilmagan production sinovlari hisobga olingan ichki muhandislik/mahsulot tayyorligi bahosi.

### Baholash usuli

Har bir yo‘nalish 0–10 oralig‘ida baholanadi; og‘irliklar oldindan ko‘rsatilgan. Yakuniy qiymat — og‘irliklangan o‘rtacha:

| O‘lchov | Og‘irlik | Ball | Dalil |
|---|---:|---:|---|
| Promptga moslik va 84 kunlik curriculum | 15% | 9.5 | Original Tuesday/Thursday/Friday/Saturday/Sunday Task 2 sikli, 70-min session flow, 84-day map; savollarni to‘qib qo‘shmaslik |
| Manba kelib chiqishi va mualliflik huquqi | 15% | 9.6 | 14 aniq PDF lokatori; 10 yangi sahifa vizual tekshirildi; 4 Cambridge 10 lokatori oldingi verifikatsiyadan saqlandi; publisher prompt/rasm/answer key ZIP’da yo‘q |
| Funksional qamrov va validatsiya | 20% | 9.3 | 29/29 runtime, 41/41 static, 115/115 local HTTP; PDF filename guard, essay word-count validation, 0–9 rubric, rewrite/Error Lab |
| Orqaga moslik | 15% | 9.4 | Stage 59–73 funksional/regression suites PASS; app-data va Stage65/73 modul hash’lari saqlangan |
| UX, accessibility va mobil ishonchlilik | 15% | 8.3 | Responsive markup va static checks mavjud; real o‘quvchi usability sinovi va fizik Android qabul sinovi bajarilmagan |
| Production/PWA ishonchliligi | 20% | 7.8 | `/finally-/` local path smoke va Node VM preflight o‘tgan; public deploy, offline cold start, browser cache update hali real hosting/device’da tekshirilmagan |

**Hisob:** `9.5×0.15 + 9.6×0.15 + 9.3×0.20 + 9.4×0.15 + 8.3×0.15 + 7.8×0.20 = 8.94` → bir o‘nlikda **8.9/10**.

Stage 74’ning o‘z kod/paket funksional sifati **9.3/10** deb baholandi. Umumiy platforma 8.94 bo‘lib qolishining sababi — release hali real hosting, qurilma va learner acceptance bosqichidan o‘tmagan. 9.0+ deb ko‘rsatish hozircha mavjud dalillardan ortiqcha da’vo bo‘ladi.

## 9.0+ darajaga olib chiqadigan yakuniy ishlar

1. ZIP tarkibini `finally-` GitHub repository rootiga deploy qilish va public `release-check.html` orqali real URL’da tekshirish.
2. Android Chrome’da PWA install, refresh, offline cold-start, cache update, local PDF opening va audio playback’ni tekshirish.
3. Mikrofon/ASR permission hamda privacy holatlarini real foydalanuvchi harakati bilan test qilish.
4. Kichik learner usability pilot: topish osonligi, 70-min flow, backup/restore, Error Lab tushunarliligi.
5. AI feedback copy-prompt workflow’ni real o‘quvchi essay’i va mos PDF grafik/savol konteksti bilan tekshirish; grafik ma’lumotini o‘ylab topmaslik.

**Muhim farq:** IELTS Task 2 official score — 0–9 band scale. Bu platform quality score esa alohida 0–10 engineering/product readiness rubric. 9/10 ichki completion gate ham IELTS band emas.
