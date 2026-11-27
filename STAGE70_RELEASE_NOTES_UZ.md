# Stage 70 — Reading Intelligence 2.0

## Maqsad
Stage 65 Reading Studio’dagi manbaga tayangan kundalik mashg‘ulotlarni real IELTS savol turlariga mos metodika, dalil nazorati va adaptiv zaiflik tuzatish tizimi bilan kuchaytirish. Mavjud 84 kunlik reja, Stage 65 paneli, Stage 69 Resource Hub va `app-data.json` o‘zgarmaydi.

## Qo‘shilgan funksiyalar

1. `data/stage70-reading-intelligence.json`: IELTS.org rasmiy Academic Reading sahifasiga asoslangan 11 savol turi, 6 skill calibration, L/P/T/V/F/X xato tuzatish xaritasi va 4 bosqichli Reading sikli.
2. `assets/js/stages/stage70-reading-intelligence.js`: Stage 65 panelining tagiga integratsiya qilinadigan mustaqil modul.
3. **Question-type playbook:** tanlangan savol turiga ko‘ra aniq ketma-ketlik, common trap va evidence check ko‘rsatiladi.
4. **Evidence & Paraphrase Ledger:** learner-owned records, source locator, paraphrase relation, reasoning, outcome va confidence. 100 tagacha qayd/day; UI oxirgi 12 tasini ko‘rsatadi.
5. **Adaptive weakness map:** Stage 65 `loggedErrors`, Stage 70 evidence outcomes va barcha saqlangan skill calibrationlaridan keyingi 2 ta prioritetni hosil qiladi.
6. **60-minute practice clock:** start/pause/reset, qolgan vaqt/progress bar. Bu mashq taymeri; rasmiy band estimator emas.
7. Responsive CSS, boot registration, architecture release, PWA shell cache, production preflight va QA testlar yangilandi.

## Rasmiy format bilan moslik
IELTS Academic Reading: 60 daqiqa, 3 bo‘lim, 40 savol. Official IELTS task descriptions 11 guruh sifatida map qilindi. Savol matnlari, answer key yoki publisher content qayta chop etilmagan.

## Copyright / privacy

- Kitob passage, test savollari va publisher answer key’lar paketga qo‘shilmagan.
- Evidence matni o‘quvchi tomonidan yoziladi; serverga jo‘natish yo‘li qo‘shilmagan.
- State mavjud local-first progress mexanizmida saqlanadi.
- Stage 65 local PDF workflow saqlanadi.

## Release

- Release: `70.0.0-reading-intelligence`
- Stage 69 katalogi va oldingi modullar saqlanadi.
- `data/app-data.json` unchanged; SHA-256 contract preserved.
- GitHub Pages base path: `/finally-/`.

## QA holati

- Stage 70 logic: 16/16 PASS; static integration/privacy checks: 25/25 PASS.
- Stage 70 local HTTP smoke: 121/121 PASS; Stage 66 compatibility HTTP: 109/109 PASS.
- Stage 65 Reading regressiyasi: 396/396 assertion PASS; Stage 66 Speaking: 42/42; Stage 67 Task 1: 42/42; Stage 68 Task 2: 46/46; Stage 69 Resource Hub: 11/11.
- Release-check Node VM: 48 PASS, 0 FAIL, 1 NOT TESTED.
- Chromium/Android/public GitHub Pages acceptance hali tashqi muhitda bajarilmagan. Sabab va tafsilotlar `docs/STAGE70_QA_REPORT_UZ.md` ichida qayd etilgan.
