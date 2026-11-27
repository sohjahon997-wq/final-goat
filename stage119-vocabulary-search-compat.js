/* Stage119: selectable legacy Vocabulary search adapter, extracted from the compatibility monolith. */
(function (g) {
  'use strict';
  const bridge = g.IELTSBoostCoreInternals;
  const scope = bridge?.getVocabularySearchScope?.();
  const loader = () => g.IELTSBoostVocabularyShardLoader;
  if (!scope || bridge.version !== '119.0.0-compatibility-scope') throw new Error('Stage119 legacy Vocabulary compatibility scope is unavailable.');
  if (typeof scope.renderWordResults !== 'function') throw new Error('Legacy Vocabulary renderer binding is unavailable.');

  let requestSequence = 0;
  scope.renderWordResults = async function (queryText, range = 'all') {
    const target = scope.$('#vocabResults');
    if (!target) return;
    const state = scope.state;
    const api = loader();
    const query = String(queryText || '').trim();
    const offset = Math.max(0, Number(state.vocabOffset) || 0);
    if (!api?.loadSearchIndex || !api?.searchRecords || !api?.loadIds) {
      target.innerHTML = '<div class="empty" role="alert">Vocabulary qidiruv moduli mavjud emas. Sahifani qayta yuklang.</div>';
      return;
    }
    if (!query && range === 'all') {
      target.innerHTML = '<div class="empty">19 000 yozuv bo‘ylab qidirish uchun so‘z yoki ibora yoz. Yoki ma’lumot sifati filtrini tanla.</div>';
      const count = scope.$('#vocabCount');
      if (count) count.textContent = 'Search required';
      return;
    }
    const request = ++requestSequence;
    target.innerHTML = '<div class="empty" role="status">Yengil indeks qidirilmoqda…</div>';
    try {
      const all = await api.loadSearchIndex();
      let allowedIds;
      if (range === 'translation') allowedIds = all.filter(row => row.id <= 10000).map(row => row.id);
      else if (range === 'definition') allowedIds = all.filter(row => row.id > 10000 && row.id <= 15000).map(row => row.id);
      else if (range === 'pronunciation') allowedIds = all.filter(row => row.id > 15000).map(row => row.id);
      else if (range === 'complete') allowedIds = all.filter(row => row.complete).map(row => row.id);
      else if (range === 'needs') allowedIds = all.filter(row => row.id <= 15000 && !row.complete).map(row => row.id);
      else if (range === 'saved') {
        const names = new Set((state.savedCards || []).map(word => scope.vxNormal(word)));
        allowedIds = all.filter(row => names.has(scope.vxNormal(row.word))).map(row => row.id);
      } else if (range === 'curated') {
        const entries = Object.values(scope.p35State().glossary.entries || {});
        allowedIds = entries.map(row => Number(row.id)).filter(Number.isInteger);
      }
      const result = api.searchRecords(query, { ids: allowedIds, complete: range === 'complete', offset, limit: 24 });
      const loaded = await api.loadIds(result.ids);
      if (request !== requestSequence) return;
      const base = Array.isArray(scope.DATA.words) ? scope.DATA.words : [];
      const full = [...base, ...loaded.filter(Boolean)];
      const unique = new Map(full.map(word => [Number(word.id), word]));
      scope.WORDS = Array.from(unique.values());
      const items = loaded.filter(Boolean).map(word => Object.assign({}, word, scope.vocabNote(word.word), { id: word.id, word: word.word }));
      api.releaseShards?.(result.ids);
      const count = scope.$('#vocabCount');
      if (count) count.textContent = `${items.length} shown · ${result.total.toLocaleString()} matches · ${range}`;
      const esc = scope.esc;
      target.innerHTML = (items.length ? items.map(word => {
        const note = scope.vocabNote(word.word);
        const complete = scope.vxComplete(note);
        const ipa = !!(note.ipa_us && note.ipa_uk);
        const machine = String(note.translationStatus || '').toLowerCase().includes('machine');
        const unverified = !!state.vocabCache[word.word] && !note.verifiedByUser;
        const editorOpen = !!(state.vocabCache[word.word]?.editingOpen || machine || !complete);
        const slug = esc(word.word);
        return `<article class="vx-word" data-word-card="${slug}"><div class="between"><div><span class="vx-tag">#${word.id} · ${esc(note.part_of_speech || 'POS not classified')}</span><h3>${slug}</h3></div><span class="vx-status ${complete ? 'good' : 'warn'}">${complete ? 'Gloss ready' : 'Needs review'}</span></div><div class="ipa">US ${esc(note.ipa_us || '—')} · UK ${esc(note.ipa_uk || '—')}</div>${complete ? `<p><b>Definition:</b> ${esc(note.meaning_en)}</p><p><b>O‘zbekcha:</b> ${esc(note.uzbek)}</p><p><b>Context:</b> ${esc(note.example)}</p>` : `<p class="muted small">${word.id <= 10000 ? 'Inglizcha ta’rif va o‘zbekcha ma’no to‘liq emas.' : 'Inglizcha ta’rif to‘liq emas.'} ${machine ? 'Online translation — MACHINE DRAFT; manba va sense’ni tekshir.' : ''}</p>`}<div class="row"><span class="pill">${esc(note.cefr_level || 'Not assessed')} · estimated/unverified</span><span class="pill ${ipa ? 'good' : 'warn'}">${ipa ? 'IPA fields' : 'IPA lookup needed'}</span></div><div class="row" style="margin-top:9px"><a class="btn small outline" target="_blank" rel="noopener" href="${scope.vxCambridgeUrl(word.word)}">Cambridge ↗</a><a class="btn small outline" target="_blank" rel="noopener" href="${scope.vxOxfordUrl(word.word)}">Oxford ↗</a><button class="btn small primary" data-lookup-word="${slug}">Lookup draft</button><button class="btn small outline" data-say-word="${slug}">US TTS</button><button class="btn small outline" data-say-uk="${slug}">UK TTS</button><button class="btn small teal" data-add-word="${slug}" ${complete && !unverified ? '' : 'disabled'}>Add SRS</button></div><div class="field ${editorOpen ? '' : 'hide'}" data-word-editor="${slug}" style="margin-top:10px"><label class="label">English definition / sense-specific gloss</label><textarea class="textarea" data-word-field="meaning_en">${esc(note.meaning_en || '')}</textarea><label class="label">O‘zbekcha ma’no</label><input class="input" data-word-field="uzbek" value="${esc(note.uzbek || '')}"><label class="label">Natural context sentence</label><textarea class="textarea" data-word-field="example">${esc(note.example || '')}</textarea><label class="label">Source URL (dictionary / source text)</label><input class="input" data-word-field="source_url" value="${esc(note.source_url || '')}" placeholder="https://…"><label class="label">Sense / register note</label><input class="input" data-word-field="sense_note" value="${esc(note.sense_note || '')}"><label class="vx-report"><span><b>I checked this exact sense, translation and usage against a reliable source.</b><small class="muted">Only tick after checking; machine translation alone is not verification.</small></span><input type="checkbox" data-word-verified ${note.verifiedByUser ? 'checked' : ''}></label><button class="btn small teal" data-save-word-note="${slug}">Save my reviewed word</button></div><p class="muted tiny">Source: ${esc(note.source || 'Not recorded')}. CEFR is not independently verified; machine-generated IPA must be checked.</p></article>`;
      }).join('') : '<div class="empty">Mos keladigan so‘z topilmadi. Boshqa yozilishini sinab ko‘r.</div>') + (offset + items.length < result.total ? `<div style="grid-column:1/-1;text-align:center"><button class="btn outline" data-vocab-more>Load next 24 · ${result.total - offset - items.length} remaining</button></div>` : '');
    } catch (error) {
      if (request === requestSequence) target.innerHTML = `<div class="empty" role="alert">Vocabulary qidiruvi bajarilmadi: ${scope.esc(error.message || String(error))}. Progress o‘zgartirilmadi.</div>`;
    }
  };
  g.IELTSBoostStage119VocabularyCompat = Object.freeze({ version: '119.0.0-vocabulary-search-compat', ready: true, visiblePageSize: 24, fullIndexLoad: false });
})(window);
