# Final GOAT — umumiy production QA hisoboti

**Release:** `92.0.0-final-goat`  
**Repository:** `final-goat`  
**Tekshiruv sanasi:** 2026-11-23

## Yakuniy xulosa

Stage91–92 Final GOAT production release contract’ini birlashtirdi. Avvalgi stage modullari saqlangan; asosiy o‘zgarishlar release metadata, PWA/Service Worker hardening, `/final-goat/` base-path tekshiruvi, Actions CI/CD va yakuniy QA paketidir.

<badge color="success">40/40 CI command groups PASS (yakuniy qayta yugurish: 28.14 s)</badge>

| Sinov | Natija |
|---|---:|
| Final GOAT CI orchestrator | 40/40 command group PASS |
| Production preflight | 25/25 PASS |
| Local HTTP smoke at `/final-goat/` | 134/134 PASS |
| Release-check source harness | 9/9 PASS |
| Service Worker simulation | 11/11 PASS |
| Stage76 inherited production preflight | 21/21 PASS |
| Stage87/88 compatibility preflight | 45/45 PASS |
| Stage89/90 compatibility preflight | 57/57 PASS |
| JavaScript syntax check | 36/36 files PASS |
| Listening media | 84/84 MP3 header/decode/hash/voice/transcript checks |

## Stage91 — Production hardening

- Bitta Final GOAT release identity: `92.0.0-final-goat`.
- GitHub Pages repository slug/base path: `final-goat` / `/final-goat/`.
- Service Worker shell cache: `ielts-boost-final-goat-92-shell-v1`.
- Stable shared audio va vocabulary cache nomlari saqlangan.
- Required shell resurslari parallel tekshiriladi; ixtiyoriy icon/diagnostic failure install’ni bekor qilmaydi.
- Required resurs yo‘q bo‘lsa install fail-closed bo‘ladi va qisman shell cache tozalanadi.
- Offline navigation cached `index.html` ga qaytadi.
- MP3 Range response 206, noto‘g‘ri range esa 416 bilan ishlaydi.
- `updateViaCache: 'none'` orqali Service Worker update nazorati kuchaytirilgan.
- Stage91 diagnostikasi browser capability’larini tekshiradi, biroq mavjud bo‘lmagan API sabab boot’ni majburan yiqitmaydi.

## Stage92 — Final release gate

- Module registry va parent release bir xil `92.0.0-final-goat` qiymatini tekshiradi.
- Stage91/92 oxirgi modul sifatida Stage90’dan keyin yuklanadi.
- Oldingi required modullar ready bo‘lmasa final release `ready` deb e’lon qilinmaydi.
- `final-goat` base path, manifest, shell cache, workflow va release-check bir xil slug/versiyani kutadi.
- GitHub Actions workflow’lari PR testlari va Pages deploy’dan oldingi full CI’ni ta’minlaydi.

## GitHub Actions

- `.github/workflows/ci.yml`: PR/manual validation; `contents: read`.
- `.github/workflows/deploy.yml`: push `main`/`master` yoki manual trigger; tests first, then Pages artifact upload and deploy.
- Actions: checkout v7, configure-pages v6, upload-pages-artifact v5, deploy-pages v5.
- Deploy job `pages: write` va `id-token: write` permission’lari bilan cheklangan, `github-pages` environment’dan foydalanadi.

## Saqlangan o‘quv funksiyalari

- 84 kun / 12 hafta curriculum va progress.
- Reading: 61 Articles + 23 National Geographic page map, source-only practice.
- Listening: 84 kunlik audio, 420 supplementary questions, 84 dual-voice MP3.
- Speaking: manba bridge, recording/transcript workflow va 4-criterion review.
- Writing: Task1/Task2 alohida studio, IELTS Academic format constraints, manual AI feedback bridge.
- Vocabulary: original 19K index saqlangan; 9K curated ID layer va 84-day core.
- FSRS-6, ErrorLab, Adaptive Route, Practice Arena.
- Backup Manager, IndexedDB audio, local progress va historic core schemas.

## Listening audio haqida

84 MP3 eSpeak offline TTS bilan yaratilgan. Har bir trek male/female British English profile’ni o‘z ichiga oladi; toq/juft kunlarda Host/Guest rollari almashadi. Ular synthetic/computer-generated, neural yoki inson yozuvi emas va official IELTS audio emas. Audio har bir trek birinchi marta online muvaffaqiyatli ochilganda cache’lanadi; hammasini birinchi offline session’da avtomatik bo‘lishini kafolatlamaydi.

## Ochiq qolgan acceptance testlari

Quyidagilar bu sandbox’da real sharoitda bajarilmagan:

1. Public GitHub repository’ga push qilish va GitHub Actions hosted runner’da ishga tushgan live run.
2. Public GitHub Pages URL’da browser acceptance.
3. Android Chrome’da PWA install va haqiqiy offline cold-start.
4. Real microphone permission, MediaRecorder/ASR va audio IndexedDB restore’ni qurilmada sinash.
5. eSpeak track’larini 84/84 inson tomonidan eshitib sifat auditi.

Shuning uchun 40/40 lokal command guruh PASS natijasini live deployment yoki qurilma acceptance sifatida talqin qilmaslik kerak.

## Fayl yaxlitligi

- `SHA256SUMS.txt` repository ichidagi barcha fayllarning hash ro‘yxati (manifest faylining o‘zi bundan mustasno).
- ZIP arxivining tashqi SHA-256 fayli ham tarqatma bilan birga beriladi.
- `data/app-data.json` va `data/vocabulary-index.json` canonical checksum’lari o‘zgarmagan.

## Yakuniy inventar va CI workflow

- Asosiy yakuniy regression: 40/40 command group PASS; 0 FAIL.
- Production preflight: 25/25 PASS; Pages base-path HTTP smoke: 134/134 PASS.
- Service Worker simulation: 11/11 PASS; browser release-check source harness: 9/9 PASS.
- 84 ta Listening MP3 va to‘rtta PWA icon fayli mavjud; public paketda publisher PDF, sahifa skani yoki vaqtinchalik render yo‘q.
- Workflow fayllari: `.github/workflows/ci.yml` va `.github/workflows/deploy.yml`; ikkalasi ham to‘liq `tests/run_final_goat_ci.py` runner’ini ishlatadi.
- To‘liq workflow kod nusxasi: `FINAL_GOAT_GITHUB_ACTIONS_CODE_UZ.md`.

40/40 natija lokal sandbox runner’da olingan. Hosted GitHub Actions run va public GitHub Pages deploy ushbu ish doirasida ishga tushirilmagan.

## So‘nggi qayta yugurish

- Yakuniy CI: 40/40 command group PASS, 0 FAIL (2026-11-23; 28.14 s).
- Workflow YAML parser: `ci.yml` va `deploy.yml` syntax PASS.
- CI job va deploy job uchun permission’lar minimal scope bilan berilgan; deploy faqat test runner muvaffaqiyatli tugagach artifact yuklaydi.
