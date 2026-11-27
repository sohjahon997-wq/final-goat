/* IELTS Boost · Stage 109 · Speaking Performance Intelligence
 * Uses Stage99's existing local audio store. Local pause metrics work without cloud.
 * Azure is disabled by default; cloud analysis requires owner configuration, guardian
 * approval and per-clip upload consent. No IELTS band score is generated.
 */
(function (g, d) {
  'use strict';
  const VERSION = '109.0.0-speaking-performance-intelligence';
  const ID = 'stage109-speaking-intelligence';
  const CFG_URL = './data/stage109-speaking-intelligence.json';
  const STATE_KEY = 'stage109SpeakingIntelligence';
  const SDK_VERSION = '1.53.0';
  const TOKEN_TTL_MS = 8 * 60 * 1000;
  const MAX_CLIP_BYTES = 20 * 1024 * 1024;
  const MAX_CLIP_DURATION_MS = 10 * 60 * 1000;
  const WORD_RE = /[A-Za-z]+(?:['’][A-Za-z]+)*(?:-[A-Za-z]+)*/g;
  const $ = (s, root = d) => root.querySelector(s);
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]));
  const clamp = (n, min, max) => Math.max(min, Math.min(max, Number(n) || min));
  const tidy = v => String(v ?? '').replace(/[\u00a0\t]+/g, ' ').replace(/\s+/g, ' ').trim();
  const norm = v => tidy(v).toLocaleLowerCase('en-GB').replace(/[’]/g, "'").replace(/[^a-z0-9' -]/g, ' ').replace(/\s+/g, ' ').trim();
  const tokens = v => String(v ?? '').match(WORD_RE) || [];
  const wordCount = v => tokens(v).length;
  const formatTime = ms => {
    const seconds = Math.max(0, Math.round(Number(ms || 0) / 1000));
    return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
  };

  function validateCloudConfig(cloud) {
    if (!cloud || typeof cloud.enabled !== 'boolean' || cloud.guardian_approval_required !== true || cloud.guardian_approval_code_required !== true || cloud.explicit_clip_upload_consent_required !== true || cloud.api_key_in_browser !== false) return false;
    const locales = Array.isArray(cloud.allowed_locales) ? cloud.allowed_locales : [];
    if (!locales.includes('en-GB') || !locales.includes('en-US') || !locales.includes(cloud.default_locale || 'en-GB')) return false;
    if (!cloud.enabled) return true;
    try {
      const endpoint = new URL(String(cloud.worker_url || ''));
      return endpoint.protocol === 'https:' && !endpoint.username && !endpoint.password && !endpoint.search && !endpoint.hash && endpoint.pathname.endsWith('/speech/token') && typeof cloud.turnstile_site_key === 'string' && cloud.turnstile_site_key.trim().length >= 10;
    } catch (_) { return false; }
  }

  let cfg = null, ready = false, observer = null, activeContext = null, sdkPromise = null, turnstileWidget = null;
  let runSequence = 0;

  function snapshot() { try { return g.__IELTS_BOOST_CORE__?.getStateSnapshot?.() || {}; } catch (_) { return {}; } }
  function stateRoot() {
    const raw = snapshot()[STATE_KEY];
    return {
      schema: 1,
      analyses: Array.isArray(raw?.analyses) ? raw.analyses.slice(-60) : [],
      updatedAt: raw?.updatedAt || null
    };
  }
  function mutate(fn) {
    const core = g.__IELTS_BOOST_CORE__;
    if (!core?.updateState) throw new Error('Stage109: local progress API mavjud emas.');
    core.updateState(state => {
      const root = state[STATE_KEY] && typeof state[STATE_KEY] === 'object'
        ? state[STATE_KEY] : { schema: 1, analyses: [] };
      root.schema = 1;
      root.analyses = Array.isArray(root.analyses) ? root.analyses : [];
      fn(root);
      root.updatedAt = new Date().toISOString();
      state[STATE_KEY] = root;
    }, false);
  }
  function analysisKey(attemptId, part, clipId) { return `${String(attemptId)}:${String(part)}:${String(clipId)}`; }
  function findAnalysis(key) { return stateRoot().analyses.find(x => x.key === key) || null; }
  function saveAnalysis(row) {
    mutate(root => {
      const index = root.analyses.findIndex(x => x.key === row.key);
      if (index >= 0) root.analyses[index] = row;
      else root.analyses.push(row);
      root.analyses = root.analyses.slice(-60);
    });
    return row;
  }
  function deleteAnalysis(key) { mutate(root => { root.analyses = root.analyses.filter(x => x.key !== key); }); }

  function getAttempt(attemptId) {
    const state = g.IELTSBoostStage99SpeakingMock?.getState?.();
    if (!state) return null;
    if (state.activeAttempt?.id === attemptId) return state.activeAttempt;
    return (state.history || []).find(x => x.id === attemptId) || null;
  }
  async function getClip(context) {
    const bridge = g.IELTSBoostStage99SpeakingMock;
    if (!bridge?.getClipBlob) throw new Error('Stage99 local audio bridge topilmadi. Stage108/Stage99 versiyasini tekshir.');
    const blob = await bridge.getClipBlob(context.clipId);
    if (!(blob instanceof Blob) || !blob.size) throw new Error('Audio clip topilmadi yoki bo‘sh. Avval Stage99/108 playback orqali tekshir.');
    if (blob.size > MAX_CLIP_BYTES) throw new Error('Audio fayl 20 MB limitdan oshgan.');
    if (Number(context.durationMs) > MAX_CLIP_DURATION_MS) throw new Error('Speaking clip 10 daqiqadan uzun. Tahlil uchun qisqaroq Part recording tanla.');
    return blob;
  }

  function analyseFrameRms(rmsValues, durationMs, frameMs = 20, options = {}) {
    const values = Array.from(rmsValues || []).map(x => Math.max(0, Number(x) || 0));
    if (!values.length) return { available: false, reason: 'Audio amplitude frames mavjud emas.' };
    const sorted = values.filter(x => x > 0).sort((a, b) => a - b);
    const p75 = sorted.length ? sorted[Math.floor((sorted.length - 1) * 0.75)] : 0;
    const threshold = clamp(p75 * 0.12, 0.006, 0.025);
    const minimumMs = Number(options.pauseThresholdMs) || 650;
    const longMs = Number(options.longPauseThresholdMs) || 1200;
    const groups = [];
    let start = -1;
    for (let i = 0; i <= values.length; i++) {
      const silent = i < values.length && values[i] < threshold;
      if (silent && start < 0) start = i;
      if (!silent && start >= 0) {
        const from = start * frameMs, to = i * frameMs, length = to - from;
        if (length >= minimumMs && from >= 250 && to <= Number(durationMs) - 250) groups.push({ startMs: from, endMs: to, durationMs: length, long: length >= longMs });
        start = -1;
      }
    }
    const totalPauseMs = groups.reduce((sum, x) => sum + x.durationMs, 0);
    return {
      available: true, method: 'local-waveform-rms-estimate', thresholdRms: Number(threshold.toFixed(5)),
      pauseThresholdMs: minimumMs, longPauseThresholdMs: longMs, pauses: groups,
      pauseCount: groups.length, longPauseCount: groups.filter(x => x.long).length,
      totalPauseMs, averagePauseMs: groups.length ? Math.round(totalPauseMs / groups.length) : 0,
      longestPauseMs: groups.length ? Math.max(...groups.map(x => x.durationMs)) : 0,
      durationMs: Number(durationMs) || 0, activeEstimateMs: Math.max(0, (Number(durationMs) || 0) - totalPauseMs),
      caveat: 'Waveform RMS asosidagi taxminiy sukunat segmentlari; fon shovqini, nafas va past ovozli nutq sabab xato tasnif bo‘lishi mumkin.'
    };
  }

  async function analyseLocalAudio(blob) {
    const AudioCtx = g.AudioContext || g.webkitAudioContext;
    if (!AudioCtx) return { available: false, reason: 'Brauzer AudioContext qo‘llab-quvvatlamaydi.' };
    let ctx;
    try {
      ctx = new AudioCtx();
      const buffer = await ctx.decodeAudioData(await blob.arrayBuffer());
      if (buffer.duration * 1000 > MAX_CLIP_DURATION_MS) return { available: false, reason: 'Speaking clip 10 daqiqadan uzun; lokal tahlil xavfsiz xotira chegarasi uchun to‘xtatildi.' };
      const sampleRate = buffer.sampleRate;
      const frameSamples = Math.max(1, Math.round(sampleRate * 0.02));
      const frames = [];
      const channels = Array.from({ length: buffer.numberOfChannels }, (_, i) => buffer.getChannelData(i));
      for (let start = 0; start < buffer.length; start += frameSamples) {
        const end = Math.min(buffer.length, start + frameSamples);
        let sum = 0, count = 0;
        for (let i = start; i < end; i++) {
          let sample = 0;
          for (const channel of channels) sample += channel[i] || 0;
          sample /= Math.max(1, channels.length);
          sum += sample * sample; count++;
        }
        frames.push(Math.sqrt(sum / Math.max(1, count)));
      }
      const result = analyseFrameRms(frames, buffer.duration * 1000, 20, cfg?.local_analysis || {});
      return { ...result, durationMs: Math.round(buffer.duration * 1000), sampleRate, channels: buffer.numberOfChannels };
    } catch (error) {
      return { available: false, reason: `Audio lokal tahlil qilinmadi: ${String(error?.message || error).slice(0, 180)}` };
    } finally {
      try { await ctx?.close?.(); } catch (_) {}
    }
  }

  function analyseWordTimings(words, durationMs, thresholds = {}) {
    const minGap = Number(thresholds.pauseThresholdMs) || 650;
    const longGap = Number(thresholds.longPauseThresholdMs) || 1200;
    const normalized = (Array.isArray(words) ? words : []).map(row => {
      const offset = Number(row.offset ?? row.Offset);
      const duration = Number(row.duration ?? row.Duration);
      return { word: String(row.word ?? row.Word ?? ''), startMs: offset / 10000, endMs: (offset + duration) / 10000 };
    }).filter(x => x.word && Number.isFinite(x.startMs) && Number.isFinite(x.endMs) && x.endMs >= x.startMs).sort((a, b) => a.startMs - b.startMs);
    const gaps = [];
    for (let i = 1; i < normalized.length; i++) {
      const gap = normalized[i].startMs - normalized[i - 1].endMs;
      if (gap >= minGap && normalized[i - 1].endMs >= 250 && normalized[i].startMs <= durationMs - 250) {
        gaps.push({ startMs: Math.round(normalized[i - 1].endMs), endMs: Math.round(normalized[i].startMs), durationMs: Math.round(gap), long: gap >= longGap });
      }
    }
    const totalPauseMs = gaps.reduce((sum, x) => sum + x.durationMs, 0);
    return {
      available: normalized.length > 1, method: 'azure-word-timestamps', words: normalized,
      pauses: gaps, pauseCount: gaps.length, longPauseCount: gaps.filter(x => x.long).length,
      totalPauseMs, averagePauseMs: gaps.length ? Math.round(totalPauseMs / gaps.length) : 0,
      longestPauseMs: gaps.length ? Math.max(...gaps.map(x => x.durationMs)) : 0,
      durationMs, activeEstimateMs: Math.max(0, durationMs - totalPauseMs),
      caveat: 'Azure word timestamplari orasidagi vaqt farqi; bu IELTS examiner pause judgement emas.'
    };
  }

  function speechRate(text, durationMs, pauseMs = 0) {
    const count = wordCount(text);
    const seconds = Math.max(0, Number(durationMs) || 0) / 1000;
    const activeSeconds = Math.max(0, seconds - Math.max(0, Number(pauseMs) || 0) / 1000);
    return {
      wordCount: count,
      grossWpm: seconds > 0 ? Number((count / seconds * 60).toFixed(1)) : null,
      activeWpm: activeSeconds > 0 ? Number((count / activeSeconds * 60).toFixed(1)) : null,
      durationMs: Number(durationMs) || 0,
      activeEstimateMs: Math.round(activeSeconds * 1000),
      source: 'recognized-transcript-plus-recorded-clip-duration',
      caveat: 'WPM yordamchi tezlik o‘lchovi; IELTS Fluency & Coherence band score emas.'
    };
  }

  function lexicalEvidence(text, awlRows, aclRows) {
    const clean = norm(text), transcriptTokens = clean.split(' ').filter(Boolean);
    const tokenSet = new Set(transcriptTokens);
    const awlMatches = [];
    for (const row of Array.isArray(awlRows) ? awlRows : []) {
      const headword = tidy(row.headword);
      const forms = [headword, ...(Array.isArray(row.forms) ? row.forms : [])].map(norm).filter(Boolean);
      const matched = forms.filter(x => x.includes(' ') ? (` ${clean} `).includes(` ${x} `) : tokenSet.has(x));
      if (matched.length) awlMatches.push({ headword, forms: matched, sublist: Number(row.sublist) || null });
    }
    const aclMatches = [];
    for (const row of Array.isArray(aclRows) ? aclRows : []) {
      const first = norm(row.component1), second = norm(row.component2);
      if (!first || !second) continue;
      const phrase = `${first} ${second}`;
      if ((` ${clean} `).includes(` ${phrase} `)) {
        aclMatches.push({ id: String(row.id), phrase: [row.prefix, row.component1, row.component2, row.suffix].filter(Boolean).join(' '), category: row.category || `${row.pos1}-${row.pos2}`, sourceKind: row.sourceKind || 'learner-imported-or-starter-acl' });
      }
      if (aclMatches.length >= 80) break;
    }
    const fillers = (clean.match(/\b(?:um|uh|erm|er|ah|you know|i mean)\b/g) || []).length;
    return {
      transcriptWordCount: transcriptTokens.length,
      awl: { matches: awlMatches.slice(0, 80), uniqueFamilies: awlMatches.length, importedFamilies: Array.isArray(awlRows) ? awlRows.length : 0, sourceAuthenticated: false },
      acl: { matches: aclMatches, uniqueCollocations: aclMatches.length, availableEntries: Array.isArray(aclRows) ? aclRows.length : 0, fullImportedList: false },
      fillers: { approximateCount: fillers, note: 'To‘ldiruvchi so‘zlarni tanish qoidaga asoslangan taxmin; barcha discourse marker noto‘g‘ri yoki ortiqcha emas.' },
      caveat: 'AWL/ACL match so‘z birikmasi gapda semantik va grammatik jihatdan to‘g‘ri ishlatilganini isbotlamaydi; frequency yoki match soni IELTS bandiga teng emas.'
    };
  }

  function resultJson(result, sdk) {
    try {
      const raw = result?.properties?.getProperty?.(sdk?.PropertyId?.SpeechServiceResponse_JsonResult);
      if (raw) return JSON.parse(raw);
    } catch (_) {}
    try { if (typeof result?.json === 'string') return JSON.parse(result.json); } catch (_) {}
    return null;
  }
  function collectRecognized(items, sdk) {
    let text = '';
    const words = [], segments = [];
    for (const item of items) {
      const result = item?.result || item;
      if (result?.reason === sdk?.ResultReason?.NoMatch) continue;
      const detail = resultJson(result, sdk);
      const best = detail?.NBest?.[0] || detail?.Nbest?.[0] || detail?.nBest?.[0] || {};
      const phrase = String(result?.text || best?.Display || best?.display || detail?.DisplayText || '').trim();
      if (phrase) text += (text ? ' ' : '') + phrase;
      const wordRows = Array.isArray(best?.Words) ? best.Words : Array.isArray(best?.words) ? best.words : [];
      for (const row of wordRows) words.push({ word: row.Word || row.word || '', offset: Number(row.Offset ?? row.offset), duration: Number(row.Duration ?? row.duration) });
      const pa = best?.PronunciationAssessment || best?.pronunciationAssessment || detail?.PronunciationAssessment || null;
      if (pa) segments.push({
        accuracy: numberOrNull(pa.AccuracyScore ?? pa.accuracyScore),
        fluency: numberOrNull(pa.FluencyScore ?? pa.fluencyScore),
        prosody: numberOrNull(pa.ProsodyScore ?? pa.prosodyScore),
        pronunciation: numberOrNull(pa.PronScore ?? pa.pronScore),
        wordCount: Math.max(1, wordRows.length)
      });
    }
    return { transcript: tidy(text), words, pronunciationSegments: segments };
  }
  function numberOrNull(value) { const n = Number(value); return Number.isFinite(n) ? n : null; }
  function weightedPronunciation(segments, locale) {
    const keys = ['accuracy', 'fluency', 'pronunciation'];
    const output = {};
    for (const key of keys) {
      const rows = (segments || []).filter(x => Number.isFinite(x[key]));
      output[key] = rows.length ? Number((rows.reduce((sum, x) => sum + x[key] * (x.wordCount || 1), 0) / rows.reduce((sum, x) => sum + (x.wordCount || 1), 0)).toFixed(1)) : null;
    }
    const prosodyRows = locale === 'en-US' ? (segments || []).filter(x => Number.isFinite(x.prosody)) : [];
    output.azureProsody = prosodyRows.length ? Number((prosodyRows.reduce((sum, x) => sum + x.prosody * (x.wordCount || 1), 0) / prosodyRows.reduce((sum, x) => sum + (x.wordCount || 1), 0)).toFixed(1)) : null;
    output.locale = locale;
    output.mode = 'unscripted-pronunciation-assessment';
    output.isIeltsBand = false;
    output.note = locale === 'en-GB'
      ? 'en-GB pronunciation results; Azure ProsodyScore is not enabled for this locale. Pace and pause information is shown separately as local analysis.'
      : 'en-US pronunciation results including Azure prosody where returned. This is not an en-GB result and is not an IELTS band score.';
    return output;
  }

  async function pcmFromBlob(blob, targetRate = 16000) {
    const AudioCtx = g.AudioContext || g.webkitAudioContext;
    if (!AudioCtx) throw new Error('AudioContext topilmadi; PCM konvertatsiya qilishning iloji yo‘q.');
    const context = new AudioCtx();
    try {
      const audio = await context.decodeAudioData(await blob.arrayBuffer());
      if (audio.duration * 1000 > MAX_CLIP_DURATION_MS) throw new Error('Speaking clip 10 daqiqadan uzun; cloud processing uchun qabul qilinmaydi.');
      const channels = Array.from({ length: audio.numberOfChannels }, (_, i) => audio.getChannelData(i));
      const outLength = Math.max(1, Math.floor(audio.length * targetRate / audio.sampleRate));
      const pcm = new Int16Array(outLength);
      const ratio = audio.sampleRate / targetRate;
      for (let i = 0; i < outLength; i++) {
        const position = i * ratio, left = Math.floor(position), right = Math.min(audio.length - 1, left + 1), mix = position - left;
        let sample = 0;
        for (const channel of channels) {
          const a = channel[left] || 0, b = channel[right] || 0;
          sample += a + (b - a) * mix;
        }
        sample /= Math.max(1, channels.length);
        const clipped = Math.max(-1, Math.min(1, sample));
        pcm[i] = clipped < 0 ? clipped * 32768 : clipped * 32767;
      }
      return { pcm, durationMs: Math.round(audio.duration * 1000), sampleRate: targetRate, channels: 1 };
    } finally { try { await context.close(); } catch (_) {} }
  }

  function loadSdk() {
    if (g.SpeechSDK) return Promise.resolve(g.SpeechSDK);
    if (sdkPromise) return sdkPromise;
    const url = cfg?.speech_sdk?.browser_bundle;
    if (!url || !/^https:\/\//.test(url)) return Promise.reject(new Error('Azure Speech SDK xavfsiz HTTPS manzili sozlanmagan.'));
    sdkPromise = new Promise((resolve, reject) => {
      const existing = d.querySelector(`script[data-stage109-sdk="${SDK_VERSION}"]`);
      if (existing) {
        if (g.SpeechSDK) { resolve(g.SpeechSDK); return; }
        existing.addEventListener('load', () => g.SpeechSDK ? resolve(g.SpeechSDK) : reject(new Error('Speech SDK global API topilmadi.')), { once: true });
        existing.addEventListener('error', () => reject(new Error('Speech SDK yuklanmadi.')), { once: true });
        return;
      }
      const script = d.createElement('script');
      script.src = url; script.async = true; script.crossOrigin = 'anonymous';
      script.dataset.stage109Sdk = SDK_VERSION;
      script.onload = () => g.SpeechSDK ? resolve(g.SpeechSDK) : reject(new Error('Speech SDK browser bundle yuklandi, ammo global API topilmadi.'));
      script.onerror = () => reject(new Error('Speech SDK CDN yuklanmadi. Internet ulanishini tekshir.'));
      d.head.appendChild(script);
    }).catch(error => { sdkPromise = null; throw error; });
    return sdkPromise;
  }

  function ensureTurnstile() {
    if (!cfg?.cloud?.enabled || !cfg.cloud.turnstile_site_key) return Promise.reject(new Error('Cloudflare Turnstile site key loyiha egasi tomonidan sozlanmagan.'));
    if (g.turnstile) return Promise.resolve(g.turnstile);
    return new Promise((resolve, reject) => {
      const script = d.createElement('script');
      script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
      script.async = true; script.defer = true; script.onload = () => g.turnstile ? resolve(g.turnstile) : reject(new Error('Turnstile API global topilmadi.'));
      script.onerror = () => reject(new Error('Turnstile yuklanmadi.'));
      d.head.appendChild(script);
    });
  }
  async function requestSpeechToken(locale, guardianApprovalCode) {
    if (!cfg?.cloud?.enabled || !cfg?.cloud?.worker_url || !cfg?.cloud?.turnstile_site_key) throw new Error('Azure Speech cloud xizmati loyiha egasi tomonidan yoqilmagan. Lokal tahlil ishlayveradi.');
    const turnstile = await ensureTurnstile();
    const container = $('#s109-turnstile');
    if (!container) throw new Error('Turnstile security-check joyi topilmadi.');
    let token = turnstile.getResponse?.(turnstileWidget) || '';
    if (!token) {
      if (turnstileWidget == null) {
        turnstileWidget = turnstile.render(container, { sitekey: cfg.cloud.turnstile_site_key, theme: 'light', size: 'normal', callback: () => setStatus('Security check tugadi. Azure tahlilini qayta bos.') });
      }
      throw new Error('Avval Turnstile xavfsizlik tekshiruvini tugat, keyin Azure tahlilini qayta bos.');
    }
    const response = await g.fetch(cfg.cloud.worker_url, {
      method: 'POST', mode: 'cors', credentials: 'omit', cache: 'no-store',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ locale, turnstileToken: token, guardianApprovalCode, purpose: 'speaking-transcription-and-pronunciation' })
    });
    if (!response.ok) {
      const body = await response.json().catch(() => ({}));
      throw new Error(body.message || `Azure token gateway HTTP ${response.status}`);
    }
    const data = await response.json();
    if (!data.token || !data.region || data.expiresInSeconds > 900 || data.expiresInSeconds <= 0) throw new Error('Speech token javobi noto‘g‘ri yoki TTL xavfsiz chegaradan tashqarida.');
    turnstile.reset?.(turnstileWidget);
    turnstileWidget = null;
    return { token: data.token, region: data.region, receivedAt: Date.now(), expiresAt: Date.now() + Math.min(600, data.expiresInSeconds) * 1000 };
  }

  function sdkConfig(sdk, token, region, locale) {
    const speechConfig = sdk.SpeechConfig.fromAuthorizationToken(token, region);
    speechConfig.speechRecognitionLanguage = locale;
    if (sdk.OutputFormat?.Detailed != null) speechConfig.outputFormat = sdk.OutputFormat.Detailed;
    const property = sdk.PropertyId?.SpeechServiceResponse_RequestWordLevelTimestamps;
    if (property != null && speechConfig.setProperty) speechConfig.setProperty(property, 'true');
    return speechConfig;
  }

  function continuousRecognize(sdk, speechConfig, pcm, onProgress) {
    return new Promise((resolve, reject) => {
      let stream, audioConfig, recognizer, stopped = false, finished = false;
      const results = [];
      const cleanup = () => { try { stream?.close?.(); } catch (_) {} try { recognizer?.close?.(); } catch (_) {} try { audioConfig?.close?.(); } catch (_) {} try { speechConfig?.close?.(); } catch (_) {} };
      const fail = error => { if (finished) return; finished = true; cleanup(); reject(error instanceof Error ? error : new Error(String(error || 'Azure Speech recognition failed.'))); };
      const done = () => { if (finished) return; finished = true; cleanup(); resolve(collectRecognized(results, sdk)); };
      try {
        const format = sdk.AudioStreamFormat.getWaveFormatPCM(16000, 16, 1);
        stream = sdk.AudioInputStream.createPushStream(format);
        audioConfig = sdk.AudioConfig.fromStreamInput(stream);
        recognizer = new sdk.SpeechRecognizer(speechConfig, audioConfig);
        recognizer.recognized = (sender, event) => { if (event?.result) results.push(event.result); };
        recognizer.canceled = (sender, event) => {
          const reason = event?.errorDetails || event?.reason || 'Azure recognition canceled.';
          if (!stopped) fail(new Error(String(reason)));
        };
        recognizer.sessionStopped = () => { if (stopped) done(); };
        recognizer.startContinuousRecognitionAsync(() => {
          try {
            const chunkSize = 8000; // 250 ms at 16 kHz mono PCM16
            for (let offset = 0; offset < pcm.length; offset += chunkSize) {
              const chunk = pcm.slice(offset, Math.min(pcm.length, offset + chunkSize));
              stream.write(chunk.buffer);
              if (offset % (chunkSize * 20) === 0) onProgress?.(Math.min(99, Math.round(offset / Math.max(1, pcm.length) * 100)));
            }
            stream.close();
            stopped = true;
            recognizer.stopContinuousRecognitionAsync(() => { g.setTimeout ? g.setTimeout(done, 180) : done(); }, fail);
          } catch (error) { fail(error); }
        }, fail);
      } catch (error) { fail(error); }
    });
  }

  function readPronunciationSegments(sdk, pronunciationConfig, pcm) {
    return new Promise((resolve, reject) => {
      let stream, audioConfig, recognizer, speechConfig, stopped = false, finished = false;
      const results = [];
      const cleanup = () => { try { stream?.close?.(); } catch (_) {} try { recognizer?.close?.(); } catch (_) {} try { audioConfig?.close?.(); } catch (_) {} try { speechConfig?.close?.(); } catch (_) {} };
      const fail = error => { if (finished) return; finished = true; cleanup(); reject(error instanceof Error ? error : new Error(String(error || 'Pronunciation Assessment failed.'))); };
      const done = () => { if (finished) return; finished = true; cleanup(); const parsed = collectRecognized(results, sdk); resolve(parsed.pronunciationSegments); };
      try {
        const format = sdk.AudioStreamFormat.getWaveFormatPCM(16000, 16, 1);
        stream = sdk.AudioInputStream.createPushStream(format);
        audioConfig = sdk.AudioConfig.fromStreamInput(stream);
        speechConfig = sdk.SpeechConfig.fromAuthorizationToken(pronunciationConfig.token, pronunciationConfig.region);
        speechConfig.speechRecognitionLanguage = pronunciationConfig.locale;
        if (sdk.OutputFormat?.Detailed != null) speechConfig.outputFormat = sdk.OutputFormat.Detailed;
        const timestampProperty = sdk.PropertyId?.SpeechServiceResponse_RequestWordLevelTimestamps;
        if (timestampProperty != null && speechConfig.setProperty) speechConfig.setProperty(timestampProperty, 'true');
        recognizer = new sdk.SpeechRecognizer(speechConfig, audioConfig);
        const pa = new sdk.PronunciationAssessmentConfig('', sdk.PronunciationAssessmentGradingSystem.HundredMark, sdk.PronunciationAssessmentGranularity.Word, false);
        if (pronunciationConfig.locale === 'en-US' && typeof pa.enableProsodyAssessment === 'function') pa.enableProsodyAssessment();
        pa.applyTo(recognizer);
        recognizer.recognized = (sender, event) => { if (event?.result) results.push(event.result); };
        recognizer.canceled = (sender, event) => { if (!stopped) fail(new Error(String(event?.errorDetails || event?.reason || 'Pronunciation assessment canceled.'))); };
        recognizer.sessionStopped = () => { if (stopped) done(); };
        recognizer.startContinuousRecognitionAsync(() => {
          try {
            const chunkSize = 8000;
            for (let offset = 0; offset < pcm.length; offset += chunkSize) stream.write(pcm.slice(offset, Math.min(pcm.length, offset + chunkSize)).buffer);
            stream.close(); stopped = true;
            recognizer.stopContinuousRecognitionAsync(() => { g.setTimeout ? g.setTimeout(done, 180) : done(); }, fail);
          } catch (error) { fail(error); }
        }, fail);
      } catch (error) { fail(error); }
    });
  }

  function contextFromButton(button) {
    const attemptId = button.dataset.attemptId, part = button.dataset.part;
    const attempt = getAttempt(attemptId);
    const clip = attempt?.clips?.[part];
    if (!attempt || !clip?.id || !['part1','part2','part3'].includes(part)) throw new Error('Speaking attempt yoki audio clip metama’lumoti topilmadi.');
    return { attemptId, part, clipId: clip.id, durationMs: Number(clip.durationMs) || 0, mimeType: clip.mimeType || 'audio/webm', attempt, manualTranscript: attempt.transcripts?.[part] || '' };
  }

  function getLexicon() {
    const awl = snapshot().stage107WritingRevision?.awl?.entries;
    let acl = [];
    try { acl = g.IELTSBoostStage103ACL?.allEntries?.() || []; } catch (_) {}
    const awlRows = Array.isArray(awl) ? awl : [];
    const aclRows = Array.isArray(acl) ? acl : [];
    return { awlRows, aclRows, awlSource: awlRows.length ? 'Stage107 learner-imported AWL copy' : 'AWL import missing', aclSource: g.IELTSBoostStage103ACL?.info?.()?.fullImport ? 'full learner-imported ACL' : 'ACL seed/partial import only' };
  }

  function renderMetrics(result) {
    const local = result.localPauses || {}, pauses = result.pauseAnalysis || {};
    const rate = result.speechRate || {};
    const p = result.pronunciation || {};
    const vocabulary = result.lexical || {};
    const metric = (value, label) => `<article class="s109-metric"><strong>${esc(value ?? '—')}</strong><span>${esc(label)}</span></article>`;
    const pauseSource = pauses.method === 'azure-word-timestamps' ? 'Azure word timing' : 'Local RMS estimate';
    const awl = vocabulary.awl?.matches || [], acl = vocabulary.acl?.matches || [];
    return `<div class="s109-results">
      <div class="s109-notice"><b>Source:</b> ${esc(result.transcriptSource || '—')} · <b>Locale:</b> ${esc(result.locale || '—')} · <b>Provider:</b> ${esc(result.provider || 'Local only')}</div>
      <div class="s109-metrics">${metric(result.transcript ? (rate.wordCount ?? wordCount(result.transcript)) : '—','Transcript words')}${metric(rate.grossWpm != null ? `${rate.grossWpm} WPM` : '—','Words per minute · full clip')}${metric(rate.activeWpm != null ? `${rate.activeWpm} WPM` : '—','Estimated active-speech pace')}${metric(pauses.pauseCount ?? local.pauseCount ?? '—',`Estimated pauses · ${pauseSource}`)}${metric(pauses.longPauseCount ?? local.longPauseCount ?? '—','Long pauses · ≥1.2 seconds')}${metric(formatTime(pauses.longestPauseMs ?? local.longestPauseMs ?? 0),'Longest estimated pause')}</div>
      ${p && (p.accuracy != null || p.fluency != null || p.azureProsody != null) ? `<div class="s109-result-block"><h4>Azure pronunciation assistance · not IELTS scoring</h4><div class="s109-metrics">${metric(p.accuracy != null ? `${p.accuracy}/100` : '—','Azure pronunciation accuracy')}${metric(p.fluency != null ? `${p.fluency}/100` : '—','Azure fluency metric')}${metric(p.azureProsody != null ? `${p.azureProsody}/100` : 'Not available',p.locale === 'en-US' ? 'Azure ProsodyScore · en-US only' : 'Azure ProsodyScore · unavailable for en-GB')}</div><p class="s109-disclaimer">${esc(p.note || '')}</p></div>` : ''}
      <div class="s109-result-block"><h4>AWL / ACL lexical evidence</h4><p>${awl.length} AWL families and ${acl.length} ACL phrase matches were identified in this transcript.</p><div class="s109-chip-list">${awl.slice(0,24).map(x=>`<span class="s109-chip">AWL · ${esc(x.headword)}</span>`).join('')}${acl.slice(0,24).map(x=>`<span class="s109-chip">ACL · ${esc(x.phrase)}</span>`).join('')||(!awl.length?'<span class="s109-chip">No imported matches found</span>':'')}</div><p class="s109-disclaimer">${esc(vocabulary.caveat || 'Match soni to‘g‘ri qo‘llash, tabiiylik yoki IELTS bandini isbotlamaydi.')}</p></div>
      <div class="s109-result-block"><h4>Transcript · ${esc(result.transcriptSource || '—')}</h4><textarea class="s109-transcript" readonly>${esc(result.transcript || 'Transkript mavjud emas. Qo‘lda kiritilgan transcript bo‘lsa, Stage99 maydonini to‘ldir.')}</textarea></div>
      <p class="s109-disclaimer">Bu natija nutqni mashq qilish uchun yordamchi tahlildir. U IELTS Band Score, rasmiy examiner xulosasi yoki British accent standarti emas.</p>
    </div>`;
  }

  function panelMarkup(context) {
    const key = analysisKey(context.attemptId, context.part, context.clipId);
    const saved = findAnalysis(key);
    const cloudReady = !!(cfg?.cloud?.enabled && cfg.cloud.worker_url && cfg.cloud.turnstile_site_key);
    const cloudText = cloudReady
      ? 'Azure Speech faqat shu clip uchun, guardian approval va alohida upload roziligidan keyin ishlaydi. Audio Azure Speech xizmatiga yuboriladi.'
      : 'Azure cloud xizmati hozir loyiha egasi tomonidan faollashtirilmagan. Lokal pause tahlili va mavjud qo‘lda transcript ishlaydi.';
    return `<section class="s109-panel" id="s109-analysis-panel" aria-labelledby="s109-panel-title" data-s109-key="${esc(key)}">
      <span class="s109-eyebrow">STAGE 109 · SPEAKING PERFORMANCE INTELLIGENCE</span>
      <h3 id="s109-panel-title">${esc(context.part.toUpperCase())} · Nutq tahlili</h3>
      <p class="s109-notice">Audio Stage99/108’ning mavjud IndexedDB omborida saqlanadi. Lokal tahlil qurilmadan audio yubormaydi. Azure transcript/pronunciation funksiyasi esa audio faylni Microsoft Azure Speech’ga yuboradi — bu alohida, ixtiyoriy va hozir default holatda o‘chiq.</p>
      <div class="s109-controls"><label>Azure speech locale<select id="s109-locale"><option value="en-GB" selected>English (United Kingdom) · en-GB</option><option value="en-US">English (United States) · en-US</option></select></label><label>Clip details<input value="${formatTime(context.durationMs)} · ${Math.round(context.durationMs/1000)} s · ${Math.round((context.byteLength || 0)/1024)} KB" readonly></label></div>
      <div class="s109-notice warn">${esc(cloudText)} ${cloudReady ? 'Pronunciation scoring IELTS band emas; en-GB uchun Azure ProsodyScore mavjud emas.' : ''}</div>
      ${cloudReady ? `<div class="s109-privacy-note"><strong>Audio maxfiyligi:</strong> tanlangan clip brauzeringdan to‘g‘ridan-to‘g‘ri Microsoft Azure Speech’ga yuboriladi; IELTS Boost token Worker’i audio yoki transcript olmaydi. Microsoft real-time Speech-to-text va Pronunciation Assessment uchun customer data’ni saqlamasligini bildiradi, lekin Speech logging alohida yoqilishi mumkin va custom endpoint sozlamalari farq qilishi mumkin. Ushbu modul audio logging’ni yoqmaydi; loyiha egasi logging o‘chiqligini tasdiqlashi shart. Transcript va pronunciation uchun ikki alohida cloud processing pass bajariladi. Ovoz shaxsiy ma’lumot bo‘lishi mumkin — ota-ona/vasiy nazorati va ruxsati talab qilinadi.</div>` : ''}
      <div class="s109-actions"><button type="button" class="s109-primary" data-s109-action="local">Run local pause analysis</button><button type="button" class="s109-secondary" data-s109-action="azure" ${cloudReady ? '' : 'disabled'}>Azure transcript + pronunciation</button></div>
      ${cloudReady ? `<div class="s109-consent"><label><input type="checkbox" id="s109-guardian-consent"> <span>Ota-ona/vasiy ushbu audio yozuvni cloud xizmatida qayta ishlashga rozilik bergan va jarayonni nazorat qilmoqda.</span></label><label>Ota-ona/vasiy tomonidan berilgan approval kodi<input id="s109-guardian-code" type="password" minlength="16" maxlength="256" autocomplete="off" spellcheck="false" placeholder="Faqat ota-ona/vasiy kiritsin"></label><label><input type="checkbox" id="s109-upload-consent"> <span>Men aynan shu ${esc(context.part.toUpperCase())} audio clip’ini ikki alohida Azure Speech pass — transcript va pronunciation — uchun yuborishga roziman. Bu audio qurilmadan tashqariga chiqadi.</span></label><div id="s109-turnstile" class="s109-turnstile" aria-label="Cloud security verification"></div></div>` : ''}
      <p class="s109-status" id="s109-status" role="status" aria-live="polite">${saved ? 'Oldingi tahlil mavjud. Uni quyida qayta ko‘rish yoki yangilash mumkin.' : 'Lokal tahlilni istalgan payt, cloud upload qilmasdan boshlash mumkin.'}</p>
      <div id="s109-results">${saved ? renderMetrics(saved) : ''}</div>
      <div class="s109-actions">${saved ? '<button type="button" class="s109-secondary s109-delete" data-s109-action="delete">Delete saved analysis</button>' : ''}<button type="button" class="s109-secondary" data-s109-action="close">Close panel</button></div>
      <p class="s109-disclaimer">AWL/ACL matches faqat matndagi lexicon birliklari topilganini bildiradi; kontekstga mos ishlatilganini tasdiqlamaydi. Pause detector RMS/word timestamp asosidagi taxmin, examiner judgement emas.</p>
    </section>`;
  }

  function ensurePanel(context) {
    const existing = $('#s109-analysis-panel');
    if (existing) existing.remove();
    const evidence = $('.s99-evidence-card');
    if (!evidence) throw new Error('Speaking evidence panel topilmadi. Audio clip review ekranini och.');
    const wrapper = d.createElement('div');
    wrapper.innerHTML = panelMarkup(context);
    const panel = wrapper.firstElementChild;
    evidence.after(panel);
    activeContext = context;
    panel.scrollIntoView?.({ behavior: 'smooth', block: 'nearest' });
    return panel;
  }
  function setStatus(message, isError = false) {
    const node = $('#s109-status'); if (!node) return;
    node.textContent = String(message || ''); node.style.color = isError ? '#a13f3f' : '';
  }
  function enhanceEvidence() {
    const body = $('#s99-body');
    if (!body) return;
    body.querySelectorAll('[data-s99-evidence-part][data-s99-evidence-attempt]').forEach(row => {
      const part = row.dataset.s99EvidencePart;
      const attemptId = row.dataset.s99EvidenceAttempt;
      if (row.querySelector('[data-s109-analyze]')) return;
      const attempt = getAttempt(attemptId), clip = attempt?.clips?.[part];
      if (!clip?.id) return;
      const button = d.createElement('button');
      button.type = 'button'; button.className = 's99-btn s109-analysis-action'; button.textContent = 'Analyse speech';
      button.dataset.s109Analyze = '1'; button.dataset.attemptId = attemptId; button.dataset.part = part;
      row.appendChild(button);
    });
  }
  function openAnalysis(button) {
    const context = contextFromButton(button);
    context.byteLength = Number(getAttempt(context.attemptId)?.clips?.[context.part]?.bytes) || 0;
    ensurePanel(context);
  }

  async function runLocalAnalysis() {
    if (!activeContext) throw new Error('Tahlil qilinadigan clip tanlanmagan.');
    const id = ++runSequence, context = activeContext;
    setStatus('Audio qurilmaning o‘zida tekshirilmoqda…');
    const blob = await getClip(context);
    const localPauses = await analyseLocalAudio(blob);
    if (id !== runSequence) return null;
    const lexicon = getLexicon();
    const transcript = tidy(context.manualTranscript);
    const durationMs = localPauses.durationMs || context.durationMs;
    const lexical = lexicalEvidence(transcript, lexicon.awlRows, lexicon.aclRows);
    const pauseAnalysis = localPauses;
    const speech = transcript ? speechRate(transcript, durationMs, pauseAnalysis.totalPauseMs || 0) : { wordCount: 0, grossWpm: null, activeWpm: null, durationMs, source: 'no-transcript' };
    const result = {
      schema: 1, key: analysisKey(context.attemptId, context.part, context.clipId), attemptId: context.attemptId, part: context.part, clipId: context.clipId,
      createdAt: new Date().toISOString(), durationMs, locale: null, provider: 'Local browser analysis', transcript,
      transcriptSource: transcript ? 'Stage99 learner-entered manual transcript · not ASR' : 'No transcript supplied',
      localPauses, pauseAnalysis, speechRate: speech, lexical, pronunciation: null,
      cloudUploaded: false, isIeltsBand: false
    };
    saveAnalysis(result);
    const output = $('#s109-results'); if (output) output.innerHTML = renderMetrics(result);
    setStatus(localPauses.available ? 'Lokal pauza tahlili saqlandi. Hech qanday audio serverga yuborilmadi.' : `Transcript/lexical tahlil saqlandi. Audio pause decoder: ${localPauses.reason || 'unavailable'}`);
    refreshPanelActions();
    return result;
  }

  function refreshPanelActions() {
    const panel = $('#s109-analysis-panel');
    if (!panel || !activeContext) return;
    const saved = findAnalysis(analysisKey(activeContext.attemptId, activeContext.part, activeContext.clipId));
    const actions = panel.querySelector('.s109-actions:last-of-type');
    if (actions && saved && !actions.querySelector('[data-s109-action="delete"]')) {
      const button = d.createElement('button'); button.type = 'button'; button.className = 's109-secondary s109-delete'; button.dataset.s109Action = 'delete'; button.textContent = 'Delete saved analysis'; actions.prepend(button);
    }
  }

  async function runAzureAnalysis() {
    if (!activeContext) throw new Error('Tahlil qilinadigan clip tanlanmagan.');
    if (!cfg?.cloud?.enabled || !cfg.cloud.worker_url) throw new Error('Azure Speech cloud integratsiyasi hozir o‘chiq.');
    const guardian = $('#s109-guardian-consent')?.checked;
    const upload = $('#s109-upload-consent')?.checked;
    const guardianApprovalCode = String($('#s109-guardian-code')?.value || '').trim();
    if (!guardian || !upload || guardianApprovalCode.length < 16) throw new Error('Ota-ona/vasiy tasdig‘i, guardian approval kodi va aynan shu clip uchun upload roziligi talab qilinadi.');
    const locale = $('#s109-locale')?.value || 'en-GB';
    if (!['en-GB','en-US'].includes(locale)) throw new Error('Qo‘llab-quvvatlanmaydigan locale.');
    const id = ++runSequence, context = activeContext;
    setStatus('Cloud security tekshiruvi va qisqa muddatli Azure token olinmoqda…');
    const token = await requestSpeechToken(locale, guardianApprovalCode);
    if (Date.now() >= token.expiresAt) throw new Error('Azure token muddati tugagan. Qayta security check bajar.');
    const blob = await getClip(context);
    setStatus('Audio mahalliy PCM formatiga o‘tkazilmoqda…');
    const pcmData = await pcmFromBlob(blob, 16000);
    if (id !== runSequence) return null;
    const sdk = await loadSdk();
    setStatus('1/2 · Azure Speech transcript continuous processing…');
    const transcriptionConfig = sdkConfig(sdk, token.token, token.region, locale);
    const transcription = await continuousRecognize(sdk, transcriptionConfig, pcmData.pcm, percent => setStatus(`1/2 · Transcript processing ${percent}%`));
    if (id !== runSequence) return null;
    setStatus('2/2 · Unscripted pronunciation assessment continuous processing…');
    const segments = await readPronunciationSegments(sdk, { token: token.token, region: token.region, locale }, pcmData.pcm);
    if (id !== runSequence) return null;
    const lexicon = getLexicon();
    const transcript = transcription.transcript || '';
    const lexical = lexicalEvidence(transcript, lexicon.awlRows, lexicon.aclRows);
    const durationMs = pcmData.durationMs || context.durationMs;
    const timestampPauses = analyseWordTimings(transcription.words, durationMs, cfg.local_analysis);
    const localPauses = await analyseLocalAudio(blob);
    const pauseAnalysis = timestampPauses.available ? timestampPauses : localPauses;
    const speech = transcript ? speechRate(transcript, durationMs, pauseAnalysis.totalPauseMs || 0) : { wordCount: 0, grossWpm: null, activeWpm: null, durationMs, source: 'empty-asr' };
    const pronunciation = weightedPronunciation(segments, locale);
    const result = {
      schema: 1, key: analysisKey(context.attemptId, context.part, context.clipId), attemptId: context.attemptId, part: context.part, clipId: context.clipId,
      createdAt: new Date().toISOString(), durationMs, locale, provider: 'Microsoft Azure Speech SDK 1.53.0', transcript,
      transcriptSource: 'Azure Speech-to-Text · separate pass from unscripted pronunciation assessment',
      localPauses, pauseAnalysis, speechRate: speech, lexical, pronunciation,
      azureMetadata: { continuousMode: true, longAudioThresholdSeconds: cfg.cloud.long_audio_continuous_threshold_seconds || 30, audioPasses: 2, referenceText: 'unscripted-empty-reference', enableMiscue: false, prosodyEnabled: locale === 'en-US' },
      cloudUploaded: true, isIeltsBand: false
    };
    saveAnalysis(result);
    const output = $('#s109-results'); if (output) output.innerHTML = renderMetrics(result);
    setStatus('Azure Speech tahlili saqlandi. Audio faqat rozilik berilgan ushbu tahlil uchun Azure xizmatiga uzatildi; platforma o‘z serverida audio nusxa saqlamadi.');
    refreshPanelActions();
    return result;
  }

  async function handleClick(event) {
    const analyzeButton = event.target.closest?.('[data-s109-analyze]');
    if (analyzeButton) {
      event.preventDefault(); event.stopImmediatePropagation();
      try { openAnalysis(analyzeButton); } catch (error) { const box = $('#s99-body'); if (box) { const p = d.createElement('p'); p.className = 's109-status'; p.textContent = error.message; box.appendChild(p); } }
      return;
    }
    const actionButton = event.target.closest?.('[data-s109-action]');
    if (!actionButton) return;
    event.preventDefault(); event.stopImmediatePropagation();
    const action = actionButton.dataset.s109Action;
    if (action === 'close') { $('#s109-analysis-panel')?.remove(); activeContext = null; runSequence++; return; }
    if (action === 'delete') {
      if (!activeContext) return;
      const key = analysisKey(activeContext.attemptId, activeContext.part, activeContext.clipId);
      deleteAnalysis(key); $('#s109-results').innerHTML = ''; setStatus('Saved analysis local progress’dan o‘chirildi. Audio clip o‘z joyida qoldi.'); actionButton.remove(); return;
    }
    actionButton.disabled = true;
    try {
      if (action === 'local') await runLocalAnalysis();
      else if (action === 'azure') await runAzureAnalysis();
    } catch (error) { setStatus(String(error?.message || error).slice(0, 400), true); }
    finally { if (actionButton.isConnected) actionButton.disabled = false; }
  }

  async function init() {
    if (ready) return info();
    const core = g.__IELTS_BOOST_CORE__;
    if (!core?.getStateSnapshot || !core?.updateState || !g.IELTSBoostStage99SpeakingMock?.getClipBlob) throw new Error('Stage109: Stage99 local audio bridge yoki core local-state API yetishmaydi.');
    const response = await g.fetch(CFG_URL, { cache: 'no-cache', credentials: 'same-origin' });
    if (!response.ok) throw new Error('Stage109 configuration HTTP ' + response.status);
    cfg = await response.json();
    const cloud = cfg.cloud || {};
    if (cfg.stage !== 109 || cfg.release !== VERSION || cfg.speech_sdk?.version && cfg.speech_sdk.version !== SDK_VERSION || cfg.storage?.database !== 'ielts-boost-stage99-speaking-mock-audio-v1' || cfg.storage?.audio_store !== 'clips' || !validateCloudConfig(cloud)) throw new Error('Stage109 manifest/config integrity tekshiruvi o‘tmadi.');
    d.addEventListener('click', handleClick, true);
    const host = $('#s99-body');
    if (host && g.MutationObserver) {
      observer = new g.MutationObserver(() => enhanceEvidence());
      observer.observe(host, { childList: true, subtree: true });
    }
    enhanceEvidence();
    ready = true;
    return info();
  }
  function info() {
    const root = stateRoot();
    const cloudConfigured = !!(cfg?.cloud?.enabled && cfg.cloud.worker_url && cfg.cloud.turnstile_site_key);
    return {
      ready, version: VERSION, localPauseAnalysis: true, waveformPauseEstimate: true,
      azureEnabledByOwner: !!cfg?.cloud?.enabled, azureConfigured: cloudConfigured,
      azureDefaultLocale: cfg?.cloud?.default_locale || 'en-GB', guardianApprovalCodeRequired: cfg?.cloud?.guardian_approval_code_required === true, allowedLocales: cfg?.cloud?.allowed_locales || ['en-GB','en-US'],
      continuousModeThresholdSeconds: Number(cfg?.cloud?.long_audio_continuous_threshold_seconds) || 30,
      longAudioUsesContinuousMode: true, azureProsodyLocale: 'en-US', enGbProsodyEnabled: false,
      transcriptSource: 'Azure STT when explicitly configured and consented; otherwise Stage99 manual transcript',
      awlSource: 'Stage107 learner-imported local AWL', aclSource: 'Stage103 learner-imported local ACL',
      savedAnalyses: root.analyses.length, audioStoreReused: true, audioCopied: false, automaticUpload: false,
      isIeltsBand: false, noExaminerClaim: true
    };
  }

  g.IELTSBoostStage109SpeakingIntelligence = Object.freeze({
    version: VERSION, init, info, analyseFrameRms, analyseWordTimings, speechRate, lexicalEvidence,
    weightedPronunciation, pcmFromBlob, analyseLocalAudio, continuousRecognize, readPronunciationSegments, validateCloudConfig, maxClipDurationMs: MAX_CLIP_DURATION_MS
  });
  if (documentReady()) enhanceEvidence();
  function documentReady() { return d.readyState === 'interactive' || d.readyState === 'complete'; }
})(window, document);
