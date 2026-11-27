#!/usr/bin/env python3
"""Stage 116 isolated Chromium runtime, responsive and accessibility smoke."""
import asyncio, json
from pathlib import Path
from playwright.async_api import async_playwright

ROOT = Path(__file__).resolve().parents[1]
CONFIG = json.loads((ROOT / 'data/stage116-platform-optimization.json').read_text(encoding='utf-8'))
SCRIPT = (ROOT / 'assets/js/stages/stage116-platform-optimization.js').read_text(encoding='utf-8')
CSS = (ROOT / 'assets/css/stage116-accessibility-ux.css').read_text(encoding='utf-8')

async def main():
    passed = []
    post_requests = []
    external_requests = []
    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True, executable_path='/usr/bin/chromium', args=['--no-sandbox'])
        page = await browser.new_page(viewport={'width': 390, 'height': 844})
        page.on('request', lambda req: post_requests.append(req.url) if req.method == 'POST' else None)
        page.on('request', lambda req: external_requests.append(req.url) if not req.url.startswith(('http://localhost', 'about:', 'data:')) else None)
        await page.emulate_media(reduced_motion='reduce')
        await page.set_content(f'''<!doctype html><html lang="uz"><head><meta name="viewport" content="width=device-width, initial-scale=1"><style>{CSS}</style></head><body>
          <nav id="nav" aria-label="Asosiy navigatsiya"><button id="current-route" aria-current="page">Asosiy sahifa</button></nav>
          <main id="app"><section class="s51-hub-tabs" role="group" aria-label="Practice bo‘limlari"><button id="pressed-tab" aria-pressed="true">Reading</button><button aria-pressed="false">Writing</button></section><button id="focus-target">Keyboard focus</button></main>
        </body></html>''', wait_until='domcontentloaded')
        # Verify the stylesheet's keyboard focus contract before runtime diagnostics mutate the document root.
        for _ in range(4):
            await page.keyboard.press('Tab')
        assert await page.evaluate('document.activeElement.id') == 'focus-target'
        outline = await page.locator('#focus-target').evaluate('(el) => getComputedStyle(el).outlineWidth')
        assert float(outline.replace('px','')) >= 3, outline
        passed.append('Keyboard :focus-visible outline is present and measurable')
        motion = await page.locator('#focus-target').evaluate('(el) => getComputedStyle(el).transitionDuration')
        assert float(motion.split(',')[0].replace('s','')) <= 0.00001, motion
        passed.append('Reduced-motion CSS disables normal transition duration')

        await page.evaluate('''(config) => {
          window.fetch = async (url) => ({ok: url === './data/stage116-platform-optimization.json', status: 200, json: async () => config});
          window.IELTSBoostStage95Storage = {getStatus: () => ({ready:true, mode:'memory-only', durable:false, sessionOnly:true})};
        }''', CONFIG)
        await page.add_script_tag(content=SCRIPT)
        status = await page.evaluate('IELTSBoostStage116PlatformOptimization.init()')
        assert status['ready'] is True and status['version'] == '116.0.0-platform-optimization'
        passed.append('Stage116 runtime initializes from matching, validated local policy')
        assert status['checks']['responsiveProfile'] == 'mobile' and status['checks']['viewportWidth'] == 390
        passed.append('390px viewport is classified as mobile')
        assert status['checks']['storageMode'] == 'memory-only' and status['checks']['storageDurable'] is False and status['checks']['storageSessionOnly'] is True
        assert any('joriy tab' in warning for warning in status['warnings'])
        passed.append('Session-only storage is surfaced as a warning, not labelled persistent')
        assert status['checks']['reducedMotion'] is True and await page.locator('html').get_attribute('data-reduced-motion') == 'true'
        passed.append('prefers-reduced-motion is detected by runtime')
        current = await page.locator('#current-route').get_attribute('aria-current')
        assert current == 'page'
        assert await page.locator('#pressed-tab').get_attribute('aria-pressed') == 'true'
        passed.append('Navigation and section controls expose current/pressed semantics')
        await page.set_viewport_size({'width': 768, 'height': 900})
        tablet = await page.evaluate('IELTSBoostStage116PlatformOptimization.init()')
        assert tablet['checks']['responsiveProfile'] == 'tablet'
        await page.set_viewport_size({'width': 1365, 'height': 900})
        desktop = await page.evaluate('IELTSBoostStage116PlatformOptimization.init()')
        assert desktop['checks']['responsiveProfile'] == 'desktop'
        passed.append('768px and 1365px viewports classify as tablet and desktop')
        widths = await page.evaluate('({scroll:document.documentElement.scrollWidth,client:document.documentElement.clientWidth})')
        assert widths['scroll'] <= widths['client'], widths
        passed.append('Mobile test fixture has no horizontal document overflow')
        assert not post_requests, post_requests
        assert not external_requests, external_requests
        passed.append('Stage116 runtime makes no POST or external network request')
        await browser.close()
    print(f'Stage 116 Chromium smoke: {len(passed)}/{len(passed)} PASS')
    for item in passed:
        print('PASS · ' + item)

if __name__ == '__main__':
    asyncio.run(main())
