const fs = require('fs');
const vm = require('vm');
const assert = require('assert');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const code = fs.readFileSync(path.join(ROOT, 'assets/js/stages/stage91-production-hardening.js'), 'utf8');
const config = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/stage91-production-hardening.json'), 'utf8'));
function makeContext(overrides = {}) {
  const location = new URL('https://learner.github.io/final-goat/');
  const navigator = {
    onLine: true,
    serviceWorker: { getRegistration: async () => ({ scope: 'https://learner.github.io/final-goat/', active: { state: 'activated' } }) },
    ...overrides.navigator
  };
  const window = {
    location, navigator, isSecureContext: true, document: { baseURI: location.href },
    indexedDB: {}, caches: { keys: async () => ['ielts-boost-final-goat-120-shell-v1','ielts-boost-final-stage-audio','ielts-boost-final-stage-120-vocabulary-v1'] },
    crypto: require('crypto').webcrypto, Audio: function Audio(){}, MediaRecorder: function MediaRecorder(){},
    IELTSBoostContract: null
  };
  window.IELTSBoostContract = { release: '92.0.0-final-goat' };
  window.fetch = async () => new Response(JSON.stringify(overrides.config || config), { status: 200, headers: {'Content-Type':'application/json'} });
  const ctx = {
    window, navigator, location, document: window.document, isSecureContext: true,
    indexedDB: window.indexedDB, caches: window.caches, crypto: window.crypto,
    Audio: window.Audio, MediaRecorder: window.MediaRecorder, URL, Response, Promise, Object, Array, String,
    fetch: async () => new Response(JSON.stringify(overrides.config || config), { status: 200, headers: {'Content-Type':'application/json'} }),
    console
  };
  vm.createContext(ctx); vm.runInContext(code, ctx, { filename: 'stage91-production-hardening.js' });
  return ctx;
}
(async () => {
  const checks=[]; const add=(name,fn)=>{try{const d=fn(); checks.push({name,pass:d!==false,detail:String(d===undefined?'ok':d)});}catch(e){checks.push({name,pass:false,detail:e.message});}};
  const ctx=makeContext();
  add('Stage91 API version is registered',()=>ctx.window.IELTSBoostStage91ProductionHardening.version==='91.0.0-production-hardening');
  const init=await ctx.window.IELTSBoostStage91ProductionHardening.init();
  add('Stage91 initializes with final-goat release metadata',()=>init.ready&&init.release==='92.0.0-final-goat'&&init.repository==='final-goat');
  const report=await ctx.window.IELTSBoostStage91ProductionHardening.diagnostics();
  add('GitHub Pages base path is detected correctly',()=>report.basePath==='/final-goat/');
  add('Service Worker registration is inspected, not assumed',()=>report.serviceWorkerState==='registered');
  add('IndexedDB and CacheStorage capabilities are visible',()=>report.capabilities.indexedDB&&report.capabilities.cacheStorage);
  add('WebCrypto capability is visible',()=>report.capabilities.webCrypto);
  add('Final shell cache namespace is reported',()=>report.checks.find(x=>x.id==='shell-cache-namespace').ok);
  add('Stable audio/vocabulary caches are preserved',()=>report.checks.find(x=>x.id==='audio-cache-preserved').ok&&report.checks.find(x=>x.id==='vocabulary-cache-preserved').ok);
  const bad=makeContext({config:{...config,repository_slug:'wrong-repo'}});
  let rejected=false;try{await bad.window.IELTSBoostStage91ProductionHardening.init();}catch(_){rejected=true;}
  add('Invalid Stage91 config is rejected',()=>rejected);
  const noSW=makeContext({navigator:{onLine:true}}); noSW.navigator.serviceWorker=undefined; noSW.window.navigator=noSW.navigator;
  const noSWResult=await noSW.window.IELTSBoostStage91ProductionHardening.init();
  add('PWA-unsupported browser remains usable with explicit diagnostics',()=>noSWResult.ready&&noSWResult.runtimeWarnings.includes('service-worker-api'));
  const local=makeContext(); local.document.baseURI='http://localhost:8080/'; local.location=new URL('http://localhost:8080/'); local.window.document=local.document; local.window.location=local.location; local.isSecureContext=false; local.window.isSecureContext=false;
  const localReport=await local.window.IELTSBoostStage91ProductionHardening.diagnostics();
  add('Local root development path is accepted',()=>localReport.basePath==='/');
  const passed=checks.filter(x=>x.pass).length,failed=checks.length-passed;
  console.log(JSON.stringify({suite:'Stage91 Production Hardening',passed,failed,total:checks.length,checks},null,2));
  if(failed)process.exit(1);
})().catch(e=>{console.error(e);process.exit(1);});
