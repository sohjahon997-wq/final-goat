/* Stage 96 skill module: reading. Extracted from the verified Stage 92 compatibility runtime. */
export const id = 'reading';
export const version = '96.2.0-reading-module';
export function install(ctx) {
  'use strict';
function stage64CurrentDay(){return ctx.DATA.stage64Curriculum?.days?.[ctx.day()-1]||null;}
function stage64SpeakingPhraseMarkup(){
 if(window.IELTSBoostStage66Speaking?.renderBottomPanel)return '';
 const bank=ctx.DATA['stage63SpeakingPhraseBank']||null;
 if(!bank||!Array.isArray(bank.groups))return '';
 const groups=bank.groups;const group=groups[(ctx.day()-1)%groups.length];if(!group)return '';
 const items=(group.items||[]).slice(0,10);
 return `<section class="card" style="margin-top:14px"><div class="between"><h2>100 Essential Phrases · ${ctx.esc(group.category)}</h2><span class="pill info">PDF source index</span></div><p class="muted small">Iboralarni o‘z PDF nusxangizdan oching. Bu ilovada kitob matni qayta chop etilmaydi; tanlagan iborangizni Stage 66 shaxsiy lokal phrase notebook’iga yozing.</p><div class="source-grid">${items.map(x=>`<div class="source-card"><b>Phrase reference #${String(x.id).padStart(3,'0')}</b><small>${ctx.esc(group.category)} · PDF p.${ctx.esc(x.source_pdf_page||'—')}</small></div>`).join('')}</div></section>`;
}
function stage64ReadingSourceCard(){
 const x=stage64CurrentDay()?.reading;if(!x)return '';
 if(x.type==='user_pdf_article_reference'){
  const a=ctx.LIB.find(z=>z.number===Number(x.article_id));if(!a)return `<section class="card"><h2>Daily article source</h2><p class="muted">Article reference ${ctx.esc(x.article_id)} not found.</p></section>`;
  return `<section class="card stage64-reading-source"><div class="between"><div><div class="eyebrow">STAGE 64 · PRIMARY READING SOURCE · DAY ${ctx.day()}</div><h2>${ctx.esc(a.title)}</h2><p class="muted small">61 Articles for IELTS · printed p.${ctx.esc(a.printed_page)} · PDF p.${ctx.esc(a.pdf_page)} · ${ctx.esc(a.expected_word_count)} words · ${ctx.esc(a.paragraph_count)} paragraphs · 12 vocabulary entries in your book</p></div><span class="pill info">Personal PDF reference</span></div><div class="callout info small"><b>Today’s method:</b> ${ctx.esc(x.weekly_task_title)}. ${ctx.esc(x.method)}</div><p class="muted small">Open your own lawful PDF copy from the Reading Studio file picker. The public package contains only this locator, not the article text, word-list, exercises or answer key.</p></section>`;
 }
 const range=(x.pdf_pages||[]).join('–');
 return `<section class="card stage64-reading-source"><div class="between"><div><div class="eyebrow">STAGE 64 · PRIMARY READING SOURCE · DAY ${ctx.day()}</div><h2>${ctx.esc(x.title)}</h2><p class="muted small">National Geographic UK · January 2026 · PDF pages ${ctx.esc(range)}</p></div><span class="pill info">Your PDF copy</span></div><div class="callout info small"><b>Reading focus:</b> ${ctx.esc(x.focus||'Read the assigned section closely.')}</div><p>${ctx.esc(x.vocabulary_rule||'Select 5–8 useful words from the assigned pages and verify them in a learner dictionary.')}</p><p class="muted tiny">Publisher glossary mavjud emas. Jurnaldagi maqolani o‘z PDF nusxangdan och. Ushbu public ZIP matnni qayta tarqatmaydi.</p></section>`;
}
function stage64WritingSourcePanel(sourceRef,task1){
 const ref=sourceRef?(task1?sourceRef.task1:sourceRef.task2):null;
 if(!ref)return `<div class="callout warn"><b>Source gap:</b> This day has no verified source prompt assigned. Do not substitute the platform’s fictional task as an official IELTS question.</div>`;
 const isCam=ref.source==='Cambridge IELTS 10'||String(ref.source_id||'').startsWith('CAM10_');
 const label=ref.kind==='bar_chart'?'Bar chart':ref.kind==='pie_chart'?'Pie charts':ref.kind==='table'?'Table':ref.kind==='process'?'Process diagram':ref.kind==='map_official_source_hub'?'Map / plan':ref.kind==='discussion'?'Discussion essay':ref.kind==='two_part_opinion'?'Two-part opinion':ref.kind==='positive_negative_development'?'Positive / negative development':ref.kind==='advantages_disadvantages'?'Advantages / disadvantages':ref.kind;
 return `<section class="callout info stage64-writing-source"><div class="eyebrow">STAGE 67 · SOURCE-LED WRITING · ${task1?'TASK 1':'TASK 2'}</div><h3>${ctx.esc(ref.source||'IELTS.org official sample task')}</h3><p><b>${ctx.esc(label)}</b> · ${ctx.esc(ref.label||'Open the original prompt in your source copy.')}</p><p class="muted small">${ref.printed_page?`Bosma sahifa ${ctx.esc(ref.printed_page)} · PDF sahifa ${ctx.esc(ref.pdf_page||'—')}`:ctx.esc(ref.printed_page_note||'Official IELTS sample task directory; choose the indicated real task there.')}</p><p class="muted small">Exposure status: ${ctx.esc(ref.reuse_status||'Source reference; verify whether already attempted.')}</p><div class="row"><a class="btn small primary" href="${ctx.esc(ref.official_extension_url||'https://www.ielts.org/take-a-test/preparation-resources/sample-test-questions/academic-test')}" target="_blank" rel="noopener">Official IELTS sample tasks ↗</a>${isCam?'<span class="pill info">Use your own Cambridge IELTS 10 copy</span>':''}</div><p class="muted tiny">Prompt/visual matni platformaga ko‘chirilmadi. O‘zingdagi qonuniy manba nusxasida ko‘rsatilgan test va sahifani och. Platformadagi sintetik visual/promptlar Stage 67 primary task sifatida ishlatilmaydi.</p></section>`;
}
function renderReading(){
 const plan=ctx.D().modules.reading,rd=stage64CurrentDay()?.reading||{};
 const isArticle=rd.type==='user_pdf_article_reference';
 const sourceName=isArticle?'61 Articles for IELTS':'National Geographic UK · January 2026';
 const method=isArticle
  ?'Maqolani o‘qi; kitobdagi A · Word-list (12), B · Match the words (12 juftlik), C · Complete the summary mashqlarini o‘sha PDF sahifalarida bajar; javob kalitining aynan shu maqolaga tegishli sahifasida tekshir.'
  :'Belgilangan sahifalarni o‘qi; gist, paragraph function, uchta sahifali dalil qaydi va beshta shaxsiy vocabulary item yoz. Bu sessiya uchun publisher answer key yo‘q, shuning uchun raw accuracy kiritma.';
 return `${ctx.pageHead('READING LAB',`Day ${ctx.day()} · ${ctx.esc(rd.title||ctx.D().theme)}`,`${ctx.esc(method)} <b>Expected output:</b> ${ctx.esc(plan.required_output||'Source locator, own notes and evidence.')}`,`<button class="btn outline" data-page="vocabulary">Vocabulary →</button><button class="btn outline" data-page="articles">Optional Articles →</button>`)}${stage64ReadingSourceCard()}<section class="card s114-reading-source-policy"><div class="between"><div><div class="eyebrow">STAGE 114 · SOURCE-ONLY READING</div><h2>Bugungi asosiy manba</h2></div><span class="pill info">${sourceName}</span></div><p>${ctx.esc(method)}</p><p class="muted small">Platforma bu sahifa uchun yangi passage, savol, distractor yoki answer key yaratmaydi. Faqat sen tanlagan PDF nusxasi va o‘zing yozgan dalillar asos bo‘ladi.</p><p class="muted small">Reading Studio ushbu sahifaning pastida avtomatik ochiladi. PDF nusxangni tanlab, yuqoridagi fizik sahifa lokatorlaridan foydalan.</p></section>${ctx.guidedSupport('reading')}${ctx.resourceCardMarkup('reading')}<section class="card" style="margin-top:14px"><div class="between"><h2>Shaxsiy Reading evidence note</h2><span class="pill">Local progress</span></div><p class="muted small">Maqoladan yoki jurnaldagi sahifalardan olgan fikringni o‘z so‘zing bilan yoz. Publisher matnini nusxalash shart emas.</p><label class="field"><span class="label">PDF page / paragraph + your evidence note</span><textarea class="textarea" data-field="readingNotes" data-day="${ctx.day()}" rows="5" placeholder="PDF p.__ · P__ — main claim / evidence / why it supports the idea…">${ctx.esc(ctx.state.drafts[`reading:${ctx.day()}`]||'')}</textarea></label><button class="btn small" data-action="save-reading-notes">Evidence note’ni saqlash</button></section>${ctx.taskEvidencePanel('reading')}`;
}

  return Object.freeze({ ...{ stage64CurrentDay, stage64SpeakingPhraseMarkup, stage64ReadingSourceCard, stage64WritingSourcePanel }, renderReading });
}
