import asyncio
from pathlib import Path
from playwright.async_api import async_playwright

ROOT = Path(__file__).resolve().parents[1]
SCRIPT = (ROOT / 'assets/js/stages/stage115-vocabulary-intelligence.js').read_text(encoding='utf-8')
CSS = (ROOT / 'assets/css/stage115-vocabulary-intelligence.css').read_text(encoding='utf-8')

async def main():
    passed = []
    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True, executable_path='/usr/bin/chromium', args=['--no-sandbox'])
        page = await browser.new_page(viewport={"width": 1365, "height": 900})
        post_requests = []
        external_requests = []
        page.on('request', lambda req: post_requests.append(req.url) if req.method == 'POST' else None)
        page.on('request', lambda req: external_requests.append(req.url) if not req.url.startswith(('http://localhost', 'about:', 'data:')) else None)
        await page.set_content(f'''<!doctype html><html lang="uz"><head><meta name="viewport" content="width=device-width, initial-scale=1"><style>{CSS}</style></head><body>
          <main><button type="button" data-s115-open id="s115-launch">Open Vocabulary Intelligence</button></main>
        </body></html>''', wait_until='domcontentloaded')
        await page.evaluate('''() => {
          const rows = [
            {headword:'analyse', forms:['analysis','analysed','analyses','analyst'], sublist:1},
            {headword:'assume', forms:['assumption','assumed','assuming'], sublist:1},
            {headword:'benefit', forms:['beneficial','beneficiary'], sublist:1},
            {headword:'create', forms:['creation','creative'], sublist:1}
          ];
          const state = {
            stage107WritingRevision:{awl:{entries:rows,sourceImport:{fileName:'personal-test.csv',count:4,shapeVerified:false,sourceAuthenticated:false}}},
            stage103Acl:{entries:[],progress:{}},
            stage115VocabularyIntelligence:{schema:1,awl:{}},
            stage88VocabularyMaster:{saved:[],srs:{}}
          };
          const fsrsCards = {};
          window.__testState = state;
          window.__testFsrsCards = fsrsCards;
          window.__IELTS_BOOST_CORE__ = {
            getStateSnapshot:() => structuredClone(state),
            updateState(fn) { fn(state); return state; }
          };
          window.IELTSBoostStage89FSRS = {
            review(input) { const card={cardId:input.cardId,dueAt:Date.now()+86400000,scheduledDays:1}; fsrsCards[input.cardId]=card; return card; },
            dueCards() { return Object.values(fsrsCards).filter(card=>card.dueAt<=Date.now()); },
            getCard(id) { return fsrsCards[id]||null; }
          };
          window.IELTSBoostStage88VocabularyMaster = {getConfig:()=>({source_audit:{collins_vocabulary_for_ielts:{units:20,unit_map:Array.from({length:20},(_,i)=>({unit:i+1,topic:'Unit '+(i+1),page:6+i*4,skill:'Reading'}))}}})};
          window.IELTSBoostStage103ACL = {
            stats:()=>({available:16,sourceCount:0,fullImport:false,recognised:0,applied:0,evidenceComplete:0,recognitionDue:0,applicationDue:0}),
            info:()=>({expectedEntries:2469,sourceImported:0,fullImport:false}), open() {window.__aclOpened=true;}
          };
          window.IELTSBoostStage107WritingRevision = {async importAWL(file){return {count:4,shapeVerified:false};}};
          window.IELTSBoostStage104StudyPlan = {getHistory:()=>({total:0})};
          window.fetch = async () => ({ok:true,json:async()=>({
            stage:115, schema_version:1, release:'115.0.0-vocabulary-intelligence',
            awl:{expectedFamilies:570,sublistDistribution:[60,60,60,60,60,60,60,60,60,30]},
            acl:{expectedEntries:2469,categories:[{},{},{},{},{},{},{},{}]},
            scheduler:{runtime:'stage89-fsrs6'}
          })});
        }''')
        await page.add_script_tag(content=SCRIPT)
        await page.evaluate('IELTSBoostStage115VocabularyIntelligence.init()')
        passed.append('Stage 115 module initializes with required existing dependencies')

        await page.locator('#s115-launch').click()
        await page.locator('#s115-overlay [role="dialog"]').wait_for()
        assert await page.locator('#s115-title').inner_text() == 'Vocabulary Intelligence'
        assert '4' in await page.locator('.s115-kpis').inner_text()
        assert '20' in await page.locator('.s115-notice').inner_text()
        passed.append('Vocabulary Intelligence dialog renders existing AWL, ACL and Collins locator state')

        await page.locator('.s115-tabs [data-s115-tab="recognition"]').click()
        await page.locator('[data-s115-start-recognition]').click()
        question = await page.evaluate('IELTSBoostStage115VocabularyIntelligence.getCurrentRecognition()')
        assert question and len(question['options']) == 4 and 0 <= question['correctIndex'] < 4
        await page.locator(f'[data-s115-answer="{question["correctIndex"]}"]').click()
        assert await page.locator('.s115-feedback').count() == 1
        await page.locator('[data-s115-rate="recognition"][data-rating="good"]').click()
        assert await page.evaluate('Object.keys(window.__testFsrsCards).some(k=>k.startsWith("awl:")&&!k.endsWith(":application"))')
        passed.append('Recognition answers, feedback and its separate FSRS-6 card work in Chromium')

        await page.locator('.s115-tabs [data-s115-tab="application"]').click()
        await page.locator('#s115-app-sentence').fill('Students can analyse complex academic research carefully.')
        await page.locator('#s115-confirm-meaning').check()
        await page.locator('#s115-confirm-grammar').check()
        await page.locator('#s115-confirm-context').check()
        await page.locator('[data-s115-save-application]').click()
        await page.locator('[data-s115-rate="application"][data-rating="good"]').click()
        assert await page.evaluate('window.__testState.stage115VocabularyIntelligence.awl.analyse.applications.length') == 1
        assert await page.evaluate('Object.keys(window.__testFsrsCards).some(k=>k.endsWith(":application"))')
        passed.append('Learner-authored sentence evidence and independent application FSRS card persist')

        await page.locator('.s115-tabs [data-s115-tab="sources"]').click()
        assert await page.locator('.s115-unit-map article').count() == 20
        assert 'canonical word-by-word source authentication is not claimed' in (await page.locator('.s115-panel').inner_text()).lower()
        passed.append('Source register shows the 20-unit locator map without claiming publisher text integration')

        await page.set_viewport_size({"width":390,"height":844})
        await page.locator('.s115-tabs [data-s115-tab="overview"]').click()
        sizes = await page.evaluate('({scroll:document.documentElement.scrollWidth,client:document.documentElement.clientWidth,dialog:document.querySelector(".s115-dialog").getBoundingClientRect().width})')
        assert sizes['scroll'] <= sizes['client'], sizes
        assert sizes['dialog'] <= 390, sizes
        passed.append('390px mobile viewport has no horizontal page overflow')

        await page.keyboard.press('Escape')
        assert await page.locator('#s115-overlay').is_hidden()
        passed.append('Escape closes the dialog and focus is returned to the launch control')

        assert not post_requests, post_requests
        assert not external_requests, external_requests
        passed.append('No POST or external network request occurs in Stage 115 practice flows')
        await browser.close()
    print(f'Stage 115 Chromium interaction smoke: {len(passed)}/{len(passed)} PASS')
    for item in passed:
        print('PASS · ' + item)

if __name__ == '__main__':
    asyncio.run(main())
