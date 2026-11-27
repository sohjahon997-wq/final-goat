# IELTS Boost · Stage 95 QA hisoboti

**Bosqich:** 95 — IndexedDB Migration & Storage Safety  
**Extension:** `95.0.0-indexeddb-storage`  
**Asosiy release contract:** `92.0.0-final-goat` (saqlangan)

## Yakuniy natija

- **Stage 95 storage adapter:** 8/8 PASS.
- **Stage 95 full-device backup/restore:** 16/16 PASS.
- **Old backup-manager regression:** 14/14 PASS.
- **Stage 93 protected-scope:** 13/13 PASS.
- **Stage 94 resource registry:** 19/19 PASS.
- **Stage 77 integrity:** 10/10 PASS.
- **Stage 91 production hardening:** 11/11 PASS.
- **Stage 92 final release:** 10/10 PASS.
- **Service Worker simulation:** 11/11 PASS.
- **Final release-check:** 9/9 PASS.
- **Production preflight:** 27/27 PASS.
- **HTTP smoke:** 135/135 PASS.
- **Barcha regression CI command grouplari:** 44/44 PASS; 1–12, 13–24, 25–37 va 38–44 guruhlari alohida batchlarda bajarildi.
- **JavaScript syntax:** repository ichidagi barcha `.js` fayllar `node --check` bilan tekshirildi.

## Stage 95’da tekshirilgan muhim holatlar

1. Legacy localStorage progress qiymatlari IndexedDB’ga yozilib, read-back verification bajarilmaguncha source nusxasi o‘chirilmaydi.
2. IndexedDB write xatosida compatibility shadow saqlanadi va storage `degraded-local-shadow` holatini ko‘rsatadi.
3. IndexedDB mavjud bo‘lmagan muhitda legacy localStorage qiymatlari o‘zgartirilmaydi.
4. Bir key bo‘yicha tez-tez ketma-ket save qilinganda so‘nggi generation saqlanadi.
5. O‘chirish tombstone bilan ifodalanadi va eski state qayta tirilmaydi.
6. Full backup schema 2 Main, Advanced Studio va Stage84 Speaking audio bazalarini o‘z ichiga oladi.
7. Schema 1 eski backup import qilinganda joriy qurilmadagi Stage84 Speaking yozuvlari saqlanadi.
8. Restore/reset xatosida progress namespace’lari va uchala audio bazani avvalgi snapshot’dan tiklash yo‘li sinovdan o‘tdi.
9. Reset cancellation joriy progress va audio yozuvlarini o‘zgartirmaydi.
10. `StorageManager.persist()` so‘rovi va quota estimate bor; browser grant kafolatlanmaydi va UI’da shunday taqdim etilmaydi.

## Saqlangan chegaralar

- 84 kunlik curriculum o‘zgartirilmadi.
- 61 Reading article va mavjud article vocabulary reference’lari o‘zgartirilmadi.
- 84 daily Listening MP3 o‘zgartirilmadi.
- Canonical 19K vocabulary index o‘zgartirilmadi.
- Stage93 protected manifest 13/13 PASS bo‘lib qoldi.
- Stage94 Resource Registry va audio crosswalk testlari 19/19 PASS.

## Muhit cheklovlari va halollik

- Browser-based real-device E2E (Android Chrome/PWA install, real persistent-storage grant, haqiqiy qurilma restartidan keyingi cold-start) **sinovdan o‘tkazilmadi**. Node VM IndexedDB test doubles, static checks, Service Worker simulation va HTTP smoke natijalari real qurilma acceptance o‘rnini bosmaydi.
- Live GitHub Pages deployment ushbu bosqichda bajarilmadi; repository va GitHub Actions workflow’lari statik/preflight testlardan o‘tdi.
- Katta monolithic CI jarayoni sandbox’ning 120 soniyalik command timeout’iga yetgani sababli yakuniy 44 guruh 4 batchga bo‘lindi. Har bir guruhning exit code’i 0 bo‘ldi: **44/44 PASS**. Buni bitta monolithic process exit code 0 bo‘ldi deb talqin qilmaslik kerak.
- Persistent storage permission browser/platform siyosatiga bog‘liq; `persist()` rad etilishi mumkin. Backup va restore shu sababli ham saqlanadi.

## Asosiy fayllar

- `assets/js/stages/stage95-storage.js`
- `assets/js/modules/backup-manager.js`
- `assets/js/core/boot.js`
- `assets/js/core/contract.js`
- `sw.js`
- `tests/run_stage95_storage.js`
- `tests/run_stage95_backup_manager.js`
- `docs/STAGE95_STORAGE_ARCHITECTURE_UZ.md`
- `docs/STAGE95_MIGRATION_POLICY_UZ.md`
- `docs/STAGE95_BACKUP_FORMAT_V2_UZ.md`

**Xulosa:** Stage 95 bo‘yicha avtomatlashtirilgan regressiya, migratsiya, recovery, backup/restore, release va HTTP smoke sinovlari muvaffaqiyatli. Real qurilma va live deployment acceptance alohida bajarilishi kerak.
