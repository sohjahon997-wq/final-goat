# Final GOAT Stage117 — GitHub Upload Quick Guide

1. Create/use repository **`final-goat`**.
2. Extract `finally-goat-stage117.zip` and upload its contents directly into repository root.
3. In **Settings → Pages**, set **Source = GitHub Actions**.
4. Push to `main` or `master`.
5. Watch the two workflows:
   - `.github/workflows/ci.yml` — validates.
   - `.github/workflows/deploy.yml` — publishes only after trusted successful CI.
6. Open the Pages URL `https://<OWNER>.github.io/final-goat/` and use `release-check.html`.

See `README_GITHUB_ACTIONS_UZ.md` for full detail and `ANDROID_ACCEPTANCE_CHECKLIST_UZ.md` for device verification. The first deployment cannot be claimed complete until the Actions run and post-deploy HTTPS checks actually pass.
