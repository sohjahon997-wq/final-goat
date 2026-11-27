'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const ROOT=path.resolve(__dirname,'..');
const data=JSON.parse(fs.readFileSync(path.join(ROOT,'data/stage69-resource-intelligence.json'),'utf8'));
const handlers={};const statusNodes=new Map();let fetchCount=0,created=0,revoked=[],clickedInput=0,lastLink=null;
const fileInput={click(){clickedInput++;}};
const document={
  addEventListener(type,fn){handlers[type]=fn;},
  querySelector(sel){const m=sel.match(/data-s69-status="([^"]+)"/);if(m){if(!statusNodes.has(m[1]))statusNodes.set(m[1],{textContent:'',classList:{toggle(){}}});return statusNodes.get(m[1]);}if(sel.includes('data-s69-file'))return fileInput;return null;},
  querySelectorAll(){return [];},
  getElementById(){return null;},
  createElement(tag){assert.equal(tag,'a');lastLink={href:'',target:'',rel:'',hidden:false,click(){this.wasClicked=true;},remove(){this.wasRemoved=true;}};return lastLink;},
  body:{appendChild(){}}
};
const window={addEventListener(type,fn){handlers['window:'+type]=fn;}};
const URLApi={createObjectURL(){created++;return 'blob:local-pdf-test';},revokeObjectURL(x){revoked.push(x);}};
const sandbox={window,document,Map,URL:URLApi,CSS:{escape:x=>x},fetch:async(url,options)=>{fetchCount++;assert.equal(url,'./data/stage69-resource-intelligence.json');assert.equal(options.credentials,'same-origin');return {ok:true,json:async()=>data};},console,Number,String,Math};
vm.runInNewContext(fs.readFileSync(path.join(ROOT,'assets/js/stages/stage69-resource-intelligence.js'),'utf8'),sandbox,{filename:'stage69-resource-intelligence.js'});
const api=window.IELTSBoostStage69ResourceIntelligence;const checks=[];
async function main(){
  assert.equal(api.version,'69.0.0');checks.push('module version exposes Stage69 API');
  const init=await api.init();assert.deepEqual({...init},{ready:true,resourceCount:13,readingDays:84,articles:61,challenge:30,nationalGeographicSessions:23,barronsTests:6});checks.push('registry initializes and validates all required map counts');
  assert.equal(fetchCount,1);assert.equal(window.__IELTS_BOOST_STAGE69_READY__,true);checks.push('registry fetched once and ready flag set');
  const html=api.render();assert(html.includes('Resource Intelligence'));assert(html.includes('National Geographic'));assert(html.includes('30-Day Reading Challenge'));assert(html.includes('Barron’s IELTS Practice Exams'));checks.push('render outputs complete catalogue and all source-map sections');
  assert.equal((html.match(/data-s69-open="USER_61_ARTICLES"/g)||[]).length,61);assert.equal((html.match(/data-s69-open="USER_NATIONAL_GEOGRAPHIC_JAN_2026"/g)||[]).length,23);assert.equal((html.match(/data-s69-open="USER_READING_CHALLENGE_30"/g)||[]).length,30);checks.push('render includes 61 + 23 + 30 individual PDF page buttons');
  const change=handlers.change;const bad={dataset:{s69File:'USER_61_ARTICLES'},files:[{type:'text/plain',name:'notes.txt'}],value:''};change({target:{closest:sel=>sel==='[data-s69-file]'?bad:null}});assert.match(statusNodes.get('USER_61_ARTICLES').textContent,/Faqat PDF/);assert.equal(created,0);checks.push('non-PDF file is rejected without creating an object URL');
  const good={dataset:{s69File:'USER_61_ARTICLES'},files:[{type:'application/pdf',name:'61_Articles_for_IELTS.pdf',size:1024*1024}],value:''};change({target:{closest:sel=>sel==='[data-s69-file]'?good:null}});assert.equal(created,1);assert.match(statusNodes.get('USER_61_ARTICLES').textContent,/61_Articles_for_IELTS\.pdf/);checks.push('valid PDF is opened as a local browser object URL');
  const open={dataset:{s69Open:'USER_61_ARTICLES',s69Page:'31'}};let prevented=false;handlers.click({target:{closest:sel=>sel==='[data-s69-open]'?open:null},preventDefault(){prevented=true;}});assert(prevented);assert.equal(lastLink.href,'blob:local-pdf-test#page=31');assert.equal(lastLink.wasClicked,true);checks.push('page locator opens the selected local PDF at the correct page fragment');
  const noFileOpen={dataset:{s69Open:'USER_CAMBRIDGE_IELTS_18',s69Page:'32'}};handlers.click({target:{closest:sel=>sel==='[data-s69-open]'?noFileOpen:null},preventDefault(){}});assert.equal(clickedInput,1);checks.push('opening an unselected source prompts the matching local file picker');
  handlers['window:beforeunload']();assert.deepEqual(revoked,['blob:local-pdf-test']);checks.push('local object URL is revoked on page unload');
  assert.equal(fetchCount,1);checks.push('no PDF upload request is made by the resource viewer');
  const out={release:'69.0.0-resource-intelligence',suite:'Stage69 Resource Hub UI/render and local PDF interaction harness',passed:checks.length,failed:0,total:checks.length,checks:checks.map(name=>({name,status:'PASS'})),method:'Node VM with mocked DOM, fetch and URL APIs; checks generated page controls, local-file validation, page fragments and object URL cleanup. It is not a real browser/device acceptance test.'};
  fs.writeFileSync(path.join(ROOT,'docs/STAGE69_RESOURCE_UI_QA.json'),JSON.stringify(out,null,2)+'\n');
  console.log(`Stage 69 Resource UI QA: ${out.passed}/${out.total} PASS`);
}
main().catch(e=>{console.error(e);process.exit(1);});
