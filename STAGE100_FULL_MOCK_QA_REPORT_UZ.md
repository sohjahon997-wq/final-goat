# Stage 100 — Full Mock QA hisoboti

## Natijalar
| Test | Natija | Qamrov |
|---|---:|---|
| Stage100 unit | 11/11 PASS | Config, baseline, eski attemptni chetlatish, skill evidence, report, local state |
| Stage100 static QA | 29/29 PASS | Release metadata, SW cache, Stage97–99 API, scoring guardrails, accessibility, CI |
| Stage100 browser smoke | 19/19 PASS | Full browser flow, launcher, 4 engine bridge, resume/archive, export, mobile, Escape/focus |
| Full GOAT CI | 58/58 PASS | Stage65–100 regressiya va release/deploy komandalar |

## Browser smoke sinov ssenariysi
- Dashboard launcher faqat bir marta mount bo‘ladi va oldingi dashboard tarkibiga tegmaydi.
- Yangi sessiya to‘rtta pending bo‘lim bilan core state’ga saqlanadi.
- Listening yangi Stage98 `/40` submitted attempt’idan so‘nggina complete bo‘ladi.
- Reading Finish’dan keyin javob qamrovi ko‘rsatiladi; accuracy o‘ylab topilmaydi.
- Writing Task1/Task2 word count alohida ko‘rsatiladi.
- Speaking yangi Stage99 attempt va to‘rtta self-review mezoni bilan qabul qilinadi.
- 164 daqiqalik global countdown qo‘lda pause/resume qilinadi; hidden-tab va conductor yopilishida auto-pause tekshirildi.
- Bo‘limlar Listening → Reading → Writing → Speaking tartibida ochiladi; oldingi bo‘lim yangi submit qilmaguncha keyingisi qulflangan qoladi.
- Timeout sessiyani `timed_out` partial holatida saqlaydi va native moduldagi progress yo‘qotilmaydi.
- To‘rtta native engine tugagach 4/4 report va JSON export yaratiladi.
- Incomplete session partial bo‘lib arxivlanadi; missing section completed qilinmaydi.
- Mobile viewport, Escape close, fokusni qaytarish va console/page error holatlari tekshirildi.

## Regressiya
CI uch tutash batch’da bajarildi: 1–20 (20/20), 21–35 (15/15), 36–58 (23/23). Umumiy: 58/58 PASS, 0 fail, 0 skip.

## Sinov chegaralari
Browser smoke real audio voice yoki real microphonedan foydalanmaydi; skill API’lari test fixture bilan almashtirilgan. Bu IndexedDB’ning real Android secure origin’da jismoniy acceptance’i, GitHub Pages live deployment yoki public GitHub Actions run o‘rnini bosa olmaydi.
