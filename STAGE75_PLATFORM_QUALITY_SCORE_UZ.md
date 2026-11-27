# IELTS Boost — Platform Quality Score (Stage 75)

## Evidence-based current rating

**Umumiy platforma tayyorligi: 8.95/10 (bir o‘nlikda 8.9/10).**  
**Stage 75 yangi modulining funksional/paket sifati: 9.4/10.**

Bu IELTS band score emas, rasmiy examiner bahosi emas va o‘quvchi natijasini bashorat qilmaydi. Bu loyiha uchun ichki engineering/product-readiness bahosi.

## Weighted rubric

| Yo‘nalish | Og‘irlik | Ball | Dalil / cheklov |
|---|---:|---:|---|
| Promptga moslik va 84 kunlik curriculum | 15% | 9.5 | Original curriculum saqlangan; stage 69–74 resource-to-studio integratsiyasi; Stage75 learner-focused error/adaptive workflow. |
| Manba kelib chiqishi va copyright | 15% | 9.6 | Kitob savollari va publisher PDFs ZIP’ga qo‘shilmagan; locator/provenance siyosati saqlangan. |
| Funksional qamrov va validatsiya | 20% | 9.4 | Stage75 32/32 runtime, 37/37 static, 120/120 local HTTP; 77/78 release preflight passes; backup-compatible persistence and skill-specific repair flow. |
| Oldingi modullar bilan moslik | 15% | 9.4 | Stage59–74 regression suites; historical errors are aggregated read-only; Task1 and Task2 remain distinct. |
| UX, accessibility va mobile usability | 15% | 8.2 | Four quiet views, one primary next action, progressive disclosure, mobile subnav, keyboard controls, visible focus, reduced motion. Still no actual student usability pilot or physical device test. |
| Production/PWA ishonchliligi | 20% | 7.8 | Local `/finally-/` HTTP smoke and Node VM preflight; public deploy, physical Android Chrome, offline cold start, Service Worker update are not tested. |

**Hisob:** `9.5×0.15 + 9.6×0.15 + 9.4×0.20 + 9.4×0.15 + 8.2×0.15 + 7.8×0.20 = 8.95`.

## Why not state 9.0/10 yet?

The product has improved interactive design and passed local automated suites, but the following real-world evidence is missing:

1. Deploy the exact ZIP to the public `finally-` GitHub Pages repository and run the public `release-check.html`.
2. Test on physical Android Chrome: PWA install/update, offline cold-start, cache control, local PDF and audio behavior.
3. Test keyboard and screen-reader flow on actual mobile/desktop devices.
4. Run a small learner usability pilot: observe whether students can find Today Focus, resolve an error, complete a repair mission and restore backup without confusion.
5. Verify the repair workflow with real learner work; an “evidence completed” event is not an independent correctness or mastery check.

Until those are verified, the overall platform score remains **8.95/10**, displayed as **8.9/10**, rather than rounded up to 9.0.
