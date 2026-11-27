# Stage 106 — Cloudflare Worker deployment (UZ)

## Nima tayyor va nima hali tashqi sozlash talab qiladi

Stage 106 frontend, Cloudflare Worker source, strict JSON Schema, rubric map, local result validation, uncertainty logic, benchmark references and human-vs-AI comparison code are included in this package.

**Live API is not active in the ZIP yet.** `data/stage106-ai-writing-scoring.json` intentionally has empty `endpoint_url` and `turnstile_site_key`. A Cloudflare account, Turnstile site/secret pair and provider API secret are not included. No API key, token or private learner data belongs in this repository.

## Architecture

`Browser (explicit consent + Turnstile)` → `Cloudflare Worker` → `OpenAI Responses API (Structured Outputs)` → `Worker validates exact evidence + computes task mean + uncertainty` → `Browser validates again` → `Stage 87 local history`.

The Worker does not write essays, prompts, IP addresses, challenge tokens, provider replies or API keys to a database or log. The provider call sends `store:false`. This does **not** guarantee zero provider retention: the provider's abuse-monitoring/data-control policies may still apply. The learner is told this before giving consent.

## Before deploying

1. Create a Cloudflare Worker and a Turnstile widget for the exact GitHub Pages hostname. Use a hostname matching the Pages site (not the Worker's `workers.dev` hostname).
2. In `serverless/cloudflare-worker/wrangler.toml`, replace `YOUR_GITHUB_USERNAME.github.io` in both `ALLOWED_ORIGINS` and `TURNSTILE_HOSTNAMES` with the exact production origin/hostname. If a custom domain is used, add that exact origin/hostname too.
3. Keep `OPENAI_MODEL` server-side in `[vars]`. Default: `gpt-6.2-astra`; change only to a model available to the provider account and supporting Responses API Structured Outputs.
4. Install Wrangler v4.36.0 or later for the rate-limit binding configuration.

## Deploy Worker

Run from `serverless/cloudflare-worker/`:

```bash
npx wrangler deploy
```

Add secrets interactively; do not place secret values in `wrangler.toml`, GitHub repository files, HTML, JavaScript, or the ZIP:

```bash
npx wrangler secret put OPENAI_API_KEY
npx wrangler secret put TURNSTILE_SECRET
```

`OPENAI_API_KEY` and `TURNSTILE_SECRET` are Cloudflare Worker Secrets. The browser never receives either value. Never paste them into this chat, a commit, or a public issue.

The Worker has an approximate Cloudflare Rate Limiting binding configured for 5 assessment requests per 60 seconds per connecting IP. Cloudflare documents that this is location-local and approximate, not a strict global cap. Turnstile verification is required for every assessment request.

## Connect GitHub Pages frontend

After deployment, copy the Worker HTTPS base URL (without `/api/assess`) into:

`data/stage106-ai-writing-scoring.json` → `serverless.endpoint_url`

Copy only the **public** Turnstile site key into:

`data/stage106-ai-writing-scoring.json` → `serverless.turnstile_site_key`

The Turnstile secret is never added to this JSON. Commit and deploy the updated static frontend. The Worker will reject requests from any Origin not listed in `ALLOWED_ORIGINS` and any Turnstile response whose hostname is not in `TURNSTILE_HOSTNAMES`.

## Local development

For local Worker development, copy `.dev.vars.example` to `.dev.vars`, replace placeholders locally, and keep `.dev.vars` untracked. Use a local Turnstile testing key from Cloudflare's official Turnstile test configuration only for local test runs; do not use test keys in production.

## API contract

- `GET /api/health`: reports setup readiness only; never returns secret values.
- `POST /api/assess`: requires JSON, exact configured Origin, explicit `consent:true`, valid Turnstile token, allowed task and input lengths.
- Limits: body 42 KB; draft 18,000 characters; task prompt 3,500; Task 1 visual brief 5,000; 45-second provider timeout.
- Response schema is task-specific and requires exactly four criterion objects.
- Each criterion band is an estimate in 0.5 increments from 0 to 9; a short exact quote from the submitted draft, criterion-specific reason and next action are mandatory.
- The Worker verifies each quote against the submitted draft and calculates the four-criterion mean itself. AI-provided overall scores are not accepted.
- Stage 105 warnings raise uncertainty and request human checking; they never trigger mechanical band deductions.
- The four uploaded sample anchors are whole-task labels only (Task 1: 4 and 6; Task 2: 5.5 and 7.5). They are not criterion-level labels and do not justify a claim of statistical calibration.
- Human-vs-AI comparison is stored in the device's existing local state. It does not retrain the model or automatically change AI scores.

## Privacy and data handling

- No automatic network request occurs when the Writing panel opens.
- A learner must tick a separate consent checkbox and click the AI scoring button.
- The app warns not to submit names, contact details, addresses, logins or other identifying information.
- The Worker makes a stateless `store:false` Responses API request and does not persist the complete essay or task prompt.
- Stage 87's existing local review history stores criterion evidence snippets, bands, explanations, task/draft fingerprints and calibration metadata, not a second full essay/prompt copy. The learner's full Writing draft remains in the existing Stage 86 local writing store.
- Provider abuse-monitoring retention may still apply. Check the provider account's data-control options and current terms before enabling this for other learners.
- Human comparison data stays in local app state and is not sent to the model.

## Operational caution

The recommended `gpt-6.2-astra` API model may incur provider usage charges. This repository does not include an API subscription, paid account, key, or deployment. An authorized project maintainer should set usage limits and verify cost controls before enabling a public endpoint.
