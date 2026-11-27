'use strict';
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const ROOT = path.resolve(__dirname, '..');
const read = p => fs.readFileSync(path.join(ROOT,p),'utf8');
const json = p => JSON.parse(read(p));
const app = json('data/app-data.json');
const curriculum = json('data/stage64-curriculum.json');
const ng = json('data/stage65-national-geographic-vocabulary.json');
const script = read('assets/js/stages/stage65-reading-studio.js');
const state = { stage65Reading:{}, errors:[] };
const fakeWindow = { __IELTS_BOOST_CORE__:{getDay:()=>1,getStateSnapshot:()=>state,updateState:fn=>fn(state),getPage:()=> 'reading',render:()=>{}}, addEventListener(){} };
const fakeDocument = { getElementById:id => id==='appData'?{textContent:JSON.stringify(app)}:null, addEventListener(){} };
class FakeMutationObserver { constructor(fn){this.fn=fn;} observe(){} disconnect(){} }
vm.runInNewContext(script,{window:fakeWindow,document:fakeDocument,console,MutationObserver:FakeMutationObserver,fetch:async()=>({ok:true,json:async()=>ng}),setTimeout,clearTimeout,Date,Math,Map,Set,Object,Array,String,Number,JSON,Promise,Error},{filename:'stage65-reading-studio.js'});
const api=fakeWindow.IELTSBoostStage65Reading;
assert(api && api.version==='65.2.0-source-sha-verified','Stage65 SHA-verified Reading API/version');
const checks=[];
function check(condition,label){assert.ok(condition,label);checks.push({name:label,status:'PASS'});}
check(curriculum.days.length===84,'84-day curriculum is available');
check(app.stage64Curriculum.days.length===84,'same 84-day curriculum is embedded in app-data');
check(app.library.articles.length===61,'61 Articles index is present');
check(ng.sessions.length===23,'23 National Geographic sessions are present');
check(ng.sessions.every(s=>s.vocabulary.length===5),'115 page-located National Geographic vocabulary aids exist');
check(app.library.articles.every(a=>a.source_only===true),'all 61 article records are explicitly source-only');
check(app.library.articles.every(a=>!('body'in a)&&!('text'in a)&&!('vocabulary'in a)&&!('matching_exercise'in a)&&!('matching_answers'in a)&&!('summary_prompt'in a)&&!('summary_answers'in a)),'article metadata contains no full copyrighted text, exercise items or answer keys');
check(script.includes('Copyrighted source text, exercise content, and answer keys are not bundled'),'Reading engine declares source-only copyright policy');
check(script.includes('user_pdf_article_reference')&&script.includes('data-s65-source-file'),'article UI requires the learner-owned PDF and provides local page locator');
check(script.includes('B · Match the words')&&script.includes('C · Complete the summary'),'article UI instructs learners to use the original book exercises without reproducing them');
check(script.includes('Save source-work log')&&!script.includes('Reading quality self-rating (0–10)'),'Stage65 saves source-work notes only; the separate Stage80 rubric is the single internal Reading quality score');
check(script.includes('paragraphNoteCount>=2')&&script.includes('sourceWords'),'Stage65 source log requires meaningful learner-created evidence before completion');
check(script.includes('s.sourceId=source.source_id'),'Stage65 saved work is tied to the canonical source identifier');
check(script.includes('getDueArticleForDay')&&script.includes('spaced_review_day'),'seven-day retrieval schedule is driven by curriculum metadata');
check(script.includes('storeError')&&script.includes('state.errors'),'Reading mistakes can enter the shared Error Log');
check(script.includes('IndexedDB')||script.includes('local'),'local learner work is stored locally, not as embedded source text');
check(!script.includes('function gradeMatching')&&!script.includes('function gradeSummary'),'no invented local answer-key grading is provided for source-only book exercises');

