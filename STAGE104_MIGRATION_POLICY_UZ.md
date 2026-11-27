# Stage 104 — FSRS migration policy

- Canonical scheduler: `IELTSBoostStage89FSRS` only.
- Algorithm: FSRS-6.
- Stage 104 is a policy, exam-window and migration facade; it is not an independent scheduler.
- Existing card IDs and all review rows are preserved.
- Review history is append-only and no longer trimmed at 500 rows.
- `acl:<id>` means Recognition / Tanish.
- `acl:<id>:application` means Application / Qo'llash.
- The dimensions have separate due cards, review counters and history filters.
- A new learner starts at 90% desired retention. Existing user preferences are retained.
- Exam date is stored as validated `YYYY-MM-DD` learner-local date.
- An 84-day plan includes the exam day and begins 83 calendar days before it.
- The next due date is capped at the end of the configured exam day.
- Clearing exam date removes only deadline policy; it does not remove scheduler cards or review rows.
- Ratings Again, Hard, Good and Easy are scheduling inputs and never direct IELTS skill scores.
- `ts-fsrs@6.0.1` is pinned for Node 24 CI conformance only; browser runtime continues to use the existing single Stage 89 scheduler.
