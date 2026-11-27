# IELTS Boost Finally — Stage 85+86 QA hisoboti

**Release:** `86.0.0-writing-studio`  
**Qamrov:** Writing Source Bridge + Writing Studio; oldingi 84 kunlik platforma regressiyalari

## 1. Yakuniy holat

| Sinov | Natija |
|---|---:|
| Stage85 Writing Source Bridge runtime | **13/13 PASS** |
| Stage86 Writing Studio runtime | **22/22 PASS** |
| Stage86 production preflight | **44/44 PASS** |
| Stage86 release-check harness | **92 PASS · 0 FAIL · 0 WARN · 1 NOT TESTED** (93 jami) |
| Stage86 simulated GitHub Pages HTTP smoke | **20/20 PASS** |

`NOT TESTED` yagona holati — haqiqiy Android qurilmasi va deploy qilingan live GitHub Pages muhitida PWA install, offline cold-start va haqiqiy PDF file-picker oqimini tekshirish. Local VM va HTTP simulyatsiyasi buni o‘rnini bosa olmaydi. Browser acceptance bu ishchi muhitda `ERR_BLOCKED_BY_ADMINISTRATOR` bilan bloklandi.

## 2. Stage85 — manba xaritasi

- 84 kunlik xarita Task1 va Task2 ni alohida ko‘rsatadi.
- Task1: **14/14** publisher PDF lokatori vizual tasdiqlangan.
- Task2: **14** source record; **10** vizual tekshirilgan, **4** Stage74’dan oldingi tekshirilgan registry sifatida ko‘chirilgan.
- Task1 reja: **48** scheduled day, **12** first-attempt source sessions.
- Task2 reja: **60** scheduled day, **10** Friday first-attempt sessions; yana 2 learner-supplied unseen tasks faqat foydalanuvchi tasdiqlagandan keyin.
- IELTS.org Academic Writing sample PDF lokatorlari: Task1 PDF pp. 3–5; Task2 PDF pp. 6–7.
- Source bridge first-attempt, previously-used/review va unverified learner-supplied exposure holatlarini farqlaydi; sahifasi tasdiqlanmagan manbaga soxta page number berilmaydi.

## 3. Stage86 — o‘quv va baholash semantikasi

- Task1 va Task2 uchun alohida olti qadamli workflow. Har ikkisi 70 daqiqalik study design; bu imtihon taymeri emas.
- Ixtiyoriy exam simulation timer: Task1 20 min, Task2 40 min. Minimum length: 150 / 250 words.
- Task1 rubric ID `task_achievement`; Task2 rubric ID `task_response`. Har bir task ichida Coherence & Cohesion, Lexical Resource, Grammatical Range & Accuracy bilan birga 4 ta mezon 25% dan.
- Umumiy formative index `(Task1 + 2 × Task2) / 3` — Task2 ikki karra og‘irligi. Bu va criterion self-review rasmiy IELTS band emas.
- 10 bandlik ichki readiness checklist’dan 9 tasi + minimum word count talab qilinadi. Qisqa draft saqlanishi mumkin, ammo ready deb belgilanmaydi.
- Draft tarixi, export, task-specific evidence, review summary, draft debounce/autosave, task-specific error repair va Stage75 Error Lab integratsiyasi.
- Draft va review core local state’da saqlanadi; module ularni network API orqali yubormaydi. PDF file local browser object URL orqali ochiladi.

## 4. Cross-stage regressiya

| Modul/suite | Natija |
|---|---:|
| Stage65 Reading source tests | 396/396 assertions PASS |
| Stage65 source-only runtime integration | 14/14 PASS |
| Stage66 Speaking Studio | 37/37 PASS |
| Stage69 Resource UI | 11/11 PASS |
| Stage70 Reading Intelligence | 16/16 PASS; static 25/25 |
| Stage71 Listening Intelligence | 25/25 PASS; static 31/31; 84/84 MP3 decode |
| Stage72 Speaking Intelligence | 19/19 PASS; static 28/28 |
| Stage73 Task1 | 27/27 runtime; static 38/38 |
| Stage74 Task2 | 29/29 runtime; static 41/41 |
| Stage75 Unified Focus | 32/32 runtime; static 37/37 |
| Backup Manager | 14/14 PASS |
| Stage77 Integrity | 10/10 PASS |
| Stage78 Curriculum | 84-day route/injection validation PASS |
| Stage79 Reading Source Bridge | PASS |
| Stage80 Reading Studio | PASS |
| Stage81 Listening Source Bridge | 16/16 PASS |
| Stage82 Listening Studio | 23/23 PASS |
| Stage83 Speaking Source Bridge | 13/13 PASS |
| Stage84 Speaking Studio | 19/19 PASS |
| Stage85 Writing Source Bridge | 13/13 PASS |
| Stage86 Writing Studio | 22/22 PASS |

## 5. Integrity and public release

- Canonical `app-data.json` SHA-256 remains `17547948a5d410551ce71cd9c06328d7d7702f72e4dac80fc2951d8fdf02aaa9`.
- Vocabulary index SHA-256 remains `93ede67d828ea7922e45365fd8f5821eea2356053ba7c998a478d88089497051`.
- Publisher PDFs, scans, prompt texts, essay exemplars, answer keys and examiner comments are not bundled in the public ZIP.
- GitHub Actions now runs Stage86 preflight, source bridge and Studio runtime tests, release harness, HTTP smoke and cross-stage regressions before deployment.
- Archive root contains `index.html`, `.nojekyll`, PWA shell, assets, data and workflow; it is designed to be extracted directly into the `finally-` repository root.

## 6. Scope limits

Stage85–86 does not implement AI marking, examiner-level score prediction, or a new vocabulary database; those are reserved for later stages. A learner self-review remains a self-review, not an official IELTS assessment. A publisher source locator proves where to open a user's PDF, not that the platform has redistributed or independently revalidated every prompt's content.
