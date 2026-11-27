# Stage 113 — Writing Evidence Library

## Nima qo‘shildi

- Writing Studio ichida source-indexed reference library.
- Simon Task 2 uchun 36 metodik bo‘lim va 60 mavzu/idea lokatori.
- Simon Task 1 to‘plamidan 22 vizual namuna: line graph, bar chart, table, pie chart, map va process.
- Rasmiy IELTS candidate sample hujjatidan to‘rtta butun-task band anchor.
- O‘quvchining lokal PDF nusxasini tekshirilgan fizik PDF sahifasida ochish; PDF brauzerdan serverga yuborilmaydi.
- Service Worker offline shell’iga Stage113 CSS, JS va source JSON qo‘shildi.
- Release version/cache identity Stage113 ga ko‘tarildi; Stage92 compatibility saqlandi.

## Muhim metodik cheklov

Simon PDF’dagi 60 birlik “Ideas for IELTS Writing Task 2” bo‘limi, 60 ta expert-marked essay emas. Rasmiy sample faylida 4 ta butun-task band anchor bor, lekin to‘rtta mezon bo‘yicha alohida numeric gold labels yo‘q. Stage113 AI Writing scoring’ni statistik jihatdan kalibrlangan deb ko‘rsatmaydi. Criterion-level gold labels: 0.

Stage113 30 ta Task1 + 30 ta Task2 mustaqil examiner-labelled script, har biri to‘rtta mezon bo‘yicha numeric rating va reviewer provenance bilan olinmaguncha statistical calibration da’vo qilmaydi.

## Huquq va manba siyosati

Publisher matnlari, savollar, essaylar, chartlar, answer key’lar yoki audio transkriptlar public ZIP’ga nusxalanmaydi. ZIP’da faqat bibliographic section title va page locator metadata bor. O‘quvchi o‘z lokal PDF’ini tanlaydi.

## Tekshiruv

- Stage113 unit 19/19 PASS
- Stage113 static QA 24/24 PASS
- Stage113 Chromium local-PDF smoke 8/8 PASS
- Historical Final GOAT CI 90/90 command groups PASS (batched)
- Stage111 static gate 13/13 PASS
- Stage112 audio regression: unit 14/14, static 17/17 PASS
- Production preflight 48/48, release gate 9/9, Service Worker simulation 16/16 PASS

## Cheklovlar

Stage111 full localhost Chromium acceptance sandbox tomonidan `ERR_BLOCKED_BY_ADMINISTRATOR` bilan to‘xtatilgan; bu NOT RUN. Android real device, offline cold-start, real GitHub Actions / Pages deploy hamda live AI endpoint tekshirilmagan. Node 24 FSRS conformance testi hosted CI’da bajarilishi kerak.
