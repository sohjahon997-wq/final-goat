# Stage 97 — Scope va cheklovlar

**Maqsad:** mavjud Mock Exam sahifasiga IELTS on Computer ko‘rinishidagi Reading va Writing mashq interfeysini qo‘shish.

**Scope ichida:** Reading split-screen, 3 passage, 40 answer slot, navigator, flag, highlight, notes, 60-min timer; Writing Task1/Task2 editor, live word count, 20/40/60-min timers, browser spellcheck/autocorrect off, local image preview, local save/export; mobile pane switching; optional keyboard ambience.

**Scope tashqarisida:** rasmiy IELTS exam client, official mock content, publisher test banks, answer keys/transcripts, AI marking, IELTS band score, Stage98 full Listening/Reading mock bank.

**Material input:** learner o‘zi foydalanishga ruxsat etilgan manbadan passage, questions va prompts qo‘shadi. Public deploy tree publisher PDF/audio yoki copied test content saqlamaydi.

**Scoring:** word counter faqat matn uzunligini ko‘rsatadi. 150/250 so‘z chegarasi band score bermaydi. Timer va navigator rasmiy exam practice uchun UX yordamchisidir.

**Device acceptance:** Playwright local smoke va statik testlar bajarildi. Public GitHub Pages, Android real device, offline cold start va IndexedDB persistence stress testlari hali live acceptance sifatida tasdiqlanmagan.
