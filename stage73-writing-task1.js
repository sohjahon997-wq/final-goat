/* IELTS Boost Stage 73 · Academic Writing Task 1 Ultimate Masterclass */
(function (global) {
  'use strict';
  const VERSION = '73.0.0-writing-task1-ultimate';
  const DATA_URL = './data/stage73-task1-ultimate.json';
  let data = null;
  let initPromise = null;

  function validate(payload) {
    if (!payload || payload.release !== VERSION) throw new Error('Stage 73 release/data version mismatch.');
    const sources = payload.publisher_sources;
    if (!Array.isArray(sources) || sources.length !== 14) throw new Error('Stage 73 must contain 14 publisher source locators.');
    const ids = new Set();
    for (const source of sources) {
      if (!source.id || ids.has(source.id)) throw new Error('Stage 73 source IDs must be unique.');
      ids.add(source.id);
      if (!Number.isInteger(source.pdf_page) || source.pdf_page < 1 || !Number.isInteger(source.printed_page) || source.printed_page < 1) throw new Error(`Invalid PDF locator: ${source.id}`);
      if (!source.expected_file_name || source.verification?.status !== 'visually_verified') throw new Error(`Unverified publisher source must not be marked verified: ${source.id}`);
      if (source.prompt_text_included || source.chart_image_included || source.answer_key_included) throw new Error(`Publisher content must not be bundled: ${source.id}`);
    }
    if (payload.day_map?.days?.length !== 84) throw new Error('Stage 73 day map must contain 84 days.');
    if (payload.weekly_rotation?.length !== 12) throw new Error('Stage 73 week rotation must contain 12 weeks.');
    const totalMinutes = payload.daily_workflow?.reduce((sum, row) => sum + Number(row.minutes || 0), 0);
    if (totalMinutes !== 70 || payload.daily_lesson_minutes !== 70) throw new Error('Stage 73 learning flow must total 70 minutes.');
    if (payload.quality_gate?.target !== 9 || payload.quality_gate?.out_of !== 10) throw new Error('Stage 73 9/10 quality gate missing.');
    const monday = payload.day_map.days.filter(x => x.weekday === 'Dushanba' && x.use_type === 'first_attempt');
    const wednesday = payload.day_map.days.filter(x => x.weekday === 'Chorshanba' && x.use_type === 'first_attempt');
    if (monday.length !== 6 || wednesday.length !== 6) throw new Error('Stage 73 must schedule six first-attempt Mondays and Wednesdays.');
    if (payload.day_map.days.filter(x => x.use_type === 'learner_supplied_unseen').length < 8) throw new Error('Unseen mode must use learner-supplied prompts, not invented tasks.');
    return { sources: sources.length, days: payload.day_map.days.length, weeks: payload.weekly_rotation.length, workflowMinutes: totalMinutes,
      verifiedSources: sources.filter(x => x.verification?.status === 'visually_verified').length,
      coreFirstAttempts: monday.length + wednesday.length,
      sourceTypes: [...new Set(sources.map(x => x.visual_type))].length };
  }

  async function init() {
    if (initPromise) return initPromise;
    initPromise = (async () => {
      const response = await fetch(DATA_URL, { cache: 'no-cache', credentials: 'same-origin' });
      if (!response.ok) throw new Error(`Stage 73 data: HTTP ${response.status}`);
      const payload = await response.json();
      const summary = validate(payload);
      data = payload;
      return Object.freeze({ version: VERSION, ready: true, ...summary });
    })();
    try { return await initPromise; } catch (error) { initPromise = null; throw error; }
  }

  function getData() { return data ? JSON.parse(JSON.stringify(data)) : null; }
  function getDay(day) {
    if (!data) return null;
    const n = Number(day);
    const record = data.day_map.days.find(x => Number(x.day) === n);
    return record ? JSON.parse(JSON.stringify(record)) : null;
  }
  function getSource(id) {
    if (!data) return null;
    const source = data.publisher_sources.find(x => x.id === id);
    return source ? JSON.parse(JSON.stringify(source)) : null;
  }
  function qualityGate(checks) {
    const unique = [...new Set((Array.isArray(checks) ? checks : []).map(Number).filter(x => Number.isInteger(x) && x >= 0 && x < 10))];
    return Object.freeze({ checked: unique.length, required: 9, passed: unique.length >= 9, outOf: 10, meaning: 'Internal task-readiness checklist; not IELTS band.' });
  }

  global.IELTSBoostStage73Task1 = Object.freeze({ version: VERSION, init, getData, getDay, getSource, validate, qualityGate });
})(window);
