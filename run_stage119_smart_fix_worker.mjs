import assert from 'node:assert/strict';
import { validateSmartFixInput, validateSmartFixOutput } from '../serverless/cloudflare-worker/worker.mjs';

const SOURCE = 'IELTS-Writing-Band-Descriptors-May-2023';
const draft = 'The government should do more things to solve this problem. Public transport can reduce traffic in large cities.';
const input = { task: 'task2', prompt: 'Some people think governments should improve public transport. Discuss both views and give your opinion.', draft, consent: true, turnstileToken: 'test-token' };
const criteria = [
  'task_response_or_achievement',
  'coherence_and_cohesion',
  'lexical_resource',
  'grammatical_range_and_accuracy'
];
const output = {
  status: 'complete',
  criterionFeedback: criteria.map(criterion => ({ criterion, explanation: 'The feedback is grounded in the supplied response and prompt.', nextStep: 'Revise one sentence and explain how it answers the prompt.' })),
  issues: [{
    originalText: 'do more things',
    criterion: 'lexical_resource',
    diagnosis: 'This phrase is broad and does not identify the intended government action.',
    suggestedRevision: 'introduce targeted transport policies',
    rationale: 'The revision names a more specific action while retaining the original meaning.',
    transferTask: 'Write another sentence naming one precise policy and its intended effect.',
    confidence: 0.91,
    meaningPreserved: true,
    sourceRef: SOURCE
  }],
  sourceBasis: [{ ref: SOURCE, use: 'Paraphrased public IELTS Writing assessment descriptors used to frame formative feedback.' }]
};

const checks = [];
function check(name, fn) { fn(); checks.push(name); console.log('PASS', name); }
check('Valid learner request requires task, exact prompt, draft, consent and anti-bot token', () => {
  assert.equal(validateSmartFixInput(input), null);
  assert.equal(validateSmartFixInput({ ...input, consent: false }), 'explicit_consent_required');
  assert.equal(validateSmartFixInput({ ...input, task: 'speaking' }), 'invalid_task');
  assert.equal(validateSmartFixInput({ ...input, turnstileToken: '' }), 'challenge_required');
  assert.equal(validateSmartFixInput({ ...input, draft: 'too short' }), 'invalid_draft');
});
check('Valid Smart Fix output returns exact original-draft offsets and no band score', () => {
  const result = validateSmartFixOutput(output, input);
  assert.equal(result.issues[0].start, draft.indexOf('do more things'));
  assert.equal(result.issues[0].end, draft.indexOf('do more things') + 'do more things'.length);
  assert.deepEqual(result.limitations, { officialIeltsScore: false, humanReviewRecommended: true });
  assert.equal('band' in result, false);
});
check('Duplicate or altered evidence quotes are rejected', () => {
  assert.throws(() => validateSmartFixOutput({ ...output, issues: [{ ...output.issues[0], originalText: 'invented phrase' }] }, input), /smart_fix_evidence_not_in_draft/);
  const duplicateDraft = `${draft} Another ${output.issues[0].originalText} appears.`;
  assert.throws(() => validateSmartFixOutput(output, { ...input, draft: duplicateDraft }), /smart_fix_evidence_ambiguous/);
});
check('Unsupported source, criterion, confidence and meaning claims are rejected', () => {
  assert.throws(() => validateSmartFixOutput({ ...output, issues: [{ ...output.issues[0], sourceRef: 'invented-book' }] }, input), /smart_fix_source_not_allowed/);
  assert.throws(() => validateSmartFixOutput({ ...output, issues: [{ ...output.issues[0], confidence: 1.2 }] }, input), /smart_fix_issue_confidence_invalid/);
  assert.throws(() => validateSmartFixOutput({ ...output, issues: [{ ...output.issues[0], meaningPreserved: false }] }, input), /smart_fix_issue_confidence_invalid/);
  assert.throws(() => validateSmartFixOutput({ ...output, criterionFeedback: output.criterionFeedback.slice(1) }, input), /smart_fix_four_criteria_required/);
});
check('Issue count and all four unique criteria are enforced', () => {
  const tooMany = Array.from({ length: 9 }, (_, i) => ({ ...output.issues[0], originalText: i === 0 ? 'do more things' : 'The government', sourceRef: SOURCE }));
  assert.throws(() => validateSmartFixOutput({ ...output, issues: tooMany }, input), /smart_fix_issue_limit_invalid/);
  const duplicateCriteria = output.criterionFeedback.map(row => ({ ...row }));
  duplicateCriteria[3].criterion = duplicateCriteria[0].criterion;
  assert.throws(() => validateSmartFixOutput({ ...output, criterionFeedback: duplicateCriteria }, input), /smart_fix_criterion_feedback_invalid|smart_fix_four_criteria_required/);
});
console.log(`Stage119 Smart Fix Worker tests: ${checks.length}/${checks.length} PASS`);
