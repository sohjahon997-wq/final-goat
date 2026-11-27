# Stage 69 — Resource Intelligence & Source Audit

## Maqsad

Yuklangan IELTS resurslarini yagona, tekshiriladigan katalogga kiritish; 84 kunlik Reading yo‘lining manba holatini to‘g‘ri ko‘rsatish; foydalanuvchining o‘z PDF nusxasini qurilmada, serverga yubormasdan ochish.

## Amalga oshirildi

1. `data/stage69-resource-intelligence.json` yaratildi: 13 ta resource, 84 kunlik Reading map, 61 Articles index, 30-Day Reading Challenge, National Geographic 23 sessiyasi, Cambridge IELTS 10/18 va Barron’s 6 Academic test sahifa xaritalari.
2. `data/stage63-resource-map.json` yangilandi: 61 maqola to‘liq matni `app-data.json` ichida bor degan noto‘g‘ri da’vo olib tashlandi. ZIP faqat sarlavha, metadata va page locator saqlaydi.
3. Barron’s IELTS Practice Exams yuklangani va 6 Academic test TOC lokatorlari qo‘shildi. Collins fayli yuklanmagan deb alohida qayd etildi.
4. 30-Day Reading Challenge 30 passage uchun printed/PDF sahifa xaritasi sifatida qo‘shildi; u 84 kunlik asosiy Reading rejasi emas, qo‘shimcha challenge.
5. Cambridge IELTS 18 to‘rtta Academic test bilan ro‘yxatga olindi. Faqat vizual tasdiqlangan PDF sahifalari bevosita link qilinadi; qolganlar uchun test-start sahifasi mundarijadan ko‘rsatiladi.
6. National Geographic 23 sessiya va 115 learner vocabulary yordami qayd etildi. Ular publisher glossary deb ko‘rsatilmaydi.
7. 50 contextual synonyms hamda 100 Speaking phrases banki manba bilan bog‘landi; phrases savol banki emasligi ko‘rsatilgan.
8. `Resources` sahifasi Stage69 Resource Intelligence Hub bilan almashtirildi: qidiruv, skill filtrlari, 84-day map, supplementary map, source audit log, official IELTS links va local PDF navigator. 219 qatorli birlashtirilgan CSV manba xaritasi ham qo‘shildi.
9. PDF tanlash va page open brauzer `blob:` object URL orqali ishlaydi. Fayl upload endpointiga uzatilmaydi; qayta yuklanganda PDFni yana tanlash kerak.
10. PWA shell, manifest, release contract va bootstrap `69.0.0-resource-intelligence` ga yangilandi. `data/app-data.json` ning Stage68 SHA-256 kontrakti o‘zgartirilmadi.

## QA

Stage 69 source audit 42/42 PASS; Resource Hub local-PDF interaction harness 11/11 PASS. Stage 64–68 regression suite’lari Stage 69 global release ostida o‘tdi. Yakuniy jamlangan test natijasi va qabul cheklovlari `docs/STAGE69_QA_REPORT_UZ.md` da berilgan.

## Manba miqdorlari

| Resource | Auditda tasdiqlangan miqdor |
|---|---:|
| 61 Articles for IELTS | 61 article / 732 vocab item |
| National Geographic Jan 2026 | 8 feature / 23 session / 115 learner vocab item |
| 30-Day Reading Challenge | 30 passage |
| Cambridge IELTS 10 | 4 Academic tests |
| Cambridge IELTS 18 | 4 Academic tests |
| Barron’s IELTS Practice Exams | 6 Academic tests |
| Synonyms PDF | 50 contextual item |
| Speaking phrases PDF | 100 phrase / 10 group |

## Bilinadigan cheklovlar

- 61 Articles, National Geographic, 30-Day Reading Challenge, Cambridge va Barron’s to‘liq PDF materiallari public ZIPga qo‘shilmagan. Faqat locator/metadata bor.
- Barron’s cover/back matter CDni eslatadi, ammo alohida audio fayllar upload qilinmagan.
- Cambridge 18 test-start sahifalari TOCdan olingan; universal PDF page offset taxmin qilinmaydi.
- Barron’s bosma TOC sahifalariga +9 fizik PDF offset qo‘llangan; Test 1 Speaking PDF p.32 ko‘z bilan tekshirilgan. Har bir learner PDF variantida bosma sahifa raqamini tekshirish lozim.
- Collins IELTS kitobi bu suhbatdagi uploadlar orasida yo‘q.
- Android qurilma, GitHub Pages production va offline cold-start real qurilmada sinovdan o‘tkazilmagan.

## Qabul mezoni

Stage69 test suite: `tests/run_stage69_resource_audit.py`; JS sintaksis tekshiruvi; Stage64–68 regressiya testlari; HTTP smoke test; service-worker precache test. Natijalar `docs/STAGE69_QA_REPORT_UZ.md` da qayd qilinadi.
