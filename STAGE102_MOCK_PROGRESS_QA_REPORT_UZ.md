# Stage 102 — QA hisoboti

## Yangi modul
| Suite | Natija |
|---|---:|
| Unit tests | 10/10 PASS |
| Static QA | 27/27 PASS |
| Chromium browser smoke | 15/15 PASS |

### Browser smoke qamrovi
- Stage101’dan keyingi launcher montaji va dashboard tarkibini saqlash.
- Accessible modal va faqat 4/4 completed Full Mock tarixini ko‘rsatish.
- To‘rtta skill metric’ini alohida timeline ustunlarida ko‘rsatish.
- Baseline/target almashganda delta’larni qayta hisoblash.
- Bir xil Listening form ID’da raw delta va retake caveat.
- Turli form ID’da `Not comparable` va delta yo‘qligi.
- Takroriy process signal’larini ehtiyotkor til bilan ko‘rsatish.
- Learner note persistence; JSON va CSV export tarkibi/maxfiylik.
- 375px mobile viewport, Escape, focus restore va console xatolarining yo‘qligi.

## Full regression
| Batch | Command groups |
|---|---:|
| 1–22 | 22/22 PASS |
| 23–43 | 21/21 PASS |
| 44–64 | 21/21 PASS |
| **Jami** | **64/64 PASS** |

- Production preflight: 37/37 PASS.
- Local HTTP smoke: 155/155 PASS.
- Service Worker simulation: 13/13 PASS.
- Stage100 static QA: 29/29 PASS; browser smoke: 19/19 PASS.
- Stage101 static QA: 27/27 PASS; browser smoke: 11/11 PASS.
- JavaScript syntax va barcha Stage102 specific tests CI ichiga ulangan.

## Regression batch reports
- `docs/FINAL_GOAT_CI_REPORT_01_22.json`
- `docs/FINAL_GOAT_CI_REPORT_23_43.json`
- `docs/FINAL_GOAT_CI_REPORT_44_64.json`
- Consolidated: `docs/FINAL_GOAT_CI_REPORT.json`

## Talqin cheklovlari
Bu QA funksional va kod darajasidagi verifikatsiya. Browser smoke deterministic fixtures va test adapterlardan foydalanadi; real foydalanuvchining shaxsiy ma’lumotlari yoki haqiqiy qurilmadagi uzoq muddatli saqlanish test qilinmadi. Bir xil Listening form ID natijaning aynan teng qiyinlikda ekanini isbotlamaydi; takror topshirish tanishlik ta’siri berishi mumkin.
