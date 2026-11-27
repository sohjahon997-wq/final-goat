import asyncio, json
from pathlib import Path
from playwright.async_api import async_playwright

ROOT = Path(__file__).resolve().parents[1]
DATA = json.loads((ROOT / 'data/stage113-writing-reference-index.json').read_text(encoding='utf-8'))
SCRIPT = (ROOT / 'assets/js/stages/stage113-writing-calibration.js').read_text(encoding='utf-8')
SIMON_T2 = Path('/mnt/data/ielts-writing-task-2-simon-pdf.pdf')
SIMON_T1 = Path('/mnt/data/writing-task-1-band-9-collection.pdf')
OFFICIAL = Path('/mnt/data/ielts-academic-writing-example-responses-to-parts-1-and-2-with-band-scores-and-examiner-comments.pdf')

async def main():
    passed = []
    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True, executable_path='/usr/bin/chromium', args=['--no-sandbox'])
        page = await browser.new_page()
        post_requests = []
        page.on('request', lambda request: post_requests.append(request.url) if request.method == 'POST' else None)
        await page.set_content('<main id="root"></main>', wait_until='domcontentloaded')
        await page.evaluate("""(data) => {
          window.fetch = async () => ({ ok: true, json: async () => data });
          window.__s113Opened = null;
          document.addEventListener('click', event => {
            const anchor = event.target.closest?.('a[rel="noopener noreferrer"]');
            if (anchor && anchor.href.startsWith('blob:')) {
              window.__s113Opened = anchor.href;
              event.preventDefault();
            }
          }, true);
        }""", DATA)
        await page.add_script_tag(content=SCRIPT)
        await page.evaluate('IELTSBoostStage113WritingCalibration.init()')
        await page.locator('#root').evaluate('(node) => node.innerHTML = window.IELTSBoostStage113WritingCalibration.renderPanel()')
        await page.wait_for_selector('.s113-library')
        assert await page.locator('#s113-method-select option').count() == 36
        passed.append('Writing library rendered with 36 Simon method locators')
        assert await page.locator('#s113-idea-select option').count() == 60
        passed.append('60 Simon Task 2 topic/idea entries selectable')
        assert await page.locator('#s113-task1-select option').count() == 22
        passed.append('22 Task 1 visual references selectable')
        assert await page.locator('#s113-official-select option').count() == 4
        passed.append('4 official whole-task candidate anchors selectable')

        skipped = []
        # These local reference PDFs are intentionally user-supplied and are not bundled.
        # Exercise each exact-page flow only when its corresponding local file is present.
        if SIMON_T2.is_file():
            await page.locator('input[data-s113-file="simonT2"]').first.set_input_files(str(SIMON_T2))
            await page.wait_for_function("document.querySelector('#s113-status').textContent.includes('tekshirildi')")
            await page.locator('#s113-idea-select').select_option('SIMON_T2_IDEA_60')
            await page.locator('button[data-s113-open="simonT2"][data-s113-select="#s113-idea-select"]').click()
            href = await page.evaluate('window.__s113Opened')
            assert href and href.startswith('blob:') and href.endswith('#page=101'), href
            passed.append('Local Simon Task 2 PDF opens the selected verified PDF page 101')
        else:
            skipped.append(f'Simon Task 2 exact-page flow requires local fixture: {SIMON_T2}')

        if SIMON_T1.is_file():
            await page.locator('input[data-s113-file="simonT1"]').set_input_files(str(SIMON_T1))
            await page.wait_for_function("document.querySelector('#s113-status').textContent.includes('tekshirildi')")
            await page.locator('#s113-task1-select').select_option('SIMON_T1_1_2')
            await page.locator('button[data-s113-open="simonT1"]').click()
            href = await page.evaluate('window.__s113Opened')
            assert href and href.endswith('#page=2'), href
            passed.append('Task 1 example opens at corrected physical PDF page 2')
        else:
            skipped.append(f'Simon Task 1 exact-page flow requires local fixture: {SIMON_T1}')

        if OFFICIAL.is_file():
            await page.locator('input[data-s113-file="officialSamples"]').set_input_files(str(OFFICIAL))
            await page.wait_for_function("document.querySelector('#s113-status').textContent.includes('tekshirildi')")
            await page.locator('#s113-official-select').select_option('IELTS_T2_SAMPLE_BAND75')
            await page.locator('button[data-s113-open="officialSamples"]').click()
            href = await page.evaluate('window.__s113Opened')
            assert href and href.endswith('#page=5'), href
            passed.append('Official Band 7.5 sample opens at PDF page 5')
        else:
            skipped.append(f'Official sample exact-page flow requires local fixture: {OFFICIAL}')

        assert not post_requests, post_requests
        passed.append('No POST/upload requests made during source selection or page opening')
        await browser.close()
    print(f'Stage113 Chromium local-reference smoke: {len(passed)} PASS · {len(skipped)} SKIP')
    for item in passed: print('PASS · ' + item)
    for item in skipped: print('SKIP · ' + item)

if __name__ == '__main__':
    asyncio.run(main())
