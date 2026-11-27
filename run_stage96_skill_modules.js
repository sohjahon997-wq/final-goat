'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { pathToFileURL } = require('node:url');
const root = path.resolve(__dirname, '..');

function test(name, fn) {
  try { fn(); console.log('PASS', name); return true; }
  catch (error) { console.error('FAIL', name, error.stack || error); process.exitCode = 1; return false; }
}
async function main() {
  const corePath = path.join(root, 'assets/js/compat/legacy-core.js');
  const core = fs.readFileSync(corePath, 'utf8');
  const sw = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');
  const moduleNames = ['reading','listening','writing','speaking','vocabulary'];
  const moduleTexts = Object.fromEntries(moduleNames.map(name => [name, fs.readFileSync(path.join(root, `assets/js/modules/skill-${name}.js`), 'utf8')]));
  let passed = 0;
  const run = (name, fn) => { if (test(name, fn)) passed++; };

  run('legacy-core reduced by >18% from Stage92 baseline', () => {
    const bytes = Buffer.byteLength(core);
    assert.ok(bytes < 555000, `legacy-core is ${bytes} bytes`);
    assert.ok((676869 - bytes) / 676869 > 0.18, `reduction ${(676869 - bytes) / 676869}`);
  });
  run('all four skill renderers live in their skill modules', () => {
    for (const [name, fn] of [['reading','renderReading'],['listening','renderListening'],['writing','renderWriting'],['speaking','renderSpeaking']]) {
      assert.match(moduleTexts[name], new RegExp(`function ${fn}\\(`));
      assert.match(core, new RegExp(`function ${fn}\\(\\)\\{return s96${name[0].toUpperCase()+name.slice(1)}ModuleAPI`));
    }
  });
  run('all five modules expose a versioned install contract', () => {
    for (const name of moduleNames) {
      assert.match(moduleTexts[name], new RegExp(`export const id = '${name}'`));
      assert.match(moduleTexts[name], /export const version = '96\.2\.0-/);
      assert.match(moduleTexts[name], /export function install\(ctx\)/);
    }
  });
  run('dynamic page loader resolves the real practice route for all four skill tabs', () => {
    const routeMatch = core.match(/function s96ModulesForPage\(page\)\{[\s\S]*?\n\}/);
    assert.ok(routeMatch, 'route selector exists');
    const expected = {reading:['reading'],writing:['reading','writing'],listening:['listening'],speaking:['reading','speaking']};
    for (const [skill, modules] of Object.entries(expected)) {
      const state = {practiceSkill:skill,languageTab:'vocabulary'};
      const route = vm.runInNewContext('('+routeMatch[0]+')', {state});
      assert.deepEqual(Array.from(route('practice')), modules, `${skill} -> ${modules.join('+')}`);
    }
    const defaultRoute = vm.runInNewContext('('+routeMatch[0]+')', {state:{practiceSkill:'',languageTab:'vocabulary'}});
    assert.deepEqual(Array.from(defaultRoute('practice')), ['reading']);
    assert.deepEqual(Array.from(defaultRoute('language')), ['speaking','vocabulary']);
    assert.deepEqual(Array.from(defaultRoute('games')), [], 'Game Arena remains in the shared core and does not eagerly load all four skill modules');
    const patternsRoute = vm.runInNewContext('('+routeMatch[0]+')', {state:{practiceSkill:'reading',languageTab:'patterns'}});
    assert.deepEqual(Array.from(patternsRoute('language')), []);
    for (const token of ['s96EnsurePageModules','data-stage96-retry-module','s96ModulePromises.delete(id)']) assert.ok(core.includes(token), token);
    assert.ok(core.includes("reading:'../modules/skill-reading.js'"));
    assert.ok(core.includes("speaking:'../modules/skill-speaking.js'"));
  });
  run('explicit bridge covers all module reads and writes without eval', () => {
    const refs = new Set();
    const writes = new Set();
    for (const text of Object.values(moduleTexts)) {
      for (const m of text.matchAll(/ctx\.([A-Za-z_$][\w$]*)/g)) refs.add(m[1]);
      for (const m of text.matchAll(/ctx\.([A-Za-z_$][\w$]*)\s*=/g)) writes.add(m[1]);
    }
    const gettersBlock = core.slice(core.indexOf('const S96_GETTERS = {'), core.indexOf('\n};', core.indexOf('const S96_GETTERS = {')));
    const settersBlock = core.slice(core.indexOf('const S96_SETTERS = {'), core.indexOf('\n};', core.indexOf('const S96_SETTERS = {')));
    const getterKeys = new Set([...gettersBlock.matchAll(/['"]?([A-Za-z_$][\w$]*)['"]?\s*:/g)].map(m=>m[1]));
    const setterKeys = new Set([...settersBlock.matchAll(/([A-Za-z_$][\w$]*)\s*:/g)].map(m=>m[1]));
    assert.deepEqual([...refs].filter(x=>!getterKeys.has(x)), []);
    assert.deepEqual([...writes].filter(x=>!setterKeys.has(x)), []);
    const coreDeclarations = new Set([...core.matchAll(/\b(?:function|const|let|var|class)\s+([A-Za-z_$][\w$]*)/g)].map(m=>m[1]));
    for (const name of ['C','CORE','LIB','R','recording']) coreDeclarations.add(name); // additional bindings in multi-declarator const/let statements
    const getterTargets = [...gettersBlock.matchAll(/['"]?([A-Za-z_$][\w$]*)['"]?\s*:\s*\(\)=>\s*([A-Za-z_$][\w$]*)/g)].map(m=>({property:m[1],target:m[2]}));
    assert.deepEqual(getterTargets.filter(x=>!coreDeclarations.has(x.target)), [], 'every simple S96 getter resolves to a real core binding');
    assert.doesNotMatch(core, /\beval\s*\(|\bnew\s+Function\s*\(/);
  });
  run('skill modules are route-loaded and runtime-cached, not install-preloaded', () => {
    const shellMatch = /const SHELL = (\[[\s\S]*?\]);/.exec(sw);
    assert.ok(shellMatch, 'Service Worker shell manifest exists');
    for (const name of moduleNames) assert.ok(!shellMatch[1].includes(`skill-${name}.js`), `${name} is not downloaded during shell install`);
    assert.match(sw, /const MODULE_CACHE = 'ielts-boost-final-stage-120-demand-modules-v1'/);
    assert.match(sw, /assets\\\/js\\\/modules\\\/skill-\(reading\|listening\|writing\|speaking\|vocabulary\)/);
    assert.ok(sw.includes('await cache.put(request, response.clone())'));
  });
  run('event dispatchers are stable for asynchronous handler extensions', () => {
    assert.ok(core.includes("document.addEventListener('click',event=>handleClick(event))"));
    assert.ok(core.includes("document.addEventListener('change',event=>handleChange(event))"));
    assert.ok(core.includes("document.addEventListener('input',event=>handleInput(event))"));
  });
  run('render module wrappers preserve original enhancement chain', () => {
    for (const token of ['stage30OriginalRenderReading()', 'stage30OriginalRenderWriting()', 'stage30OriginalRenderSpeaking()', 'stage30OriginalRenderListening()', 'p33OldListening()']) assert.ok(core.includes(token), token);
    assert.ok(moduleTexts.listening.includes('stage26RenderListeningOriginal()'));
    assert.ok(moduleTexts.speaking.includes('p36OldRenderSpeaking()'));
  });
  run('PWA install prompt is captured before Speaking module is requested', () => {
    const i = core.indexOf("window.addEventListener('beforeinstallprompt',event=>");
    assert.ok(i > core.indexOf('const S96_GETTERS'));
    assert.ok(i < core.lastIndexOf('\nrender();\n})(window);'));
  });

  // Run the real ESM install() functions against an isolated browser-like host.
  const listeners = [];
  global.window = {
    addEventListener: (type, fn) => listeners.push(['window', type, fn]),
    IELTSBoostArchitecture: null,
    IELTSBoostContract: null,
    crypto: null,
    isSecureContext: false,
    MediaRecorder: null
  };
  global.document = {
    addEventListener: (type, fn) => listeners.push(['document', type, fn]),
    querySelector: () => null,
    querySelectorAll: () => [],
    createElement: () => ({ style: {}, classList: { add(){}, remove(){} }, setAttribute(){}, removeAttribute(){} })
  };
  Object.defineProperty(global, 'navigator', { configurable:true, value:{} });
  const noop = () => {};
  const dayData = {
    theme:'Education and society', week:1, phase:'Foundation', weekly_focus:'Evidence-first practice',
    modules:{reading:{steps:'Read and identify evidence',required_output:'Evidence notes'},listening:{steps:'Listen and verify',required_output:'Recall notes'},writing:{},speaking:{}},
    reading:{title:'Reading test',passage:'A short practice passage.',questions:[],source_note:'Original sample'},
    listening:{title:'Listening test',script:'A short listening script.',questions:[]},
    writing:{task1_prompt:'',task2_prompt:'Discuss a topic.',task1_type:'line_graph'},
    speaking:{part1:[],part2:[],part3:[]}
  };
  const ctx = {
    DATA:{meta:{},resources:{},words:[],days:[dayData],stage63SpeakingPhraseBank:{groups:[]},listeningProtocol:{name:'Listening protocol',duration_minutes:20,steps:[]},speakingExpert:{resources:[]}},
    CORE:[], LIB:[], WORDS:[], state:{day:1,page:'dashboard',languageTab:'vocabulary',speaking:{},readingAnswers:{1:{submitted:false,answers:{},score:0}},drafts:{'reading:1':''},scores:{},completed:{},errors:[],gameAttempts:[],vocabStudy:{},savedCards:[],srsReviews:{},listening:{}},
    C:()=>({reading:dayData.reading,listening:dayData.listening,writing:dayData.writing,speaking:dayData.speaking}),
    D:()=>dayData, R:()=>({resources:{writing:{task1:{},task2:{}}}}), day:()=>1,
    stage64CurrentDay:()=>null, stage64WritingSourcePanel:()=>'', stage64SpeakingPhraseMarkup:()=>'',
    $:()=>null, esc:x=>String(x??''), save:noop, render:noop, header:noop, toast:noop,
    listeningState:()=>({stage26:{fields:{},checks:{}},steps:{},answers:{}}),
    renderListening:()=>'<div>legacy listening render</div>', renderReading:()=>'<div>legacy reading render</div>',
    renderWriting:()=>'<div>legacy writing render</div>', renderSpeaking:()=>'<div>legacy speaking render</div>',
    handleClick:noop, handleChange:noop, handleInput:noop, saveListeningScore:noop,
    renderPowerLabs:()=>'', renderTaskVisual:()=>'', renderVocabulary:()=>'',
    analyzeSpeakingExpert:noop, analyzeSpeakingTranscript:noop, startRecording:noop, startSpeakingClip:noop,
    startSpeechRecognition:noop, stopRecording:noop, stopSpeakingClip:noop, stopSpeechRecognition:noop,
    speakingClipRecorder:null, recording:null, speakingExpertAudioBlock:()=>'',
    renderDistractorAudit:()=>'', rubricInputs:()=>'', taskEvidencePanel:()=>'', pageHead:()=>'',
    cleanInstruction:x=>String(x||''), guidedSupport:()=>'', resourceCardMarkup:()=>'',
    labelledPassageMarkup:x=>x, questionBlock:()=>'', readingFormatLab:()=>'', sourcePackPanel:()=>'',
    taskRecord:()=>({}), completeSkill:noop, distractorAuditScore:()=>0, readRubric:noop,
    rubricTouched:{}, scoreFromRubric:()=>0, task1ChallengeSpec:{}, writingLabState:()=>({task1:{},task2:{}}), writing:{}, RUBRIC:{writing:['Task Achievement','Coherence','Lexical Resource','Grammar']},
    currentDraft:()=>'', wordCount:x=>String(x||'').trim().split(/\s+/).filter(Boolean).length,
    renderWritingModelLibrary:()=>'', renderWritingPatternBank:()=>'', renderWritingResearchPanel:()=>'', renderWritingVersions:()=>'',
    writingReviewSummary:()=>'', writingRubric:()=>'', taskEvidencePanel:()=>'', speakingErrorHistory:()=>'',
    safeUrl:x=>x, vocabNote:noop, vxCambridgeUrl:x=>x, vxOxfordUrl:x=>x,
    S56_FULL_VOCABULARY_LOADED:false, S56_FULL_VOCABULARY_PROMISE:null,
    S56_VOCABULARY_DIGEST_VERIFIED:false, S56_VOCABULARY_WORD_COUNT:19000,
    S56_VX_NORMAL_CACHE:new Map(), S56_P36_NORMAL_CACHE:new Map(), P36_10K:[],P36_10K_IPA_BOTH:0,P36_10K_OFFLINE_GLOSS:0,p36InstallPrompt:null,
    p33CurrentMode:()=>0,p33Submit:noop, CORE:[],
    header:noop, renderPowerLabs:()=>'', renderTaskVisual:()=>'', renderVocabulary:()=>''
  };
  let imported = 0; const apis={};
  for (const name of moduleNames) {
    const mod = await import(pathToFileURL(path.join(root, `assets/js/modules/skill-${name}.js`)).href + `?stage96=${Date.now()}-${name}`);
    assert.equal(mod.id, name);
    assert.equal(typeof mod.install, 'function');
    const api = mod.install(ctx);
    assert.ok(api && typeof api === 'object', `${name} install returned API`);
    apis[name]=api;
    if (name === 'reading') assert.equal(typeof api.renderReading, 'function');
    if (name === 'listening') assert.equal(typeof api.renderListening, 'function');
    if (name === 'writing') assert.equal(typeof api.renderWriting, 'function');
    if (name === 'speaking') assert.equal(typeof api.renderSpeaking, 'function');
    imported++;
  }
  run('real ESM import + install for all five modules', () => assert.equal(imported, 5));
  run('skill modules register delegated listeners without a browser global crash', () => assert.ok(listeners.length >= 10, `registered ${listeners.length} listeners`));
  run('four extracted skill renderers execute against an isolated runtime contract', () => {
    for (const name of ['reading','listening','writing','speaking']) {
      const html=apis[name][`render${name[0].toUpperCase()+name.slice(1)}`]();
      assert.equal(typeof html,'string',`${name} renderer returns HTML`);
      assert.ok(html.length>100,`${name} renderer output is non-empty`);
    }
  });

  console.log(`STAGE96_MODULE_QA ${passed}/12 PASS`);
}
main().catch(error => { console.error(error.stack || error); process.exit(1); });
