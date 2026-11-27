# Stage 102 — Arxitektura

## Oqim

```text
Stage100 Full Mock history
        │
        ├── faqat 4/4 completed sessions
        │
        ▼
Stage101Diagnostic.extractEvidence
        │
        ├── Listening raw /40 + form identity
        ├── Reading answered coverage /40
        ├── Writing Task1/Task2 word counts + minima
        └── Speaking learner self-ratings
        │
        ▼
Stage102Progress.extractSession / buildTimeline
        │
        ├── newest-first history (max 10)
        ├── baseline / target selection
        ├── metric-specific compareSessions
        └── recurringSignals (minimum 2 mocks)
        │
        ▼
Timeline UI → JSON / UTF-8 CSV export
```

## Modullar
- Runtime: `assets/js/stages/stage102-mock-progress-timeline.js`
- Styles: `assets/css/stage102-mock-progress.css`
- Manifest/config: `data/stage102-mock-progress.json`
- Unit suite: `tests/run_stage102_mock_progress.js`
- Static suite: `tests/run_stage102_static_qa.py`
- Chromium smoke: `tests/browser_stage102_smoke.py`

## Public API
`IELTSBoostStage102Progress` public API: `version`, `validateConfig`, `isCompletedMock`, `normaliseState`, `extractSession`, `buildTimeline`, `compareSessions`, `recurringSignals`, `buildReport`, `buildCSV`, `getHistory`, `getState`, `open`, `close`, `init`.

## Listening form identity
Listening section’ining Stage100 `completedAt` va Stage98 history’dagi yakunlangan attempt timestamp’i aniq moslashtiriladi. Faqat ikki sessionning `testId` maydoni bir xil va `adaptive` emas bo‘lsa `/40` hamda part score delta ruxsat etiladi. Aniqlik yetishmasa, ballar alohida ko‘rsatiladi va delta yashiriladi. Bir xil form ID retake familiarity’ni nazorat qilmaydi; UI bu caveat’ni ko‘rsatadi.

## Storage
Stage95 core adapter’ning `getStateSnapshot` / `updateState` interfeysi ishlatiladi. `stage102MockProgress` mustaqil namespace. Faqat kompakt session evidence, baseline/target ID va 600 belgigacha learner note saqlanadi. Essay, draft, transcript va audio blob ko‘chirilmaydi.

## PWA / boot
Stage102 CSS, JS va JSON Service Worker required shell resurslariga qo‘shildi. Current shell `ielts-boost-final-goat-102-shell-v1`, extension `102.0.0-mock-progress-evidence-timeline`. Shared curriculum/audio/vocabulary cache nomlari va Stage92 compatibility contract o‘zgartirilmagan. Launcher Stage101 launcher’idan keyin dashboard ichida qo‘shiladi.

## Accessibility
Modal dialog semantics, Escape close, focus trap/restore, keyboard operability, responsive layout va reduced-motion uslublari mavjud. User-entered notes HTML sifatida xavfsiz escape qilinadi.
