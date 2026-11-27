# Stage 106 source alignment and benchmark audit

## Uploaded official source material used

1. `ielts-writing-band-descriptors.pdf` — public Writing Band Descriptors, updated May 2023. Task 1 descriptors occupy source pages 3–5; Task 2 descriptors occupy source pages 7–9. The Stage 106 rubric map is a concise paraphrase and does not reproduce the public descriptor text.
2. `ielts-writing-key-assessment-criteria.pdf` — four criterion framework, minimum word counts, connected-text rule, visual-data grounding for Academic Task 1, Task 2 response guidance and Task 2's greater weighting.
3. `ielts-academic-writing-example-responses-to-parts-1-and-2-with-band-scores-and-examiner-comments.pdf` — four sample scripts with whole-task score labels and accompanying examiner commentary.

## Benchmark anchors taken from the sample PDF

| Anchor | Task | Source label | What the examiner commentary highlights |
|---|---|---:|---|
| sample-task1-band6 | Academic Task 1 | 6 | Relevant key features and an overview are present, but description is somewhat mechanical, support is uneven, repetition occurs and language range/control limits a higher result. |
| sample-task1-band4 | Academic Task 1 | 4 | Few key features are adequately covered; detail is limited; organisation/progression is difficult to follow; cohesion is often inaccurate; vocabulary is basic/repetitive and language errors affect meaning. |
| sample-task2-band5-5 | Academic Task 2 | 5.5 | A clear position and relevant ideas are present, but ideas need further development; the response is below 250 words; cohesion is generally serviceable while paragraphing/word choice/accuracy need work. |
| sample-task2-band7-5 | Academic Task 2 | 7.5 | A clear position and developed ideas are present, including consideration of an alternative view; progression is logical; vocabulary is wider and grammatical structures are varied, with some lapses/overuse remaining. |

**Critical label-scope limitation:** each sample provides an overall Task 1 or Task 2 band and an examiner comment. It does not provide four separate numerical examiner labels for Task Achievement/Task Response, Coherence & Cohesion, Lexical Resource and Grammatical Range & Accuracy. Stage 106 therefore uses these four examples as whole-task reference anchors only. It does not invent criterion labels, tune automatic score adjustments from them, or describe itself as statistically calibrated.

## Scoring and uncertainty policy

- The AI estimates each of the four criteria separately. Each criterion uses the same within-task share of 25%.
- The server calculates the arithmetic mean of the four criterion estimates. The client and server ignore any AI-supplied overall score.
- Task 1 contributes one-third and Task 2 two-thirds only when both task estimates exist; one-task scoring is not represented as a complete Writing score.
- Stage 105 findings are advisory. They may increase the uncertainty index and prompt manual review, but they never mechanically subtract band points.
- Each criterion quote must be found in the exact draft after case/whitespace/Unicode normalisation. Quotes that are absent are rejected.
- `uncertainty_index` is an app-computed heuristic from 0 to 100, not a probability, confidence interval or empirically calibrated measure.
- Human-vs-AI comparison reports per-criterion deltas, mean absolute error and maximum absolute error. It does not retrain the model or rewrite earlier scores.
