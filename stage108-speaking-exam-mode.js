/* IELTS Boost · Stage 108 · Speaking Exam Recording Mode contract and diagnostics.
 * Extends the Stage 99 MediaRecorder and IndexedDB engine without creating another store.
 */
(function (global) {
  'use strict';
  const VERSION = '108.0.0-speaking-exam-recording-mode';
  const ID = 'stage108-speaking-exam-mode';
  const expected = Object.freeze({ part1QuestionSeconds: 30, part3QuestionSeconds: 45, part2PreparationSeconds: 60, part2SpeakingSeconds: 120 });
  function inspect() {
    const base = global.IELTSBoostStage99SpeakingMock;
    const sameTimings = !!base?.timings && Object.keys(expected).every(key => Number(base.timings[key]) === expected[key]);
    return { base, ready: !!base && base.examModeVersion === VERSION && sameTimings && typeof base.normaliseQuestionTimers === 'function' && typeof base.startRecording === 'function' && typeof base.stopRecording === 'function' };
  }
  const api = Object.freeze({
    version: VERSION,
    init() {
      const check = inspect();
      if (!check.ready) return Object.freeze({ ready: false, reason: 'Stage 99 timed speaking extension contract is incomplete.' });
      return Object.freeze({ ready: true, version: VERSION, timings: expected, storage: 'existing-stage99-indexeddb-clips-store', database: 'ielts-boost-stage99-speaking-mock-audio-v1', stateKey: 'stage99SpeakingMock', noSecondRecorder: true, noAudioUpload: true });
    },
    getState: () => inspect().base?.getState?.() || null,
    getEngine: () => inspect().base || null,
    timings: expected
  });
  global.IELTSBoostStage108SpeakingExamMode = api;
  const architecture = global.IELTSBoostArchitecture;
  if (architecture?.registerModule && !architecture.getModule?.(ID)) {
    try { architecture.registerModule({ id: ID, version: VERSION, description: 'Timed Part 1/3 prompts, exact Part 2 timing and local audio controls.', dependencies: ['stage84-speaking-studio'] }); }
    catch (error) { console.error('[Stage108] Module registration failed:', error); }
  }
})(window);
