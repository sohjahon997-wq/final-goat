# IELTS Boost · Stage 95 Release Notes

**Stage:** 95 — IndexedDB Migration & Storage Safety  
**Extension version:** `95.0.0-indexeddb-storage`  
**Base release identity:** `92.0.0-final-goat` (Stage 92 Final GOAT gates saqlanadi)

## Nimalar yangilandi

- `IELTSBoostState` IndexedDB database va `records`, `meta`, `rollback` object store’lari qo‘shildi.
- Legacy Main, Legacy profile, Advanced Studio va Stage58 fallback progress keys read-back verification bilan migratsiya qilinadi.
- Legacy core runtime oldidan Stage95 adapter ishga tushadi; eski sync read/write API saqlanadi.
- Advanced Studio va Stage58 progress state shu adapter orqali o‘qiladi/yoziladi.
- Settings’da IndexedDB status, quota estimate, persistent storage request, recovery JSON va compatibility copy restore boshqaruvlari qo‘shildi.
- Full-device backup schema 2 ga ko‘tarildi va Stage84 Speaking audio DB qo‘shildi.
- Schema 1 eski backup’larini import qilishda mavjud Speaking recordings saqlanadi.
- Service Worker shell cache namespace `ielts-boost-final-goat-95-shell-v1` ga yangilandi; Stage95 storage moduli offline shell’ga kiritildi.
- GitHub CI Stage93 protection, Stage94 resource registry va Stage95 storage/backup testlarini ishga tushiradi.

## O‘zgarmaganlar

- 84 kunlik curriculum va uning statik materiallari.
- 61 Reading article va mavjud article vocabulary tartibi.
- Kundalik 84 Listening MP3.
- Canonical 19K vocabulary index.
- Final GOAT base release contract va Stage91/92 release gate identity.

## Tekshiruvlar

- Stage95 storage adapter: **8/8 PASS**
- Stage95 reset/restore rollback: **16/16 PASS**
- Stage95 full-device backup v2: **16/16 PASS**
- Legacy backup manager regression: **14/14 PASS**
- Stage93 protected scope: **13/13 PASS**
- Stage94 resource registry: **19/19 PASS**
- Stage91 production diagnostics: **11/11 PASS**
- Stage92 final release contract: **10/10 PASS**
- Service Worker simulation: **11/11 PASS**
- Final GOAT production preflight: **27/27 PASS**
- Final GOAT HTTP smoke: **135/135 PASS**
- Full regression command groups: **44/44 PASS** (4 batches; sandbox single-command time limit avoided)

Browser-based live E2E was not reported as passed in this environment; static, VM-based IndexedDB, backup/restore, Service Worker simulation and HTTP smoke checks are reported separately.
