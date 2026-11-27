#!/usr/bin/env python3
"""Regenerate the 84 original IELTS Boost Listening tracks from Stage96 day shards.

Local/offline fallback synthesis only. Browser-native voices are handled by Stage98 at
playback time; these MP3s remain the reliable offline fallback with two distinct eSpeak
speaker profiles. Host/Guest labels are metadata and are not spoken.
"""
from __future__ import annotations
import argparse, concurrent.futures, hashlib, html, json, os, re, shutil, subprocess, tempfile
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DATA_DIR = ROOT / 'data' / 'days'
AUDIO_DIR = ROOT / 'audio'
OUT_MANIFEST = ROOT / 'data' / 'listening-voice-manifest.json'
VOICE_MALE = {'engine_voice': 'en-gb', 'gender': 'male', 'accent': 'British English', 'ssml': '<voice name="en-gb">'}
VOICE_FEMALE = {'engine_voice': 'en-gb variant=3', 'gender': 'female', 'accent': 'British English', 'ssml': '<voice name="en-gb" variant="3">'}

def run(args: list[str], *, text: bool = False):
    return subprocess.run(args, capture_output=True, text=text, check=False)

def sha256(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()

def get_tool_version(tool: str, args: list[str]) -> str:
    p = run([tool, *args], text=True)
    return (p.stdout or p.stderr).strip().splitlines()[0][:200] if p.returncode == 0 else 'unknown'

def load_days() -> list[dict]:
    rows = []
    for n in range(1, 85):
        path = DATA_DIR / f'day-{n:02d}.json'
        if not path.exists(): raise FileNotFoundError(f'Missing day shard: {path}')
        obj = json.loads(path.read_text(encoding='utf-8'))
        if obj.get('schemaVersion') != 1 or obj.get('day') != n or obj.get('core', {}).get('day') != n:
            raise ValueError(f'Day {n}: invalid Stage96 shard identity')
        listen = obj['core'].get('listening') or {}
        if not isinstance(listen.get('script'), str) or len(listen['script'].strip()) < 1000:
            raise ValueError(f'Day {n}: listening transcript missing or too short')
        rows.append({'day': n, 'path': path, 'shard': obj, 'listening': listen})
    return rows

def parse_segments(script: str, day: int):
    blocks = [b.strip() for b in re.split(r'\n\s*\n', str(script).strip()) if b.strip()]
    if not blocks: raise ValueError(f'Day {day}: empty transcript')
    host = VOICE_MALE if day % 2 else VOICE_FEMALE
    guest = VOICE_FEMALE if day % 2 else VOICE_MALE
    current = 'Host'; explicit = {'Host': 0, 'Guest': 0}; inherited = 0; rows = []
    for block in blocks:
        match = re.match(r'^(Host|Guest):\s*', block)
        if match:
            current = match.group(1); explicit[current] += 1; text = block[match.end():].strip()
        else:
            inherited += 1; text = block
        text = re.sub(r'\s+', ' ', text).strip()
        if text:
            voice = host if current == 'Host' else guest
            rows.append({'role': current, 'voice': voice, 'text': text})
    if not explicit['Host'] or not explicit['Guest']:
        raise ValueError(f'Day {day}: both Host and Guest roles required; got {explicit}')
    source_words = len(re.findall(r"\b[\w’'-]+\b", script))
    spoken_words = sum(len(re.findall(r"\b[\w’'-]+\b", row['text'])) for row in rows)
    if spoken_words < 300 or spoken_words > source_words:
        raise ValueError(f'Day {day}: suspicious spoken-word extraction {spoken_words}/{source_words}')
    return rows, explicit, inherited, spoken_words

def make_ssml(rows):
    out = ['<speak>']
    for ix, row in enumerate(rows):
        text = html.escape(row['text'], quote=False)
        out.append(row['voice']['ssml'] + text + '</voice>')
        if ix < len(rows) - 1: out.append('<break time="280ms"/>')
    out.append('</speak>')
    return ''.join(out)

def synthesize_day(row: dict, tmp_root: Path, espeak_version: str, ffmpeg_version: str):
    day = row['day']; listen = row['listening']; transcript = listen['script']
    segments, explicit, inherited, spoken_words = parse_segments(transcript, day)
    work = Path(tempfile.mkdtemp(prefix=f'day-{day:02d}-', dir=tmp_root))
    try:
        ssml_path = work / 'source.ssml'; wav_path = work / 'source.wav'; out_path = work / 'output.mp3'
        ssml_path.write_text(make_ssml(segments), encoding='utf-8')
        p = run(['espeak', '-m', '-v', 'en-gb', '-s', '150', '-p', '42', '-a', '170', '-z', '-f', str(ssml_path), '-w', str(wav_path)])
        if p.returncode or not wav_path.exists() or wav_path.stat().st_size < 10000:
            raise RuntimeError(f'eSpeak failed: {p.stderr.decode("utf-8", "ignore")[:300]}')
        assignment = {'Host': 'male', 'Guest': 'female'} if day % 2 else {'Host': 'female', 'Guest': 'male'}
        comment = f'Both male and female synthetic voices; {assignment["Host"]} Host / {assignment["Guest"]} Guest; eSpeak offline TTS; not official IELTS audio'
        p = run(['ffmpeg', '-y', '-hide_banner', '-loglevel', 'error', '-i', str(wav_path), '-af', 'loudnorm=I=-19:TP=-2:LRA=7', '-ac', '1', '-ar', '22050', '-c:a', 'libmp3lame', '-b:a', '40k',
                 '-metadata', f'title=IELTS Boost Listening Day {day:02d}', '-metadata', 'artist=IELTS Boost · Original synthetic practice',
                 '-metadata', 'album=IELTS Boost 84-Day Listening Practice', '-metadata', f'comment={comment}', str(out_path)])
        if p.returncode or not out_path.exists() or out_path.stat().st_size < 10000:
            raise RuntimeError(f'FFmpeg failed: {p.stderr.decode("utf-8", "ignore")[:300]}')
        probe = run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration,size,bit_rate', '-of', 'json', str(out_path)], text=True)
        if probe.returncode: raise RuntimeError('ffprobe failed')
        meta = json.loads(probe.stdout)['format']; duration = float(meta.get('duration', 0))
        expected_min = max(70, spoken_words * 0.16)  # catches truncated one-minute tracks for 450+ words
        if not expected_min < duration < 600:
            raise RuntimeError(f'Suspicious duration {duration:.2f}s for {spoken_words} words (minimum >{expected_min:.1f}s)')
        target = AUDIO_DIR / f'listening-day-{day:02d}.mp3'
        os.replace(out_path, target)
        payload = target.read_bytes()
        assignment = {'Host': 'male', 'Guest': 'female'} if day % 2 else {'Host': 'female', 'Guest': 'male'}
        return {'day': day, 'title': listen.get('title', f'Day {day}'), 'audio_asset': f'./audio/listening-day-{day:02d}.mp3',
                'duration_seconds': round(duration, 2), 'file_size_bytes': len(payload), 'bit_rate': str(meta.get('bit_rate', '')),
                'mp3_sha256': sha256(payload), 'transcript_sha256': sha256(transcript.encode('utf-8')),
                'spoken_paragraphs': len(segments), 'spoken_words': spoken_words, 'explicit_role_labels': explicit,
                'inherited_role_paragraphs': inherited, 'voice_assignment': assignment,
                'voices': {'male': {'engine': espeak_version, 'voice': 'en-gb', 'gender_profile': 'male', 'accent': 'British English'},
                           'female': {'engine': espeak_version, 'voice': 'en-gb variant=3 (SSML)', 'gender_profile': 'female', 'accent': 'British English'}},
                'engine': espeak_version + ' local offline TTS', 'encoder': ffmpeg_version,
                'format': 'MP3 mono 22050 Hz 40 kbps target',
                'transcript_policy': 'All non-label transcript text preserved; Host/Guest labels are silent; unlabelled paragraphs inherit previous role.',
                'not_official_ielts_audio': True, 'human_proof_listening': False}
    finally:
        shutil.rmtree(work, ignore_errors=True)

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--days', default='all', help='all or comma-separated day numbers 1..84')
    parser.add_argument('--workers', type=int, default=8)
    parser.add_argument('--tmp', default=None)
    args = parser.parse_args()
    if not all(shutil.which(x) for x in ['espeak', 'ffmpeg', 'ffprobe']):
        raise SystemExit('eSpeak, FFmpeg and ffprobe are required')
    all_rows = load_days()
    selected = list(range(1, 85)) if args.days == 'all' else sorted({int(x) for x in args.days.split(',')})
    if any(x < 1 or x > 84 for x in selected): raise SystemExit('Day must be 1..84')
    by_day = {x['day']: x for x in all_rows}
    AUDIO_DIR.mkdir(exist_ok=True)
    tmp = Path(args.tmp) if args.tmp else Path(tempfile.mkdtemp(prefix='ielts-stage98-tts-'))
    tmp.mkdir(parents=True, exist_ok=True)
    espeak_version = get_tool_version('espeak', ['--version'])
    ffmpeg_version = get_tool_version('ffmpeg', ['-version'])
    results = []; failures = []
    with concurrent.futures.ThreadPoolExecutor(max_workers=max(1, min(args.workers, 12))) as pool:
        jobs = {pool.submit(synthesize_day, by_day[d], tmp, espeak_version, ffmpeg_version): d for d in selected}
        for future in concurrent.futures.as_completed(jobs):
            day = jobs[future]
            try:
                row = future.result(); results.append(row)
                print(f'PASS Day {day:02d} · {row["duration_seconds"]:.1f}s · {row["spoken_words"]} words · {row["file_size_bytes"]} bytes', flush=True)
            except Exception as error:
                failures.append({'day': day, 'error': str(error)})
                print(f'FAIL Day {day:02d}: {error}', flush=True)
    results.sort(key=lambda x: x['day'])
    prior = {}
    if OUT_MANIFEST.exists():
        try: prior = json.loads(OUT_MANIFEST.read_text(encoding='utf-8'))
        except Exception: prior = {}
    old_rows = {x['day']: x for x in prior.get('days', []) if isinstance(x, dict) and isinstance(x.get('day'), int)}
    for row in results: old_rows[row['day']] = row
    all_manifest_rows = [old_rows[d] for d in sorted(old_rows) if d in old_rows]
    manifest = {'schema_version': 3, 'generated_at': datetime.now(timezone.utc).isoformat(), 'stage': '98-audio-integrity-refresh',
                'engine': espeak_version + ' offline fallback', 'encoder': ffmpeg_version,
                'audio_format': 'MP3 · mono · 22,050 Hz · 40 kbps target',
                'voice_policy': 'Both male and female British-English eSpeak profiles occur in every daily dialogue; Host/Guest assignment alternates on odd/even days.',
                'generation_source': 'Verified Stage96 day shards (data/days/day-01.json … day-84.json); full transcript hash checked per track.',
                'human_recordings': False, 'neural_tts': False, 'human_proof_listening': False,
                'success_count': len(all_manifest_rows), 'failure_count': len(failures), 'days': all_manifest_rows,
                'failures': failures, 'recent_generation_days': selected}
    OUT_MANIFEST.write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    if failures: raise SystemExit(f'{len(failures)} tracks failed; see {OUT_MANIFEST}')
    if len(all_manifest_rows) != 84: raise SystemExit(f'Expected all 84 manifest tracks, got {len(all_manifest_rows)}')
    print(f'COMPLETE {len(results)} regenerated tracks · {sum(x["duration_seconds"] for x in results)/60:.1f} minutes refreshed · {sum(x["file_size_bytes"] for x in results)} bytes')

if __name__ == '__main__': main()
