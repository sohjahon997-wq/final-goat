#!/usr/bin/env python3
"""Stage 111 backup/restore and offline acceptance on the Stage 116 app + Stage 120 Service Worker: native IndexedDB round-trip + PWA offline cold-start.

Runs only on localhost with a temporary Chrome profile. Uses synthetic test records and
never touches a learner's normal browser profile or real audio/device microphone.
"""
from pathlib import Path
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread
from urllib.parse import urlsplit, unquote
import json, tempfile, traceback, sys, shutil, base64, os
from playwright.sync_api import sync_playwright, TimeoutError as PlaywrightTimeoutError

ROOT = Path(__file__).resolve().parents[1]
BASE_PATH = '/final-goat/'
APP_RELEASE = '116.0.0-platform-optimization'
SW_RELEASE = '120.0.0-lazy-mock-and-selective-recall'
SHELL_CACHE = 'ielts-boost-final-goat-120-shell-v1'
checks = []
errors = []


def ck(name, passed, detail=''):
    checks.append({'name': name, 'pass': bool(passed), 'detail': str(detail)[:500]})
    print(('PASS' if passed else 'FAIL') + ' · ' + name + ((' — ' + str(detail)) if detail else ''), flush=True)


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def translate_path(self, path):
        parsed = urlsplit(path).path
        if parsed in ('/final-goat', '/final-goat/'):
            relative = 'index.html'
        elif parsed.startswith(BASE_PATH):
            relative = unquote(parsed[len(BASE_PATH):])
        else:
            relative = '__not_found__'
        candidate = (ROOT / relative).resolve()
        try:
            candidate.relative_to(ROOT.resolve())
        except ValueError:
            return str(ROOT / '__not_found__')
        return str(candidate)

    def log_message(self, *_args):
        pass


def wait_for_app(page):
    page.wait_for_function("""() => !!window.IELTSBoostBackup &&
      window.IELTSBoostBackup.schemaVersion === 3 &&
      !!window.IELTSBoostStage95Storage &&
      !document.querySelector('#app .boot-error')""", timeout=120000)


