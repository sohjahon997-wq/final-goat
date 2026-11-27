# IELTS Boost — Stage 106 QA Report (Uzbek)

## Yakuniy natija

**Stage 106 lokal implementatsiyasi va regression tekshiruvlari PASS.** Live Cloudflare/OpenAI deployment acceptance bajarilmagan va bu hisobotda PASS deb ko'rsatilmaydi.

## Stage 106 fokus testlari

| Test to'plami | PASS | FAIL |
|---|---:|---:|
| Cloudflare Worker security/schema/evidence/calibration unit | 23 | 0 |
| Browser client contract/privacy unit | 12 | 0 |
| Static QA | 40 | 0 |
| Chromium UI acceptance (mock Worker + mock Turnstile) | 19 | 0 |
| **Jami** | **94** | **0** |

### Stage 106 Worker tests — 23/23

Origin allowlist va CORS, preflight, unknown route, rate-limit fails-closed, secret missing fails-closed, malformed JSON, wrong content type, explicit consent, Turnstile absence/hostname mismatch/failure, request size, Task 1/Task 2 schema, invented evidence quote rejection, half-band validation, unsupported model fields, server-side word count, criterion explanation completeness, provider failure generic response, and heuristic uncertainty behaviour.

### Client/browser — 31/31 unit+Chromium

Task 1/Task 2 criterion names, May 2023 rubric paraphrase map, whole-task benchmark disclosure, consent, disabled unconfigured UI, no network request on render, no provider key in client, Turnstile gate, one consented request, no credentials/referrer caching, saved review metadata, local human comparison, no AI retraining, mobile 375px viewport, and no uncaught runtime errors.

## Old release regression

| CI batch | Commands | Result |
|---|---:|---:|
| 1–22 | 22 | 22/22 PASS |
| 23–43 | 21 | 21/21 PASS |
| 44–64 | 21 | 21/21 PASS |
| 65–70 | 6 | 6/6 PASS |
| 71–74 | 4 | 4/4 PASS |
| 75–78 | 4 | 4/4 PASS |
| **Total** | **78** | **78/78 PASS** |

The final merge report is `docs/FINAL_GOAT_CI_REPORT.json`. Stage107 Unit/Static/Browser acceptance (26/26, 28/28 and 15/15) and Stage106 deployment-handoff static QA (7/7) are included in groups 75–78. Historical tests that asserted an obsolete active release/cache title were updated to Stage107 identity; underlying historical module versions and functionality remained pinned.

## Production checks

| Check | Result |
|---|---:|
| Final GOAT production preflight | 43/43 PASS |
| Final GOAT release check | 9/9 PASS |
| Local HTTP smoke | 170/170 PASS |
| Service Worker simulation | 14/14 PASS |
| JavaScript syntax checks | PASS |
| Stage 104 FSRS migration regression | 12/12 + 26/26 + 11/11 PASS |
| Stage 105 guardrail regression | 17/17 + 23/23 + 12/12 PASS |

## Protected data integrity

`data/app-data.json` SHA-256:

`22377d879f5d087a96a11f8f4e6723b7d416a4dc3d08cbffa56e705ab179d44d`

This matches the Stage 104/105 protected baseline. The 84-day curriculum, canonical vocabulary records and 12 Reading article daily-word records remain byte-identical.

Public ZIP QA verifies that publisher PDFs and RAR audio archives are not bundled, and that no `.dev.vars`, `.env` or live provider keys are included.

## Tashqi manbalarga moslik

- Strict Structured Outputs gives schema adherence for completed non-refusal outputs; application-level checks remain necessary for business rules, incomplete responses, refusals and API errors. See the OpenAI Structured Outputs guide: https://developers.openai.com/api/docs/guides/structured-outputs .
- GPT-6.2 Astra (`gpt-6.2-astra`) is currently listed in the OpenAI API model catalogue and supports Responses API and Structured Outputs: https://developers.openai.com/api/docs/models/gpt-6.2-astra . The configured model is changeable server-side and was not tested against a live provider endpoint here.
- Cloudflare Worker secrets can be provisioned with `wrangler secret put`; their values are not exposed as ordinary source/config text: https://developers.cloudflare.com/workers/configuration/secrets/ .
- OpenAI API data controls state that Responses API `store:false` avoids normal application-state storage for this request path, but abuse-monitoring logs may be retained up to 30 days under the default policy. `store:false` is not a zero-retention guarantee: https://developers.openai.com/api/docs/guides/your-data .

## Cheklovlar — ochiq ko'rsatilgan

1. **Live API ishlamaydi, chunki hali deploy qilinmagan.** `endpoint_url` va public Turnstile site key ataylab bo'sh. Worker secrets va allowed production Origin ham berilmagan. Interfeys shu sababli AI amalini o'chirib qo'yadi.
2. Testlarda Worker va Turnstile mock qilingan. Ular xavfsizlik shartlari va browser oqimini tekshiradi, ammo real model bahosining aniqligini isbotlamaydi.
3. Yuklangan 4 ta sample faqat umumiy Task bandlarini beradi: Task 1 — 4 va 6; Task 2 — 5.5 va 7.5. Criterion-level gold label yo'q; demak, statistik calibration da'vo qilinmaydi.
4. Har bir criterion uchun quote draft ichida borligi tekshiriladi. Lekin bu quote talqini to'g'riligini kafolatlamaydi.
5. Confidence/uncertainty — heuristic index, ehtimollik emas.
6. Task 1 chart/diagram ma'lumoti learner kiritgan visual brief asosida beriladi; original rasmni AI mustaqil tekshirmaydi.
7. GitHub Actions workflow Node 24.22.3 va ts-fsrs v6 conformance testini belgilaydi, ammo bu ish sessiyasida remote GitHub Actions run bajarilmadi; lokal muhit Node 22.16.0 edi.
8. OpenAI API real so'rovi yoki billing test qilinmadi. Live foydalanish tanlangan model va token sarfiga qarab xarajat keltirishi mumkin. Uni faqat billing va ma'lumotlar siyosatini boshqaradigan loyiha egasi yoqishi kerak.
9. Turnstile tekshiruvida token va mavjud bo'lsa connecting IP Cloudflare'ga yuborilishi mumkin. Learner essays should not contain sensitive personal information.

## Artifact inventory

- `STAGE106_RELEASE_NOTES_UZ.md`
- `docs/STAGE106_ARCHITECTURE_UZ.md`
- `docs/STAGE106_SOURCE_ALIGNMENT_UZ.md`
- `docs/STAGE106_CLOUDFLARE_DEPLOYMENT_UZ.md`
- `docs/STAGE106_WORKER_QA.json`
- `docs/STAGE106_CLIENT_QA.json`
- `docs/STAGE106_STATIC_QA.json`
- `docs/STAGE106_BROWSER_QA.json`
- `docs/FINAL_GOAT_CI_REPORT.json`

**Verdict:** Stage 106 code + local automated QA and owner handoff are complete as an unconfigured serverless release candidate. Not production-live until the authorized project owner deploys and configures the Worker, billing, Turnstile and allowed origin, then runs live acceptance.
