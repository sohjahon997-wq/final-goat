# Stage 102 — Mock Progress Timeline & Evidence Comparison

## Maqsad
Stage 100 Full Academic Mock sessiyalarini vaqt bo‘yicha ko‘rish va Stage 101 diagnostika dalillarini sessiyalar orasida ehtiyotkorlik bilan taqqoslash. Stage 102 yangi mock yoki yana bir umumiy band dashboardi emas; u oxirgi yakunlangan imtihonlar tarixini va o‘lchovlar bo‘yicha alohida o‘zgarishlarni ko‘rsatadi.

## Yangi imkoniyatlar
- Oxirgi 10 ta to‘liq 4/4 Stage100 mock uchun vaqt chizig‘i.
- Baseline va target sessiyalarini tanlash; bitta sessiyani o‘ziga qarshi solishtirish bloklanadi.
- Listening /40 va 4 section ballari faqat aynan bir xil, adaptive bo‘lmagan Listening test formasi tasdiqlansa taqqoslanadi. Turli formalar `Not comparable` deb ko‘rsatiladi.
- Reading javob qamrovi `/40` va javobsiz savollar soni; correctness yoki accuracy taxmin qilinmaydi.
- Writing Task 1/2 so‘z soni va 150/250 reference minimum holati; matn sifati yoki band bahosi chiqarilmaydi.
- Speaking to‘rtta IELTS mezoni bo‘yicha o‘quvchining self-rating’i; examiner bahosi sifatida talqin qilinmaydi.
- Kamida ikki yakunlangan mock’da takrorlangan jarayon signallari alohida belgilanadi; ular rasmiy “zaif skill” deb atalmasdan, tekshirishga arziydigan kuzatuv sifatida ko‘rsatiladi.
- Har bir target mock uchun 600 belgigacha shaxsiy qayd; local-first saqlash.
- Kompakt dalillar uchun JSON va UTF-8 CSV eksport; essay, writing draft va audio blob eksport qilinmaydi.

## Dalil va taqqoslash qoidalari
1. Faqat Stage100’da 4/4 bo‘limi yakunlangan sessiyalar kiritiladi. Partial va `timed_out` sessiyalar chiqarib tashlanadi.
2. Listening form ID `stage98Listening.history` yozuvidan Stage100 Listening `completedAt` va submit timestamp’ining aniq mosligi bilan olinadi. Form ID topilmasa, `adaptive` bo‘lsa yoki ikki sessiyada bir xil bo‘lmasa score delta hisoblanmaydi.
3. Bir xil Listening form ID ham retake familiarity ta’sirini yo‘q qilmaydi; natija qayta eshitish/tanishlikdan ta’sirlanishi mumkinligi qayd etiladi.
4. Reading faqat javob qamrovini ko‘rsatadi; answer key yo‘qligida to‘g‘ri/noto‘g‘ri soni hisoblanmaydi.
5. Writing faqat so‘z soni va reference minimum holatini solishtiradi; band, coherence yoki task response sifati baholanmaydi.
6. Speaking faqat learner self-rating’larini ko‘rsatadi; subyektiv va examiner tomonidan tekshirilmagan.
7. Skill’lar turli shkalada, shuning uchun overall band, skill’lararo o‘rtacha yoki kompozit progress balli yo‘q.
8. Takroriy signallar kamida ikki yakunlangan mock talab qiladi; ular klinik/rasmiy tashxis emas.

## Saqlash va maxfiylik
- Davlat `stage102MockProgress` nom maydonida Stage95 core storage adapter orqali saqlanadi.
- Faqat kompakt ko‘rsatkichlar, tanlangan baseline/target va shaxsiy qaydlar saqlanadi.
- Essay, Writing draft, Speaking transcript yoki audio blob’lar Stage102 store’ga nusxalanmaydi va JSON/CSV eksportga kiritilmaydi.
- Tarix manbasi oxirgi 10 ta to‘liq Stage100 mock bilan cheklangan; qayd har bir sessiya uchun 600 belgi bilan cheklangan.

## Release va QA
- Extension: `102.0.0-mock-progress-evidence-timeline`.
- Service Worker shell: `ielts-boost-final-goat-102-shell-v1`.
- Stage92 compatibility contract: `92.0.0-final-goat`; GitHub Pages repository/base path: `final-goat` / `/final-goat/`.
- Unit: 10/10 PASS; Static QA: 27/27 PASS; Chromium browser smoke: 15/15 PASS.
- Stage65–102 Full GOAT CI: **64/64 command groups PASS** (1–22: 22/22; 23–43: 21/21; 44–64: 21/21), 0 failed, 0 skipped.
- Production preflight: 37/37 PASS; local HTTP smoke: 155/155 PASS; Service Worker simulation: 13/13 PASS.
- Bu lokal CI/browser natijalari. Public GitHub Actions run, haqiqiy Android qurilma, uzoq muddatli real IndexedDB saqlanishi yoki live GitHub Pages acceptance bajarilganini anglatmaydi.

## Hujjatlar
- `docs/STAGE102_MOCK_PROGRESS_ARCHITECTURE_UZ.md`
- `docs/STAGE102_MOCK_PROGRESS_QA_REPORT_UZ.md`
- `docs/STAGE102_SCOPE_AND_LIMITS_UZ.md`
- `docs/FINAL_GOAT_CI_REPORT.json`