def run():
    server = ThreadingHTTPServer(('127.0.0.1', 0), Handler)
    port = server.server_address[1]
    url = f'http://127.0.0.1:{port}{BASE_PATH}'
    thread = Thread(target=server.serve_forever, daemon=True)
    thread.start()
    profile = tempfile.mkdtemp(prefix='ielts-boost-stage114-chrome-')
    context = None
    context_offline = None
    browser_errors = []
    external_requests = []
    sw_summary = None
    try:
        with sync_playwright() as p:
            context = p.chromium.launch_persistent_context(
                profile, headless=True, executable_path=os.environ.get('CHROMIUM_EXECUTABLE'),
                args=['--no-sandbox', '--disable-dev-shm-usage', '--disable-background-networking'],
                accept_downloads=True, viewport={'width': 1440, 'height': 1000}
            )
            page = context.new_page()
            page.on('pageerror', lambda exc: browser_errors.append('page: ' + str(exc)))
            page.on('console', lambda msg: browser_errors.append('console: ' + msg.text) if msg.type == 'error' else None)
            page.on('request', lambda req: external_requests.append(req.url) if not req.url.startswith(url) else None)
            response = page.goto(url, wait_until='domcontentloaded', timeout=60000)
            ck('Root HTML entrypoint serves HTTP 200 at /final-goat/', response is not None and response.status == 200, f'url={url}; status={response.status if response else None}')
            wait_for_app(page)
            boot = page.evaluate("""() => ({
              title: document.title,
              release: document.querySelector('meta[name="app-release"]')?.content,
              backup: window.IELTSBoostBackup?.schemaVersion,
              storageMode: window.IELTSBoostStage95Storage?.getStatus?.().mode,
              stage110: window.IELTSBoostArchitecture?.report?.().find(x => x.id === 'stage110-weekly-mentor-review-export')?.status
            })""")
            ck('Full application boot reaches Backup Manager v3 and Stage110-ready compatibility',
               boot.get('backup') == 3 and boot.get('storageMode') == 'indexeddb-first' and boot.get('stage110') == 'ready',
               json.dumps(boot, ensure_ascii=False))
            ck('HTML carries the canonical Stage116 app identity', boot.get('release') == APP_RELEASE and 'Stage 116' in boot.get('title', ''))

            # Exercise the Service Worker through a genuine localhost origin.
            sw_ready = page.evaluate("""async () => {
              const reg = await navigator.serviceWorker.ready;
              return {secure: isSecureContext, active: reg.active?.state, script: reg.active?.scriptURL,
                controller: !!navigator.serviceWorker.controller};
            }""")
            if not sw_ready.get('controller'):
                page.reload(wait_until='domcontentloaded', timeout=60000)
                wait_for_app(page)
                sw_ready = page.evaluate("""async () => { const reg = await navigator.serviceWorker.ready;
                  return {secure: isSecureContext, active: reg.active?.state, script: reg.active?.scriptURL,
                    controller: !!navigator.serviceWorker.controller}; }""")
            ck('Service Worker installs and controls the app on a secure localhost origin',
               sw_ready.get('secure') and sw_ready.get('active') == 'activated' and sw_ready.get('controller'),
               json.dumps(sw_ready, ensure_ascii=False))
            sw_summary = page.evaluate("""async () => {
              const r = await fetch('./__final_goat__/install-status.json', {cache:'no-store'});
              return r.ok ? await r.json() : {httpStatus:r.status};
            }""")
            ck('Required offline shell cache is fully installed for the Stage120 Service Worker release',
               sw_summary.get('release') == SW_RELEASE and int(sw_summary.get('required', 0)) >= 130,
               json.dumps(sw_summary, ensure_ascii=False))

            # Create synthetic progress and four native IndexedDB Blob records.
            seeded = page.evaluate("""async () => {
              const api = window.IELTSBoostBackup;
              const db = api.databases;
              window.__stage111OriginalMarker = 'stage111-before-restore';
              window.__IELTS_BOOST_CORE__.updateState(s => { s.stage111AcceptanceMarker = 'stage111-before-restore'; });
              window.__IELTS_BOOST_CORE__.setStoredValue(api.keys.legacy, JSON.stringify({stage111LegacyMarker:'legacy-before-restore'}));
              const blob = text => new Blob([text], {type:'audio/webm'});
              await api.writeDb(db.main, [{key:'stage111-main-audio',value:{name:'main.webm',type:'audio/webm',blob:blob('MAIN-ORIGINAL')}}]);
              await api.writeDb(db.studio, [{key:'stage111-studio-audio',value:{id:'stage111-studio-audio',name:'studio.webm',type:'audio/webm',blob:blob('STUDIO-ORIGINAL')}}]);
              await api.writeDb(db.speaking, [{key:'stage111-speaking-audio',value:{id:'stage111-speaking-audio',name:'speaking.webm',type:'audio/webm',blob:blob('SPEAKING-ORIGINAL')}}]);
              await api.writeDb(db.stage99, [{key:'stage111-stage99-audio',value:{id:'stage111-stage99-audio',name:'stage99.webm',type:'audio/webm',blob:blob('STAGE99-ORIGINAL')}}]);
              const snapshot = await api.buildSnapshot();
              return {format:snapshot.format,schema:snapshot.schemaVersion,totals:snapshot.totals,
                mainMarker:JSON.parse(snapshot.state.main.raw).stage111AcceptanceMarker,
                legacyMarker:JSON.parse(snapshot.state.legacy.raw).stage111LegacyMarker,
                keys:Object.fromEntries(Object.entries(snapshot.indexedDB).map(([k,v])=>[k,v.records.map(x=>x.key)])),
                jsonBytes:new Blob([JSON.stringify(snapshot)]).size,
                snapshotText:JSON.stringify(snapshot)};
            }""")
            ck('IndexedDB backup snapshot captures progress and all four actual audio stores',
               seeded.get('format') == 'IELTSBoost.FullDeviceBackup' and seeded.get('schema') == 3 and
               seeded.get('totals') == {'mainAudioRecords':1,'studioAudioRecords':1,'speakingAudioRecords':1,'stage99SpeakingAudioRecords':1,'audioBytes':len('MAIN-ORIGINAL')+len('STUDIO-ORIGINAL')+len('SPEAKING-ORIGINAL')+len('STAGE99-ORIGINAL')} and
               seeded.get('mainMarker') == 'stage111-before-restore' and seeded.get('legacyMarker') == 'legacy-before-restore',
               json.dumps({k:v for k,v in seeded.items() if k != 'snapshotText'}, ensure_ascii=False))

            # Exercise a user-facing file download, not just the in-memory builder.
            with page.expect_download(timeout=15000) as download_event:
                page.evaluate('window.IELTSBoostBackup.exportAll()')
            download = download_event.value
            ck('Full-device backup export triggers a downloadable .ibbackup.json file',
               download.suggested_filename.startswith('IELTS_Boost_Full_Device_Backup_') and download.suggested_filename.endswith('.ibbackup.json'),
               download.suggested_filename)

            snapshot_text = seeded['snapshotText']
            snapshot_b64 = base64.b64encode(snapshot_text.encode('utf-8')).decode('ascii')
            # A declined restore must be non-destructive.
            cancel = page.evaluate("""async (encoded) => {
              const binary = atob(encoded), bytes = Uint8Array.from(binary, c => c.charCodeAt(0));
              window.confirm = () => false;
              const result = await window.IELTSBoostBackup.importFile(new File([bytes], 'cancel.ibbackup.json'));
              return {cancelled:result?.cancelled === true,
                main:(await window.IELTSBoostBackup.readDb(window.IELTSBoostBackup.databases.main)).map(x=>x.key)};
            }""", snapshot_b64)
            ck('Restore cancellation leaves the current IndexedDB records unchanged', cancel.get('cancelled') and cancel.get('main') == ['stage111-main-audio'], json.dumps(cancel))

            # Corrupt one Blob payload: full validation must reject it before any writes.
            corrupt = page.evaluate("""async () => {
              const current = await window.IELTSBoostBackup.buildSnapshot();
              current.indexedDB.stage99.records[0].value.blob.base64 = '!!!not-base64!!!';
              const f = new File([JSON.stringify(current)], 'corrupt.ibbackup.json');
              window.confirm = () => true;
              let rejected = false, message = '';
              try { await window.IELTSBoostBackup.importFile(f); }
              catch (e) { rejected = true; message = e.message; }
              const rows = await window.IELTSBoostBackup.readDb(window.IELTSBoostBackup.databases.stage99);
              return {rejected,message,keys:rows.map(x=>x.key)};
            }""")
            ck('Corrupt backup payload is rejected before modifying the live Stage99 audio store',
               corrupt.get('rejected') and corrupt.get('keys') == ['stage111-stage99-audio'], json.dumps(corrupt))

            # Mutate data, then restore the captured backup through the public import API.
            restored = page.evaluate("""async (encoded) => {
              const api=window.IELTSBoostBackup, db=api.databases;
              window.__IELTS_BOOST_CORE__.updateState(s => { s.stage111AcceptanceMarker = 'mutated-before-restore'; });
              window.__IELTS_BOOST_CORE__.setStoredValue(api.keys.legacy, JSON.stringify({stage111LegacyMarker:'legacy-mutated'}));
              const blob = text => new Blob([text], {type:'audio/webm'});
              await api.writeDb(db.main, [{key:'mutated-main',value:{name:'mutated.webm',type:'audio/webm',blob:blob('MUTATED')}}]);
              await api.writeDb(db.studio, [{key:'mutated-studio',value:{id:'mutated-studio',blob:blob('MUTATED')}}]);
              await api.writeDb(db.speaking, [{key:'mutated-speaking',value:{id:'mutated-speaking',blob:blob('MUTATED')}}]);
              await api.writeDb(db.stage99, [{key:'mutated-stage99',value:{id:'mutated-stage99',blob:blob('MUTATED')}}]);
              const binary=atob(encoded), bytes=Uint8Array.from(binary,c=>c.charCodeAt(0));
              window.confirm=()=>true;
              const result=await api.importFile(new File([bytes],'roundtrip.ibbackup.json'));
              return {cancelled:result?.cancelled,main:result?.mainAudio,studio:result?.studioAudio,
                speaking:result?.speakingAudio,stage99:result?.stage99Audio,
                legacy:window.__IELTS_BOOST_CORE__.getStoredValue(api.keys.legacy)};
            }""", snapshot_b64)
            ck('Restore imports the schema-3 backup and reports all four IndexedDB stores',
               restored.get('cancelled') is False and [restored.get(x) for x in ['main','studio','speaking','stage99']] == [1,1,1,1],
               json.dumps({k:v for k,v in restored.items() if k != 'legacy'}, ensure_ascii=False))

            page.reload(wait_until='domcontentloaded', timeout=60000)
            wait_for_app(page)
            roundtrip = page.evaluate("""async () => {
              const api=window.IELTSBoostBackup;
              const texts={};
              for (const kind of ['main','studio','speaking','stage99']) {
                const rows=await api.readDb(api.databases[kind]);
                texts[kind]=await Promise.all(rows.map(async row=>({key:row.key,text:await row.value.blob.text()})));
              }
              const snap=await api.buildSnapshot();
              return {marker:window.__IELTS_BOOST_CORE__.getStateSnapshot().stage111AcceptanceMarker,
                legacy:JSON.parse(window.__IELTS_BOOST_CORE__.getStoredValue(api.keys.legacy)).stage111LegacyMarker,
                texts,snapshotTotals:snap.totals};
            }""")
            expected_texts = {
                'main':[{'key':'stage111-main-audio','text':'MAIN-ORIGINAL'}],
                'studio':[{'key':'stage111-studio-audio','text':'STUDIO-ORIGINAL'}],
                'speaking':[{'key':'stage111-speaking-audio','text':'SPEAKING-ORIGINAL'}],
                'stage99':[{'key':'stage111-stage99-audio','text':'STAGE99-ORIGINAL'}]
            }
            ck('Restored progress and four original audio Blobs survive a full page restart',
               roundtrip.get('marker') == 'stage111-before-restore' and roundtrip.get('legacy') == 'legacy-before-restore' and
               roundtrip.get('texts') == expected_texts and roundtrip.get('snapshotTotals',{}).get('audioBytes') == seeded['totals']['audioBytes'],
               json.dumps(roundtrip, ensure_ascii=False))

            # The second part is a real cold-start through CacheStorage/Service Worker.
            page.reload(wait_until='domcontentloaded', timeout=60000)
            wait_for_app(page)
            context.close()
            context = None
            server.shutdown()
            server.server_close()
            context_offline = p.chromium.launch_persistent_context(
                profile, headless=True, executable_path=os.environ.get('CHROMIUM_EXECUTABLE'),
                args=['--no-sandbox', '--disable-dev-shm-usage', '--disable-background-networking'],
                accept_downloads=True, viewport={'width': 390, 'height': 844}
            )
            context_offline.set_offline(True)
            offline_page = context_offline.new_page()
            offline_page.on('pageerror', lambda exc: errors.append('offline page: ' + str(exc)))
            offline_response = offline_page.goto(url, wait_until='domcontentloaded', timeout=60000)
            wait_for_app(offline_page)
            offline_state = offline_page.evaluate("""async () => ({
              controller:!!navigator.serviceWorker.controller,
              title:document.title,
              release:document.querySelector('meta[name="app-release"]')?.content,
              appReady:!!window.IELTSBoostBackup && !document.querySelector('#app .boot-error'),
              dayButtons:document.querySelectorAll('[data-day], .day-card, .day-item').length,
              marker:window.__IELTS_BOOST_CORE__?.getStateSnapshot?.().stage111AcceptanceMarker
            })""")
            ck('Offline PWA cold-start succeeds after closing and reopening the browser profile offline',
               offline_response is not None and offline_response.status == 200 and offline_state.get('appReady') and
               offline_state.get('controller') and offline_state.get('release') == APP_RELEASE and
               offline_state.get('marker') == 'stage111-before-restore',
               json.dumps({'httpStatus':offline_response.status if offline_response else None,**offline_state}, ensure_ascii=False))
            ck('Offline cold-start stays within the 390px mobile viewport',
               offline_page.evaluate('document.documentElement.scrollWidth <= window.innerWidth'),
               offline_page.evaluate('({viewport:innerWidth,document:document.documentElement.scrollWidth})'))
            ck('No third-party network requests or uncaught browser errors occurred',
               len(external_requests) == 0 and len(browser_errors) == 0 and len(errors) == 0,
               json.dumps({'externalRequests':external_requests[:6], 'browserErrors':browser_errors[:6], 'offlineErrors':errors[:6]}, ensure_ascii=False))
            context_offline.close()
            context_offline = None
    except Exception as exc:
        ck('Stage111 acceptance process completes without an uncaught exception', False, traceback.format_exc()[-1800:])
    finally:
        try:
            if context is not None: context.close()
        except Exception: pass
        try:
            if context_offline is not None: context_offline.close()
        except Exception: pass
        try:
            server.shutdown(); server.server_close()
        except Exception: pass
        shutil.rmtree(profile, ignore_errors=True)

    failed = [x for x in checks if not x['pass']]
    report = {
        'app_release': APP_RELEASE,
        'service_worker_release': SW_RELEASE,
        'suite': 'Stage111 real Chromium acceptance - native IndexedDB backup/restore and PWA offline cold start',
        'method': 'Fresh persistent Chromium profile, localhost secure context, native IndexedDB, actual CacheStorage/Service Worker and synthetic audio Blobs; no real device microphone.',
        'passed': len(checks)-len(failed), 'failed': len(failed), 'total': len(checks), 'checks': checks,
        'limitations': ['Not an Android physical-device acceptance.', 'Localhost Chromium does not prove live GitHub Pages deployment or Android-specific storage durability.']
    }
    (ROOT/'docs').mkdir(exist_ok=True)
    (ROOT/'docs'/'STAGE111_BROWSER_ACCEPTANCE.json').write_text(json.dumps(report, ensure_ascii=False, indent=2)+'\n', encoding='utf-8')
    print(f"\nSTAGE 111 CHROMIUM ACCEPTANCE: {report['passed']}/{report['total']} PASS; {report['failed']} FAIL")
    return 1 if failed else 0


if __name__ == '__main__':
    raise SystemExit(run())
