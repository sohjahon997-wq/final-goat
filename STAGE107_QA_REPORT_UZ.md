# IELTS Boost — Stage 107 QA Report (Uzbek)

## Yakuniy natija

**Stage 107 local implementation, UI integration, unit/static/browser acceptance va to‘liq regression PASS.** Stage 106 ham repository/source va deployment-handoff darajasida yopildi; live Cloudflare/OpenAI deployment hali loyiha egasi tomonidan bajarilishi kerak.

## Stage 106 — yakunlash holati

| Sinov | Natija |
|---|---:|
| Worker security/schema/evidence unit | 23/23 PASS |
| Browser client/privacy contract | 12/12 PASS |
| Static QA | 40/40 PASS |
| Chromium UI acceptance (mock Worker/Turnstile) | 19/19 PASS |
| Deployment handoff/security static | 7/7 PASS |

Stage 106 source, strict schema, consent/Turnstile flow, no-client-secret boundary, server-side quote validation, task mean calculation, uncertainty and local human-vs-AI comparison are included. **Live Worker deploy, live provider request and billing test are not performed.** Endpoint URL and public Turnstile key remain intentionally empty; the UI keeps the action disabled until an authorized project owner deploys/configures and runs `scripts/check_stage106_live.mjs`. No secret or paid credentials are included in this package.

Sample Writing Responses provide whole-task anchors only (Task 1: 4 and 6; Task 2: 5.5 and 7.5); no per-criterion examiner labels exist in that file. Statistical criterion-level calibration is therefore not claimed. The AI is not an official IELTS examiner.

## Stage 107 — Writing Revision & Lexical Intelligence

| Sinov | Natija |
|---|---:|
| Unit tests | 26/26 PASS |
| Static QA | 28/28 PASS |
| Chromium browser acceptance | 15/15 PASS |
| **Stage 107 focus total** | **69/69 PASS** |

### Delivered

- Weakest/most urgent paragraph is surfaced as a local 0–100 heuristic priority, not a band score.
- Prompt echo, repeated content words, paragraph development signals and limited grammar-pattern advisories.
- Context-aware paraphrase options explain nuance; no automatic synonym replacement is applied.
- Exact ACL evidence is separated from merely separated/nearby components; the matcher is indexed for larger personal imports.
- AWL CSV/TXT/JSON import, duplicate/range checks, word-family forms, sublist metadata, local provenance/hash and local-only persistence. Structure validation is not canonical-source authentication; 570 count alone cannot prove the imported content is the exact Academic Word List.
- Learner revision coaching, before/after history, Task/Day isolation, 200-record cap and selected-paragraph apply through Stage86 draft saving with stale-draft conflict protection.
- Stage87/Stage105/Stage106 integration; no essay or AWL import POST.

### Known limits

- Paragraph priority is triage, not IELTS scoring.
- Grammar patterns are advisory and can miss errors or flag valid constructions.
- ACL/AWL matches do not prove a collocation or lexical choice is appropriate in context.
- The 50-item contextual paraphrase bank is a guide; no synonym is silently swapped.
- Full ACL/AWL source lists are not redistributed in the public ZIP; learners use their own authorized copy for local import. The AWL PDF is not directly ingested; learner prepares a CSV/TXT/JSON file.

## To‘liq regressiya va production checks

| CI batch | Command groups | Natija |
|---|---:|---:|
| 1–22 | 22 | 22/22 PASS |
| 23–43 | 21 | 21/21 PASS |
| 44–64 | 21 | 21/21 PASS |
| 65–70 | 6 | 6/6 PASS |
| 71–74 | 4 | 4/4 PASS |
| 75–78 | 4 | 4/4 PASS |
| **Jami** | **78** | **78/78 PASS** |

| Qo‘shimcha tekshiruv | Natija |
|---|---:|
| Final GOAT production preflight | 43/43 PASS |
| Release check | 9/9 PASS |
| Service Worker/offline simulation | 14/14 PASS |
| Local HTTP smoke | 170/170 PASS |
| Stage104 FSRS migration | 12/12 + 26/26 + 11/11 PASS |
| Stage105 Writing Guardrails | 17/17 + 23/23 + 12/12 PASS |
| Stage106 backend/client/static/browser | 23/23 + 12/12 + 40/40 + 19/19 PASS |
| Stage107 unit/static/browser | 26/26 + 28/28 + 15/15 PASS |

Combined report: `docs/FINAL_GOAT_CI_REPORT.json`. The 78 command groups are executed in six adjacent batches; none are omitted. Mock Worker/Turnstile tests prove local flow/security contracts, not a live AI provider result.

## Protected data integrity

- `data/app-data.json` SHA-256: `22377d879f5d087a96a11f8f4e6723b7d416a4dc3d08cbffa56e705ab179d44d` — unchanged from protected Stage104/105 baseline.
- `data/vocabulary-index.json` SHA-256: `93ede67d828ea7922e45365fd8f5821eea2356053ba7c998a478d88089497051` — preserved.
- 84-day curriculum and the 12 protected Reading article daily-word fields retain original data.
- Public ZIP excludes publisher PDFs/RAR audio, `.env`, `.dev.vars`, private learner progress and provider secrets. `.dev.vars.example` contains placeholders only.

## Tashqi deployment / acceptance boundaries

1. Stage106 Worker deploy, origin allowlist, Turnstile and OpenAI secrets require the authorized project owner's Cloudflare/provider accounts. Do not send API keys through chat or put them in the repository.
2. Node 24.22.3 / `ts-fsrs@6.0.1` conformance is configured in GitHub Actions, but this local environment runs Node 22.16.0 and had no npm registry connection. Remote GitHub Actions have not been triggered from this session.
3. Physical Android-device and public GitHub Pages live acceptance remain Stage111 tasks.
4. `store:false` is not a zero-retention guarantee; provider abuse-monitoring/data controls may still apply.

## Artifact inventory

- `assets/js/stages/stage107-writing-revision.js` and `assets/css/stage107-writing-revision.css`
- `docs/STAGE107_RELEASE_NOTES_UZ.md`
- `docs/STAGE107_AWL_IMPORT_GUIDE_UZ.md`
- `docs/STAGE107_UNIT_QA.json`, `STAGE107_STATIC_QA.json`, `STAGE107_BROWSER_QA.json`
- `docs/STAGE106_FINAL_HANDOFF_UZ.md` and `docs/STAGE106_CLOUDFLARE_DEPLOYMENT_UZ.md`
- `docs/FINAL_GOAT_CI_REPORT.json` (78/78 merged result)

**Verdict:** Stage 106 source/handoff is complete, live deployment pending owner configuration. Stage107 local implementation and acceptance are complete. Stage111 real device / production release acceptance is still outstanding.
