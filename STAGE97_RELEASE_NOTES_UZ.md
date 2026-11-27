# IELTS Boost — Stage 97 Release Notes

**Release extension:** `97.0.0-computer-mode`  
**Base compatibility contract:** `92.0.0-final-goat`  
**Feature:** IELTS on Computer practice interface

## Nimalar qo‘shildi

- Existing Mock Exam sahifasiga alohida Reading va Writing Computer Mode launcher qo‘shildi. Avvalgi mini-checkpoint olib tashlanmadi.
- Reading: 3 ta learner-entered passage, 40 ta savol joyi, split-screen desktop layout, mobil Passage/Questions almashtirish, 40 savolli navigator, answered/unanswered/flagged holatlari, 4 turdagi highlight, passage notes, A−/A+ matn o‘lchami va 60 daqiqalik taymer. 20- va 40-daqiqalarda keyingi passage’ga o‘tish eslatmasi ko‘rsatiladi.
- Writing: Academic Task 1/2 prompt va draftlari alohida saqlanadi; word counter 150/250 minimumni ko‘rsatadi; 20/40/60 daqiqalik timer presetlari bor; Task 1 uchun foydalanuvchi tanlagan rasm faqat lokal preview qilinadi.
- Writing textarea uchun `spellcheck="false"`, `autocorrect="off"`, `autocomplete="off"`, `autocapitalize="off"` qo‘llanadi. Native Ctrl/Cmd+C/V/Z hodisalari ushlab qolinmaydi.
- Synthetic keyboard ambience ixtiyoriy va standart holatda OFF.
- State `stage97Computer` kaliti ostida Stage95 core storage adapteriga yoziladi. Reading answer sheet va Writing responses JSON sifatida eksport qilinadi.
- Modal dialog semantikasi, Escape close, keyboard focus trap, reduced-motion va mobile layout qo‘shildi.

## Ataylab qo‘shilmagan

- Publisher test paper, savol matni, screenshot yoki audio nusxalari public ZIP ichiga qo‘shilmadi. Learner o‘zi foydalanishga ruxsat etilgan manbadan passage, prompt va savol matnini kiritadi.
- Bu rasmiy IELTS test clienti emas va IELTS Band score bermaydi. Word counter va timer — mashq uchun ko‘rsatkichlar.
- Stage98 vazifasi bo‘lgan to‘liq mock bank yoki avtomatik scoring bu bosqichga qo‘shilmadi.

## Qabul / QA

- Stage97 unit: 15/15 PASS.
- Stage97 static integration/accessibility/PWA: 23/23 PASS.
- Playwright Chromium smoke: Reading modal, 40 navigator slot, desktop split pane, answer save, highlight, timer pause, flag, Writing spellcheck/autocorrect off, word count, Task1 timer preset, local persistence, mobile pane switch, 65-item focus trap, focus restore and keyboard ambience default OFF; no page/console errors.
- Full Final GOAT regression: **49/49 command groups PASS** in three adjacent CI batches.
- Final GOAT production preflight: **37/37 PASS**; HTTP smoke: **140/140 PASS**; Service Worker simulation: **13/13 PASS**.
- Stage72 static: 28/28 PASS; Stage74 static: 41/41 PASS; Stage75 static: 37/37 PASS; Stage76 preflight: 21/21 PASS.

Playwright smoke current browser session’da synthetic core adapter bilan bajarildi; bu haqiqiy IndexedDB database yoki public GitHub Pages deployment’ni fizik qurilmada sinovdan o‘tkazgan degani emas. Android Chrome install, offline cold start va live Pages acceptance hali alohida tekshirilishi kerak.
