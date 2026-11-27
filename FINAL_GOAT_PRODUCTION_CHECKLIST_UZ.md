# Final GOAT — Production Acceptance Checklist

## Local source package
- [ ] `sha256sum -c SHA256SUMS.txt` passes after extraction.
- [ ] ZIP opens without CRC errors; extract its contents directly into the repository root.
- [ ] `index.html`, `manifest.webmanifest`, `sw.js`, `.nojekyll`, `assets/`, `data/`, `audio/`, `icons/`, `tests/` and `.github/workflows/` exist at repository root.
- [ ] Repository/package identity is `final-goat` / `ielts-boost-final-goat@111.0.0`.
- [ ] `python tests/run_stage111_static_qa.py` passes.

## Automated GitHub gates
- [ ] Pull request CI succeeds on `main` or `master`.
- [ ] All historical Final GOAT command groups 1–88 pass.
- [ ] Stage103 unit/static/browser regression passes; Stage104–110 suites pass within the 88-group regression run.
- [ ] Stage111 schema-3 IndexedDB backup/restore browser acceptance passes.
- [ ] Stage111 offline PWA cold-start browser acceptance passes.
- [ ] `sha256sum -c SHA256SUMS.txt` passes before tests and deployment.
- [ ] The deploy workflow succeeds only after all checks and the Pages artifact deploys.

## Required real Android acceptance (manual; not provable in a desktop container)

**Current status: NOT RUN.** No physical Android device is attached to this build environment. The device checklist below must be completed after GitHub Pages deployment.
1. Deploy `main` to GitHub Pages and open `https://<GITHUB_USERNAME>.github.io/final-goat/` in Android Chrome over HTTPS.
2. Open the app, allow the first online load to complete, then install it using Chrome's install option.
3. Open Reading, Listening, Writing, Speaking, Vocabulary and Mock/Review views; confirm each requested interaction saves and reopens its own progress.
4. Record one short Speaking attempt, save one Writing draft, and play one Listening track while online. These are test records only.
5. Export a Full-device backup. Confirm the downloaded `.ibbackup.json` file exists and is non-empty.
6. Make a small test progress change, restore the exported backup with explicit confirmation, and check that earlier test progress/audio records return after the app restarts.
7. Close the installed PWA fully. Enable airplane mode and cold-start the app from its home-screen icon. Confirm the shell opens and cached sections remain usable; note that first-use audio/data may need one online open before offline availability.
8. Re-enable internet and check the app updates cleanly; retain the exported backup until this acceptance is complete.

## Release status definition
- **PASS:** evidence exists from the named test run or device.
- **NOT RUN:** the environment/device/account was unavailable; do not treat this as PASS.
- **FAIL:** a required check ran and produced a failing result.

A green local build alone is not production acceptance. Record Android and live Pages evidence before calling the external production release fully accepted.
