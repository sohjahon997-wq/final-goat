#!/usr/bin/env python3
"""Stage 72 source-locator, workflow, runtime-integration and release static QA."""
from pathlib import Path
import json, hashlib, re, subprocess, sys
ROOT=Path(__file__).resolve().parents[1]
checks=[]
def check(name, ok, detail=''):
    checks.append({'name':name,'pass':bool(ok),'detail':detail})
    print(('PASS' if ok else 'FAIL')+' · '+name+((' — '+str(detail)) if detail else ''))
def readj(p): return json.loads((ROOT/p).read_text(encoding='utf-8'))
data=readj('data/stage72-speaking-intelligence.json')
app=readj('data/app-data.json')
vocab=readj('data/stage58-vocabulary.json')
contract=(ROOT/'assets/js/core/contract.js').read_text(encoding='utf-8')
boot=(ROOT/'assets/js/core/boot.js').read_text(encoding='utf-8')
index=(ROOT/'index.html').read_text(encoding='utf-8')
legacy=(ROOT/'assets/js/compat/legacy-core.js').read_text(encoding='utf-8')
module=(ROOT/'assets/js/stages/stage72-speaking-intelligence.js').read_text(encoding='utf-8')
stage66=(ROOT/'assets/js/stages/stage66-speaking-studio.js').read_text(encoding='utf-8')
css=(ROOT/'assets/css/stage72-speaking-intelligence.css').read_text(encoding='utf-8')
sw=(ROOT/'sw.js').read_text(encoding='utf-8')
release=(ROOT/'assets/js/release-check.js').read_text(encoding='utf-8')
active=[x for x in data.get('sources',[]) if x.get('available')]
check('Stage72 data schema and exact release identity',data.get('schema_version')=='1.0.0' and data.get('stage')==72 and data.get('release')=='72.0.0-speaking-intelligence')
check('13 visually verified source locators and one explicit excluded source',len(active)==13 and len(data['sources'])==14 and all(x.get('verified_visually') is True and x.get('pdf_page',0)>0 and x.get('printed_page',0)>0 and x.get('parts')==['part1','part2','part3'] for x in active) and next(x for x in data['sources'] if x['id']=='barrons_test5').get('available') is False)
expected={'cam10_test1':(33,32),'cam10_test2':(57,56),'cam10_test3':(80,79),'cam10_test4':(104,103),'cam18_test1':(33,31),'cam18_test2':(56,54),'cam18_test3':(79,77),'cam18_test4':(100,98),'barrons_test1':(32,23),'barrons_test2':(62,62),'barrons_test3':(94,101),'barrons_test4':(125,141),'barrons_test6':(186,220)}
actual={x['id']:(x['pdf_page'],x['printed_page']) for x in active}
check('PDF page index and printed page index are distinct and verified',actual==expected,str(actual))
rot=data.get('weekly_rotation',[])
check('12-week plan uses unique first-attempt verified source sets',len(rot)==12 and len({x['source_id'] for x in rot})==12 and all(x.get('verified') and x['source_id'] in {s['id'] for s in active} for x in rot))
check('84-day schedule derives from 12 weeks × 7 daily patterns',len(rot)==12 and len(data.get('daily_pattern',[]))==7 and [x.get('weekday') for x in data['daily_pattern']]==['Dushanba','Seshanba','Chorshanba','Payshanba','Juma','Shanba','Yakshanba'])
blocks=data.get('study_blocks',[])
check('65-minute guidance is structured without a forced global timer',data.get('daily_minutes')==65 and sum(x.get('minutes',0) for x in blocks)==65 and all(x.get('minutes',0)>0 for x in blocks) and 'timer' not in (index.lower().split('speaking')[0][-160:]))
tasks=[x.get('task','').lower() for x in data['daily_pattern']]
plan_ok=all([('2 ta part 2' in tasks[0] and '1 daqiqa' in tasks[0] and 'transcript' in tasks[0]),('6–8 ta aniq part 3' in tasks[1] and 'misol' in tasks[1]),('10 ta part 1' in tasks[2] and '1 ta part 2' in tasks[2]),('10 ta gapdan' in tasks[3] and 'grammatik' in tasks[3]),('to‘liq speaking test' in tasks[4] and 'follow-up' in tasks[4]),('10 ta yangi' in tasks[5] and 'debate' in tasks[5]),('to‘liq 3-part speaking mock' in tasks[6] and 'taqqosla' in tasks[6])])
check('User-provided Monday–Sunday Speaking plan is preserved',plan_ok,f"weekdays={len(data['daily_pattern'])}; exact weekly workflow remains source-led")
check('Three development phases are represented',len(data.get('growth_phases',[]))==3)
check('100 phrase PDF maps all ten original category pages without republishing phrases',data.get('phrase_resource',{}).get('count')==100 and len(data['phrase_resource'].get('category_pages',[]))==10 and all(4<=x['pdf_page']<=13 for x in data['phrase_resource']['category_pages']) and 'learner-entered' in data['phrase_resource'].get('integration',''))
check('50 contextual synonyms link to the existing verified vocabulary data',data.get('synonym_resource',{}).get('count')==50 and data['synonym_resource'].get('data_file')=='data/stage58-vocabulary.json' and vocab.get('schemaVersion')==2 and len(vocab.get('items',[]))==50)
check('All four official criteria and 0–10 non-band safeguard are explicit',data.get('assessment',{}).get('criteria')==['Fluency and Coherence','Lexical Resource','Grammatical Range and Accuracy','Pronunciation'] and 'NOT an IELTS Band Score' in data['assessment'].get('practice_scale','') and 'IELTS Band Score emas' in module)
check('Pronunciation guidance requires audio evidence rather than transcript-only scoring','Transcriptga qarab ball qo‘yma' in module and 'Audio asosida bahola; transcript yetarli emas.' in module and 'No pronunciation score' not in module)
check('Transcript analyzer reports observable counts only',all(x in module for x in ['wordCount','sentenceCount','fillerCount','repeatedWords','wordsPerMinute']) and 'pronunciationScore' not in module)
check('Error-free sentence ratio validates numerator against denominator','err<=total' in module and 'Tekshir: xatosiz gaplar' in module)
check('Core-state save path supports 84-day progress and backup integration','CORE.getStateSnapshot().stage72Speaking' in module and 'CORE.updateState' in module and 'stage72Speaking' in module)
check('Local PDF is previewed through temporary browser object URL only','global.URL.createObjectURL(file)' in module and 'global.URL.revokeObjectURL' in module and 'Qurilmadan tashqariga yuborilmadi' in module and 'fetch(' not in module[module.find('function handlePdf'):module.find('function refreshScore')])
check('Source selector, local PDF iframe and PDF restrictions are surfaced','data-s72-source' in module and 'data-s72-pdf' in module and 'data-s72-viewer' in module and 'application/pdf' in module)
check('PDF filename must match selected publisher edition before page preview','pdfMatchesSource' in module and 'PDF nomi tanlangan manbaga mos emas' in module and 'name.trim().toLowerCase()' in module and 'file_name' in module)
check('Main Speaking route mounts Stage72 from demand-loaded Speaking module while Stage66 record/ASR tools remain', 'IELTSBoostStage72Speaking?.renderPanel?.(ctx.day())' in (ROOT/'assets/js/modules/skill-speaking.js').read_text() and 'function renderSpeaking()' in (ROOT/'assets/js/modules/skill-speaking.js').read_text() and 'renderSpeaking(){return s96SpeakingModuleAPI' in legacy and 'startASR' in stage66 and 'speaking-clip-start' in stage66 and 's66-part2-second' in stage66)
check('Stage66 legacy duplicate navigator is no longer rendered by its top panel', 'return renderPart2SecondAttempt(day) + renderTimers();' in stage66)
check('UI principal functions and accessibility support are present',all(x in module for x in ['data-s72-step','data-s72-score','data-s72-error','data-s72-vocab-search','data-s72-copy-prompt']) and ':focus-visible' in css and '@media(max-width:680px)' in css and 'prefers-reduced-motion:reduce' in css)
check('Boot loads Stage72 after Stage71 and verifies module counts',"id:'stage72-speaking-intelligence'" in boot and 'IELTSBoostStage72Speaking.init()' in boot and 'stage72Info.sourceCount !== 13' in boot and 'stage72Info.practiceMinutes !== 65' in boot)
check('Stage72 JS/CSS/JSON are precached by current Stage115 service-worker release',all(x in sw for x in ['stage72-speaking-intelligence.js','stage72-speaking-intelligence.css','stage72-speaking-intelligence.json','ielts-boost-final-goat-120-shell-v1']) and "release: '92.0.0-final-goat'" in (ROOT/'assets/js/core/module-registry.js').read_text())
check('PWA entry points include Stage72 CSS and current Stage115 app title', 'stage72-speaking-intelligence.css' in index and 'Stage 116' in index and 'Final GOAT' in (ROOT/'manifest.webmanifest').read_text())
check('No Cambridge/Barron PDF or copied cue-card prompts are included in public ZIP',not any(p.suffix.lower()=='.pdf' for p in ROOT.rglob('*') if p.is_file()) and all(x.get('available') is False for x in data['sources'] if x['id']=='barrons_test5'))
stage96_manifest=readj('data/stage96-manifest.json')
check('Stage96 bootstrap SHA matches contract and original curriculum canonical fingerprint is preserved',hashlib.sha256((ROOT/'data/app-data.json').read_bytes()).hexdigest()==re.search(r"dataSha256: '([0-9a-f]{64})'",contract).group(1) and stage96_manifest.get('sourceIntegrity',{}).get('originalAppDataSha256')=='2439b9a8eada6629d8c277ccd04b6be7d00dc89b146c8a38d41a76604dc72bf3' and stage96_manifest.get('sourceIntegrity',{}).get('originalCanonicalSha256')=='dd8279c060dcd158866d588f6977ffa57fc6957dd913e4528313e3cfde4ef962')
check('Stage65 Reading Studio keeps source-only workflows and typed PDF bridge',all(x in (ROOT/'assets/js/stages/stage65-reading-studio.js').read_text() for x in ['sourceWords','matchingDone','summaryDone','getPdfState','openPdfPage','activePdfType']))
syntax=['assets/js/stages/stage72-speaking-intelligence.js','assets/js/stages/stage66-speaking-studio.js','assets/js/core/boot.js','assets/js/core/contract.js','assets/js/core/module-registry.js','assets/js/compat/legacy-core.js','assets/js/release-check.js','sw.js']
res=[subprocess.run(['node','--check',str(ROOT/x)],capture_output=True,text=True) for x in syntax]
check('Node syntax checks for all changed JavaScript runtime files',all(x.returncode==0 for x in res),f'{sum(x.returncode==0 for x in res)}/{len(res)} PASS')
failed=[x for x in checks if not x['pass']]
report={'release':'72.0.0-speaking-intelligence','suite':'Stage72 source PDF provenance, day-plan fidelity, core-state workflows, scoring/pronunciation guardrails, PWA integration and regression QA','passed':len(checks)-len(failed),'failed':len(failed),'total':len(checks),'checks':checks}
(ROOT/'docs/STAGE72_STATIC_QA.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print(f'\nSTAGE72 STATIC QA: {report["passed"]}/{report["total"]} PASS')
if failed: sys.exit(1)
