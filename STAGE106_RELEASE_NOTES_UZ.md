# Stage 106 — Calibrated Writing AI Scoring

## Release scope

Stage 106 adds a consent-gated serverless AI practice-assessment path to the existing Stage 87 Writing Assessment and Stage 105 Programmatic Guardrails. It does not replace either module.

### User-visible behaviour

- Academic Writing Task 1 and Task 2 have separate assessment criterion sets.
- Each of the four criteria receives a half-band estimate from 0 to 9, a short evidence quote that must exist in the learner draft, an explanation, and a practical next step.
- The backend calculates the mean of the four criterion estimates. The model cannot submit an overall task score.
- The May 2023 public Writing Band Descriptors are represented in the interface as short paraphrases, not reproduced text.
- Confidence and uncertainty are heuristic review signals, not probabilities or official certainty estimates.
- Teacher/self/other-human scores can be compared locally by criterion. This comparison does not modify AI scores or train the model.
- Stage 105 programmatic checks remain advisory. They do not trigger automatic IELTS band deductions.

### Source alignment

The official IELTS Writing Key Assessment Criteria identify Task 1's four criteria as Task Achievement, Coherence and Cohesion, Lexical Resource, and Grammatical Range and Accuracy; Task 2 uses Task Response in place of Task Achievement. The source also states the minimums of 150 and 250 words, requires connected writing rather than bullet or note form, and states that Task 2 carries more weight. See the supplied source documents and `STAGE106_SOURCE_ALIGNMENT_UZ.md`.

The supplied sample-response PDF provides four whole-task band anchors: Task 1 Band 4 and Band 6; Task 2 Band 5.5 and Band 7.5. It does not supply separate examiner scores for each criterion. Therefore the release explicitly labels these as reference anchors only and does not claim statistical calibration.

### Backend and security

- Cloudflare Worker provides the serverless API.
- `OPENAI_API_KEY` and `TURNSTILE_SECRET` are Worker secrets, not repository variables or browser values.
- The browser action remains disabled until the project owner configures the Worker endpoint and public Turnstile site key.
- Explicit consent, Turnstile verification, exact Origin allowlist, request limits, input size limits, timeout and schema/evidence checks are enforced.
- OpenAI Responses API request uses strict Structured Outputs and `store: false`.
- The Worker itself does not store essays or prompts and does not log learner drafts or secrets.
- Turnstile may send its challenge token and connection IP to Cloudflare for verification.

### Deployment is not live

The Worker has not been deployed to a Cloudflare account in this work session. There are no real API credentials, billing configuration, allowed production origin, Turnstile keys or live endpoint in the ZIP. Configure these only in the account owner's dashboard/secret store. Never place an API key in HTML, JavaScript, GitHub Pages config, or a public `.env` file.

The provider's API data-control policy distinguishes application-state storage from abuse-monitoring retention. `store: false` disables Responses API application-state storage for this request path; it does not promise zero retention of all data. OpenAI's current documentation says API abuse-monitoring logs are generally retained for up to 30 days, subject to account eligibility and exceptions. Review the provider account's data controls before enabling real learner submissions.

### Costs and responsible use

Live use sends the essay to the configured model provider and may incur API charges. A project owner who controls the billing account must decide whether to enable it and monitor usage. Learners should avoid putting names, addresses, contact details, school identifiers or other sensitive personal information in practice essays.

### Known limitations

- The sample set is too small and does not include per-criterion examiner labels; this is not a statistically validated scoring model.
- The Worker validates that an evidence quote occurs in the draft; quote presence does not prove that the model's interpretation is correct.
- The learner-provided Task 1 visual brief is not the original chart; the AI cannot independently verify the image data from the brief alone.
- Confidence/uncertainty index is heuristic, not a calibrated probability.
- No real provider round-trip, live Turnstile verification, Cloudflare deployment or paid API request was performed in this release QA.
- GitHub Actions configuration is present, but no remote hosted Actions run is claimed here.
