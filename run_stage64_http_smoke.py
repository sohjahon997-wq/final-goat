#!/usr/bin/env python3
"""Stage 64 static HTTP smoke test for GitHub Pages /final-goat/ subpath."""
from pathlib import Path
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread
from urllib.request import urlopen, Request
from urllib.error import HTTPError
from urllib.parse import urlsplit
import json, sys

ROOT = Path(__file__).resolve().parents[1]
PREFIX = '/final-goat/'
class Handler(SimpleHTTPRequestHandler):
    def translate_path(self, path):
        p = urlsplit(path).path
        if not p.startswith(PREFIX):
            return str(ROOT / '__404__')
        rel = p[len(PREFIX):]
        candidate = (ROOT / rel).resolve()
        if ROOT.resolve() not in candidate.parents and candidate != ROOT.resolve():
            return str(ROOT / '__404__')
        return str(candidate)
    def log_message(self, *args):
        pass

server = ThreadingHTTPServer(('127.0.0.1', 0), Handler)
Thread(target=server.serve_forever, daemon=True).start()
base = f'http://127.0.0.1:{server.server_port}{PREFIX}'
checks = []
def check(path, method='GET', expected=200):
    try:
        req = Request(base + path, method=method)
        with urlopen(req, timeout=30) as response:
            body = response.read() if method == 'GET' else b''
            checks.append({'path': path, 'method': method, 'status': response.status,
                           'content_type': response.headers.get_content_type(),
                           'bytes': len(body), 'pass': response.status == expected})
    except HTTPError as exc:
        checks.append({'path': path, 'method': method, 'status': exc.code,
                       'pass': exc.code == expected, 'error': str(exc)})
    except Exception as exc:
        checks.append({'path': path, 'method': method, 'status': None,
                       'pass': False, 'error': repr(exc)})

static_paths = [
    '', 'index.html', 'manifest.webmanifest', 'sw.js', 'favicon.svg',
    'assets/css/app-core.css', 'assets/css/stage58.css',
    'assets/css/stage59-scoring.css', 'assets/css/stage60-listening.css',
    'assets/css/stage64-curriculum.css',
    'assets/js/core/contract.js', 'assets/js/core/module-registry.js',
    'assets/js/core/boot.js', 'assets/js/compat/legacy-core.js',
    'assets/js/modules/backup-manager.js',
    'assets/js/stages/stage58-adaptive.js',
    'assets/js/stages/stage59-scoring-engine.js',
    'assets/js/stages/stage60-listening-hub.js',
    'data/app-data.json', 'data/stage64-curriculum.json',
    'data/stage63-resource-map.json', 'data/stage63-speaking-phrase-bank.json',
    'data/stage58-vocabulary.json', 'data/vocabulary-index.json',
    'docs/STAGE64_MASTER_REPORT_UZ.md',
    'docs/STAGE64_CURRICULUM_SOURCE_MAP_UZ.csv',
]
for path in static_paths:
    check(path)
for day in range(1, 85):
    check(f'audio/listening-day-{day:02d}.mp3', method='HEAD')

server.shutdown()
passed = sum(item['pass'] for item in checks)
failed = len(checks) - passed
result = {
    'release': '64.0.0-curriculum-reconstruction',
    'base_path': PREFIX,
    'passed': passed,
    'failed': failed,
    'total': len(checks),
    'checks': checks,
    'note': 'Local static HTTP subpath simulation only; not a public GitHub Pages deployment or real-device browser acceptance test.'
}
(ROOT / 'docs' / 'STAGE64_HTTP_SMOKE.json').write_text(json.dumps(result, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
print(json.dumps({k: result[k] for k in ('release', 'base_path', 'passed', 'failed', 'total', 'note')}, ensure_ascii=False, indent=2))
sys.exit(1 if failed else 0)
