# Stage 99 QA hisoboti

## Stage 99 sinovlari

| Suite | Natija | Qamrov |
|---|---:|---|
| Unit | 6/6 PASS | Prompt bank, attempt/state, word stats, rating validation, storage adapter va voice pref mosligi |
| Static QA | 27/27 PASS | Integratsiya, PWA shell, offline asset, accessibility, privacy, HTML escaping, bank dublikatlari, regression presence |
| Chromium browser smoke | 18/18 PASS | 3 qismli oqim, voice profili, timer, synthetic recording, playback/download, history, mobile layout, keyboard/focus |
| Backup Manager v3 | 17/17 PASS | To‘rt IndexedDB ombor, schema v1/v2 backward compatibility, schema v3 restore, rollback/reset |

## Full regression

Stage 65–99 Final GOAT CI **55/55 command group PASS**. Natijalar `FINAL_GOAT_CI_REPORT.json` ichida jamlangan va to‘rtta ketma-ket batch bilan to‘liq qamrab olingan. Qo‘shimcha release gate: Final GOAT preflight **37/37**, local HTTP smoke **146/146**, Service Worker simulation **13/13**, 317/317 JSON parse va 125/125 JavaScript syntax checks PASS.

## Browser smoke cheklovi

Chromium test muhitida localhost navigatsiyasi administrator siyosati bilan bloklangan. Test `about:blank` opaque origin’da sahifani o‘rnatib, synthetic SpeechSynthesis/MediaRecorder adapterlaridan foydalandi. Shu sababli IndexedDB ochilmaganda Stage99’ning xotira fallback yo‘li testdan o‘tgan. Bu test haqiqiy audio mikrofoni, haqiqiy device TTS ovoz sifati yoki HTTPS origin’da IndexedDB durability’ni tasdiqlamaydi. Mahsulot kodi ishlab chiqarishda secure-context talabini saqlaydi.

## Qayta ishlab chiqarish

```bash
node tests/run_stage99_speaking_mock.js
python3 tests/run_stage99_static_qa.py
python3 tests/browser_stage99_smoke.py
node tests/run_stage95_backup_manager.js
python3 tests/run_final_goat_preflight.py
python3 tests/run_final_goat_ci.py 1 20
python3 tests/run_final_goat_ci.py 21 35
python3 tests/run_final_goat_ci.py 36 52
python3 tests/run_final_goat_ci.py 53 55
python3 tests/merge_final_goat_ci_reports.py
```
