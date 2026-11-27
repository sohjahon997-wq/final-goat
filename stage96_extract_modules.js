const fs = require('fs');
const path = require('path');
const ts = require('/opt/nvm/versions/node/v22.16.0/lib/node_modules/typescript/lib/typescript.js');
const root = '/mnt/data/stage96_completion';
const corePath = path.join(root, 'assets/js/compat/legacy-core.js');
const original = fs.readFileSync(corePath, 'utf8');
const program = ts.createProgram([corePath], { allowJs: true, checkJs: false, target: ts.ScriptTarget.ES2022, skipLibCheck: true });
const sf = program.getSourceFile(corePath);
const checker = program.getTypeChecker();

function offsetOf(needle, from=0) {
  const n = original.indexOf(needle, from);
  if (n < 0) throw new Error('Boundary not found: ' + needle);
  return n;
}
const readingStart = offsetOf('function stage64CurrentDay()');
const readingEnd = offsetOf('\nfunction readingSourcePack()', readingStart);
const listeningStart = offsetOf('/* Stage 26 — Authentic Listening Lab integration.');
const listeningEnd = offsetOf('\n\nfunction writingLabFieldHandler', listeningStart);
const writingStart = offsetOf('function writingLabFieldHandler');
const writingEnd = offsetOf("\ndocument.addEventListener('click',event=>{const b=event.target.closest('[data-stage96-retry-patterns]'", writingStart);
const speakingStart = offsetOf('/* IELTS Boost Stage 36 —');
const speakingMarker = '/* ---- Stage 36 extension ends ---- */';
const speakingEnd = offsetOf(speakingMarker, speakingStart) + speakingMarker.length;
const vocabularyStart = offsetOf('// Stage 56 · demand-loaded full vocabulary index');
const vocabularyEnd = offsetOf('// Do not inject an extra top-level Stage 40–50 item', vocabularyStart);
const blocks = {
  reading: [readingStart, readingEnd],
  listening: [listeningStart, listeningEnd],
  writing: [writingStart, writingEnd],
  speaking: [speakingStart, speakingEnd],
  vocabulary: [vocabularyStart, vocabularyEnd]
};

// Extract the four actual skill-page renderers as well as the previously isolated
// assessment/voice/listening/vocabulary extensions. Their legacy call chains stay
// intact through small compatibility wrappers in the core.
function findFunctionRange(name) {
  let found = null;
  function visit(node) {
    if (ts.isFunctionDeclaration(node) && node.name?.text === name) {
      if (found) throw new Error('Duplicate function declaration: ' + name);
      found = [node.getStart(sf), node.end];
    }
    ts.forEachChild(node, visit);
  }
  visit(sf);
  if (!found) throw new Error('Could not find function declaration: ' + name);
  return found;
}
const renderFunctionRanges = {
  renderReading: findFunctionRange('renderReading'),
  renderListening: findFunctionRange('renderListening'),
  renderWriting: findFunctionRange('renderWriting'),
  renderSpeaking: findFunctionRange('renderSpeaking')
};

