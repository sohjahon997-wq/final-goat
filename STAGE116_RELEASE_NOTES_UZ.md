# Stage 116 — Platform Optimization

**Release:** `116.0.0-platform-optimization`  
**Base:** Stage 115 / Final GOAT compatibility contract `92.0.0-final-goat`

## Maqsad

Stage 116 platformani o‘quvchi uchun qulayroq va mobil qurilmalarda ehtiyotkorroq ishlaydigan qilishga qaratilgan. Asosiy IELTS resurslari, 84 kunlik curriculum, to‘rtta skill, oldingi learner progress va mavjud stage funksiyalari saqlanadi. Dependency va dynamic route tekshiruvisiz eski modul yoki resurs o‘chirilmadi.

## Kiritilgan o‘zgarishlar

### 1. Student UX va navigatsiya

- Dashboard’dagi shaxsiy tavsiya CTA’si mavjud evidence-based tavsiyaning tegishli skill/day yo‘nalishini bevosita ochadi; tavsiya yo‘q bo‘lsa progress tahliliga fallback qoladi.
- Desktop va mobile navigatsiyada joriy sahifa `aria-current="page"` bilan belgilanadi.
- Hub ichidagi tanlov tugmalari noto‘liq `tablist/tab` semantikasidan `role="group"` va `aria-pressed` holatiga o‘tkazildi.
- Mobil label’lar o‘zbekcha va aniqroq qilindi; ikonlar assistive technology uchun dekorativ deb belgilandi.
- Klaviatura focus ko‘rinishi, reduced-motion, safe-area, 42–48px minimal touch target va kichik ekran overflow qoidalari qo‘shildi.

### 2. Performance va offline

- Service Worker shell endi 171 resursni talab etilgan va ixtiyoriy guruhlarga ajratadi.
- Har guruhdagi parallel warm-up maksimal 6 ta request bilan cheklanadi; talab etilgan asset yetishmasa install fail-closed bo‘ladi, ixtiyoriy diagnostika/icon xatosi esa asosiy shell’ni yiqitmaydi.
- 84 ta Listening audio fayli jami **75,563,778 bytes (72.1 MiB)**. Audio eager shell’dan chiqarilgan; birinchi tinglash yoki o‘quvchining aniq offline-so‘rovi bilan alohida cache qilinadi.
- 9.18 MB atrofidagi vocabulary index eager shell’dan chiqarilgan va mavjud lazy-loading yo‘lida qoladi.
- Offline install yo‘riqnomasidagi noto‘g‘ri `~55 MB` yorlig‘i manifestdan o‘lchangan `~72.1 MiB / 75.6 MB` qiymatiga almashtirildi.

### 3. Storage va learner progress himoyasi

- Stage95 storage IndexedDB → localStorage fallback → session-only memory fallback tartibida holatni aniq ko‘rsatadi.
- IndexedDB va localStorage ikkalasi ham ishlamasa, yangi progress joriy tab xotirasida qolishi, tab yopilganda yo‘qolishi mumkinligi ko‘rsatiladi; bunday holatda recovery export/restore tugmalari o‘chiriladi.
- LocalStorage fallback’da mavjud progressdan haqiqiy recovery JSON eksport qilish va compatibility copy tiklash ishlaydi.
- IndexedDB write failure paytida delete amali `"null"` matni sifatida yozilmaydi. Agar o‘chirish doimiy saqlanmasa, session-only ogohlantirish beriladi.
- IndexedDB’da verified tombstone mavjud bo‘lsa, u o‘chmay qolgan eski localStorage shadow’dan ustun turadi; keyingi sessiyada stale nusxa qayta active progress sifatida tiklanmaydi. Browser localStorage remove bloklangan holat uchun alohida reload regression testi qo‘shildi.
- Hech qanday progress namespace avtomatik tozalanmadi.

### 4. Dependency va compatibility