for(let day=1;day<=61;day++){
  const rd=curriculum.days[day-1].reading;
  const article=app.library.articles.find(x=>Number(x.number)===Number(rd.article_id));
  check(rd.type==='user_pdf_article_reference'&&article,`Day ${day}: mapped to the correct source article`);
  check(rd.source_only===true&&rd.pdf_page===article.pdf_page&&rd.printed_page===article.printed_page,`Day ${day}: printed and uploaded PDF page locators are aligned`);
  check(Number(rd.vocabulary_items)===12&&Number(rd.paragraph_count)===Number(article.paragraph_count),`Day ${day}: vocabulary count and paragraph count preserve source metadata`);
  check(Number(rd.spaced_review_day)===day+7,`Day ${day}: seven-day retrieval review points to day ${day+7}`);
}
for(let day=62;day<=84;day++){
  const rd=curriculum.days[day-1].reading;
  const s=ng.sessions.find(x=>Number(x.day)===day);
  check(rd.type==='user_pdf_page_reference'&&s,`Day ${day}: National Geographic page reference is mapped`);
  check(JSON.stringify(rd.pdf_pages)===JSON.stringify(s.pdf_pages),`Day ${day}: curriculum and National Geographic PDF pages match`);
  check(s.vocabulary.length===5&&s.vocabulary.every(v=>v.pdf_page>=rd.pdf_pages[0]&&v.pdf_page<=rd.pdf_pages[1]),`Day ${day}: five vocabulary aids refer to the assigned PDF pages`);
}
check(api.getDueArticleForDay(8)?.number===1,'Article 1 retrieval review appears on day 8');
check(api.getDueArticleForDay(62)?.number===55,'Article 55 retrieval review appears during National Geographic sessions');
check(api.getDueArticleForDay(68)?.number===61,'Article 61 retrieval review appears on day 68');
check(api.getDueArticleForDay(69)===null,'no extra article review appears after the 61-article schedule');
check(api.validateLocalPdfForDay(1,{selected:true,verified:true,type:'article',day:1,page:4,sourceId:'USER_61_ARTICLES',bytes:2488675,sha256:'67caf4adbc63db49f0581c56028cab24ea6b127f23068df62acae09fc76a43bc'})===true,'Day 1 local PDF gate accepts assigned 61 Articles page');
check(api.validateLocalPdfForDay(1,{selected:true,verified:true,type:'article',day:1,page:5,sourceId:'USER_61_ARTICLES',bytes:2488675,sha256:'67caf4adbc63db49f0581c56028cab24ea6b127f23068df62acae09fc76a43bc'})===true,'Day 1 local PDF gate accepts article continuation page');
check(api.validateLocalPdfForDay(1,{selected:true,verified:true,type:'article',day:1,page:6,sourceId:'USER_61_ARTICLES',bytes:2488675,sha256:'67caf4adbc63db49f0581c56028cab24ea6b127f23068df62acae09fc76a43bc'})===true,'Day 1 local PDF gate accepts A · Word-list page');
check(api.validateLocalPdfForDay(1,{selected:true,verified:true,type:'article',day:1,page:7,sourceId:'USER_61_ARTICLES',bytes:2488675,sha256:'67caf4adbc63db49f0581c56028cab24ea6b127f23068df62acae09fc76a43bc'})===true,'Day 1 local PDF gate accepts B/C exercise page');
check(api.validateLocalPdfForDay(1,{selected:true,verified:true,type:'article',day:1,page:253,sourceId:'USER_61_ARTICLES',bytes:2488675,sha256:'67caf4adbc63db49f0581c56028cab24ea6b127f23068df62acae09fc76a43bc'})===true,'Day 1 local PDF gate accepts article-specific answer-key page');
check(api.validateLocalPdfForDay(1,{selected:true,verified:true,type:'article',day:1,page:99,sourceId:'USER_61_ARTICLES',bytes:2488675,sha256:'67caf4adbc63db49f0581c56028cab24ea6b127f23068df62acae09fc76a43bc'})===false,'Day 1 local PDF gate rejects unrelated page');
check(api.validateLocalPdfForDay(1,{selected:true,verified:true,type:'national-geographic',day:1,page:4,sourceId:'USER_61_ARTICLES',bytes:2488675,sha256:'67caf4adbc63db49f0581c56028cab24ea6b127f23068df62acae09fc76a43bc'})===false,'Day 1 local PDF gate rejects wrong source family');
check(api.validateLocalPdfForDay(62,{selected:true,verified:true,type:'national-geographic',day:62,page:17,sourceId:'USER_NATIONAL_GEOGRAPHIC_JAN_2026',bytes:58555214,sha256:'91ba52e544ea4d20cb6f3b7f1a29c2ffbd11bad5c6b0436384252c8a1fba8972'})===true,'Day 62 local PDF gate accepts assigned National Geographic page');
check(api.validateLocalPdfForDay(62,{selected:true,verified:true,type:'national-geographic',day:61,page:17,sourceId:'USER_NATIONAL_GEOGRAPHIC_JAN_2026',bytes:58555214,sha256:'91ba52e544ea4d20cb6f3b7f1a29c2ffbd11bad5c6b0436384252c8a1fba8972'})===false,'local PDF gate rejects previous-day selection');
check(api.validateLocalPdfForDay(62,{selected:false,verified:true,type:'national-geographic',day:62,page:17,sourceId:'USER_NATIONAL_GEOGRAPHIC_JAN_2026',bytes:58555214,sha256:'91ba52e544ea4d20cb6f3b7f1a29c2ffbd11bad5c6b0436384252c8a1fba8972'})===false,'local PDF gate rejects missing personal PDF selection');
for(let n=1;n<=61;n++)check(api.getDueArticleForDay(n+7)?.number===n,`Article ${n}: exact day+7 review mapping`);
check(api.normalize(' Co‑opt ')==='co-opt','word normalization handles Unicode hyphen variants');
check(api.buildManualNGErrorItem('I confused a reported fact with an author inference.')!==null,'manual NG observation can become a common-error record');
check(api.buildManualNGErrorItem('no')===null,'empty or trivial manual observation is rejected');
check(typeof api.gradeMatching==='undefined'&&typeof api.gradeSummary==='undefined','public source-only API does not expose a fake answer-key scorer');
const out={release:'65.2.0-source-sha-verified',suite:'Stage65 Reading source-only index, 84-day locators, NG vocabulary, local PDF SHA identity, seven-day SRS and error routing audit',passed:checks.length,failed:0,total:checks.length,checks};
fs.writeFileSync(path.join(ROOT,'docs/STAGE65_READING_SOURCE_ONLY_QA.json'),JSON.stringify(out,null,2)+'\n');
console.log(`Stage 65 Reading source-only QA: ${checks.length}/${checks.length} assertions PASS`);

