# Stage 94 Release Notes

## Stage 94 — Resource Registry & Audio Transcript Crosswalk

### Yangi fayllar
- `data/stage94-resource-registry.json` — 3 manba, 16 Academic test nomzodi, 40+40 savol kontrakti, sahifa lokatorlari va answer-key lokatorlari.
- `data/stage94-audio-crosswalk.json` — 64 audio section mapping, archive member nomlari, SHA-256, audio duration va media metadata.
- `data/stage94-audio-archive-inventory.json` — uch audio arxivdagi 105 MP3 memberning to‘liq klassifikatsiyasi.
- `docs/STAGE94_RESOURCE_AUDIT_UZ.md` — to‘liq Uzbek resurs auditi va trek ajratish hisobot.
- `docs/STAGE94_TEST_RESULTS.json` — Stage 94 contract test natijalari.
- `tests/run_stage94_resource_registry.py` — registry, question coverage, crosswalk va Stage 93 protection contract testlari.

### O‘zgarmagan qismlar
- Stage 92 runtime va UI.
- 84 kunlik curriculum.
- 84 ta daily Listening MP3 va original manifest.
- Reading article vocabulary va mavjud word ID’lar.
- 19,000 canonical vocabulary index.
- Writing/Speaking/Reading/Listening mavjud Studio modullari.
- PWA, service worker, backup, GitHub deploy va production release contract.

### QA
Stage 94 test suite mustaqil ishga tushiriladi:

```bash
python3 tests/run_stage94_resource_registry.py
python3 tests/run_stage93_baseline.py
```

Audio metadata `ffprobe` bilan tekshirildi. Bu audio mazmunini transcript bilan tinglab tasdiqlashning o‘rnini bosmaydi. Kaplan Practice Test 1–2 uchun qisqaroq raw runtime alohida flag bilan qoldirildi.

### Import policy
Publisher PDF, RAR va MP3 manbalari public repository ichiga ko‘chirilmaydi. Registry faqat file identities, hashes, track/member references, page locators, durations va QA statusni saqlaydi.
