/* Stage119: demand-load computer-mode and full-mock tools only when Mock Exam is opened. */
(function (g, d) {
  'use strict';
  const ARCH = g.IELTSBoostArchitecture;
  const CORE = () => g.__IELTS_BOOST_CORE__;
  const STYLE_IDS = new Set();
  let chain = null;
  const modules = [
    ['stage97-computer-mode', './assets/js/stages/stage97-computer-mode.js', w => w.IELTSBoostStage97ComputerMode?.version === '97.0.0-computer-mode'],
    ['stage98-listening-mock', './assets/js/stages/stage98-listening-mock-voice.js', w => w.IELTSBoostStage98Listening?.version === '98.0.0-listening-mock-voice'],
    ['stage100-full-mock', './assets/js/stages/stage100-full-mock.js', w => w.IELTSBoostStage100FullMock?.version === '100.1.0-full-mock-timed-sequence', w => w.IELTSBoostStage100FullMock.init()],
    ['stage101-mock-diagnostic', './assets/js/stages/stage101-mock-diagnostic.js', w => w.IELTSBoostStage101Diagnostic?.version === '101.0.0-mock-diagnostic-action-plan', w => w.IELTSBoostStage101Diagnostic.init()],
    ['stage102-mock-progress', './assets/js/stages/stage102-mock-progress-timeline.js', w => w.IELTSBoostStage102Progress?.version === '102.0.0-mock-progress-evidence-timeline', w => w.IELTSBoostStage102Progress.init()]
  ];
  const styles = [
    './assets/css/stage97-computer-mode.css',
    './assets/css/stage98-listening-mock-voice.css',
    './assets/css/stage100-full-mock.css',
    './assets/css/stage101-mock-diagnostic.css',
    './assets/css/stage102-mock-progress.css'
  ];
  function loadStyle(href) {
    if (STYLE_IDS.has(href)) return Promise.resolve(true);
    const existing = Array.from(d.querySelectorAll('link[rel=stylesheet]')).find(link => link.href === new URL(href, d.baseURI).href);
    if (existing) { STYLE_IDS.add(href); return Promise.resolve(true); }
    return new Promise((resolve, reject) => {
      const link = d.createElement('link'); link.rel = 'stylesheet'; link.href = href; link.dataset.stage119LazyStyle = 'true';
      link.onload = () => { STYLE_IDS.add(href); resolve(true); };
      link.onerror = () => { link.remove(); reject(new Error('Mock CSS yuklanmadi: ' + href)); };
      d.head.appendChild(link);
    });
  }
  async function load() {
    if (chain) return chain;
    if (!ARCH?.loadModule) throw new Error('Stage119 module registry load API is unavailable.');
    chain = (async () => {
      for (const href of styles) await loadStyle(href);
      for (const [id, src, validate, initialize] of modules) await ARCH.loadModule(id, src, validate, initialize);
      const status = d.querySelector('[data-stage119-mock-status]');
      if (status) status.textContent = 'Mock modullari tayyor.';
      d.dispatchEvent(new CustomEvent('ielts-boost:mock-modules-ready'));
      return true;
    })().catch(error => {
      chain = null;
      const host = d.querySelector('#app');
      if (host && CORE()?.getPage?.() === 'mock') {
        const note = d.createElement('section'); note.className = 'card'; note.setAttribute('role','alert');
        const p = d.createElement('p'); p.textContent = 'Mock Exam modullari yuklanmadi: ' + (error.message || error);
        const b = d.createElement('button'); b.type = 'button'; b.className = 'btn primary'; b.textContent = 'Qayta urinish'; b.addEventListener('click', () => load().catch(() => {}), { once: true });
        note.append(p,b); host.prepend(note);
      }
      throw error;
    });
    return chain;
  }
  function maybeLoad() { if (CORE()?.getPage?.() === 'mock') load().catch(() => {}); }
  d.addEventListener('ielts-boost:ready', maybeLoad);
  d.addEventListener('click', event => {
    const button = event.target.closest?.('[data-page="mock"]');
    if (button) g.setTimeout(maybeLoad, 0);
  }, true);
  if (g.__IELTS_BOOST_BOOT__?.ready) maybeLoad();
  g.IELTSBoostStage119FeatureLoader = Object.freeze({ load, getStatus: () => Object.freeze({ loading: !!chain, modules: modules.map(x => ({ id: x[0], status: ARCH?.getModule?.(x[0])?.status || 'unavailable' })) }) });
})(window, document);
