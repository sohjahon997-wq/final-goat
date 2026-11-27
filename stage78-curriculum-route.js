/* IELTS Boost Stage 78 — 84-day progression and evidence overlay */
(function (global, document) {
  'use strict';
  const VERSION = '78.0.0-curriculum-route';
  const DATA_URL = './data/stage78-learning-route.json';
  let payload = null, observer = null, lastPage = '';
  const escapeHtml = value => String(value == null ? '' : value).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const phaseLabel = code => ({foundation:'Poydevor',complexity:'Murakkablik', 'exam-readiness':'Imtihon rejimi'}[code] || 'O‘quv bosqichi');
  function renderPanel() {
    const core = global.__IELTS_BOOST_CORE__, host = document.getElementById('app');
    if (!payload || !core || !host) return;
    const page = core.getPage();
    if (page !== 'plan') { lastPage = page; return; }
    if (host.querySelector('[data-stage78-curriculum-panel]')) return;
    const dayNumber = Math.max(1, Math.min(84, Number(core.getDay()) || 1));
    const current = payload.days[dayNumber - 1];
    const phases = payload.phase_model.map(phase => {
      const start = phase.days[0], end = phase.days[1];
      const currentPhase = dayNumber >= start && dayNumber <= end;
      const doneDays = Math.max(0, Math.min(end - start + 1, dayNumber - start + (currentPhase ? 1 : dayNumber > end ? end - start + 1 : 0)));
      return `<article class="s78-phase ${currentPhase?'is-current':''}"><div class="s78-phase-top"><span class="s78-range">DAY ${start}–${end}</span><span class="s78-phase-state">${currentPhase?'Hozirgi bosqich':dayNumber>end?'Keyingi bosqich emas':'Oldingi bosqich'}</span></div><h3>${escapeHtml(phase.title)}</h3><p>${escapeHtml(phase.objective)}</p><div class="s78-progress"><i style="width:${Math.round(doneDays/(end-start+1)*100)}%"></i></div><small>${doneDays}/${end-start+1} kalendar kun</small></article>`;
    }).join('');
    const checkpoints = payload.checkpoints.map(item => `<div class="s78-checkpoint"><span>WEEK ${item.week}</span><div><b>${escapeHtml(item.label)}</b><p>${escapeHtml(item.purpose)}</p></div></div>`).join('');
    const focus = Object.entries(current.focus).map(([skill, text]) => `<div class="s78-focus-item"><b>${escapeHtml(skill)}</b><p>${escapeHtml(text)}</p></div>`).join('');
    const source = current.reading_source;
    const sourceLine = source.kind === 'article'
      ? `${escapeHtml(source.source_title)} · Article ${source.article_id} · PDF p.${source.pdf_page} (printed p.${source.printed_page})`
      : `${escapeHtml(source.source_title)} · pages ${escapeHtml(source.page_label || (source.pdf_pages || []).join('–'))}`;
    const node = document.createElement('section');
    node.className = 's78-curriculum-panel';
    node.dataset.stage78CurriculumPanel = 'true';
    node.setAttribute('aria-labelledby','s78-title');
    node.innerHTML = `<div class="s78-heading"><div><span class="s78-kicker">STAGE 78 · LEARNING ROUTE</span><h2 id="s78-title">84 kunlik yo‘l xaritasi</h2><p>Manba xaritasi saqlangan; bu qatlam har bir bosqichning maqsadi va topshiriladigan dalilni tushuntiradi.</p></div><div class="s78-current-pill">DAY ${dayNumber} · WEEK ${current.week}</div></div><div class="s78-phase-grid">${phases}</div><div class="s78-current"><div><span class="s78-kicker">BUGUNGI O‘QUV MAQSADI</span><h3>${escapeHtml(current.weekday)} · ${escapeHtml(current.theme)}</h3><p>${escapeHtml(current.learning_intent)}</p><small>Reading manbasi: ${sourceLine}</small></div><div class="s78-focus-grid">${focus}</div></div><div class="s78-lower-grid"><section class="s78-subpanel"><h3>Checkpoint xaritasi</h3>${checkpoints}</section><section class="s78-subpanel"><h3>Har kun uchun sifat mezoni</h3><ul><li>Reading: javob + manbadagi dalil yoki xato tasnifi.</li><li>Speaking: recording/transcript + mezonli reflection.</li><li>Writing: draft/rewrite + 4 mezon bo‘yicha dalil.</li><li>Listening: audio urinish + keyingi transcript tekshiruvi.</li></ul><p class="s78-note">Complete faqat haqiqiy ish, qisqa dalil va 0–10 ichki sifat bahosi saqlanganda. Bu IELTS band score emas; bajarilmagan topshiriqqa ball qo‘yilmaydi.</p></section></div><p class="s78-source-note">Manba cheklovi: 61 Articles va 23 National Geographic sessiyasi PDF lokatorlari orqali ochiladi. 84 ichki Listening trek — qisqa synthetic practice; rasmiy IELTS audio yoki full mock emas.</p>`;
    const pageHead = host.querySelector('.page-head');
    if (pageHead && pageHead.parentNode === host) pageHead.insertAdjacentElement('afterend', node);
    else host.insertBefore(node, host.firstChild);
    lastPage = page;
  }
  function observe() {
    const host = document.getElementById('app');
    if (!host || typeof global.MutationObserver !== 'function' || observer) { renderPanel(); return; }
    observer = new global.MutationObserver(() => {
      if (global.__IELTS_BOOST_CORE__?.getPage() !== lastPage || !host.querySelector('[data-stage78-curriculum-panel]')) renderPanel();
    });
    observer.observe(host, {childList:true,subtree:true});
    renderPanel();
  }
  async function init() {
    const response = await fetch(DATA_URL, {cache:'no-cache',credentials:'same-origin'});
    if (!response.ok) throw new Error('Stage 78 curriculum route: HTTP ' + response.status);
    const data = await response.json();
    const valid = data && data.stage === 78 && Array.isArray(data.days) && data.days.length === 84 && Array.isArray(data.phase_model) && data.phase_model.length === 3 && Array.isArray(data.checkpoints) && data.checkpoints.length === 5 && Array.isArray(data.weekly_pattern) && data.weekly_pattern.length === 7;
    if (!valid) throw new Error('Stage 78 curriculum route schema/count check failed.');
    const contiguous = data.days.every((day,index) => day.day === index + 1 && day.week === Math.floor(index/7)+1 && day.day_in_week === index%7+1 && day.focus && ['reading','writing','speaking','listening'].every(skill => typeof day.focus[skill] === 'string' && day.focus[skill].length > 8));
    const sourceCounts = {article:data.days.filter(d=>d.reading_source?.kind==='article').length, ng:data.days.filter(d=>d.reading_source?.kind==='magazine-pages').length};
    if (!contiguous || sourceCounts.article !== 61 || sourceCounts.ng !== 23) throw new Error('Stage 78 curriculum source coverage or day order mismatch.');
    if (JSON.stringify(data.weekly_pattern.map(x=>x.weekday)) !== JSON.stringify(['Dushanba','Seshanba','Chorshanba','Payshanba','Juma','Shanba','Yakshanba'])) throw new Error('Stage 78 weekly rotation order mismatch.');
    payload = data;
    observe();
    return Object.freeze({ready:true,days:data.days.length,weeks:12,phases:data.phase_model.length,checkpoints:data.checkpoints.length,articleDays:sourceCounts.article,nationalGeographicDays:sourceCounts.ng,source:'stage64-read-only-overlay'});
  }
  global.IELTSBoostStage78Curriculum = Object.freeze({version:VERSION,init, getData:()=>payload});
})(window, document);
