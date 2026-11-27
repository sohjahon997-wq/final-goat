# Stage120 Final Acceptance Checklist

## Repository-local checks

- [x] Stage31 Mock Studio is outside `legacy-core.js` and lazy-loaded from the Mock route.
- [x] Loader is idempotent; failure/retry is handled.
- [x] Recall game does not automatically load all 19,000 full records.
- [x] Canonical `vocabNote` base resolver is defined.
- [x] Due FSRS reviews are never capped by new-card policy.
- [x] 20-new-word maximum requires explicit opt-in.
- [x] Stage100/101/102 browser fixtures call the same public `init()` contract as the registry.
- [x] Stage107/112/114 historical QA assertions are aligned with Stage120 release identity.
- [x] 47 historical stage files audited; none falsely labelled dead or deleted.
- [x] Stage120 focused tests, Stage118/119 regressions, and local fixture browser suites pass.
- [x] SHA256 manifest and ZIP integrity are checked after source/document freeze.
- [x] Pages artifact is built, shell and HTTP smoke verified.

## External / account-owned gates — not completed in this container

- [ ] Install pinned `ts-fsrs@6.0.1` and run official FSRS v6 conformance on Node >=24 (GitHub Actions CI is configured on Node 26.13.1).
- [ ] Deploy Cloudflare Worker using owner-controlled OpenAI and Turnstile secrets.
- [ ] Set exact GitHub Pages origin and hostname allowlists and confirm unique rate-limit namespace.
- [ ] Set the public Worker base URL and Turnstile site key in the AI scoring JSON; rebuild/deploy Pages.
- [ ] Confirm `/api/health` returns `configured: true`, then run synthetic `/api/assess` and `/api/smart-fix` smoke requests.
- [ ] Run GitHub Actions remotely on the uploaded commit and confirm green final acceptance.
- [ ] Confirm public GitHub Pages URL with HTTPS post-deployment verifier.
- [ ] Test on at least one physical Android device, including install, offline cold start, progress backup/restore, audio and Writing workflows.

**Release interpretation:** local tests passing is not equivalent to external live deployment or real-device acceptance. Do not label the Worker or final public deployment as live until the unchecked gates above are completed.