function collectExternal(start, end) {
  const found = new Map();
  function visit(n) {
    if (ts.isIdentifier(n) && n.getStart(sf) >= start && n.end <= end) {
      const sym = checker.getSymbolAtLocation(n);
      const decls = sym?.getDeclarations?.() || [];
      const ours = decls.filter(d => d.getSourceFile() === sf);
      if (ours.length && !ours.every(d => d.getStart(sf) >= start && d.end <= end)) {
        found.set(n.text, { name: n.text, symbol: sym, declarations: ours });
      }
    }
    ts.forEachChild(n, visit);
  }
  visit(sf);
  return found;
}
function transformExternal(start, end, blockText, specialNames = []) {
  const externals = collectExternal(start, end);
  const edits = [];
  function visit(n) {
    if (ts.isIdentifier(n) && n.getStart(sf) >= start && n.end <= end) {
      const name = n.text;
      if (specialNames.includes(name)) return;
      if (!externals.has(name)) return;
      const parent = n.parent;
      // Transform value references only. Never rewrite object keys, property names,
      // declaration names, labels or member names (e.g. { day: day() } => { day: ctx.day() }).
      if ((ts.isPropertyAccessExpression(parent) && parent.name === n) ||
          (ts.isPropertyAssignment(parent) && parent.name === n) ||
          (ts.isMethodDeclaration(parent) && parent.name === n) ||
          (ts.isPropertyDeclaration(parent) && parent.name === n) ||
          (ts.isPropertySignature(parent) && parent.name === n) ||
          (ts.isMethodSignature(parent) && parent.name === n) ||
          ((ts.isFunctionDeclaration(parent) || ts.isClassDeclaration(parent) || ts.isVariableDeclaration(parent)) && parent.name === n) ||
          (ts.isLabeledStatement(parent) && parent.label === n) ||
          (ts.isBreakStatement(parent) && parent.label === n) ||
          (ts.isContinueStatement(parent) && parent.label === n)) return;
      const relStart = n.getStart(sf) - start;
      const relEnd = n.end - start;
      if (ts.isShorthandPropertyAssignment(parent) && parent.name === n) {
        edits.push({ start: relStart, end: relEnd, text: `${name}:ctx.${name}` });
      } else {
        edits.push({ start: relStart, end: relEnd, text: `ctx.${name}` });
      }
    }
    ts.forEachChild(n, visit);
  }
  visit(sf);
  edits.sort((a,b)=>b.start-a.start);
  for (const e of edits) blockText = blockText.slice(0,e.start) + e.text + blockText.slice(e.end);
  return { code: blockText, externals };
}
function moduleFile(name, version, start, end, returnExpr, special) {
  const sourceBlock = original.slice(start, end);
  const transformed = transformExternal(start, end, sourceBlock, []);
  let moduleBody = special ? special(transformed.code) : transformed.code;
  return {
    code: `/* Stage 96 skill module: ${name}. Extracted from the verified Stage 92 compatibility runtime. */\nexport const id = '${name}';\nexport const version = '${version}';\nexport function install(ctx) {\n  'use strict';\n${moduleBody}\n  return Object.freeze(${returnExpr});\n}\n`,
    externals: transformed.externals
  };
}

const reading = moduleFile('reading','96.2.0-reading-module',readingStart,readingEnd,
  '{ stage64CurrentDay, stage64SpeakingPhraseMarkup, stage64ReadingSourceCard, stage64WritingSourcePanel }');
const listening = moduleFile('listening','96.2.0-listening-module',listeningStart,listeningEnd,
  '{ stage26AudioForDay, stage26ListenData }');
const writing = moduleFile('writing','96.2.0-writing-module',writingStart,writingEnd,
  '{ ready: true }');
const speakingSpecial = (b) => {
  // Share P36 vocabulary cache/index references with the compatibility facade.
  b = b.replace(/let P36_10K=ctx\.WORDS\.slice\(0,10000\),P36_10K_IPA_BOTH=P36_10K\.filter\(w=>w\.ipa_us&&w\.ipa_uk\)\.length,P36_10K_OFFLINE_GLOSS=P36_10K\.filter\(w=>w\.meaning_en&&w\.uzbek&&w\.example&&w\.part_of_speech\)\.length;/, '/*S96_P36_INDEX_DECL*/');
  b = b.replace('const S56_P36_NORMAL_CACHE=new Map();', 'const S56_P36_NORMAL_CACHE=ctx.S56_P36_NORMAL_CACHE;');
  b = b.replace("let p36AsrRecognition=null,p36AsrTarget='challengeResponse',p36AsrPartial='',p36PrepInterval=null,p36InstallPrompt=null;",
    "let p36AsrRecognition=null,p36AsrTarget='challengeResponse',p36AsrPartial='',p36PrepInterval=null;");
  b = b.replace(/\bp36InstallPrompt\b/g, 'ctx.p36InstallPrompt');
  b = b.replace(/\bP36_10K_IPA_BOTH\b/g, 'ctx.P36_10K_IPA_BOTH');
  b = b.replace(/\bP36_10K_OFFLINE_GLOSS\b/g, 'ctx.P36_10K_OFFLINE_GLOSS');
  b = b.replace(/\bP36_10K\b/g, 'ctx.P36_10K');
  b = b.replace('/*S96_P36_INDEX_DECL*/',
    'ctx.P36_10K=ctx.WORDS.slice(0,10000);ctx.P36_10K_IPA_BOTH=ctx.P36_10K.filter(w=>w.ipa_us&&w.ipa_uk).length;ctx.P36_10K_OFFLINE_GLOSS=ctx.P36_10K.filter(w=>w.meaning_en&&w.uzbek&&w.example&&w.part_of_speech).length;');
  return b;
};
const speaking = moduleFile('speaking','96.2.0-speaking-module',speakingStart,speakingEnd,
  '{ p36Ensure, p36GameHub, p36Install, getInstallPrompt: () => ctx.p36InstallPrompt, P36_10K: ctx.P36_10K, P36_10K_IPA_BOTH: ctx.P36_10K_IPA_BOTH, P36_10K_OFFLINE_GLOSS: ctx.P36_10K_OFFLINE_GLOSS }', speakingSpecial);
