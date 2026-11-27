# Stage 91 + 92 — Final GOAT Production Release

**Reliz:** `92.0.0-final-goat`  
**GitHub repo slug:** `final-goat`  
**Pages path:** `/final-goat/`

## Stage 91 — Production hardening

- Contract, module registry, index, manifest, boot diagnostics, release-check va Service Worker bir xil reliz identifikatoriga keltirildi.
- Service Worker shell cache `ielts-boost-final-goat-92-shell-v1` qilib yangilandi; audio/vocabulary shared cache saqlandi.
- Shell precache `Promise.allSettled` bilan parallel bajariladi: optional icon/diagnostics xatosi install’ni buzmaydi; required core failure esa install’ni fail-closed qiladi.
- Offline navigation fallback, audio HTTP Range 206/416, base-path detection va `updateViaCache: none` mustahkamlandi.
- Stage91 capability diagnostics IndexedDB, CacheStorage, WebCrypto, MediaRecorder va Service Worker holatini ko‘rsatadi.

## Stage 92 — Final release gate

- Stage92 required module readiness gate; barcha oldingi modullar ready bo‘lmasa release ready bo‘lmaydi.
- Repository slug, release metadata, cache namespace va PWA manifest `final-goat` / `92.0.0-final-goat` bilan mos.
- Final GOAT local preflight va local HTTP smoke `/final-goat/` base path ostida.
- GitHub Actions `ci.yml` va `deploy.yml` to‘liq regressiya testlarini deploy’dan avval bajaradi.
- Current action major versions: checkout v7, configure-pages v6, upload-pages-artifact v5, deploy-pages v5.

## Yakuniy lokal QA

- Full CI: **40/40 command groups PASS**.
- Preflight: **25/25 PASS**.
- Local HTTP smoke: **134/134 PASS**.
- Service Worker simulation: **11/11 PASS**.
- Release-check harness: **9/9 PASS**.
- 84 Listening MP3: decode/header, manifest hash, transcript hash va dual-voice metadata QA’dan o‘tgan.

Live GitHub Pages deploy, hosted Actions run va Android PWA acceptance hali bajarilmagan; ular repository’ga upload’dan keyin foydalanuvchi muhiti orqali tasdiqlanadi.
