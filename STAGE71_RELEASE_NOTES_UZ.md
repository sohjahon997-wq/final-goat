# Stage 71 — Listening Authentic Intelligence 2.0

## Maqsad

Stage 60 Listening Hub’ni almashtirmasdan, uning ustiga rasmiy IELTS Listening formatiga yo‘naltirilgan metodika, task-level review, zaiflik diagnostikasi va 84 kunlik original audio katalogini qo‘shish. Stage 70 Reading Intelligence, Stage 65–69 modullari, 84 kunlik curriculum va mavjud scoring/progress state saqlanadi.

## Qo‘shilgan funksiyalar

1. **10 task-group strategy playbooks:** Multiple Choice, Matching, Plan/Map/Diagram Labelling, Form Completion, Note Completion, Table Completion, Flow-chart Completion, Summary Completion, Sentence Completion va Short-answer. Har birida kamida to‘rt bosqichli strategiya, odatiy trap va dalilni tekshirish usuli bor.
2. **Official Listening blueprint:** 4 parts, 40 questions, approximately 30 minutes, question ordering, single-play qoidasi va har bir qismning ijtimoiy/ta’limiy konteksti.
3. **Learner-entered adaptive review:** savol turi, outcome, xato sababi, confidence, kun va qisqa izoh kiritiladi. Tavsiya faqat foydalanuvchi qayd qilgan task-type dalillariga tayangan; umumiy 5 savolli daily mark’dan savol turi zaifligi taxmin qilinmaydi.
4. **84-day track index:** 84 ta original MP3, app-data’dagi 84 kunlik Listening sarlavhasi bilan mos va 420 original mashq savoli bo‘yicha metadata.
5. **Stage 60 bridge:** tanlangan kun Stage 60 player’ida `examMode:true` bilan ochiladi; transcript yakuniy urinishgacha yashirin qoladi va existing one-play enforcement ishlatiladi.
6. **Natural-audio guidance:** IELTS.org Listening format va British Council practice/audio resurslariga bog‘lanadi. Kiritilgan accent label’lar user metadata sifatida ko‘rsatiladi, verify qilingan deb emas.
7. Responsive overlay, mobile navigation entry, backup-aware state integration, service-worker shell va 65 ta production preflight check yangilandi.

## Rasmiy IELTS format va kontent chegaralari

IELTS Listening rasmiy testida 4 qism va 40 savol bor; yozuvlar bir marta eshittiriladi, umumiy audio taxminan 30 daqiqa davom etadi. Rasmiy IELTS testidagi aksentlar turlicha bo‘lishi mumkin.

**84 ta bundled MP3 — sintetik ovozli IELTS Boost original practice material.** Ular rasmiy IELTS recording, tabiiy aksent banki, yoki to‘liq IELTS mock test emas. Stage 71 ushbu cheklovni UI, metadata va testlarda ochiq ko‘rsatadi. Audio sifati/codec davomiyligi tekshirildi, lekin sintetik ovoz rasmiy imtihon audio sifatida tasdiqlanmaydi.

## Privacy / copyright

- Stage 71 review state mavjud local-first progress va Backup & Restore mexanizmidan foydalanadi.
- Stage 71 review log mikrofonni talab qilmaydi va audio upload yo‘lini qo‘shmaydi.
- Review metric’lari xom mashq ko‘rsatkichlari; official IELTS band prediction yo‘q.
- Cambridge/Barron’s/IELTS publisher savollari, transcripts, answer keys yoki publisher audio public ZIP’ga ko‘chirilmagan.

## Release

- Release: `71.0.0-listening-intelligence`
- GitHub Pages base: `/finally-/`
- Service worker shell: `ielts-boost-finally-71-shell-v1`
- Production release preflight: 65 checks
- `data/app-data.json` unchanged; SHA-256 `17547948a5d410551ce71cd9c06328d7d7702f72e4dac80fc2951d8fdf02aaa9`.
- Stage 65 Reading Studio source file preserved; Stage 70 Reading module remains registered and precached.

## Verification

QA results, test suite boundaries, asset metrics and untested deployment/device conditions are documented in `docs/STAGE71_QA_REPORT_UZ.md`.
