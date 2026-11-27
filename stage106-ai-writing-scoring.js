/* Stage 106 · Consent-gated serverless AI writing scoring; keys remain server-side. */
(function (g, d) {
  'use strict';
  const VERSION = '106.0.0-calibrated-writing-ai-scoring';
  const CONFIG_URL = './data/stage106-ai-writing-scoring.json';
  const RUBRIC_URL = './data/stage106-writing-rubric-map.json';
  const CORE = g.__IELTS_BOOST_CORE__;
  const $ = (s, root = d) => root.querySelector(s);
  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]));
  const KEYS = {
    task1: ['task_achievement', 'coherence_cohesion', 'lexical_resource', 'grammatical_range_accuracy'],
    task2: ['task_response', 'coherence_cohesion', 'lexical_resource', 'grammatical_range_accuracy']
  };
  const LABELS = {
    task_achievement: 'Task Achievement', task_response: 'Task Response',
    coherence_cohesion: 'Coherence & Cohesion', lexical_resource: 'Lexical Resource',
    grammatical_range_accuracy: 'Grammatical Range & Accuracy'
  };
  let cfg = null, rubricData = null, ready = false, scriptPromise = null, activeWidget = null, notice = '';
  const widgetIds = new WeakMap();
  const snapshot = () => CORE?.getStateSnapshot?.() || {};
  const taskContext = () => g.IELTSBoostStage86WritingStudio?.getContext?.() || { day: 1, task: 'task1', draft: '' };
  const taskRow = (task, day) => snapshot().stage87WritingAssessment?.byDay?.[String(day)]?.[task] || null;

  function safeEndpoint() {
    const raw = String(cfg?.serverless?.endpoint_url || '').trim();
    if (!raw) return '';
    try {
      const url = new URL(raw);
      if (!['https:', 'http:'].includes(url.protocol) || (url.protocol === 'http:' && !['localhost', '127.0.0.1'].includes(url.hostname))) return '';
      return url.origin.replace(/\/$/, '');
    } catch { return ''; }
  }
  function configured() {
    return Boolean(safeEndpoint() && String(cfg?.serverless?.turnstile_site_key || '').trim());
  }
  function loadTurnstile() {
    if (g.turnstile) return Promise.resolve(true);
    if (scriptPromise) return scriptPromise;
    scriptPromise = new Promise(resolve => {
      const script = d.createElement('script');
      script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
      script.async = true; script.defer = true;
      script.onload = () => resolve(Boolean(g.turnstile));
      script.onerror = () => resolve(false);
      d.head.appendChild(script);
    });
    return scriptPromise;
  }
  async function mountTurnstile() {
    const target = $('[data-s106-turnstile]');
    if (!target || !configured()) return;
    const ok = await loadTurnstile();
    const fresh = $('[data-s106-turnstile]');
    if (!ok || !fresh || !g.turnstile || widgetIds.has(fresh)) return;
    try {
      const id = g.turnstile.render(fresh, { sitekey: cfg.serverless.turnstile_site_key, theme: 'auto', size: 'normal' });
      widgetIds.set(fresh, id); activeWidget = id;
    } catch { fresh.textContent = 'Anti-bot tekshiruvini yuklab bo‘lmadi. Sahifani yangilang.'; }
  }
  function resetTurnstile() {
    if (activeWidget !== null && g.turnstile?.reset) {
      try { g.turnstile.reset(activeWidget); } catch { /* widget may have been replaced */ }
    }
  }
  function criterionDescriptor(task, key) {
    if (!rubricData) return null;
    if (key === 'task_achievement') return rubricData.task1?.task_achievement || null;
    if (key === 'task_response') return rubricData.task2?.task_response || null;
    return rubricData.shared?.[key] || null;
  }
  function renderRubric(task, criteria) {
    if (!rubricData) return '<p class="s106-small">Band descriptor ma’lumoti hozir yuklanmadi.</p>';
    const sections = criteria.map(key => {
      const descriptor = criterionDescriptor(task, key);
      if (!descriptor?.band_cues) return '';
      const cues = Object.entries(descriptor.band_cues)
        .sort((a, b) => Number(b[0]) - Number(a[0]))
        .map(([band, cue]) => `<li><b>Band ${esc(band)}</b> — ${esc(cue)}</li>`).join('');
      return `<section class="s106-rubric-criterion"><h5>${esc(descriptor.label || LABELS[key])}</h5><ul>${cues}</ul></section>`;
    }).join('');
    return `<details class="s106-rubric"><summary>May 2023 Band Descriptors — mezonlar bo‘yicha qo‘llanma</summary><p>Quyidagi band tavsiflari yuklangan IELTS Writing Band Descriptors (May 2023) hujjatining qisqa parafrazalari. Ular rasmiy matnning nusxasi emas va avtomatik band hukmi hisoblanmaydi.</p>${sections}</details>`;
  }
  function renderUI(context = {}) {
    const task = context.task === 'task2' ? 'task2' : 'task1';
    const endpointReady = configured();
    const anchors = (cfg?.calibration?.benchmark_anchors || []).filter(x => x.task === task);
    const criteria = KEYS[task];
    const saved = taskRow(task, Number(context.day || taskContext().day))?.latest;
    const scoreOptions = `<option value="">Tanlanmagan</option>${Array.from({ length: 19 }, (_, i) => `<option value="${i / 2}">${(i / 2).toFixed(i % 2 ? 1 : 0)}</option>`).join('')}`;
    const comparison = `<section class="s106-human" aria-labelledby="s106-human-title">
      <h4 id="s106-human-title">Inson bahosi bilan taqqoslash</h4>
      <p>O‘qituvchi yoki o‘zingiz kiritgan to‘rtta mezon bahosini AI bahosi bilan solishtiring. Taqqoslash faqat lokal qurilmada saqlanadi; AI natijasini o‘zgartirmaydi.</p>
      <label>Baholovchi turi<select data-s106-reviewer><option value="teacher">O‘qituvchi / mentor</option><option value="self_review">O‘zimning self-review bahom</option><option value="other_human">Boshqa inson bahosi</option></select></label>
      <div class="s106-score-grid">${criteria.map(key => `<label>${esc(LABELS[key])}<select data-s106-human-score="${key}">${scoreOptions}</select></label>`).join('')}</div>
      <button type="button" data-s106-action="compare" ${saved?.stage106Calibration ? '' : 'disabled'}>Inson va AI bahosini taqqoslash</button>
      <div class="s106-compare-output" data-s106-compare-output role="status" aria-live="polite">AI review saqlangandan keyin taqqoslash mumkin.</div>
    </section>`;
    const status = endpointReady
      ? 'Serverless endpoint sozlangan. AI baholash faqat rozilik, Turnstile va tugma bosilgandan keyin yuboriladi.'
      : 'Server hali ulanmagan. Cloudflare Worker, site key va API sozlamalari deployment guide bo‘yicha o‘rnatilgandan keyin AI tugmasi faollashadi.';
    const html = `<section class="s106-ai" aria-labelledby="s106-title">
      <header><span class="s106-kicker">STAGE 106 · CALIBRATED WRITING AI SCORING</span><h3 id="s106-title">Serverless AI Writing Review</h3>
        <p>Programmatic checks → AI criterion scoring → server-side evidence validation → uncertainty calibration → local review history.</p></header>
      <div class="s106-status" role="status" aria-live="polite">${esc(status)}</div>
      <div class="s106-policy"><b>Maxfiylik va rozilik</b><p>Tugmani bosish orqali faqat shu Task prompti, draft, Task 1 visual brief va Stage 105 ogohlantirishlari AI provayderiga yuboriladi. Shaxsiy ma’lumot, ism, telefon, manzil yoki login ma’lumotini kiritmang. Cloudflare Turnstile anti-bot tekshiruvi uchun token va mavjud bo‘lsa connecting IP Cloudflare’ga yuborilishi mumkin. Serverless gateway draftni saqlamaydi; AI provayderining standart abuse-monitoring saqlash qoidalari amal qilishi mumkin. AI javobi rasmiy IELTS examiner bahosi emas.</p></div>
      <div class="s106-consent"><label><input type="checkbox" data-s106-consent> Men ushbu draft va task ma’lumotlarini tashqi AI provayderiga yuborishga roziman. Bu yuborish faqat shu tugmani bosganimdan keyin amalga oshadi.</label></div>
      <div class="s106-challenge"><div data-s106-turnstile aria-label="Cloudflare anti-bot verification">${endpointReady ? 'Anti-bot tekshiruvi yuklanmoqda…' : 'Server sozlangandan keyin anti-bot tekshiruvi ko‘rinadi.'}</div></div>
      <div class="s106-actions"><button type="button" class="s106-run" data-s106-action="assess" ${endpointReady ? '' : 'disabled'}>AI bilan mezonlar bo‘yicha baholash</button><button type="button" class="s106-run s106-smart-fix" data-s106-action="smart-fix" ${endpointReady ? '' : 'disabled'}>Smart Fix · individual gap tuzatish</button></div>
      <p class="s106-small">Model: serverda tanlanadi · API key: faqat Worker Secret · Smart Fix butun yozuvga tayyor shablon bermaydi; siz yozgan aniq jumlani task va mezon kontekstida tahlil qiladi. Draft serverda saqlanmaydi. Provider request <code>store:false</code> bilan yuboriladi.</p>
      <div class="s106-result" data-s106-result role="region" aria-live="polite"><p>Hozircha serverdan baholash olinmagan.</p></div>
      <details class="s106-bench"><summary>Benchmark manbalari va cheklovi</summary><p>Yuklangan IELTS sample javoblaridan ${anchors.map(x => `Task ${task === 'task1' ? '1' : '2'} Band ${x.reported_whole_task_band}`).join(' va ')} anchorlari ishlatiladi. Bu umumiy task bandlari; to‘rtta mezon bo‘yicha alohida examiner ballari emas. Shu sababli model statistika bo‘yicha kalibrlangan deb ko‘rsatilmaydi.</p></details>
      ${renderRubric(task, criteria)}
      ${comparison}
      <p class="s106-disclaimer">Indicative practice feedback only · Not an official IELTS score · Confidence and uncertainty are heuristic review signals, not probabilities.</p>
    </section>`;
    setTimeout(mountTurnstile, 80);
    return html;
  }
  function renderResult(payload) {
    const a = payload.assessment || {}, c = a.criteria || {}, cal = payload.calibration || {};
    const rows = (KEYS[a.task] || []).map(key => {
      const item = c[key] || {};
      return `<article><header><b>${esc(LABELS[key])}</b><strong>Band ${Number(item.band).toFixed(1).replace(/\.0$/, '')}</strong></header><blockquote>“${esc(item.evidence_quote)}”</blockquote><p>${esc(item.reason)}</p><small>Keyingi qadam: ${esc(item.next_step)}</small></article>`;
    }).join('');
    return `<div class="s106-result-head"><strong>Indicative task mean: ${Number(a.task_mean).toFixed(2)}/9</strong><span>AI self-report: ${esc(a.self_reported_confidence)} · App confidence: ${esc(cal.confidence_label)} · Uncertainty: ${Number(cal.uncertainty_index)}/100</span></div>
      <p>${esc(a.summary)}</p><div class="s106-criteria">${rows}</div>
      <h4>Eng muhim revision priority'lar</h4><ol>${(a.priorities || []).map(x => `<li>${esc(x)}</li>`).join('')}</ol>
      <h4>Noaniqlik sabablari</h4><ul>${[...(cal.uncertainty_flags || []), ...(a.uncertainty_notes || [])].map(x => `<li>${esc(x)}</li>`).join('')}</ul>
      <p class="s106-calibration-note">${esc(cal.note || '')} · Evidence validation: ${cal.evidence_integrity?.passed || 0}/4 · Automatic score adjustment: 0</p>`;
  }
  function getInput() {
    const ctx = taskContext();
    const task = ctx.task === 'task2' ? 'task2' : 'task1';
    const draft = $('[data-s87-draft]')?.value || ctx.draft || '';
    const prompt = $('[data-s87-prompt]')?.value || '';
    const visualType = $('[data-s105-visual-type]')?.value || 'chart';
    const visualBrief = $('[data-s105-visual-brief]')?.value || '';
    const report = g.IELTSBoostStage105WritingGuardrails?.analyse?.({ task, draft, prompt, visualType, visualBrief });
    return { task, day: Number(ctx.day || 1), draft, prompt, visualType, visualBrief, report };
  }
  function turnstileToken() {
    const target = $('[data-s106-turnstile]');
    const id = target && widgetIds.get(target);
    try { return id !== undefined && g.turnstile?.getResponse ? g.turnstile.getResponse(id) : ''; } catch { return ''; }
  }
  function showMessage(message, isError = false) {
    notice = message;
    const box = $('[data-s106-result]');
    if (box) box.innerHTML = `<p class="${isError ? 's106-error' : 's106-note'}">${esc(message)}</p>`;
  }
  async function assess() {
    const button = $('[data-s106-action="assess"]');
    const resultBox = $('[data-s106-result]');
    const consent = $('[data-s106-consent]')?.checked === true;
    const input = getInput();
    if (!configured()) return showMessage('Serverless endpoint yoki Turnstile site key sozlanmagan. Deployment guide’ga qarang.', true);
    if (!consent) return showMessage('Avval AI provayderiga yuborish uchun aniq rozilik belgilang.', true);
    if (!input.prompt.trim() || !input.draft.trim()) return showMessage('Aniq task prompt va to‘liq draft kerak.', true);
    if (input.draft.length > cfg.serverless.max_draft_chars || input.prompt.length > cfg.serverless.max_prompt_chars || input.visualBrief.length > cfg.serverless.max_visual_brief_chars) return showMessage('Matn belgilangan xavfsiz hajm limitidan oshdi.', true);
    if (!input.report || input.report.counts?.blockers > 0) return showMessage('Stage 105 tekshiruvida draft bloklandi. Avval draftni to‘ldiring.', true);
    const token = turnstileToken();
    if (!token) return showMessage('Anti-bot tasdig‘ini yakunlang.', true);
    if (button) { button.disabled = true; button.textContent = 'AI baholayapti…'; }
    if (resultBox) resultBox.textContent = 'Serverless baholash so‘rovi bajarilmoqda…';
    const endpoint = safeEndpoint();
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), cfg.serverless.request_timeout_ms || 50000);
    try {
      const response = await fetch(`${endpoint}/api/assess`, {
        method: 'POST', credentials: 'omit', cache: 'no-store', referrerPolicy: 'no-referrer', signal: controller.signal,
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          task: input.task, prompt: input.prompt, draft: input.draft, visualType: input.visualType,
          visualBrief: input.visualBrief,
          consent: true, turnstileToken: token,
          guardrails: {
            status: input.report.status, counts: input.report.counts, statistics: input.report.statistics,
            findings: input.report.findings.map(f => ({ code: f.code, severity: f.severity, title: f.title }))
          }
        })
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok || !payload.ok) throw new Error(payload.message || payload.error || `Server error ${response.status}`);
      const assessment = payload.assessment;
      const checkedResult = {
        task: input.task,
        confidence: payload.calibration?.confidence_label || 'low',
        criteria: assessment?.criteria || {},
        summary: assessment?.summary || '', priorities: assessment?.priorities || []
      };
      const checked = g.IELTSBoostStage87WritingAssessment?.validate?.(checkedResult, input.task, input.draft, input.prompt, {
        task: input.task, draft: input.draft, prompt: input.prompt, visualType: input.visualType, visualBrief: input.visualBrief
      });
      if (!checked?.valid) throw new Error('Server natijasi ilovaning mustaqil dalil validatsiyasidan o‘tmadi: ' + (checked?.errors || []).join(' '));
      const extra = {
        stage106Calibration: {
          version: payload.calibration.version,
          status: payload.calibration.status,
          uncertaintyIndex: payload.calibration.uncertainty_index,
          confidenceLabel: payload.calibration.confidence_label,
          uncertaintyFlags: payload.calibration.uncertainty_flags,
          evidenceIntegrity: payload.calibration.evidence_integrity,
          benchmarkStatus: payload.calibration.benchmark_status,
          benchmarkAnchorIds: payload.calibration.benchmark_anchor_ids,
          scoreAdjustment: payload.calibration.score_adjustment,
          provider: 'OpenAI Responses API', model: payload.model,
          selfReportedConfidence: assessment.self_reported_confidence,
          scoredAt: new Date().toISOString(), source: 'consent-gated-serverless-ai'
        }
      };
      const saved = g.IELTSBoostStage87WritingAssessment?.save?.({ task: input.task, prompt: input.prompt, draft: input.draft }, checked, extra);
      if (!saved?.ok) throw new Error((saved?.errors || ['Review lokal saqlanmadi.']).join(' '));
      if (resultBox) resultBox.innerHTML = renderResult(payload);
      notice = `AI review saqlandi · ${assessment.task_mean.toFixed(2)}/9 indicative · uncertainty ${payload.calibration.uncertainty_index}/100 · rasmiy IELTS band emas.`;
      const status = $('#s87-status'); if (status) status.textContent = notice;
      resetTurnstile();
      const cmpBtn = $('[data-s106-action="compare"]'); if (cmpBtn) cmpBtn.disabled = false;
      return saved;
    } catch (error) {
      const msg = error?.name === 'AbortError' ? 'So‘rov vaqti tugadi. Qayta urinib ko‘ring.' : String(error?.message || error).slice(0, 420);
      showMessage('Baholash saqlanmadi: ' + msg, true);
      resetTurnstile();
      return { ok: false, error: msg };
    } finally {
      clearTimeout(timeout);
      if (button) { button.disabled = !configured(); button.textContent = 'AI bilan mezonlar bo‘yicha baholash'; }
    }
  }
  function renderSmartFix(result) {
    const criterionNames = {
      task_response_or_achievement: 'Task Achievement / Task Response',
      coherence_and_cohesion: 'Coherence & Cohesion',
      lexical_resource: 'Lexical Resource',
      grammatical_range_and_accuracy: 'Grammatical Range & Accuracy'
    };
    const feedback = result.criterionFeedback.map(row => `<article class="s106-smart-criterion"><h4>${esc(criterionNames[row.criterion] || row.criterion)}</h4><p>${esc(row.explanation)}</p><small>Keyingi qadam: ${esc(row.nextStep)}</small></article>`).join('');
    const issues = result.issues.map((issue, index) => `<article class="s106-smart-issue"><h4>${index + 1}. ${esc(criterionNames[issue.criterion] || issue.criterion)}</h4><blockquote>${esc(issue.originalText)}</blockquote><p><b>Muammo:</b> ${esc(issue.diagnosis)}</p><p><b>Kontekstga mos tahrir:</b> ${esc(issue.suggestedRevision)}</p><p><b>Nega:</b> ${esc(issue.rationale)}</p><p><b>Mustaqil mashq:</b> ${esc(issue.transferTask)}</p><small>Dalil: draftdagi ${issue.start + 1}–${issue.end}-belgilar · confidence ${Math.round(issue.confidence * 100)}% · ma’no saqlanishi model tomonidan tasdiqlangan; o‘quvchi tekshiruvi zarur.</small></article>`).join('');
    const source = result.sourceBasis.map(row => `<li>${esc(row.ref)} — ${esc(row.use)}</li>`).join('');
    return `<section class="s106-smart-result"><div class="s106-result-head"><strong>Smart Fix · ${result.status === 'complete' ? 'Tahlil tayyor' : result.status === 'insufficient-evidence' ? 'Dalil yetarli emas' : 'Inson tekshiruvi tavsiya etiladi'}</strong><span>Rasmiy IELTS score emas · avtomatik ball chiqarilmagan</span></div><h4>To‘rtta IELTS mezoni bo‘yicha diagnostika</h4><div class="s106-criteria">${feedback}</div><h4>Matningizdagi aniq muammolar</h4><div class="s106-smart-issues">${issues || '<p>Bu draftda dalil bilan ko‘rsatiladigan, ishonchli darajada aniq tuzatish topilmadi. Bu matn mukammal degani emas.</p>'}</div><h4>Foydalanilgan manba</h4><ul>${source}</ul><p class="s106-calibration-note">Tuzatishlar individual kontekst va May 2023 IELTS Writing Band Descriptors parafrazalariga tayangan. Publisher kitobi yoki examiner shaxsi ishlatilgan deb da’vo qilinmaydi. Taklifni ko‘r-ko‘rona ko‘chirmang: prompt, ma’no va faktlarni o‘zingiz qayta tekshiring.</p></section>`;
  }
  async function smartFix() {
    const button = $('[data-s106-action="smart-fix"]');
    const resultBox = $('[data-s106-result]');
    const input = getInput();
    const consent = $('[data-s106-consent]')?.checked === true;
    if (!configured()) return showMessage('Smart Fix server endpoint yoki Turnstile site key hali sozlanmagan. Cloudflare Worker deployment secrets va site key kerak.', true);
    if (!consent) return showMessage('Smart Fix uchun ham tashqi AI provayderiga yuborishga alohida rozilik belgilang.', true);
    if (!input.prompt.trim() || !input.draft.trim()) return showMessage('Aniq task prompt va o‘zingiz yozgan draft kerak.', true);
    if (input.draft.length < 20 || input.draft.length > cfg.serverless.max_draft_chars || input.prompt.length > cfg.serverless.max_prompt_chars || input.visualBrief.length > cfg.serverless.max_visual_brief_chars) return showMessage('Draft/prompt hajmi xavfsiz limitdan tashqarida yoki juda qisqa.', true);
    if (!input.report || input.report.counts?.blockers > 0) return showMessage('Stage105 tekshiruvida draft bloklandi. Avval vazifani to‘ldiring.', true);
    const contract = g.IELTSBoostLearningIntelligenceContract;
    const allowedSourceRefs = ['IELTS-Writing-Band-Descriptors-May-2023'];
    const contractRequest = { taskType: input.task, prompt: input.prompt, draft: input.draft, rubricVersion: 'IELTS-Writing-May-2023', allowedSourceRefs };
    const requestCheck = contract?.validateSmartFixRequest?.(contractRequest);
    if (!requestCheck?.valid) return showMessage('Smart Fix request contract xatosi: ' + (requestCheck?.errors || []).join(', '), true);
    const token = turnstileToken();
    if (!token) return showMessage('Anti-bot tasdig‘ini yakunlang. Smart Fix ham alohida server so‘rovi yuboradi.', true);
    if (button) { button.disabled = true; button.textContent = 'Matn va dalillar tahlil qilinmoqda…'; }
    if (resultBox) resultBox.textContent = 'Smart Fix xavfsiz serverless tahlilini bajarmoqda…';
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), cfg.serverless.request_timeout_ms || 50000);
    try {
      const response = await fetch(`${safeEndpoint()}/api/smart-fix`, {
        method: 'POST', credentials: 'omit', cache: 'no-store', referrerPolicy: 'no-referrer', signal: controller.signal,
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ task: input.task, prompt: input.prompt, draft: input.draft, visualBrief: input.visualBrief, consent: true, turnstileToken: token })
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok || !payload.ok || !payload.result) throw new Error(payload.message || payload.error || `Smart Fix server error ${response.status}`);
      const validation = contract.validateSmartFixResult(payload.result, contractRequest);
      if (!validation?.valid) throw new Error('Smart Fix javobi mustaqil evidence/source tekshiruvidan o‘tmadi: ' + (validation?.errors || []).join(', '));
      if (resultBox) resultBox.innerHTML = renderSmartFix(payload.result);
      notice = `Smart Fix yakunlandi · ${payload.result.issues.length} ta aniq dalilli issue · rasmiy IELTS score emas.`;
      const status = $('#s87-status'); if (status) status.textContent = notice;
      resetTurnstile();
      return { ok: true, result: payload.result, stored: false };
    } catch (error) {
      const msg = error?.name === 'AbortError' ? 'Smart Fix so‘rovi vaqti tugadi. Anti-bot tasdig‘ini yangilab qayta urinib ko‘ring.' : String(error?.message || error).slice(0, 420);
      showMessage('Smart Fix natijasi qabul qilinmadi: ' + msg, true);
      resetTurnstile();
      return { ok: false, error: msg };
    } finally {
      clearTimeout(timeout);
      if (button) { button.disabled = !configured(); button.textContent = 'Smart Fix · individual gap tuzatish'; }
    }
  }
  function latestAssessment(task, day) {

    const latest = taskRow(task, day)?.latest;
    if (!latest?.stage106Calibration || !latest.criteria) return null;
    return latest;
  }
  function compareHuman() {
    const ctx = taskContext(), task = ctx.task === 'task2' ? 'task2' : 'task1', day = Number(ctx.day || 1);
    const latest = latestAssessment(task, day);
    if (!latest) return showCompare('Avval Stage 106 AI review’ni saqlang.', true);
    const human = {}, keys = KEYS[task];
    for (const key of keys) {
      const value = $(`[data-s106-human-score="${key}"]`)?.value;
      if (value === undefined || value === '') return showCompare(`${LABELS[key]} uchun inson bahosini tanlang.`, true);
      const n = Number(value); if (!Number.isFinite(n) || n < 0 || n > 9 || Math.round(n * 2) !== n * 2) return showCompare('Inson baholaridan biri noto‘g‘ri.', true);
      human[key] = n;
    }
    const ai = Object.fromEntries(keys.map(k => [k, Number(latest.criteria[k]) ]));
    const deltas = Object.fromEntries(keys.map(k => [k, Number((ai[k] - human[k]).toFixed(2))]));
    const abs = keys.map(k => Math.abs(deltas[k]));
    const mae = Number((abs.reduce((a, b) => a + b, 0) / abs.length).toFixed(2));
    const max = Number(Math.max(...abs).toFixed(2));
    const reviewer = $('[data-s106-reviewer]')?.value || 'teacher';
    const record = {
      id: `s106-compare-${task}-${day}-${Date.now()}`, task, day, aiRecordId: latest.id,
      reviewerType: reviewer, aiScores: ai, humanScores: human, criterionDeltas: deltas,
      meanAbsoluteError: mae, maxAbsoluteError: max, savedAt: new Date().toISOString(),
      localOnly: true, usedForModelTraining: false,
      interpretation: 'Comparison only. One review does not calibrate or retrain the AI model.'
    };
    CORE.updateState(state => {
      state.stage106WritingAssessment = state.stage106WritingAssessment || { schema: 1, byDay: {} };
      const root = state.stage106WritingAssessment; root.byDay = root.byDay || {};
      root.byDay[String(day)] = root.byDay[String(day)] || {};
      const bucket = root.byDay[String(day)][task] = root.byDay[String(day)][task] || { comparisons: [] };
      bucket.comparisons = Array.isArray(bucket.comparisons) ? bucket.comparisons : [];
      bucket.comparisons.push(record); bucket.comparisons = bucket.comparisons.slice(-100);
    }, false);
    showCompare(`<strong>Human–AI taqqoslash saqlandi</strong><br>MAE: <b>${mae.toFixed(2)}</b> · Eng katta farq: <b>${max.toFixed(2)}</b><br>${keys.map(k => `${esc(LABELS[k])}: AI ${ai[k]} · Human ${human[k]} · Δ ${deltas[k] > 0 ? '+' : ''}${deltas[k]}`).join('<br>')}<br><small>Bu natija modelni qayta o‘qitmaydi va AI bahosini avtomatik o‘zgartirmaydi.</small>`);
    return record;
  }
  function showCompare(html, error = false) {
    const box = $('[data-s106-compare-output]'); if (box) box.innerHTML = `<div class="${error ? 's106-error' : 's106-note'}">${html}</div>`;
  }
  function action(event) {
    const button = event.target.closest?.('[data-s106-action]');
    if (!button) return;
    const actionName = button.dataset.s106Action;
    if (actionName === 'assess') { event.preventDefault(); assess(); }
    else if (actionName === 'smart-fix') { event.preventDefault(); smartFix(); }
    else if (actionName === 'compare') { event.preventDefault(); compareHuman(); }
  }
  async function init() {
    if (ready) return info();
    if (!CORE?.getStateSnapshot || !CORE?.updateState || !g.IELTSBoostStage87WritingAssessment || !g.IELTSBoostStage105WritingGuardrails) throw new Error('Stage106 requires Stage87 and Stage105 writing modules.');
    const [response, rubricResponse] = await Promise.all([
      fetch(CONFIG_URL, { cache: 'no-cache', credentials: 'same-origin' }),
      fetch(RUBRIC_URL, { cache: 'no-cache', credentials: 'same-origin' })
    ]);
    if (!response.ok) throw new Error('Stage106 config HTTP ' + response.status);
    if (!rubricResponse.ok) throw new Error('Stage106 rubric map HTTP ' + rubricResponse.status);
    [cfg, rubricData] = await Promise.all([response.json(), rubricResponse.json()]);
    const rubricKeys = ['coherence_cohesion', 'lexical_resource', 'grammatical_range_accuracy'];
    const allRubricDescriptors = [rubricData.task1?.task_achievement, rubricData.task2?.task_response, ...rubricKeys.map(k => rubricData.shared?.[k])];
    if (rubricData.release !== VERSION || !String(rubricData.descriptor_source || '').includes('May 2023') || allRubricDescriptors.some(x => !x || Object.keys(x.band_cues || {}).length !== 10)) throw new Error('Stage106 May 2023 rubric map contract invalid.');
    if (cfg.stage !== 106 || cfg.release !== VERSION || cfg.assessment?.criteria_within_task_weight !== 0.25 || cfg.assessment?.task1_share !== 1/3 || cfg.assessment?.task2_share !== 2/3 || cfg.calibration?.benchmark_anchors?.length !== 4 || cfg.privacy?.explicit_consent_required !== true) throw new Error('Stage106 configuration contract invalid.');
    d.addEventListener('click', action, true);
    ready = true;
    return info();
  }
  function info() {
    return { ready, version: VERSION, provider: 'openai-responses', serverConfigured: configured(), serverlessEndpoint: Boolean(safeEndpoint()), turnstileSiteKeyConfigured: Boolean(cfg?.serverless?.turnstile_site_key), task1Criteria: 4, task2Criteria: 4, benchmarkAnchors: cfg?.calibration?.benchmark_anchors?.length || 0, benchmarkStatisticallyCalibrated: false, descriptorUpdate: 'May 2023', rubricBandsPerCriterion: 10, humanComparison: true, explicitConsent: true, serverStoresDraft: false, apiKeyClientSide: false };
  }
  g.IELTSBoostStage106WritingScoring = Object.freeze({ version: VERSION, init, info, renderUI, assess, smartFix, compareHuman });
})(window, document);
