# Stage 97 — Computer Mode arxitekturasi

## Integratsiya nuqtasi

`assets/js/stages/stage97-computer-mode.js` mustaqil IIFE modul sifatida yuklanadi. U `window.__IELTS_BOOST_CORE__` mavjud bo‘lgandan keyin `#app` ichidagi mavjud Mock Exam route’ni kuzatadi va launcher kartasini qo‘shadi. Original Mock Exam kontenti o‘chirilmaydi yoki almashtirilmaydi.

## State contract

Barcha Stage97 state `stage97Computer` nomi bilan Stage95 `core.getStateSnapshot()` va `core.updateState()` adapteri orqali saqlanadi. State qismlari: `reading`, `writing`, `lastOpened`. Reading’da 3 passage, 40 question, highlight ranges, notes, text size va timer holati mavjud. Writing’da Task1/Task2 prompt va draftlari, active task, timer mode va timer holati mavjud. JSON export o‘quvchining lokal ma’lumotlarini tashqi serverga yubormaydi.

## Reading flow

Desktop’da passage va savollar ikkita mustaqil pane’da. Mobile’da bitta pane ko‘rsatiladi; Passage/Questions tugmalari orqali almashinadi. Navigator holati javob bor-yo‘qligi va flag bo‘yicha hisoblanadi. Highlight’lar passage text offset sifatida saqlanadi va render paytida escaping bilan `<mark>` elementlariga aylanadi. User text HTML sifatida talqin qilinmaydi.

## Writing flow

Task1 va Task2 drafts alohida kalitlarda saqlanadi. Word counter Unicode letter/number tokenlarini hisoblaydi; 150 va 250 soni rasmiy minimumlarga yo‘naltiruvchi mashq ko‘rsatkichi, examiner bahosi emas. Writing editor browser spellcheck/autocorrect’ni o‘chiradi; keyboard shortcut’lar default brauzer xatti-harakatida qoladi.

## Timers

Reading: 60 min va 20/40 min passage reminders. Writing: 20/40/60 min presets. Timer state `startedAt`, `endsAt`, `elapsedBeforeMs`, `pausedMs`, `status` va alert history bilan persist qilinadi; tab hidden/pagehide paytida save flush qilinadi. Timer background tab throttling sharoitida wall-clock end timestamp’ga asoslanadi.

## PWA

Stage97 CSS/JS release shell’ga kiritilgan; Stage97 shell cache alohida `ielts-boost-final-goat-97-shell-v1`. Stage96 day-data, audio, vocabulary va skill module cache namespace’lari alohida saqlanadi. Publisher PDF/audio va barcha kunlik MP3’lar install precache’ga qo‘shilmagan.

## Accessibility / security

Dialog role, aria-modal, ESC close, Tab focus trap, focus restore, focus-visible, responsive mobile panes va reduced motion bor. User-provided passage, prompt, draft va question text escaping bilan chiqariladi. Task1 image preview temporary object URL; modal close’da revoke qilinadi. Keyboard ambience opt-in, default OFF.
