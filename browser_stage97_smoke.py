from playwright.sync_api import sync_playwright
from pathlib import Path
import json
BASE=Path(__file__).resolve().parents[1]

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True, executable_path='/usr/bin/chromium', args=['--no-sandbox','--disable-dev-shm-usage'])
    page = browser.new_page(viewport={"width":1440,"height":900})
    errors=[]
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('console', lambda msg: errors.append('console:'+msg.text) if msg.type=='error' else None)
    page.set_content('''<!doctype html><html><head><meta charset="utf-8"></head><body><main id="app"><section class="page-head"><h1>Mock Exam Studio</h1></section><div class="grid two"></div></main></body></html>''')
    page.evaluate('''() => {
      const state = {};
      window.__IELTS_BOOST_CORE__ = {
        getPage: () => 'mock',
        getStateSnapshot: () => JSON.parse(JSON.stringify(state)),
        updateState: (fn) => { fn(state); return JSON.parse(JSON.stringify(state)); }
      };
      window.confirm = () => true;
    }''')
    page.add_style_tag(path=str(BASE/'assets/css/stage97-computer-mode.css'))
    page.add_script_tag(path=str(BASE/'assets/js/stages/stage97-computer-mode.js'))
    launcher=page.locator('#s97-launch-card')
    print('LAUNCHER',launcher.count())
    if launcher.count()!=1: raise SystemExit('Stage97 launcher not mounted')
    launcher.locator('[data-s97-open="reading"]').click()
    page.wait_for_selector('#s97-computer-modal',timeout=5000)
    print('READING_MODAL',page.locator('.s97-reading-shell').count(),'NAV_QS',page.locator('.s97-qnav').count(),'SPLIT',page.locator('.s97-reading-workspace').evaluate('(e)=>getComputedStyle(e).display'))
    initial_timer=page.locator('[data-s97-timer="reading"] [data-s97-time]').inner_text()
    trap_info=page.evaluate("""() => {
      const modal=document.querySelector('#s97-computer-modal');
      const list=[...modal.querySelectorAll('button:not([disabled]),a[href],input:not([disabled]),textarea:not([disabled]),select:not([disabled]),[tabindex]:not([tabindex="-1"])')].filter(n=>!n.hidden && n.getAttribute('aria-hidden')!=='true' && n.getClientRects().length);
      list[0].focus();
      return {count:list.length, first:list[0].getAttribute('data-s97-action'), last:list[list.length-1].getAttribute('data-s97-question')};
    }""")
    page.keyboard.press('Shift+Tab')
    shift_wrap=page.evaluate("""() => { const m=document.querySelector('#s97-computer-modal'); const a=[...m.querySelectorAll('button:not([disabled]),a[href],input:not([disabled]),textarea:not([disabled]),select:not([disabled]),[tabindex]:not([tabindex="-1"])')].filter(n=>!n.hidden && n.getAttribute('aria-hidden')!=='true' && n.getClientRects().length); return document.activeElement===a[a.length-1]; }""")
    page.keyboard.press('Tab')
    tab_wrap=page.evaluate("""() => { const m=document.querySelector('#s97-computer-modal'); const a=[...m.querySelectorAll('button:not([disabled]),a[href],input:not([disabled]),textarea:not([disabled]),select:not([disabled]),[tabindex]:not([tabindex="-1"])')].filter(n=>!n.hidden && n.getAttribute('aria-hidden')!=='true' && n.getClientRects().length); return document.activeElement===a[0]; }""")
    print('INITIAL_READING_TIMER',initial_timer,'FOCUS_TRAP',json.dumps({'count':trap_info['count'],'shift_wrap':shift_wrap,'tab_wrap':tab_wrap}))
    if initial_timer!='60:00' or not shift_wrap or not tab_wrap: raise SystemExit('Initial timer or modal focus trap failed')
    # Add sample content through setup and verify question/answer/flag persistence.
    page.locator('[data-s97-action="setup-reading"]').first.click()
    page.locator('[data-s97-setup-passage="1"]').fill('Climate change is a major challenge. Researchers report several important trends and examples.')
    page.locator('[data-s97-setup-question="1"]').fill('What is the central topic?')
    page.locator('[data-s97-action="save-reading-setup"]').click()
    page.wait_for_timeout(300)
    page.locator('[data-s97-question="1"]').click()
    page.locator('#s97-question-answer').fill('Climate change')
    page.wait_for_timeout(400)
    print('ANSWERED',page.locator('.s97-qnav.answered').count())
    # Highlight a text selection in the passage pane.
    page.evaluate('''() => { const root=document.querySelector('#s97-passage-text'); const textNode=root.firstChild; const range=document.createRange(); range.setStart(textNode,0); range.setEnd(textNode,14); const selection=window.getSelection(); selection.removeAllRanges(); selection.addRange(range); }''')
    page.locator('[data-s97-action="apply-highlight"]').click()
    print('HIGHLIGHTS',page.locator('#s97-passage-text mark').count())
    # Timer start / pause and question flag.
    page.locator('[data-s97-action="start-reading"]').click()
    page.wait_for_timeout(1100)
    timer_text=page.locator('[data-s97-timer="reading"] [data-s97-time]').inner_text()
    page.locator('[data-s97-action="pause-reading"]').click()
    page.locator('[data-s97-action="toggle-flag"]').click()
    print('TIMER',timer_text,'PAUSED',page.locator('[data-s97-timer="reading"] .s97-timer-label').inner_text(),'FLAGGED',page.locator('.s97-qnav.flagged').count())
    page.keyboard.press('Escape')
    page.wait_for_timeout(150)
    restored_focus=page.evaluate("() => document.activeElement?.matches('[data-s97-open=\\\"reading\\\"]') || false")
    print('CLOSED',page.locator('#s97-computer-modal').count(),'FOCUS_RESTORED',restored_focus)
    if not restored_focus: raise SystemExit('Focus did not return to the launcher after closing the modal')
    # Writing editor and timer.
    launcher.locator('[data-s97-open="writing"]').click()
    page.wait_for_selector('#s97-writing-draft')
    editor=page.locator('#s97-writing-draft')
    print('WRITING_SPELLCHECK',editor.get_attribute('spellcheck'),'AUTOCORRECT',editor.get_attribute('autocorrect'),'AMBIENCE_DEFAULT_OFF',not page.locator('[data-s97-ambient]').is_checked())
    editor.fill('Education can offer many opportunities for individuals and communities.')
    page.wait_for_timeout(450)
    print('WORD_COUNT',page.locator('[data-s97-word-count]').inner_text())
    page.locator('[data-s97-writing-preset="task1"]').click()
    print('TASK1_TIMER',page.locator('[data-s97-timer="writing"] [data-s97-time]').inner_text(),'ACTIVE_TASK',page.locator('.s97-task-tabs button.active').inner_text())
    # Verify persistent state via public test shim.
    page.keyboard.press('Escape')
    state=page.evaluate("window.__IELTS_BOOST_CORE__.getStateSnapshot().stage97Computer")
    print('STATE_PERSISTED',bool(state),'READING_ANSWER',state['reading']['questions'][0]['answer'] if state else None,'WRITING_DRAFT',state['writing']['drafts']['task1'] if state else None)
    # Mobile reading pane behavior.
    page.set_viewport_size({"width":390,"height":844})
    launcher.locator('[data-s97-open="reading"]').click()
    page.wait_for_selector('.s97-reading-shell')
    page.locator('[data-s97-mobile-pane="questions"]').click()
    print('MOBILE_PANE',page.locator('.s97-questions-pane').evaluate('(e)=>getComputedStyle(e).display'),'PASSAGE',page.locator('.s97-passage-pane').evaluate('(e)=>getComputedStyle(e).display'))
    print('BROWSER_ERRORS',json.dumps(errors[:20],ensure_ascii=False))
    browser.close()
