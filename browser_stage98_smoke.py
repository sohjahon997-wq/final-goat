#!/usr/bin/env python3
"""Stage98 Chromium smoke with local source fixtures and mocked speechSynthesis."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json, sys
BASE=Path(__file__).resolve().parents[1]
manifest=json.loads((BASE/'data/stage98-listening-mocks.json').read_text())
days={str(i):json.loads((BASE/f'data/days/day-{i:02d}.json').read_text()) for i in range(1,9)}
checks=[]
def ck(name,ok,detail=''):
 checks.append({'name':name,'pass':bool(ok),'detail':str(detail)[:500]})
 print(('PASS' if ok else 'FAIL')+' · '+name+((' — '+str(detail)) if detail else ''),flush=True)
try:
 with sync_playwright() as p:
  browser=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
  page=browser.new_page(viewport={'width':1440,'height':920})
  errors=[]
  page.on('pageerror',lambda e:errors.append('page:'+str(e)))
  page.on('console',lambda m:errors.append('console:'+m.text) if m.type=='error' else None)
  page.set_content('''<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body><main id="app"><section class="page-head"><h1>Mock Exam Studio</h1></section><div class="grid two"></div></main></body></html>''')
  page.evaluate(r'''data => {
    const baseSetTimeout=window.setTimeout.bind(window);
    window.setTimeout=(fn,ms,...args)=>baseSetTimeout(fn,Math.min(Number(ms)||0,3),...args);
    const state={};
    window.__IELTS_BOOST_CORE__={getPage:()=> 'mock',getStateSnapshot:()=>JSON.parse(JSON.stringify(state)),updateState:(fn)=>{fn(state);return JSON.parse(JSON.stringify(state));}};
    window.__S98_FIXTURES__=data;
    window.fetch=async (url)=>{
      const s=String(url);
      if(s.includes('stage98-listening-mocks.json')) return {ok:true,status:200,json:async()=>data.manifest};
      const m=s.match(/day-(\d{2})\.json/); if(m&&data.days[String(Number(m[1]))]) return {ok:true,status:200,json:async()=>data.days[String(Number(m[1]))]};
      return {ok:false,status:404,json:async()=>({})};
    };
    window.__speechLog=[];
    const voices=[
      {name:'English Female Voice',lang:'en-GB',voiceURI:'test-female-en-gb',localService:true},
      {name:'English Male Voice',lang:'en-GB',voiceURI:'test-male-en-gb',localService:true}
    ];
    Object.defineProperty(window,'speechSynthesis',{configurable:true,value:{getVoices:()=>voices,cancel:()=>{},addEventListener:()=>{},speak:(u)=>{window.__speechLog.push({text:u.text,voice:u.voice?.voiceURI||''});window.setTimeout(()=>u.onend?.(),0);}}});
    Object.defineProperty(window,'SpeechSynthesisUtterance',{configurable:true,value:function(text){this.text=text;this.voice=null;this.lang='en-GB';this.rate=1;this.pitch=1;this.volume=1;}});
    window.confirm=()=>true;
  }''', {'manifest':manifest,'days':days})
  page.add_style_tag(path=str(BASE/'assets/css/stage98-listening-mock-voice.css'))
  page.add_script_tag(path=str(BASE/'assets/js/stages/stage98-listening-mock-voice.js'))
  launcher=page.locator('#s98-launch-card')
  launcher.wait_for(timeout=5000)
  ck('Listening Mock Lab launcher mounts on Mock Exam route',launcher.count()==1)
  launcher.locator('[data-s98-open]').click()
  page.wait_for_selector('.s98-library-view',timeout=5000)
  ck('10 curated mock cards and dual voice studio load',page.locator('.s98-test-card').count()==10 and page.locator('[data-s98-voice="female"]').count()==1 and page.locator('[data-s98-voice="male"]').count()==1)
  page.locator('[data-s98-preview="female"]').click()
  page.locator('[data-s98-preview="male"]').click()
  preview=page.evaluate('window.__speechLog.slice(-2)')
  ck('Female/Male voice preview buttons invoke two different voice IDs',len(preview)==2 and preview[0]['voice']=='test-female-en-gb' and preview[1]['voice']=='test-male-en-gb')
  speech_start=page.evaluate('window.__speechLog.length')
  page.locator('[data-s98-start="mock-01"]').click()
  try: page.wait_for_selector('.s98-exam-view',timeout=12000)
  except Exception:
   print('START_STATE',page.evaluate('window.__IELTS_BOOST_CORE__.getStateSnapshot().stage98Listening'),flush=True)
   print('START_BODY',page.locator('#s98-body').inner_text()[:1200],flush=True)
   print('START_ERRORS',errors,flush=True)
   raise
  ck('Mock 01 loads exactly 40 question navigator slots and four sections',page.locator('.s98-qnav-item').count()==40 and page.locator('.s98-section-tabs button').count()==4)
  ck('30-minute Listening timer is initialized',page.locator('#s98-time').inner_text()=='30:00',page.locator('#s98-time').inner_text())
  ck('Selected native voice names are visible in exam', 'English Female Voice' in page.locator('.s98-exam-top').inner_text() and 'English Male Voice' in page.locator('.s98-exam-top').inner_text())
  page.locator('[data-s98-action="play-section"][data-section="0"]').click()
  page.wait_for_function("document.querySelector('.s98-audio-controls .s98-done-pill')?.textContent.includes('completed')",timeout=10000)
  speech=page.evaluate('window.__speechLog')
  played=page.evaluate("window.__IELTS_BOOST_CORE__.getStateSnapshot().stage98Listening.activeAttempt.playedSections[0]")
  genders={x['voice'] for x in speech[speech_start:]}
  ck('Native playback alternates both selected voices through Host/Guest dialogue',played and {'test-female-en-gb','test-male-en-gb'}.issubset(genders),f'voices used={sorted(genders)}; utterances={len(speech)-speech_start}')
  ck('One-play section is marked complete and cannot be replayed',page.locator('.s98-done-pill').count()==1 and page.locator('[data-s98-action="play-section"][data-section="0"]').count()==0)
  # Answer using the source key from all 8 day records; answer updates persist after every selection.
  page.evaluate('''() => {
    const state=window.__IELTS_BOOST_CORE__.getStateSnapshot().stage98Listening.activeAttempt;
    const questions=state.days.flatMap(n=>window.__S98_FIXTURES__.days[String(n)].core.listening.questions);
    for(let i=1;i<=40;i++){
      document.querySelector(`[data-s98-nav="${i}"]`).click();
      const radio=document.querySelector(`[data-s98-answer="${i}"][value="${questions[i-1].answer}"]`);
      if(!radio)throw new Error('Missing answer radio '+i);
      radio.checked=true;radio.dispatchEvent(new Event('change',{bubbles:true}));
    }
  }''')
  page.wait_for_timeout(100)
  ck('Answers for all forty source questions are saved to Stage95 core state',page.evaluate("Object.keys(window.__IELTS_BOOST_CORE__.getStateSnapshot().stage98Listening.activeAttempt.answers).length") == 40)
  page.locator('[data-s98-nav="2"]').click()
  page.locator('[data-s98-flag="2"]').click()
  ck('Flagged question is reflected in the question navigator',page.locator('[data-s98-nav="2"].flagged').count()==1)
  page.locator('[data-s98-action="finish"]').click()
  page.wait_for_selector('.s98-result-hero',timeout=5000)
  result=page.locator('.s98-result-hero h2').inner_text()
  ck('Submission produces section scores and exact raw 40/40 score',result.replace(' ','')=='40/40' and page.locator('.s98-section-scores strong').count()==4,result)
  ck('History persists a submitted attempt',page.evaluate("window.__IELTS_BOOST_CORE__.getStateSnapshot().stage98Listening.history.length") == 1)
  page.locator('[data-s98-action="back-library"]').first.click()
  page.wait_for_selector('.s98-library-view')
  page.locator('[data-s98-review]').click()
  page.wait_for_selector('.s98-review-view')
  ck('Saved attempt can be reopened from recent history',page.locator('.s98-review-item').count()==40)
  page.locator('[data-s98-action="close"]').click()
  page.set_viewport_size({'width':390,'height':844})
  launcher.locator('[data-s98-open]').click()
  page.wait_for_selector('.s98-library-view')
  mobile=page.locator('.s98-test-list').evaluate('(e)=>getComputedStyle(e).gridTemplateColumns')
  ck('Mobile layout collapses mock list to a single column',len(mobile.split())==1,mobile)
  page.keyboard.press('Escape')
  ck('Escape closes the modal and returns focus to its launcher',page.locator('#s98-overlay').is_hidden() and page.evaluate("document.activeElement?.matches('[data-s98-open]')"))
  ck('Browser console and page error logs stay clean',len(errors)==0,json.dumps(errors[:5]))
  browser.close()
except Exception as error:
 print('BROWSER TEST ERROR:',repr(error),file=sys.stderr)
 raise
failed=[x for x in checks if not x['pass']]
report={'release':'98.0.0-listening-mock-voice','suite':'Stage98 Chromium browser smoke with synthetic device voice adapter','passed':len(checks)-len(failed),'failed':len(failed),'total':len(checks),'checks':checks,'scope_note':'SpeechSynthesis is mocked to validate voice routing/role switching; this smoke does not judge the naturalness or availability of physical device voices.'}
(BASE/'docs').mkdir(exist_ok=True); (BASE/'docs'/'STAGE98_BROWSER_QA.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
print(f"\nSTAGE 98 BROWSER SMOKE: {report['passed']}/{report['total']} PASS")
if failed: sys.exit(1)
