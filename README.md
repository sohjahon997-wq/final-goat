# Historical QA snapshots

This folder preserves two pre-Stage-74 local HTTP smoke snapshots (`STAGE68_HTTP_SMOKE_PRE_STAGE74.json` and `STAGE69_HTTP_SMOKE_PRE_STAGE74.json`). They contain failed assertions against older app-release labels and paths and are **not** current Stage 74 acceptance results. Their original outcomes are preserved without editing.

For the current release, use `../STAGE74_QA_REPORT_UZ.md` and the Stage 74 HTTP report. Current Stage 72 and Stage 73 local HTTP smoke reports were rerun against the Stage 74 repository and pass 110/110 and 127/127 respectively. All local HTTP checks use a `/finally-/` path shim, not a public GitHub Pages deployment.
