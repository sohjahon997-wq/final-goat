# Stage 100.1 — Full Mock Conductor architecture

## Contracts
- Module: `assets/js/stages/stage100-full-mock.js`.
- Styles: `assets/css/stage100-full-mock.css`.
- Config: `data/stage100-full-mock.json`, schema v2, section order and 164-minute budget.
- Storage: `stage100FullMock` through the existing core adapter.

## State model
A session has `timerMode` (`timed` / `untimed`), `remainingMs`, `lastResumedAt`, `paused`, `pausedAt`, `pauseCount`, `pauseReason`, `timedOutAt`, `activeSection`, per-section launch times and the original evidence baseline. `remainingTime` derives elapsed active time from the last persisted checkpoint; it does not write to storage every second. Actions, refresh, hidden-tab transitions and pagehide checkpoint the timer.

Schema-v1 sessions have no timer metadata; normalization maps them to `untimed` so upgrades never retroactively consume their budget. New sessions default to a timed 164-minute budget; a deliberate untimed path is available.

## Progression / evidence
1. Only Listening is unlocked initially.
2. A section is opened by Full Mock Centre. Its `firstStartedAt` and launch counter are recorded.
3. Evidence detection accepts only records submitted after that section was first launched. New Listening/Speaking attempt IDs must not occur in the session baseline; Reading/Writing Finish timestamps must differ from baseline.
4. When a section is submitted, it becomes complete and unlocks the next section in configured order.
5. The session is `completed` only when all four native modules have supplied fresh evidence. No automatic cross-skill score is created.

## Timer lifecycle
- Timed mode starts with 164 minutes (30/60/60/14).
- Pause/resume is explicit and persisted.
- `visibilitychange(hidden)` and `pagehide` automatically pause; leaving the Full Mock Centre pauses too.
- Timer expiry stores `timed_out`, clears the active session, and closes the active native module using its public `close()` API so its own local state remains intact.
- A timed-out session is not marked complete even if a skill module is subsequently used outside the archived Full Mock.

## UX and accessibility
The timer pill is keyboard-accessible and fixed above the skill modals; in small viewports it moves to the bottom edge. The Full Mock dialog retains `role=dialog`, `aria-modal`, Escape close, focus trap and focus restoration. Reduced-motion preference is respected.

## PWA / deployment
100.1 CSS/JS/config are precached in shell cache v2. Old caches are purged by the normal activation lifecycle while stable audio, vocabulary, lazy data and skill-module caches are preserved. Final GOAT base-path and compatibility contracts remain unchanged.
