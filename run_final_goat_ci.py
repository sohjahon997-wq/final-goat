#!/usr/bin/env python3
"""One-command Final GOAT CI: cross-skill regressions, final release and PWA tests."""
from pathlib import Path
import subprocess,sys,time,json
ROOT=Path(__file__).resolve().parents[1]
commands=[
 ['node','tests/run_stage65_reading_tests.js'],['node','tests/run_stage65_runtime_integration.js'],
 ['node','tests/run_stage69_resource_ui.js'],['node','tests/run_stage66_speaking_studio.js'],
 ['node','tests/run_stage70_reading_intelligence.js'],['node','tests/run_stage71_listening_intelligence.js'],
 ['python3','tests/run_stage72_static_qa.py'],['node','tests/run_stage72_speaking_intelligence.js'],
 ['node','tests/run_stage73_task1_ultimate.js'],['python3','tests/run_stage73_static_qa.py'],
 ['node','tests/run_stage74_task2_ultimate.js'],['python3','tests/run_stage74_static_qa.py'],
 ['node','tests/run_backup_manager_tests_60.js'],
 ['python3','tests/run_stage93_baseline.py'],['python3','tests/run_stage94_resource_registry.py'],['python3','tests/run_stage96_lazy_data.py'],['node','tests/run_stage96_data_loader.js'],['node','tests/run_stage96_skill_modules.js'],
 ['node','tests/run_stage95_storage.js'],['node','tests/run_stage95_backup_manager.js'],['python3','tests/run_stage70_static_qa.py'],
 ['python3','tests/run_stage71_static_qa.py'],['node','tests/run_stage75_unified_focus.js'],
 ['python3','tests/run_stage75_static_qa.py'],['python3','tests/run_stage76_preflight.py'],
 ['node','tests/run_stage77_integrity.js'],['node','tests/run_stage78_curriculum.js'],
 ['node','tests/run_stage79_reading_source_bridge.js'],['node','tests/run_stage80_reading_studio.js'],
 ['node','tests/run_stage81_listening_source_bridge.js'],['node','tests/run_stage82_listening_studio.js'],
 ['node','tests/run_stage83_speaking_source_bridge.js'],['node','tests/run_stage84_speaking_studio.js'],
 ['node','tests/run_stage85_writing_source_bridge.js'],['node','tests/run_stage86_writing_studio.js'],
 ['node','tests/run_stage87_writing_assessment.js'],['node','tests/run_stage88_vocabulary_master.js'],
 ['python3','tests/run_stage87_88_preflight.py'],
 ['node','tests/run_stage89_fsrs_scheduler.js'],['node','tests/run_stage90_learning_loop.js'],
 ['python3','tests/run_stage89_90_preflight.py'],
 ['node','tests/run_stage91_production_hardening.js'],['node','tests/run_stage92_final_release.js'],
 ['node','tests/run_service_worker_sim_final_goat.js'],['node','tests/run_final_goat_release_check.js'],
 ['python3','tests/run_final_goat_preflight.py'],['python3','tests/run_final_goat_http_smoke.py'],
 ['node','tests/run_stage97_computer_mode.js'],['python3','tests/run_stage97_static_qa.py'],
 ['node','tests/run_stage98_listening_mock.js'],['python3','tests/run_stage98_static_qa.py'],['python3','tests/browser_stage98_smoke.py'],
 ['node','tests/run_stage99_speaking_mock.js'],['python3','tests/run_stage99_static_qa.py'],['python3','tests/browser_stage99_smoke.py'],
 ['node','tests/run_stage100_full_mock.js'],['python3','tests/run_stage100_static_qa.py'],['python3','tests/browser_stage100_smoke.py'],
 ['node','tests/run_stage101_mock_diagnostic.js'],['python3','tests/run_stage101_static_qa.py'],['python3','tests/browser_stage101_smoke.py'],
 ['node','tests/run_stage102_mock_progress.js'],['python3','tests/run_stage102_static_qa.py'],['python3','tests/browser_stage102_smoke.py'],
 ['node','tests/run_stage104_fsrs_study_plan.js'],['python3','tests/run_stage104_static_qa.py'],['python3','tests/browser_stage104_smoke.py'],
 ['node','tests/run_stage105_writing_guardrails.js'],['python3','tests/run_stage105_static_qa.py'],['python3','tests/browser_stage105_smoke.py'],
 ['node','tests/run_stage106_worker.mjs'],['node','tests/run_stage106_client.js'],['python3','tests/run_stage106_static_qa.py'],['python3','tests/browser_stage106_smoke.py'],
 ['node','tests/run_stage107_revision.js'],['python3','tests/run_stage107_static_qa.py'],['python3','tests/browser_stage107_smoke.py'],['python3','tests/run_stage106_handoff_static.py'],
 ['node','tests/run_stage108_speaking_exam_mode.js'],['python3','tests/run_stage108_static_qa.py'],['python3','tests/browser_stage108_smoke.py'],
 ['node','tests/run_stage109_speaking_intelligence.js'],['node','tests/run_stage109_speech_worker.mjs'],['python3','tests/run_stage109_static_qa.py'],['python3','tests/browser_stage109_smoke.py'],
 ['node','tests/run_stage110_mentor_review.js'],['python3','tests/run_stage110_static_qa.py'],['python3','tests/browser_stage110_smoke.py'],
 ['python3','tests/run_stage112_static_qa.py'],['node','tests/run_stage112_source_audio.js']
]
# Full regression runner currently contains 90 command groups.
# Optional 1-based command range keeps the full regression reproducible on hosts
# with strict per-process time limits. Adjacent ranges cover every command (e.g. 1 22; 23 43; 44 52 + 53 58 + 59 64;
# 65 70; 71 74; 75 78; 79 81; 82 85; 86 88; 89 90); no tests are skipped.
start=int(sys.argv[1]) if len(sys.argv)>1 else 1
end=int(sys.argv[2]) if len(sys.argv)>2 else len(commands)
if start<1 or end<start or end>len(commands):
 print(f'Invalid command range {start}..{end}; valid range is 1..{len(commands)}',file=sys.stderr)
 sys.exit(2)
selected=commands[start-1:end]
results=[];started=time.time()
for index,cmd in enumerate(selected,start):
 print(f'\n[{index}/{len(commands)}] $ '+' '.join(cmd),flush=True)
 proc=subprocess.run(cmd,cwd=ROOT,text=True)
 results.append({'index':index,'command':cmd,'returncode':proc.returncode})
 if proc.returncode:
  print('FINAL GOAT CI FAILED at: '+' '.join(cmd),file=sys.stderr)
  break
passed=sum(r['returncode']==0 for r in results);failed=len(results)-passed
out={'release':'120.0.0-lazy-mock-and-selective-recall','compatibility_release':'92.0.0-final-goat','repository':'final-goat','suite':'Final GOAT full regression and production gate','commands_total':len(commands),'command_range':[start,end],'commands_run':len(results),'passed':passed,'failed':failed,'duration_seconds':round(time.time()-started,2),'results':results}
(ROOT/'docs').mkdir(exist_ok=True)
report_name='FINAL_GOAT_CI_REPORT.json' if start==1 and end==len(commands) else f'FINAL_GOAT_CI_REPORT_{start:02d}_{end:02d}.json'
(ROOT/'docs'/report_name).write_text(json.dumps(out,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print(f"\nFINAL GOAT CI: {passed}/{len(selected)} command groups passed in range {start}..{end}; {failed} failed; total suite commands={len(commands)}; elapsed={out['duration_seconds']}s")
sys.exit(1 if failed else 0)
