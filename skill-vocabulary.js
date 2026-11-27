/* Stage 96 skill module: vocabulary. Extracted from the verified Stage 92 compatibility runtime. */
export const id = 'vocabulary';
export const version = '96.2.0-vocabulary-module';
export function install(ctx) {
  'use strict';
// Stage 56 · demand-loaded full vocabulary index (19K entries).
async function s56EnsureFullVocabulary(){
  if(ctx.S56_FULL_VOCABULARY_LOADED)return{loaded:true,count:ctx.WORDS.length,source:'bundled'};
  if(ctx.S56_FULL_VOCABULARY_PROMISE)return ctx.S56_FULL_VOCABULARY_PROMISE;
  ctx.S56_FULL_VOCABULARY_PROMISE=(async()=>{
    const arch=window.IELTSBoostArchitecture;
    const loader=window.IELTSBoostVocabularyShardLoader;
    if(!loader||loader.version!=='118.0.0-vocabulary-shards')throw new Error('Stage118 shared vocabulary shard loader is unavailable.');
    try{if(arch?.getModule('vocabulary-index')){arch.assertDependencies('vocabulary-index');arch.setModuleStatus('vocabulary-index','loading');}}catch(e){throw e;}
    const words=await loader.loadAll();
    if(!Array.isArray(words)||words.length!==ctx.S56_VOCABULARY_WORD_COUNT)throw new Error('Vocabulary shards failed the 19K word-count check.');
    const seen=new Set();for(let index=0;index<words.length;index++){const word=words[index],expectedId=index+1;if(!word||word.id!==expectedId||typeof word.word!=='string'||!word.word.trim())throw new Error('Vocabulary shards contain a missing, invalid or unordered canonical ID: '+expectedId);seen.add(word.id);}
    for(const coreWord of ctx.DATA.words){if(!seen.has(coreWord.id))throw new Error('Core vocabulary ID missing from full index: '+coreWord.id);}
    ctx.WORDS=words;
    ctx.P36_10K=ctx.WORDS.slice(0,10000);
    ctx.P36_10K_IPA_BOTH=ctx.P36_10K.filter(w=>w.ipa_us&&w.ipa_uk).length;
    ctx.P36_10K_OFFLINE_GLOSS=ctx.P36_10K.filter(w=>w.meaning_en&&w.uzbek&&w.example&&w.part_of_speech).length;
    ctx.S56_FULL_VOCABULARY_LOADED=true;
    const status=loader.getStatus();
    ctx.S56_VOCABULARY_DIGEST_VERIFIED=status.manifestDigest==='verified';
    if(arch?.getModule('vocabulary-index'))arch.setModuleStatus('vocabulary-index','ready');
    return{loaded:true,count:ctx.WORDS.length,shards:status.totalShards,bytes:status.loadedWords,sha256:status.manifestDigest};
  })().catch(error=>{try{if(window.IELTSBoostArchitecture?.getModule('vocabulary-index'))window.IELTSBoostArchitecture.setModuleStatus('vocabulary-index','failed',error);}catch(_){};throw error;}).finally(()=>{if(!ctx.S56_FULL_VOCABULARY_LOADED)ctx.S56_FULL_VOCABULARY_PROMISE=null;});
  return ctx.S56_FULL_VOCABULARY_PROMISE;
}

// Stage120: the recall game loads only five complete records after reading the compact metadata index.
async function s56EnsureVocabularyGamePool() {
  if (ctx.S56_VOCABULARY_GAME_POOL_READY) return { loaded: true, count: ctx.S56_VOCABULARY_GAME_POOL.length, source: 'selective-game-pool' };
  if (ctx.S56_VOCABULARY_GAME_POOL_PROMISE) return ctx.S56_VOCABULARY_GAME_POOL_PROMISE;
  ctx.S56_VOCABULARY_GAME_POOL_PROMISE = (async () => {
    const loader = window.IELTSBoostVocabularyShardLoader;
    if (!loader || loader.version !== '118.0.0-vocabulary-shards') throw new Error('Stage118 shared vocabulary shard loader is unavailable.');
    const index = await loader.loadSearchIndex();
    const ids = index.filter(row => row.id <= 10000 && row.complete === true && row.uzbek && row.meaning_en && row.word).slice(0, 5).map(row => row.id);
    if (ids.length < 5) throw new Error('Vocabulary Recall uchun beshta to‘liq yozuv topilmadi.');
    const records = await loader.loadIds(ids);
    if (records.length !== 5 || records.some((row, i) => !row || row.id !== ids[i] || !row.word || !row.meaning_en || !row.uzbek)) throw new Error('Vocabulary Recall yozuvlari ID/mazmun tekshiruvidan o‘tmadi.');
    ctx.S56_VOCABULARY_GAME_POOL = records;
    ctx.S56_VOCABULARY_GAME_POOL_READY = true;
    // Do not mutate the 672-word bootstrap list or mark the full 19K dataset as loaded.
    loader.releaseShards([]);
    return { loaded: true, count: records.length, source: 'selective-game-pool', fullDatasetLoaded: false };
  })().catch(error => { ctx.S56_VOCABULARY_GAME_POOL = []; ctx.S56_VOCABULARY_GAME_POOL_READY = false; throw error; }).finally(() => { if (!ctx.S56_VOCABULARY_GAME_POOL_READY) ctx.S56_VOCABULARY_GAME_POOL_PROMISE = null; });
  return ctx.S56_VOCABULARY_GAME_POOL_PROMISE;
}
function s56NeedsVocabularyGamePool(){return ctx.state.page==='language'&&ctx.state.languageTab!=='patterns'&&ctx.state.vocabularyGameMode===true;}
function s56LoadingView(host,message,isError=false){
  ctx.header();
  host.innerHTML=`<section class="card s56-vocab-loader" role="${isError?'alert':'status'}" aria-live="${isError?'assertive':'polite'}"><div class="eyebrow">VOCABULARY INTELLIGENCE · 19K INDEX</div><h1>${isError?'Lug‘at indeksini yuklab bo‘lmadi':'To‘liq lug‘at tayyorlanmoqda'}</h1><p>${message}</p>${isError?'<button type="button" class="btn primary" data-s56-vocab-retry>Qayta urinish</button>':'<div class="s56-loader-track" aria-hidden="true"><i></i></div><small>84 kunlik asosiy so‘zlar esa hozirdanoq mavjud.</small>'}</section>`;
}
function s56AccessibleLabel(control,index){
  const explicit=control.getAttribute('aria-label')||control.getAttribute('aria-labelledby');
  if(explicit)return null;
  if(control.labels?.length){const label=Array.from(control.labels).map(x=>x.textContent.trim()).join(' ').replace(/\s+/g,' ');if(label)return null;}
  const wrapped=control.closest('label');
  if(wrapped&&wrapped.textContent.replace(control.value||'','').trim())return null;
  const field=control.closest('.field,.p33-field,.p36-label,.s51-install-steps,.card');
  const label=field?.querySelector('.label, label > span, h2, h3, h4')?.textContent?.trim();
  const hint=control.getAttribute('placeholder')||control.getAttribute('name')||control.id;
  return (label||hint||`${control.tagName.toLowerCase()} ${index+1}`).replace(/\s+/g,' ').slice(0,120);
}
function s56EnhanceAccessibility(){
  const host=ctx.$('#app');if(!host)return;
  host.querySelectorAll('input:not([type="hidden"]),select,textarea').forEach((control,index)=>{const label=s56AccessibleLabel(control,index);if(label&&!control.hasAttribute('aria-label'))control.setAttribute('aria-label',label);if(!control.id)control.id=`s56-field-${index+1}`;});
  host.querySelectorAll('button').forEach(button=>{if(button.getAttribute('aria-label')||button.getAttribute('aria-labelledby'))return;const text=button.textContent.trim().replace(/\s+/g,' ');if(text)return;const fallback=button.getAttribute('title')||button.dataset.action||button.dataset.page||button.dataset.p36Game||button.dataset.p33Module;if(fallback)button.setAttribute('aria-label',String(fallback).replace(/[-_]/g,' '));});
  host.querySelectorAll('img').forEach(image=>{if(!image.loading)image.loading='lazy';if(!image.decoding)image.decoding='async';});
  document.querySelectorAll('#nav [data-page],#mobileBottom [data-page]').forEach(button=>{const page=button.dataset.page;const active=page===ctx.state.page||(ctx.state.page==='practice'&&page==='practice')||(ctx.state.page==='language'&&page==='language')||(ctx.state.page==='library'&&page==='library')||(ctx.state.page==='mastery'&&page==='mastery');if(active)button.setAttribute('aria-current','page');else button.removeAttribute('aria-current');});
}
const s56PreviousRender=ctx.render;
ctx.render=function(){
  if(s56NeedsVocabularyGamePool()&&!ctx.S56_VOCABULARY_GAME_POOL_READY){
    const host=ctx.$('#app');if(!host)return;
    s56LoadingView(host,'Vocabulary Recall maxsus missiyasi uchun to‘liq 19K dataset tekshirilmoqda. Oddiy lug‘at qidiruvi yengil metadata va joriy sahifa shardlaridan foydalanadi.');
    if(!ctx.S56_VOCABULARY_GAME_POOL_PROMISE)s56EnsureVocabularyGamePool().then(()=>{if(s56NeedsVocabularyGamePool())ctx.render();}).catch(error=>s56LoadingView(host,`${error.message||error} Progress ma’lumotlari o‘zgartirilmadi. HTTPS/localhost va vocabulary search/shard fayllarini tekshir.`,true));
    return;
  }
  s56PreviousRender();
  s56EnhanceAccessibility();
};
document.addEventListener('click',event=>{if(event.target.closest('[data-s56-vocab-retry]')){if(!ctx.S56_VOCABULARY_GAME_POOL_READY){ctx.S56_VOCABULARY_GAME_POOL_PROMISE=null;s56EnsureVocabularyGamePool().then(()=>ctx.render()).catch(error=>s56LoadingView(ctx.$('#app'),error.message||String(error),true));}}},true);
// Gate vocabulary-only missions so they never run against the 672-word bootstrap subset.
document.addEventListener('click',event=>{
  if(ctx.S56_VOCABULARY_GAME_POOL_READY||ctx.S56_FULL_VOCABULARY_LOADED)return;
  const target=event.target.closest('[data-start-game],[data-p36-game],[data-p33-module]');if(!target)return;
  const needs=target.dataset.startGame==='vocab-recall'||target.dataset.p36Game==='vocabulary'||target.dataset.p33Module==='vocabulary';
  if(!needs)return;
  event.preventDefault();event.stopImmediatePropagation();
  const host=ctx.$('#app');if(host)s56LoadingView(host,'Vocabulary Recall missiyasi uchun to‘liq 19K indeks tekshirilmoqda.');
  s56EnsureVocabularyGamePool().then(()=>{if(target.isConnected)target.click();else ctx.render();}).catch(error=>s56LoadingView(ctx.$('#app'),error.message||String(error),true));
},true);
window.IELTSBoostPerformance=Object.freeze({release:'56.0.0-stage120-selective-game-pool',ensureFullVocabulary:s56EnsureFullVocabulary,ensureVocabularyGamePool:s56EnsureVocabularyGamePool,getVocabularyStatus:()=>Object.freeze({loaded:ctx.S56_FULL_VOCABULARY_LOADED,count:ctx.WORDS.length,expected:ctx.S56_VOCABULARY_WORD_COUNT,fullDatasetLoaded:ctx.S56_FULL_VOCABULARY_LOADED,gamePoolReady:ctx.S56_VOCABULARY_GAME_POOL_READY,gamePoolCount:ctx.S56_VOCABULARY_GAME_POOL.length,digestVerified:ctx.S56_VOCABULARY_DIGEST_VERIFIED}),getSearchCacheStats:()=>Object.freeze({vocabulary:ctx.S56_VX_NORMAL_CACHE.size,advanced:ctx.S56_P36_NORMAL_CACHE.size})});


  return Object.freeze({ ensureFullVocabulary: s56EnsureFullVocabulary, ensureVocabularyGamePool: s56EnsureVocabularyGamePool, getNeedsVocabularyGamePool: s56NeedsVocabularyGamePool, getVocabularyStatus: () => Object.freeze({ loaded: ctx.S56_FULL_VOCABULARY_LOADED, count: ctx.WORDS.length, expected: ctx.S56_VOCABULARY_WORD_COUNT, fullDatasetLoaded: ctx.S56_FULL_VOCABULARY_LOADED, gamePoolReady: ctx.S56_VOCABULARY_GAME_POOL_READY, gamePoolCount: ctx.S56_VOCABULARY_GAME_POOL.length, digestVerified: ctx.S56_VOCABULARY_DIGEST_VERIFIED }) });
}
