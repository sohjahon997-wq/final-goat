# Stage 106 Architecture Notes (Uzbek)

## Request pipeline

1. Stage 105 deterministic checks run in the browser and are carried forward as advisory signals only.
2. Learner explicitly consents and activates the assessment action after completing the Turnstile challenge.
3. Browser sends only the chosen task prompt, draft, visual brief if applicable, advisory summary and one-time challenge token to the configured Worker URL. It sends no provider API key and omits browser credentials/referrer caching.
4. Cloudflare Worker checks exact Origin, rate limit, required server secrets, request content type/size, task and field limits, consent, then verifies Turnstile token/hostname.
5. Worker sends the input to the OpenAI Responses API using strict task-specific JSON Structured Outputs and `store:false`.
6. Worker parses and validates the result, exact quote existence, criterion schema, score increment, explanation, and disallows model-provided overall score.
7. Worker calculates the four-criterion task mean, heuristic uncertainty index and response metadata.
8. Browser displays the result and may compare separate human criterion ratings locally. This comparison cannot retrain the provider model or alter AI scores.

## Task criterion sets

- Academic Task 1: Task Achievement, Coherence and Cohesion, Lexical Resource, Grammatical Range and Accuracy.
- Task 2: Task Response, Coherence and Cohesion, Lexical Resource, Grammatical Range and Accuracy.

Within each task, the arithmetic task mean is calculated server-side from four equal-weight criterion estimates. When writing Task results are combined externally, Task 2 carries twice the weight of Task 1 (1/3 and 2/3 respectively); the model does not generate an overall IELTS band.

## Security boundaries

- Browser: public Worker URL and public Turnstile site key only.
- Cloudflare Worker secret bindings: `OPENAI_API_KEY`, `TURNSTILE_SECRET`.
- Worker config: model ID, allowed exact origins, Turnstile host allowlist and rate limiter; no secrets.
- `.dev.vars` is ignored by Git and is not included in the release package.
- Test fixtures use mock provider/Turnstile responses; they do not make paid API calls.

## Uncertainty and benchmark interpretation

Uncertainty is a rules-based index assembled from configured signals, including missing/unverified visual briefs, underlength drafts, guardrail warnings, model self-reported confidence, duplicate evidence quotes and spread between criterion scores. It is not a probability. No automatic score uplift or deduction is applied.

The supplied examiner sample has whole-task labels only (4, 5.5, 6 and 7.5), without four criterion-specific numeric labels for each sample. They are reference anchors, not a training/calibration dataset. Avoid describing the output as statistically calibrated until a sufficiently large, permissioned, independently labelled criterion-level dataset and evaluation protocol exist.
