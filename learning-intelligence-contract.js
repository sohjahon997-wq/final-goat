/* IELTS Boost Stage118 — performance-first learning and evidence-grounded Smart Fix contracts.
 * Pure client-side policy/validation only: no AI calls, telemetry uploads or automatic scoring.
 */
(function (global) {
  'use strict';

  const VERSION = '118.0.0-learning-intelligence-contract';
  const POLICY = Object.freeze({
    minNewWordsPerDay: 5,
    defaultNewWordsPerDay: 8,
    standardNewWordsPerDay: 15,
    maxNewWordsPerDay: 20,
    stableSessionsForHighLoad: 3,
    dueBacklogCautionThreshold: 20,
    dueBacklogHighThreshold: 35,
    recentWindowSessions: 3
  });
  const CRITERIA = Object.freeze(['task_response_or_achievement', 'coherence_and_cohesion', 'lexical_resource', 'grammatical_range_and_accuracy']);
  const TASKS = new Set(['task1', 'task2']);

  function isFiniteNumber(value) { return typeof value === 'number' && Number.isFinite(value); }
  function clamp(value, min, max) { return Math.min(max, Math.max(min, value)); }
  function normaliseSignals(raw) {
    const source = raw && typeof raw === 'object' ? raw : {};
    const accuracy = isFiniteNumber(source.recentVocabularyAccuracy) ? clamp(source.recentVocabularyAccuracy, 0, 1) : null;
    const dueBacklog = Number.isInteger(source.dueBacklog) && source.dueBacklog >= 0 ? source.dueBacklog : null;
    const stableSessions = Number.isInteger(source.stableHighAccuracySessions) && source.stableHighAccuracySessions >= 0 ? source.stableHighAccuracySessions : 0;
    const recentCompletion = isFiniteNumber(source.recentCompletionRate) ? clamp(source.recentCompletionRate, 0, 1) : null;
    const perceivedLoad = ['low', 'moderate', 'high'].includes(source.perceivedStudyLoad) ? source.perceivedStudyLoad : 'unknown';
    const explicitOptIn = source.allowHigherDailyLoad === true;
    return { accuracy, dueBacklog, stableSessions, recentCompletion, perceivedLoad, explicitOptIn };
  }

  function deriveDailyNewWordLimit(rawSignals) {
    const s = normaliseSignals(rawSignals);
    let limit = POLICY.defaultNewWordsPerDay;
    const reasons = [];
    if (s.accuracy === null) reasons.push('insufficient-performance-history');
    if (s.perceivedLoad === 'high') { limit = POLICY.minNewWordsPerDay; reasons.push('learner-reported-high-load'); }
    else if (s.dueBacklog !== null && s.dueBacklog >= POLICY.dueBacklogHighThreshold) { limit = POLICY.minNewWordsPerDay; reasons.push('large-overdue-review-backlog'); }
    else if (s.accuracy !== null && s.accuracy < 0.6) { limit = 5; reasons.push('recent-recall-below-60-percent'); }
    else if (s.dueBacklog !== null && s.dueBacklog >= POLICY.dueBacklogCautionThreshold) { limit = 6; reasons.push('review-backlog-needs-priority'); }
    else if (s.accuracy !== null && s.accuracy < 0.75) { limit = 8; reasons.push('recent-recall-60-to-74-percent'); }
    else if (s.accuracy !== null && s.accuracy < 0.9) { limit = 12; reasons.push('recent-recall-75-to-89-percent'); }
    else if (s.accuracy !== null && s.accuracy >= 0.9) { limit = POLICY.standardNewWordsPerDay; reasons.push('recent-recall-at-least-90-percent'); }
    if (s.recentCompletion !== null && s.recentCompletion < 0.5) {
      limit = Math.min(limit, 6);
      reasons.push('recent-plan-completion-below-50-percent');
    }
    const qualifiesForExtra = s.explicitOptIn && s.accuracy !== null && s.accuracy >= 0.9 &&
      s.stableSessions >= POLICY.stableSessionsForHighLoad &&
      (s.dueBacklog === null || s.dueBacklog < 10) &&
      (s.recentCompletion === null || s.recentCompletion >= 0.85) && s.perceivedLoad === 'low';
    if (qualifiesForExtra) { limit = POLICY.maxNewWordsPerDay; reasons.push('learner-opted-in-after-stable-high-performance'); }
    limit = clamp(Math.round(limit), POLICY.minNewWordsPerDay, POLICY.maxNewWordsPerDay);
    return Object.freeze({
      newWordsLimit: limit,
      maxAllowed: POLICY.maxNewWordsPerDay,
      dueReviewsCapped: false,
      dueReviewsPolicy: 'preserve-fsrs-due-cards-and-prioritise-over-new-cards',
      reasons: Object.freeze(reasons),
      performanceEvidence: Object.freeze({ recentVocabularyAccuracy: s.accuracy, dueBacklog: s.dueBacklog, stableHighAccuracySessions: s.stableSessions, recentCompletionRate: s.recentCompletion, perceivedStudyLoad: s.perceivedLoad }),
      policyVersion: VERSION
    });
  }

  function validateSmartFixRequest(request) {
    const errors = [];
    if (!request || typeof request !== 'object') return Object.freeze({ valid: false, errors: Object.freeze(['request-must-be-object']) });
    if (!TASKS.has(request.taskType)) errors.push('taskType-must-be-task1-or-task2');
    if (typeof request.prompt !== 'string' || !request.prompt.trim()) errors.push('original-task-prompt-required');
    if (typeof request.draft !== 'string' || request.draft.trim().length < 20) errors.push('learner-draft-must-contain-at-least-20-characters');
    if (request.rubricVersion !== 'IELTS-Writing-May-2023') errors.push('supported-writing-rubric-version-required');
    if (request.locale && request.locale !== 'en') errors.push('learner-writing-language-must-be-English');
    if (request.allowedSourceRefs !== undefined && (!Array.isArray(request.allowedSourceRefs) || request.allowedSourceRefs.some(x => typeof x !== 'string' || !x.trim()))) errors.push('allowedSourceRefs-must-be-string-array');
    return Object.freeze({ valid: errors.length === 0, errors: Object.freeze(errors) });
  }

  function validateSmartFixResult(result, request) {
    const errors = [];
    const requestCheck = validateSmartFixRequest(request);
    if (!requestCheck.valid) errors.push('request-contract-invalid');
    if (!result || typeof result !== 'object') return Object.freeze({ valid: false, errors: Object.freeze(errors.concat('result-must-be-object')) });
    if (result.schemaVersion !== 1 || result.contractVersion !== VERSION) errors.push('unsupported-result-contract-version');
    if (result.taskType !== request.taskType) errors.push('task-type-mismatch');
    if (!['complete', 'insufficient-evidence', 'needs-human-review'].includes(result.status)) errors.push('invalid-assessment-status');
    if (!Array.isArray(result.criterionFeedback)) errors.push('criterion-feedback-array-required');
    else {
      const seen = new Set();
      for (const row of result.criterionFeedback) {
        if (!row || !CRITERIA.includes(row.criterion) || seen.has(row.criterion)) errors.push('invalid-or-duplicate-criterion-feedback');
        else seen.add(row.criterion);
        if (!row || typeof row.explanation !== 'string' || !row.explanation.trim()) errors.push('criterion-explanation-required');
        if (!row || typeof row.nextStep !== 'string' || !row.nextStep.trim()) errors.push('criterion-next-step-required');
      }
      if (seen.size !== 4) errors.push('all-four-ielts-writing-criteria-required');
    }
    if (!Array.isArray(result.issues) || result.issues.length > 12) errors.push('issue-list-must-contain-at-most-12-items');
    else {
      const allowedRefs = new Set(Array.isArray(request.allowedSourceRefs) ? request.allowedSourceRefs : []);
      for (const issue of result.issues) {
        if (!issue || typeof issue !== 'object') { errors.push('issue-must-be-object'); continue; }
        const start = issue.start;
        const end = issue.end;
        if (!Number.isInteger(start) || !Number.isInteger(end) || start < 0 || end <= start || end > request.draft.length) errors.push('issue-span-out-of-range');
        else if (issue.originalText !== request.draft.slice(start, end)) errors.push('issue-span-does-not-match-original-draft');
        if (!CRITERIA.includes(issue.criterion)) errors.push('issue-criterion-invalid');
        for (const field of ['diagnosis', 'suggestedRevision', 'rationale', 'transferTask']) if (typeof issue[field] !== 'string' || !issue[field].trim()) errors.push('issue-' + field + '-required');
        if (typeof issue.confidence !== 'number' || issue.confidence < 0 || issue.confidence > 1) errors.push('issue-confidence-must-be-zero-to-one');
        if (issue.sourceRef !== undefined && !allowedRefs.has(issue.sourceRef)) errors.push('issue-source-reference-not-in-request-allowlist');
        if (issue.meaningPreserved !== true) errors.push('issue-must-confirm-meaning-preservation');
      }
    }
    if (!result.limitations || result.limitations.officialIeltsScore !== false || result.limitations.humanReviewRecommended !== true) errors.push('score-and-human-review-limitations-required');
    if (!Array.isArray(result.sourceBasis)) errors.push('source-basis-array-required');
    else {
      const allowedRefs = new Set(Array.isArray(request.allowedSourceRefs) ? request.allowedSourceRefs : []);
      for (const source of result.sourceBasis) if (!source || typeof source.ref !== 'string' || !allowedRefs.has(source.ref) || typeof source.use !== 'string' || !source.use.trim()) errors.push('source-basis-must-reference-allowed-material-only');
    }
    return Object.freeze({ valid: errors.length === 0, errors: Object.freeze(errors) });
  }

  function init() {
    return Object.freeze({ ready: true, version: VERSION, minNewWordsPerDay: POLICY.minNewWordsPerDay, defaultNewWordsPerDay: POLICY.defaultNewWordsPerDay, standardNewWordsPerDay: POLICY.standardNewWordsPerDay, maxNewWordsPerDay: POLICY.maxNewWordsPerDay, criteriaCount: CRITERIA.length, smartFixRequiresExactEvidence: true, makesAiCalls: false, writesLearnerState: false });
  }

  global.IELTSBoostLearningIntelligenceContract = Object.freeze({
    version: VERSION,
    init,
    policy: POLICY,
    criteria: CRITERIA,
    deriveDailyNewWordLimit,
    validateSmartFixRequest,
    validateSmartFixResult
  });
})(window);
