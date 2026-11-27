# Stage 107 — Writing Revision & Lexical Intelligence

## Scope

Stage107 Writing Studio / Stage87 Assessment ichiga local-first revision paneli sifatida integratsiya qilindi. Stage86 draft saqlash usuli, Stage87 task context, Stage103 Pearson ACL import, Stage105 advisory guardrails va Stage106 scoring UI saqlanadi.

## Capabilities

- Task 1/Task 2 draft’ni paragraf bo‘yicha ajratish va eng ustuvor qayta ishlash paragrafini topish. 0–100 priority — heuristic triage, IELTS band emas.
- Prompt echo, mazmunli so‘z takrori, gap boshlanishlari, paragraf rivoji va bir qator grammar pattern signal’lari. False positive/missed issue bo‘lishi mumkin.
- Contextual paraphrase bank: mavjud 50 ta nuance-aware concept. Candidate synonym avtomatik almashtirilmaydi; ma’no/sintaksis o‘quvchi tomonidan ko‘rib chiqiladi.
- ACL exact-match dalili va alohida component yaqinligi (manual review signal). Match collocationning kontekstda to‘g‘ri ekanini isbotlamaydi. Full 2,469 ACL faqat learner local import.
- AWL family importer: CSV/TXT/JSON, duplicate va sublist range tekshiruvi, local hash/provenance. 570 family va sublist taqsimoti tekshiriladi; bu ro‘yxat aynan canonical AWL ekanini kriptografik yoki mazmuniy tasdiqlamaydi. AWL PDF bevosita import qilinmaydi, learner local CSV/TXT/JSON tayyorlaydi.
- Revision workspace, before/after tarix, Task/Day isolation, 200 yozuvli history cap; “Replace” faqat tanlangan paragrafni Stage86 Draft History orqali saqlaydi va stale draft conflict’ni bloklaydi.
- Essay va AWL import internetga yuborilmaydi. Faqat existing 50-item contextual vocabulary JSON same-origin GET bilan olinadi.

## Protected scope

`data/app-data.json` o‘zgarmadi. 84-day curriculum, 12 Reading article so‘zi, Stage103/104/105/106 funksiyalari olib tashlanmadi.

## Known limits

- Priority index AI examiner yoki band emas.
- Grammar matcher to‘liq grammar checker emas.
- ACL/AWL hit semantik yoki grammatik moslikni isbotlamaydi.
- AWL 570/sublist validation — structure check, source authenticity emas.
- Teacher feedback va haqiqiy IELTS examiner qarori o‘rnini bosmaydi.
