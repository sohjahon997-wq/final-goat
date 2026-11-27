/* IELTS Boost · Stage 74 · Academic Writing Task 2 Ultimate Masterclass */
(function (global) {
  'use strict';
  const VERSION = '74.0.0-writing-task2-ultimate';
  const DATA_URL = './data/stage74-task2-ultimate.json';
  let data = null;
  let initPromise = null;

  function validate(payload) {
    if (!payload || payload.release !== VERSION) throw new Error('Stage 74 release/data version mismatch.');
    const sources = payload.publisher_sources;
    if (!Array.isArray(sources) || sources.length !== 14) throw new Error('Stage 74 requires 14 source locators.');
    const ids = new Set();
    for (const s of sources) {
      if (!s.id || ids.has(s.id)) throw new Error('Stage 74 source IDs must be unique.');
      ids.add(s.id);
      if (!Number.isInteger(s.pdf_page) || s.pdf_page < 1 || !Number.isInteger(s.printed_page) || s.printed_page < 1) throw new Error(`Invalid Task 2 PDF locator: ${s.id}`);
      if (!s.expected_file_name || !s.source_file || !s.source) throw new Error(`Missing source/file identity: ${s.id}`);
      if (s.prompt_text_included || s.prompt_image_included || s.answer_key_included) throw new Error(`Copyright-protected source payload included: ${s.id}`);
      const verified = ['visually_verified', 'prior_verified_registry'].includes(s.verification?.status);
      if (!verified) throw new Error(`Unverified publisher source cannot enter the verified source bank: ${s.id}`);
    }
    const days = payload.day_map?.days;
    if (!Array.isArray(days) || days.length !== 84) throw new Error('Stage 74 must contain an 84-day map.');
    if (days.filter(d => d.task2_scheduled).length !== 60) throw new Error('Stage 74 must preserve 60 Task 2 scheduled days.');
    if (payload.weekly_rotation?.length !== 12) throw new Error('Stage 74 must contain 12 weekly rotations.');
    const fridayFirst = days.filter(d => d.use_type === 'timed_unseen_full_essay');
    if (fridayFirst.length !== 10 || fridayFirst.some(d => !ids.has(d.source_id))) throw new Error('Stage 74 requires 10 Friday publisher first-attempt opportunities.');
    if (days.filter(d => d.use_type === 'learner_supplied_unseen_full_essay').length !== 2) throw new Error('Weeks 11–12 must use learner-supplied unseen prompts, not invented prompts.');
    if (payload.daily_lesson_minutes !== 70) throw new Error('Stage 74 learning workflow must match 70 minutes.');
    const workflows = payload.daily_workflows || {};
    for (const day of ['Tuesday','Thursday','Friday','Saturday','Sunday']) {
      const total = (workflows[day] || []).reduce((n, x) => n + Number(Array.isArray(x) ? x[1] : (x.minutes || 0)), 0);
      if (total !== 70) throw new Error(`${day} workflow must total 70 minutes, received ${total}.`);
    }
    if (payload.quality_gate?.target !== 9 || payload.quality_gate?.out_of !== 10) throw new Error('Stage 74 internal 9/10 readiness gate is missing.');
    if (payload.scoring_policy?.ielts_scale !== '0–9 only') throw new Error('IELTS band scale must remain 0–9.');
    if (payload.rights_audit?.prompt_text_included !== false || payload.rights_audit?.prompt_images_included !== false || payload.rights_audit?.candidate_answers_included !== false || payload.rights_audit?.answer_keys_included !== false) throw new Error('Stage 74 rights audit must confirm no publisher text/images/answers are bundled.');
    return {
      sources: sources.length,
      visuallyVerifiedNewSources: sources.filter(s => s.verification?.status === 'visually_verified').length,
      carriedForwardSources: sources.filter(s => s.verification?.status === 'prior_verified_registry').length,
      days: days.length,
      scheduledDays: days.filter(d => d.task2_scheduled).length,
      weeks: payload.weekly_rotation.length,
      workflowMinutes: payload.daily_lesson_minutes,
      fridayFirstAttempts: fridayFirst.length,
      learnerSuppliedUnseen: days.filter(d => d.use_type === 'learner_supplied_unseen_full_essay').length
    };
  }

  async function init() {
    if (initPromise) return initPromise;
    initPromise = (async () => {
      const r = await fetch(DATA_URL, { cache: 'no-cache', credentials: 'same-origin' });
      if (!r.ok) throw new Error(`Stage 74 data: HTTP ${r.status}`);
      const payload = await r.json();
      const summary = validate(payload);
      data = payload;
      return Object.freeze({ version: VERSION, ready: true, ...summary });
    })();
    try { return await initPromise; } catch (e) { initPromise = null; throw e; }
  }
  const clone = x => x == null ? null : JSON.parse(JSON.stringify(x));
  function getData() { return clone(data); }
  function getDay(day) { return data ? clone(data.day_map.days.find(x => Number(x.day) === Number(day))) : null; }
  function getSource(id) { return data ? clone(data.publisher_sources.find(x => x.id === id)) : null; }
  function qualityGate(checks) {
    const unique = [...new Set((Array.isArray(checks) ? checks : []).map(Number).filter(x => Number.isInteger(x) && x >= 0 && x < 10))];
    return Object.freeze({ checked: unique.length, required: 9, passed: unique.length >= 9, outOf: 10, meaning: 'Internal task-completion checklist only; not IELTS band.' });
  }
  function weightedWriting(task1, task2) {
    const a = Number(task1), b = Number(task2);
    if (!Number.isFinite(a) || !Number.isFinite(b) || a < 0 || a > 9 || b < 0 || b > 9) throw new TypeError('Task 1 and Task 2 formative values must be on 0–9 scale.');
    return Number(((a + 2 * b) / 3).toFixed(2));
  }
  global.IELTSBoostStage74Task2 = Object.freeze({ version: VERSION, init, validate, getData, getDay, getSource, qualityGate, weightedWriting });
})(window);
