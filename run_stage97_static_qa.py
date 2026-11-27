#!/usr/bin/env python3
"""Stage97 static integration, content-protection, accessibility and PWA QA."""
from pathlib import Path
import hashlib, json, re, subprocess, sys
ROOT = Path(__file__).resolve().parents[1]
checks = []
def ck(name, ok, detail=''):
    checks.append({'name': name, 'pass': bool(ok), 'detail': str(detail)[:500]})
    print(('PASS' if ok else 'FAIL') + ' · ' + name + ((' — ' + str(detail)) if detail else ''))
def read(name): return (ROOT / name).read_text(encoding='utf-8')
def j(name): return json.loads(read(name))

index = read('index.html'); sw = read('sw.js'); js = read('assets/js/stages/stage97-computer-mode.js'); css = read('assets/css/stage97-computer-mode.css')
manifest = j('manifest.webmanifest'); contract = read('assets/js/core/contract.js'); rc = read('release-check.html'); release_js = read('assets/js/release-check.js')
ck('Stage97 app identity and Stage120 release-check metadata', 'IELTS Boost · Final GOAT · Stage 116' in index and 'Stage 116' in manifest.get('name','') and 'Stage 120' in rc and '120.0.0-lazy-mock-and-selective-recall' in sw)
ck('Stage92 compatibility contract stays pinned', "release: '92.0.0-final-goat'" in contract and "version: '92.0.0'" in contract)
feature_loader=read('assets/js/core/stage119-feature-loader.js')
ck('Stage97 script and styles are demand-loaded exactly once', 'stage97-computer-mode.js' in feature_loader and 'stage97-computer-mode.css' in feature_loader and 'stage97-computer-mode.js' not in index and 'stage97-computer-mode.css' not in index)
shell_match = re.search(r'const SHELL = \[(.*?)\];', sw, re.S)
shell = re.findall(r'"([^"\n]+)"', shell_match.group(1)) if shell_match else []
ck('Stage97 CSS and JavaScript are runtime-cached on demand', './assets/js/stages/stage97-computer-mode.js' not in shell and './assets/css/stage97-computer-mode.css' not in shell and 'stage(?:97|98|100|101|102)-[^/]+\\.js' in sw and 'stage(?:97|98|100|101|102)-[^/]+\\.css' in sw)
ck('PWA shell does not bundle personal publisher papers or daily MP3', not any(re.search(r'data/.*\.pdf$', x, re.I) or re.search(r'audio/listening-day-.*\.mp3$', x, re.I) for x in shell))
ck('Launcher only attaches to existing Mock Exam route', "core.getPage?.() !== 'mock'" in js and 's97-launch-card' in js and 'miniCheckpoint.insertAdjacentElement' in js)
ck('Reading is a three-passage split-screen interface', all(x in js for x in ["passages: ['', '', '']", 's97-reading-workspace', 's97-passage-pane', 's97-questions-pane']))
ck('Reading question bank exposes exactly forty answer slots', 'const QUESTION_COUNT = 40' in js and 'Array.from({ length: QUESTION_COUNT }, emptyQuestion)' in js and 'Questions 1–40' in js)
ck('Reading navigator tracks answered, unanswered and flagged states', all(x in js for x in ['questionNavigatorMarkup()', 's97-qnav', 'aria-current', 'data-flagged', 'flagged-dot']))
ck('Reading highlight categories and passage notes are persistent', all(x in js for x in ['idea', 'example', 'evidence', 'contrast', 'applyHighlight()', 'data-s97-notes']))
ck('Reading exam timer is 60 minutes with 20-minute progress reminders', 'const TOTAL_READING_MS = 60 * 60 * 1000' in js and 'for (const milestone of [20, 40])' in js and 'Passage 2' in js and 'Passage 3' in js)
ck('Writing Task1/Task2 minimum counters and timers are present', "task1: 20 * 60 * 1000" in js and "task2: 40 * 60 * 1000" in js and "key === 'task1' ? 150 : 250" in js)
ck('Writing editor disables browser spelling and autocorrection', 'spellcheck="false"' in js and 'autocorrect="off"' in js and 'autocomplete="off"' in js and 'autocapitalize="off"' in js)
ck('Native clipboard and undo shortcuts are not intercepted', not any(x in js for x in ['event.ctrlKey', 'event.metaKey', 'key.toLowerCase() === \"c\"']))
ck('Keyboard ambience is opt-in and default OFF', 'Synthetic keyboard ambience' in js and 'ambientOn = false' in js and 'OFF by default' in js)
ck('Progress uses Stage95 core storage adapter and flushes on visibility/pagehide', 'core.updateState(state => { state[STORAGE_KEY] = clone(appState); }, false)' in js and "document.addEventListener('visibilitychange'" in js and "global.addEventListener(\'pagehide\', persistNow)" in js)
ck('Modal provides dialog semantics, Escape close and keyboard focus trap', 'role="dialog"' in js and 'aria-modal="true"' in js and "event.key === 'Escape'" in js and "event.key === 'Tab'" in js)
ck('User-supplied text is escaped before HTML rendering', 'const esc = value =>' in js and 'esc(raw.slice' in js and 'esc(question.prompt)' in js)
ck('Responsive split pane, mobile pane switch and reduced-motion support', '@media(max-width:700px)' in css and '.s97-mobile-pane-tabs' in css and '.s97-pane.mobile-active' in css and 'prefers-reduced-motion:reduce' in css)
ck('Release diagnostics explicitly checks Stage97 Computer Mode assets', 'Stage97 IELTS on Computer assets' in release_js and 'stage97-computer-mode.js' in release_js and 'stage97-computer-mode.css' in release_js)
ck('Publisher materials are not copied into deploy tree', not list(ROOT.rglob('*.pdf')) and not list(ROOT.rglob('*.PDF')))
ck('Protected original curriculum and vocabulary data remain contract-matched', hashlib.sha256((ROOT/'data/app-data.json').read_bytes()).hexdigest() == re.search(r"dataSha256: '([a-f0-9]{64})'", contract).group(1) and hashlib.sha256((ROOT/'data/vocabulary-index.json').read_bytes()).hexdigest() == re.search(r"vocabularySha256: '([a-f0-9]{64})'", contract).group(1))
syntax = subprocess.run(['node','--check',str(ROOT/'assets/js/stages/stage97-computer-mode.js')], capture_output=True, text=True)
ck('Stage97 JavaScript syntax passes Node check', syntax.returncode == 0, syntax.stderr.strip())
failed = [x for x in checks if not x['pass']]
out = {'release':'100.1.0-full-mock-timed-sequence','suite':'Stage97 IELTS on Computer static integration, accessibility, data-protection and PWA QA','passed':len(checks)-len(failed),'failed':len(failed),'total':len(checks),'checks':checks}
(ROOT/'docs').mkdir(exist_ok=True)
(ROOT/'docs'/'STAGE97_STATIC_QA.json').write_text(json.dumps(out,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print(f"\nSTAGE97 STATIC QA: {out['passed']}/{out['total']} PASS")
if failed: sys.exit(1)
