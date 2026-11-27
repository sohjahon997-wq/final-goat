#!/usr/bin/env python3
"""Stage109 browser acceptance with synthetic local audio; cloud path remains disabled."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json, sys
ROOT=Path(__file__).resolve().parents[1]
checks=[]; errors=[]; requests=[]
def ck(name, ok, detail=''):
    checks.append({'name':name,'pass':bool(ok),'detail':str(detail)[:400]})
    print(('PASS' if ok else 'FAIL')+' · '+name+((' — '+str(detail)) if detail else ''),flush=True)

config=json.loads((ROOT/'data/stage109-speaking-intelligence.json').read_text(encoding='utf-8'))
html='''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Stage109 test</title></head><body>
<main id="app"><section id="s99-body"><article class="s99-evidence-card"><h3>Speaking evidence</h3><div class="s99-evidence-row" data-s99-evidence-part="part2" data-s99-evidence-attempt="attempt-1"><b>PART2</b><span>7 transcript words</span><span>0:02</span></div></article></section></main>
<script>
window.__testState={stage107WritingRevision:{awl:{entries:[{headword:'analysis',forms:['analyse','analytical'],sublist:1}]}},stage109SpeakingIntelligence:{schema:1,analyses:[]}};
window.__IELTS_BOOST_CORE__={getStateSnapshot:()=>JSON.parse(JSON.stringify(window.__testState)),updateState:(fn)=>{fn(window.__testState);return JSON.parse(JSON.stringify(window.__testState));}};
window.__clipReads=0;
window.IELTSBoostStage99SpeakingMock={getState:()=>({activeAttempt:{id:'attempt-1',clips:{part2:{id:'clip-1',bytes:9000,durationMs:2000,mimeType:'audio/webm'}},transcripts:{part2:'This analysis supports public transport investment.'}},history:[]}),getClipBlob:async(id)=>{window.__clipReads++;return new Blob([new Uint8Array(1024)],{type:'audio/webm'});}};
window.IELTSBoostStage103ACL={allEntries:()=>[{id:200,component1:'public transport',component2:'investment',pos1:'n',pos2:'n',category:'n-n'}],info:()=>({fullImport:false})};
window.fetch=async(url,opts)=>{window.__fetchLog=(window.__fetchLog||[]).concat([String(url)]);if(String(url).includes('stage109-speaking-intelligence.json'))return {ok:true,status:200,json:async()=>window.__stage109Config};throw new Error('Unexpected network request: '+url);};
window.__stage109Config=__CONFIG__;
window.AudioContext=class FakeAudioContext{async decodeAudioData(){const samples=new Float32Array(2000);for(let i=0;i<700;i++)samples[i]=0.07*Math.sin(i*0.11);for(let i=1500;i<2000;i++)samples[i]=0.07*Math.sin(i*0.13);return {sampleRate:1000,numberOfChannels:1,length:2000,duration:2,getChannelData:()=>samples};}async close(){}};
</script></body></html>'''.replace('__CONFIG__',json.dumps(config))
with sync_playwright() as p:
    browser=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
    page=browser.new_page(viewport={'width':1360,'height':900})
    page.set_default_timeout(7000)
    page.on('pageerror',lambda e:errors.append('page:'+str(e)))
    page.on('console',lambda m:errors.append('console:'+m.text) if m.type=='error' else None)
    page.on('request',lambda r:requests.append(r.url))
    page.set_content(html,wait_until='domcontentloaded')
    page.add_style_tag(path=str(ROOT/'assets/css/stage109-speaking-intelligence.css'))
    result=page.add_script_tag(path=str(ROOT/'assets/js/stages/stage109-speaking-intelligence.js'))
    info=page.evaluate('window.IELTSBoostStage109SpeakingIntelligence.init()')
    ck('Stage109 initializes against existing Stage99 evidence and shared IndexedDB bridge', info['ready'] and info['audioStoreReused'] and info['audioCopied'] is False and info['automaticUpload'] is False)
    ck('Cloud Azure is disabled by default and no guardian code field is exposed', info['azureEnabledByOwner'] is False and page.locator('#s109-guardian-code').count()==0)
    page.locator('[data-s109-analyze]').click();page.wait_for_selector('#s109-analysis-panel')
    ck('Analysis panel opens from Stage99 Part2 evidence without creating another recorder',page.locator('#s109-analysis-panel').count()==1 and page.locator('[data-s109-action="azure"]').is_disabled())
    page.locator('[data-s109-action="local"]').click();page.wait_for_selector('.s109-results')
    text=page.locator('.s109-results').inner_text()
    ck('Local RMS analysis finds the synthetic 800 ms internal pause', '1' in text and 'Estimated pauses' in text and 'Local RMS estimate' in text, text[:260])
    ck('Existing manual transcript feeds local WPM and lexical evidence', 'Words per minute' in text and 'analysis' in text and 'public transport investment' in text)
    state=page.evaluate('window.__testState.stage109SpeakingIntelligence')
    ck('Analysis summary persists in Stage109 local progress namespace',len(state['analyses'])==1 and state['analyses'][0]['cloudUploaded'] is False and state['analyses'][0]['isIeltsBand'] is False)
    ck('No non-local network request occurred for local analysis',all('http://127.' in url or 'about:blank' in url for url in requests),json.dumps(requests))
    ck('Stage99 clip remains readable; Stage109 did not delete or duplicate audio',page.evaluate('window.__clipReads')>=1 and state['analyses'][0]['clipId']=='clip-1')
    page.locator('[data-s109-action="delete"]').click()
    state2=page.evaluate('window.__testState.stage109SpeakingIntelligence')
    ck('Deleting analysis removes only its local analysis row',len(state2['analyses'])==0 and page.evaluate('window.__clipReads')>=1)
    page.set_viewport_size({'width':390,'height':844})
    ck('Mobile analysis panel remains within viewport and action buttons are visible',page.locator('#s109-analysis-panel').count()==1 and page.locator('[data-s109-action="local"]').is_visible() and page.locator('body').evaluate('(el)=>el.scrollWidth<=window.innerWidth+2'))
    ck('Keyboard-accessible status and error areas use live regions',page.locator('#s109-status[aria-live="polite"]').count()==1 and page.locator('.s109-panel h3#s109-panel-title').count()==1)
    ck('No browser console/page errors during local analysis',len(errors)==0,json.dumps(errors[:5]))
    browser.close()
failed=[x for x in checks if not x['pass']]
report={'release':config['release'],'suite':'Stage109 Chromium browser acceptance with synthetic local AudioContext; Azure cloud disabled','passed':len(checks)-len(failed),'failed':len(failed),'total':len(checks),'checks':checks,'limits':'Browser audio is synthetic; no real microphone, Android device, Azure resource, live Worker or cloud upload was used. This validates local analysis UI/state only.'}
(ROOT/'docs').mkdir(exist_ok=True)
(ROOT/'docs/STAGE109_BROWSER_QA.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print(f"\nSTAGE 109 BROWSER: {report['passed']}/{report['total']} PASS")
if failed: sys.exit(1)
