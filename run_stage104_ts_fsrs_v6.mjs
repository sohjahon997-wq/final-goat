import assert from 'node:assert/strict';
import { DefaultScheduler, Rating } from 'ts-fsrs';

const weights = [0.212,1.2931,2.3065,8.2956,6.4133,0.8334,3.0194,0.001,1.8722,0.1666,0.796,1.4835,0.0614,0.2629,1.6483,0.6014,1.8729,0.5425,0.0912,0.0658,0.1542];
const scheduler = await DefaultScheduler({
  version: 'FSRS-6',
  weights,
  desiredRetention: 0.9,
  enableShortTerm: true,
  learningSteps: ['10m', '6h', '1d', '3d'],
  relearningSteps: ['10m'],
  enableFuzz: false,
  maximumInterval: 365,
});

const modelName = String(scheduler.definition?.model?.name || '');
assert.match(modelName, /fsrs[- ]?6/i, `Expected FSRS-6 model, got: ${modelName || '(missing model name)'}`);
const now = new Date('2026-11-24T12:00:00.000Z');
const fresh = scheduler.newCard({ cardId: 'stage104-ts-fsrs6-conformance', now });
const good = scheduler.review({ card: fresh, grade: Rating.Good, now });
assert.equal(good.card.cardId, 'stage104-ts-fsrs6-conformance');
assert.ok(good.card.stability > 0);
assert.ok(good.card.difficulty >= 1 && good.card.difficulty <= 10);
assert.ok(good.card.dueAt instanceof Date);
assert.ok(good.revlog);
const hard = scheduler.review({ card: good.card, grade: Rating.Hard, now: new Date(now.getTime() + 3 * 86400000) });
assert.ok(hard.card.stability > 0);
assert.ok(hard.revlog);
assert.equal(scheduler.definition.model.name, modelName);
console.log(`ts-fsrs@6.0.1 CI conformance: PASS · model=${modelName} · 21 weights · retention=0.90`);
