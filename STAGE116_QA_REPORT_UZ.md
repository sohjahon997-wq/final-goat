# Stage 116 — QA hisoboti

**Release:** `116.0.0-platform-optimization`  
**Sinov doirasi:** responsive UX, accessibility semantics, dependency graph, PWA shell, storage degradation, backup/restore regressiyasi va oldingi feature regressiyasi.

## Asosiy o‘lchovlar

- 48 ta registered runtime module; missing dependency edge: 0; cycle: 0.
- Service Worker: 171 shell paths; missing local shell asset: 0; maksimal parallel warm-up: 6.
- Listening audio: 84/84 fayl; manifest va filesystem byte yig‘indisi: 75,563,778 bytes = 72.1 MiB.
- Audio va 9MB vocabulary index eager shell ichiga kiritilmagan.
- Eski feature fayllardan hech biri o‘chirilmagan; dependency/dynamic invocation audit ularni dead code deb tasdiqlamadi.

## Stage116 test suites

| Suite | PASS | FAIL |
|---|---:|---:|
| Storage fallback | 25 | 0 |
| Service Worker worker-pool | 8 | 0 |
| Static QA | 20 | 0 |
| Chromium smoke | 10 | 0 |

Chromium smoke 390px mobile, 768px tablet va 1365px desktop profilini, reduced-motion, klaviatura focus outline, session-only warning, `aria-current`, `aria-pressed`, overflow va no-POST/no-external-request shartlarini tekshiradi.

## Regressiya suites

| Suite | Natija |
|---|---:|
| Final GOAT Service Worker simulation | 17/17 |
| Final GOAT release-check | 12/12 |
| Final GOAT production preflight | 52/52 |
| Local HTTP smoke | 191/191 |
| Stage95 storage | 9/9 |
| Stage95 backup/restore | 17/17 |
| Stage96 data loader | 9/9 |
| Stage96 skill modules | 12/12 |
| Stage91 production hardening | 11/11 |
| Stage99 unit/static/browser | 6/6 · 27/27 · 18/18 |
| Stage110 unit/static/browser | 18/18 · 20/20 · 21/21 |
| Stage113 unit/static | 19/19 · 24/24 |
| Stage113 local-PDF browser | 5 PASS · 3 SKIP |
| Stage114 source-reading | 61/61 |
| Stage115 vocabulary unit/static/browser | 13/13 · 17/17 · 8/8 |
| Stage92 final release gate | 10/10 |

Stage113’ning uchta exact PDF page-open testi shaxsiy PDF fixture’lar ushbu runtime’da bo‘lmagani uchun bajarilmadi. Qolgan 5 ta Chromium tekshiruv PASS; SKIP alohida ko‘rsatilgan.

## Topilgan va tuzatilgan regressiyalar

1. Stage91 release diagnostics va eski source-reading testlari Stage115 shell nomini kutgan; Stage116 cache va identity’ga moslashtirildi.
2. Final GOAT preflight eski `Promise.allSettled` implementatsiyasini kutgan; Stage116’da bounded worker pool `Promise.all(workers)` ishlatadi, shuning uchun acceptance aynan shu implementatsiyaga moslashtirildi.
3. Stage110 dependency registry Stage99 Speaking recorder’ni e’lon qilmagan edi; Stage99 registry status va boot-time API version tekshiruvi qo‘shildi.
4. Storage fallback’da failed delete `"null"` sifatida saqlanishi mumkin edi; bu yo‘l yopildi, session-only limitation oshkora ko‘rsatiladi.
5. IndexedDB tombstone va o‘chmay qolgan localStorage compatibility shadow to‘qnashuvi aniqlandi; verified tombstone endi migratsiyada ustun turadi, reload test bilan tasdiqlandi.
6. Stage76, Stage97, Stage102, Stage108, Stage109 va Stage112 kabi tarixiy testlardagi eskirgan active-release kutishlari Stage116’ga moslashtirildi. Feature behavior assertion’lari olib tashlanmadi.

## To‘liq tarixiy regression

Final GOAT tarixiy regression runneridagi **90/90 command group PASS**. 90 ta guruh 1–22, 23–43, 44–64 (44–52, 53–58 va 59–64 subrange’lari bilan), 65–70, 71–74, 75–78, 79–81, 82–85, 86–88 va 89–90 bo‘yicha tekshirildi. Har bir command index 1–90 hisobida aynan bir marta muvaffaqiyatli qayd etilgan.

## Ochiq cheklovlar

- Node `22.16.0` muhitida package talabi `>=24` bo‘lgan FSRS v6 package conformance lokalda bajarilmadi. GitHub Actions Node `24.22.3` bilan sozlangan, live run hali olinmagan.
- Full app Chromium boot acceptance lokal sandbox’da `ERR_BLOCKED_BY_ADMINISTRATOR` bilan bloklangan; Stage116 Chromium sinovlari izolyatsiyalangan harness’dadir.
- Android real device/PWA offline, real IndexedDB persistent restore, public GitHub Actions va Pages deployment **NOT RUN**.

**Xulosa:** Stage116 o‘zining local unit/static/isolated Chromium va ko‘rsatilgan regressiya sinovlaridan o‘tdi. Bu natija real Android, live deployment yoki butun platformaning mustaqil IELTS metodologik bahosini tasdiqlamaydi. Stage117 bu ochiq acceptance’larni yopishi kerak.