const vocabulary = moduleFile('vocabulary','96.2.0-vocabulary-module',vocabularyStart,vocabularyEnd,
  '{ ensureFullVocabulary: s56EnsureFullVocabulary, getNeedsFullVocabulary: s56NeedsFullVocabulary, getVocabularyStatus: () => Object.freeze({ loaded: ctx.S56_FULL_VOCABULARY_LOADED, count: ctx.WORDS.length, expected: ctx.S56_VOCABULARY_WORD_COUNT, digestVerified: ctx.S56_VOCABULARY_DIGEST_VERIFIED }) }');

const renderModules = {};
for (const name of Object.keys(renderFunctionRanges)) {
  const [start, end] = renderFunctionRanges[name];
  const transformed = transformExternal(start, end, original.slice(start, end), []);
  renderModules[name] = transformed;
  console.log(name, 'bytes', Buffer.byteLength(transformed.code), 'external deps', [...transformed.externals.keys()].sort().join(', '));
}
function appendModuleFunction(target, functionName, apiName = functionName) {
  let fn = renderModules[functionName].code;
  // Functions extracted from a different source range may refer to helpers already
  // declared inside this module's install() scope. Prefer those local lexical helpers
  // over looking for a duplicate property on the runtime context.
  const localFunctions = new Set([...target.code.matchAll(/function\s+([A-Za-z_$][\w$]*)\s*\(/g)].map(m => m[1]));
  for (const localName of localFunctions) {
    fn = fn.replace(new RegExp('\\bctx\\.' + localName + '\\b', 'g'), localName);
  }
  target.code = target.code.replace(/\s+return Object\.freeze\(([^;]+)\);/, `\n${fn}\n  return Object.freeze({ ...$1, ${apiName} });`);
  for (const [name, item] of renderModules[functionName].externals) {
    if (!localFunctions.has(name)) target.externals.set(name, item);
  }
}
appendModuleFunction(reading, 'renderReading');
appendModuleFunction(listening, 'renderListening');
appendModuleFunction(writing, 'renderWriting');
appendModuleFunction(speaking, 'renderSpeaking');

const moduleDir = path.join(root, 'assets/js/modules');
fs.mkdirSync(moduleDir, {recursive:true});
for (const [name, obj] of Object.entries({reading,listening,writing,speaking,vocabulary})) {
  fs.writeFileSync(path.join(moduleDir, `skill-${name}.js`), obj.code);
  console.log(name, 'bytes', Buffer.byteLength(obj.code), 'external deps', [...obj.externals.keys()].sort().join(', '));
}

// Replace extracted blocks with small stable compatibility wrappers or nothing.
let updated = original;
function replaceRange(start,end,replacement) { updated = updated.slice(0,start)+replacement+updated.slice(end); }
// Ranges from original are replaced in descending order to keep offsets stable.
const replacements = [
  [readingStart, readingEnd, `let s96ReadingModuleAPI = null;\nfunction stage64CurrentDay(){return s96ReadingModuleAPI?.stage64CurrentDay?.()||null;}\nfunction stage64SpeakingPhraseMarkup(){return s96ReadingModuleAPI?.stage64SpeakingPhraseMarkup?.()||'';}\nfunction stage64ReadingSourceCard(){return s96ReadingModuleAPI?.stage64ReadingSourceCard?.()||'';}\nfunction stage64WritingSourcePanel(sourceRef,task1){return s96ReadingModuleAPI?.stage64WritingSourcePanel?.(sourceRef,task1)||'';}\n`],
  [listeningStart, listeningEnd, `let s96ListeningModuleAPI = null;\nfunction stage26AudioForDay(n){return s96ListeningModuleAPI?.stage26AudioForDay?.(n)||null;}\nfunction stage26ListenData(){if(s96ListeningModuleAPI?.stage26ListenData)return s96ListeningModuleAPI.stage26ListenData();const ls=listeningState();ls.stage26=ls.stage26||{fields:{},checks:{}};ls.stage26.fields=ls.stage26.fields||{};ls.stage26.checks=ls.stage26.checks||{};return ls.stage26;}\n`],
  [writingStart, writingEnd, `/* Stage 96 Writing Lab handlers are demand-loaded from assets/js/modules/skill-writing.js. */\nlet s96WritingModuleAPI = null;\n`],
  [speakingStart, speakingEnd, `/* Stage 96 Advanced Speaking / Mission Engine is demand-loaded from assets/js/modules/skill-speaking.js. */\nlet s96SpeakingModuleAPI = null;\nlet p36InstallPrompt = null;\nlet P36_10K = [];\nlet P36_10K_IPA_BOTH = 0;\nlet P36_10K_OFFLINE_GLOSS = 0;\nconst S56_P36_NORMAL_CACHE = new Map();\nfunction p36Ensure(){return s96SpeakingModuleAPI?.p36Ensure?.()||{games:{selected:'reading',attempts:[],moduleStats:{},drafts:{},audioPlayed:{},xp:0,streak:0,lastPlayDay:0},speakingReports:{}};}\nfunction p36GameHub(){return s96SpeakingModuleAPI?.p36GameHub?.()||'';}\nfunction p36Install(){if(s96SpeakingModuleAPI?.p36Install)return s96SpeakingModuleAPI.p36Install();return typeof s96EnsureModule==='function'?s96EnsureModule('speaking').then(()=>s96SpeakingModuleAPI?.p36Install?.()):Promise.resolve(false);}\n`],
  [vocabularyStart, vocabularyEnd, `/* Stage 96 full Vocabulary index gate is demand-loaded from assets/js/modules/skill-vocabulary.js. */\nlet s96VocabularyModuleAPI = null;\n`],
  [renderFunctionRanges.renderReading[0], renderFunctionRanges.renderReading[1], `function renderReading(){return s96ReadingModuleAPI?.renderReading?.()||'<section class=\"card\"><p>Reading module is loading.</p></section>';}`],
  [renderFunctionRanges.renderListening[0], renderFunctionRanges.renderListening[1], `function renderListening(){return s96ListeningModuleAPI?.renderListening?.()||'<section class=\"card\"><p>Listening module is loading.</p></section>';}`],
  [renderFunctionRanges.renderWriting[0], renderFunctionRanges.renderWriting[1], `function renderWriting(){return s96WritingModuleAPI?.renderWriting?.()||'<section class=\"card\"><p>Writing module is loading.</p></section>';}`],
  [renderFunctionRanges.renderSpeaking[0], renderFunctionRanges.renderSpeaking[1], `function renderSpeaking(){return s96SpeakingModuleAPI?.renderSpeaking?.()||'<section class=\"card\"><p>Speaking module is loading.</p></section>';}`]
];
replacements.sort((a,b)=>b[0]-a[0]);
for (const [s,e,r] of replacements) replaceRange(s,e,r);

// The old one-time listener captured function references. Stable dispatchers allow late-loaded
// skill modules to safely extend handlers without registering duplicates.
updated = updated.replace(
  "document.addEventListener('click',handleClick);document.addEventListener('change',handleChange);document.addEventListener('input',handleInput);",
  "document.addEventListener('click',event=>handleClick(event));document.addEventListener('change',event=>handleChange(event));document.addEventListener('input',event=>handleInput(event));"
);

// Stage 51/52 and Stage 56 code reference Stage 36 members from outside the extracted module.
updated = updated.replaceAll("(typeof p36InstallPrompt!=='undefined'&&!!p36InstallPrompt)", "!!p36InstallPrompt");
updated = updated.replaceAll("(typeof p36InstallPrompt!=='undefined'&&p36InstallPrompt)", "!!p36InstallPrompt");
updated = updated.replaceAll("(typeof p36InstallPrompt !== 'undefined' && !!p36InstallPrompt)", "!!p36InstallPrompt");
updated = updated.replace("if(typeof p36InstallPrompt!=='undefined' && p36InstallPrompt){\n      const promptEvent=p36InstallPrompt; p36InstallPrompt=null;", "if(p36InstallPrompt){\n      const promptEvent=p36InstallPrompt; p36InstallPrompt=null;");

// Add the route-module context and asynchronous route loader immediately before the initial render.
const insertionPoint = updated.lastIndexOf('\nrender();\n})(window);');
if (insertionPoint < 0) throw new Error('Could not find final render bootstrap point.');
const allModuleExternalNames = new Set();
for (const obj of [reading, listening, writing, speaking, vocabulary]) for (const name of obj.externals.keys()) allModuleExternalNames.add(name);
// TypeScript can surface unbound object-property shorthands as external names; these three are property labels, not runtime context dependencies.
for (const falsePositive of ['correct','explanation','writing']) allModuleExternalNames.delete(falsePositive);
const autoGetterProperties = [...allModuleExternalNames].sort().map(name => `  '${name}':()=>${name}`).join(',\n');
const loader = `
// Stage 96 · Lazy skill modules. Cross-module references use explicit lexical adapters.
const S96_SKILL_SCOPE = Object.create(null);
const S96_GETTERS = {
  '$':()=>$, 'C':()=>C, 'completeSkill':()=>completeSkill, 'day':()=>day,
  'distractorAuditScore':()=>distractorAuditScore, 'esc':()=>esc,
  'handleChange':()=>handleChange, 'handleClick':()=>handleClick, 'handleInput':()=>handleInput,
  'listeningState':()=>listeningState, 'readRubric':()=>readRubric, 'rubricTouched':()=>rubricTouched,
  'render':()=>render, 'renderListening':()=>renderListening, 'save':()=>save,
  'saveListeningScore':()=>saveListeningScore, 'scoreFromRubric':()=>scoreFromRubric,
  'state':()=>state, 'taskRecord':()=>taskRecord, 'toast':()=>toast,
  'DATA':()=>DATA, 'CORE':()=>CORE, 'LIB':()=>LIB, 'R':()=>R,
  'writingLabState':()=>writingLabState, 'task1ChallengeSpec':()=>task1ChallengeSpec,
  'analyzeSpeakingExpert':()=>analyzeSpeakingExpert, 'analyzeSpeakingTranscript':()=>analyzeSpeakingTranscript,
  'header':()=>header, 'p33CurrentMode':()=>p33CurrentMode, 'p33Submit':()=>p33Submit,
  'renderPowerLabs':()=>renderPowerLabs, 'renderTaskVisual':()=>renderTaskVisual,
  'renderSpeaking':()=>renderSpeaking, 'renderVocabulary':()=>renderVocabulary, 'safeUrl':()=>safeUrl,
  'recording':()=>recording, 'speakingClipRecorder':()=>speakingClipRecorder,
  'speakingExpertAudioBlock':()=>speakingExpertAudioBlock,
  'startRecording':()=>startRecording, 'startSpeakingClip':()=>startSpeakingClip,
  'startSpeechRecognition':()=>startSpeechRecognition, 'stopRecording':()=>stopRecording,
  'stopSpeakingClip':()=>stopSpeakingClip, 'stopSpeechRecognition':()=>stopSpeechRecognition,
  'vocabNote':()=>vocabNote, 'vxCambridgeUrl':()=>vxCambridgeUrl, 'vxOxfordUrl':()=>vxOxfordUrl,
  'WORDS':()=>WORDS, 'S56_FULL_VOCABULARY_LOADED':()=>S56_FULL_VOCABULARY_LOADED,
  'S56_FULL_VOCABULARY_PROMISE':()=>S56_FULL_VOCABULARY_PROMISE,
  'S56_VOCABULARY_DIGEST_VERIFIED':()=>S56_VOCABULARY_DIGEST_VERIFIED,
  'S56_VOCABULARY_WORD_COUNT':()=>S56_VOCABULARY_WORD_COUNT,
  'S56_VX_NORMAL_CACHE':()=>S56_VX_NORMAL_CACHE, 'S56_P36_NORMAL_CACHE':()=>S56_P36_NORMAL_CACHE,
  'P36_10K':()=>P36_10K, 'P36_10K_IPA_BOTH':()=>P36_10K_IPA_BOTH,
  'P36_10K_OFFLINE_GLOSS':()=>P36_10K_OFFLINE_GLOSS, 'p36InstallPrompt':()=>p36InstallPrompt,\n  ...{${autoGetterProperties}}\n};
const S96_SETTERS = {
  handleChange:v=>handleChange=v, handleClick:v=>handleClick=v, handleInput:v=>handleInput=v, p33Submit:v=>p33Submit=v,
  render:v=>render=v, renderListening:v=>renderListening=v, saveListeningScore:v=>saveListeningScore=v,
  state:v=>state=v, analyzeSpeakingExpert:v=>analyzeSpeakingExpert=v,
  analyzeSpeakingTranscript:v=>analyzeSpeakingTranscript=v, header:v=>header=v,
  renderPowerLabs:v=>renderPowerLabs=v, renderTaskVisual:v=>renderTaskVisual=v,
  renderSpeaking:v=>renderSpeaking=v, renderVocabulary:v=>renderVocabulary=v,
  recording:v=>recording=v, speakingClipRecorder:v=>speakingClipRecorder=v,
  startRecording:v=>startRecording=v, startSpeakingClip:v=>startSpeakingClip=v,
  startSpeechRecognition:v=>startSpeechRecognition=v, stopRecording:v=>stopRecording=v,
  stopSpeakingClip:v=>stopSpeakingClip=v, stopSpeechRecognition:v=>stopSpeechRecognition=v,
  WORDS:v=>WORDS=v, S56_FULL_VOCABULARY_LOADED:v=>S56_FULL_VOCABULARY_LOADED=v,
  S56_FULL_VOCABULARY_PROMISE:v=>S56_FULL_VOCABULARY_PROMISE=v,
  S56_VOCABULARY_DIGEST_VERIFIED:v=>S56_VOCABULARY_DIGEST_VERIFIED=v,
  P36_10K:v=>P36_10K=v, P36_10K_IPA_BOTH:v=>P36_10K_IPA_BOTH=v,
  P36_10K_OFFLINE_GLOSS:v=>P36_10K_OFFLINE_GLOSS=v, p36InstallPrompt:v=>p36InstallPrompt=v
};
for(const [name,get] of Object.entries(S96_GETTERS))Object.defineProperty(S96_SKILL_SCOPE,name,{enumerable:true,configurable:false,get,set:S96_SETTERS[name]});
// Capture the install prompt from first page load, not only after Speaking is opened.
window.addEventListener('beforeinstallprompt',event=>{event.preventDefault();p36InstallPrompt=event;const button=$('[data-p36-install]');if(button){button.textContent='Install app';button.classList.add('primary');}});
window.addEventListener('appinstalled',()=>{p36InstallPrompt=null;const button=$('[data-p36-install]');if(button)button.textContent='Installed';});
let s96ModulePromises = new Map();
const s96ModuleStatus = { reading:'idle', writing:'idle', listening:'idle', speaking:'idle', vocabulary:'idle' };
function s96ModulePath(id){return ({reading:'../modules/skill-reading.js',writing:'../modules/skill-writing.js',listening:'../modules/skill-listening.js',speaking:'../modules/skill-speaking.js',vocabulary:'../modules/skill-vocabulary.js'})[id]||'';}
async function s96EnsureModule(id){
  if(!s96ModulePath(id))throw new Error('Unknown Stage 96 skill module: '+id);
  if(s96ModuleStatus[id]==='ready')return true;
  if(s96ModulePromises.has(id))return s96ModulePromises.get(id);
  const task=(async()=>{
    s96ModuleStatus[id]='loading';
    const mod=await import(s96ModulePath(id));
    if(!mod||typeof mod.install!=='function'||mod.id!==id)throw new Error('Stage 96 '+id+' module contract missing.');
    const api=mod.install(S96_SKILL_SCOPE);
    if(id==='reading')s96ReadingModuleAPI=api;
    if(id==='listening')s96ListeningModuleAPI=api;
    if(id==='writing')s96WritingModuleAPI=api;
    if(id==='speaking')s96SpeakingModuleAPI=api;
    if(id==='vocabulary')s96VocabularyModuleAPI=api;
    s96ModuleStatus[id]='ready';
    return true;
  })().catch(error=>{s96ModuleStatus[id]='failed';s96ModulePromises.delete(id);throw error;});
  s96ModulePromises.set(id,task);return task;
}
function s96ModulesForPage(page){
  const route=page==='practice'?(['reading','writing','listening','speaking'].includes(state.practiceSkill)?state.practiceSkill:'reading'):page;
  if(route==='reading')return ['reading'];
  if(route==='writing')return ['reading','writing'];
  if(route==='listening')return ['listening'];
  if(route==='speaking')return ['reading','speaking'];
  if(route==='games')return [];
  if(route==='vocabulary')return ['speaking','vocabulary'];
  if(route==='language'&&state.languageTab!=='patterns')return ['speaking','vocabulary'];
  return [];
}
async function s96EnsurePageModules(page){
  const ids=s96ModulesForPage(page);
  for(const id of ids){if(id==='vocabulary'&&s96ModuleStatus.speaking!=='ready')await s96EnsureModule('speaking');await s96EnsureModule(id);}
  return ids;
}
let s96RenderRequest=0;
const s96RenderBeforeLazyModules=render;
render=function(){
  const page=state.page,ids=s96ModulesForPage(page),missing=ids.some(id=>s96ModuleStatus[id]!=='ready');
  if(missing){
    const request=++s96RenderRequest,host=$('#app');
    if(host)host.innerHTML='<section class="card stage96-module-loading" role="status" aria-live="polite"><div class="eyebrow">STAGE 96 · ON-DEMAND SKILL MODULES</div><h2>Bo‘lim tayyorlanmoqda…</h2><p>'+esc(ids.join(' · '))+' modullari yuklanmoqda.</p><div class="s96-loader-line" aria-hidden="true"></div></section>';
    s96EnsurePageModules(page).then(()=>{if(request===s96RenderRequest&&state.page===page)render();}).catch(error=>{if(request!==s96RenderRequest||state.page!==page)return;const target=$('#app');if(target)target.innerHTML='<section class="card" role="alert"><h2>Bo‘lim modulini yuklab bo‘lmadi</h2><p>'+esc(error.message||String(error))+'</p><button class="btn primary" type="button" data-stage96-retry-module>Qayta urinish</button></section>';});
    return;
  }
  return s96RenderBeforeLazyModules();
};
document.addEventListener('click',event=>{if(event.target?.closest?.('[data-stage96-retry-module]')){event.preventDefault();for(const [id,status] of Object.entries(s96ModuleStatus))if(status==='failed')s96ModuleStatus[id]='idle';render();}});
window.IELTSBoostCoreModules=Object.freeze({version:'96.2.0',ensurePage:s96EnsurePageModules,getStatus:()=>Object.freeze({...s96ModuleStatus}),getLoaded:()=>Object.keys(s96ModuleStatus).filter(id=>s96ModuleStatus[id]==='ready')});
`;

updated = updated.slice(0,insertionPoint) + loader + updated.slice(insertionPoint);

fs.writeFileSync(corePath, updated);
console.log('Updated legacy-core bytes', Buffer.byteLength(updated), 'original', Buffer.byteLength(original));
