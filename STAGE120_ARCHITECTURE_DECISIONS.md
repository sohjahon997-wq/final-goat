# Stage120 Architecture Decisions

## 1. Narrow extraction, not destructive rewrite

Stage31 Mock Studio’ning mustaqil funksional bloki 88,017 bayt bo‘lib, tashqi lexical dependency’lar kichik kontekst adapteri orqali uzatilishi mumkin edi. Shu sababli uni `assets/js/compat/stage120-mock-studio.js`ga ko‘chirdik. Core faqat `state.page === 'mock'` bo‘lganda modulni chaqiradi; script load/error/retry holatlari Promise orqali boshqariladi. `install(ctx)` idempotent bo‘lib, original core closure’dan zarur aliaslarni oladi.

## 2. Keep remaining shared core

`legacy-core.js` 460,549 bayt. Stage31 bloki ajratilgach Stage119’dagi 542,271 baytdan 15.07% qisqardi. Qolgan qismdagi global closure, storage, event delegation va render patch’lar o‘zaro bog‘liq. To‘liq ko‘chirish uchun har bir route/handler’ga explicit context API va runtime browser migration kerak; shu sababli taxmin bilan keng refactor qilinmadi. Core hali monolit va bu ochiq qarz sifatida qayd etilgan.

## 3. Vocabulary recall does not need the whole 19K corpus

Oddiy recall quiz uchun `metadataIndex → choose valid IDs → loadIds(5) → release loaded shards` yetarli. Bu `WORDS` canonical collection’ni yoki `S56_FULL_VOCABULARY_LOADED` flag’ini o‘zgartirmaydi. Compatibility uchun explicit manual full-loader API qoldi, ammo avtomatik game yo‘li undan foydalanmaydi.

## 4. Canonical `vocabNote`

Stage35 wrapper mavjud `vocabNote` funksiyasiga tayanadi, lekin Stage119 tree’da base declaration aniqlanmagan. Stage120’da original `WORDS`/`VX_CORE` yozuvini topuvchi, learner-local `vocabCache` override’ni ustun qo‘yuvchi va unknown word uchun safe minimal record qaytaruvchi funksiya qo‘shildi. `tests/run_stage120_vocab_note.js` 6 ta alohida holatni tekshiradi.

## 5. FSRS policy semantics

Due reviews hech qachon kunlik yangi-so‘z limiti bilan kesilmaydi. New-introduction limit 8 default, yuqori reported load/backlog’da 5 gacha kamayishi mumkin, barqaror Good/Easy recall-confidence proxy’da 15 gacha, 20 esa explicit opt-in bilan. Bu learner load-management heuristikasi; u IELTS proficiency yoki objective recall accuracy deb ko‘rsatilmaydi.

## 6. Dead-code safety

47/47 stage fayl runtime HTML/JS/CSS/JSON, SW, workflow yoki config’da literal reference topdi. Hech biri fayl darajasida o‘chirish uchun nomzod emas. Literal scan function-level dead code’ni aniqlamaydi; shu sababli faqat scan asosida fayl o‘chirish qat’iyan taqiqlangan.

## 7. Release and app identity

Infrastructure release/cache = `120.0.0-lazy-mock-and-selective-recall`. Learner-facing app/manifest identity remains Stage116 by design; canonical Stage92 compatibility release remains unchanged. These numbers describe separate contracts, not a version mismatch.

## 8. Reproducible source checksums

`SHA256SUMS.txt` covers all 1,154 stable source, configuration, and documentation files. The Stage117 static QA JSON and Pages smoke JSON are generated as part of acceptance and explicitly excluded from the stable hash inventory to avoid a self-referential report/checksum loop; the verifier names exactly these two generated outputs and no other exclusions.