- Boot registry’da Stage99 Speaking recorder alohida modul sifatida ro‘yxatga olindi. Stage108/109/110 unga tayanadigan haqiqiy dependency sifatida tekshiriladi.
- Stage116 policy/runtime moduli Stage115’dan keyin, Stage91/92 final release gate’dan oldin ishga tushadi.
- Tekshirilgan graph: **48 registered modules, missing dependency edge 0, cycle 0**.
- Legacy core va oldingi stage fayllari saqlab qolindi; audit ularni xavfsiz o‘chirishga yetarli dalil bermadi.

## Tekshiruv natijalari

| Tekshiruv | Natija |
|---|---:|
| Stage116 storage fallback | 25/25 PASS |
| Stage116 Service Worker worker-pool simulation | 8/8 PASS |
| Stage116 static/dependency/UX QA | 20/20 PASS |
| Stage116 isolated Chromium smoke | 10/10 PASS |
| Final GOAT Service Worker regression simulation | 17/17 PASS |
| Final GOAT release-check harness | 12/12 PASS |
| Final GOAT production preflight | 52/52 PASS |
| Local HTTP smoke | 191/191 PASS |
| Stage95 storage regression | 9/9 PASS |
| Stage95 backup/restore | 17/17 PASS |
| Stage96 loader + skill modules | 9/9 + 12/12 PASS |
| Stage91 production hardening | 11/11 PASS |
| Stage99 unit/static/Chromium | 6/6 + 27/27 + 18/18 PASS |
| Stage110 unit/static/Chromium | 18/18 + 20/20 + 21/21 PASS |
| Stage113 unit/static | 19/19 + 24/24 PASS |
| Stage113 local-PDF Chromium | 5 PASS, 3 SKIP (source PDF fixtures absent) |
| Stage114 source-reading integrity | 61/61 PASS |
| Stage115 Vocabulary Intelligence | 13/13 + 17/17 + 8/8 PASS |
| Stage92 final release gate | 10/10 PASS |
| Historical Final GOAT CI | 90/90 command groups PASS |

Stage 113 browser testida 36 method, 60 topic/idea, 22 Task 1 va 4 official sample locator’lari hamda local-only/no-POST yo‘li tekshirildi. Uchta PDF’ni aniq sahifada ochish testi ushbu ish muhitida kerakli shaxsiy PDF fixture’lar yo‘qligi sababli skip qilindi; test natijasida skip’lar yashirilmagan.

## Tarixiy regressiya

Final GOAT historical regression runner’dagi **90/90 command group PASS**. Barcha 90 guruh quyidagi ketma-ket segmentlarda tekshirildi: 1–22, 23–43, 44–64 (44–52, 53–58 va 59–64 subrange’lari bilan), 65–70, 71–74, 75–78, 79–81, 82–85, 86–88 va 89–90. Har bir command index 1–90 oralig‘ida aynan bir marta muvaffaqiyatli qayd etilgan. Tarixiy testlardagi eskirgan Stage115 active-release assertion’lari Stage116 identifikatoriga moslashtirildi; funksional test shartlari yumshatilmadi.

## Ochiq acceptance cheklovlari

- Lokal runtime Node.js `22.16.0`; repository `Node >=24` talab qiladi. Shu sababli `ts-fsrs` v6 package conformance testi lokalda bajarilmadi. GitHub CI workflow Node `24.22.3` bilan sozlangan, lekin bu release uchun live GitHub Actions natijasi hali olinmagan.
- Butun ilovaning real browser navigation/boot acceptance’i ushbu lokal muhitda `ERR_BLOCKED_BY_ADMINISTRATOR` bilan to‘silgan. Stage116 browser smoke izolyatsiyalangan Chromium harness’da bajarildi; bu to‘liq app boot testi bilan teng emas.
- Android Chrome real qurilma, PWA install, haqiqiy offline cold-start, real storage quota/persistence va audio restore tekshiruvlari **NOT RUN**.
- Public GitHub Pages deploy va live production URL acceptance **NOT RUN**.

Shu sabab Stage116 lokal kod va ko‘rsatilgan testlar darajasida yakunlangan, ammo 9/10 yakuniy platforma bahosi yoki real-device acceptance deb e’lon qilinmaydi. Bu dalillar Stage117 Final Independent Acceptance’da tekshirilishi kerak.
