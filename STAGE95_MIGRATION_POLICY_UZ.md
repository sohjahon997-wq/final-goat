# Stage 95 · Migration & Recovery Policy

- **Source-first:** IndexedDB write/read-back to‘liq tekshirilmaguncha localStorage source key o‘chirilmaydi.
- **Rollback copy:** migratsiya oldidan to‘rtta legacy key mavjud bo‘lsa, ularning tekshirilgan qiymatlari `IELTSBoostState/rollback` ichida saqlanadi.
- **Shadow-before-commit:** runtime’dagi sinxron save API uchun vaqtinchalik localStorage shadow yoziladi; IDB read-back tasdiqlagach u olib tashlanadi.
- **Per-key serialization:** bir key uchun save’lar tartib bilan bajariladi; oxirgi generation yagona current value bo‘ladi.
- **No silent IDB failure:** IDB yozuvi xatosida `lastError` va `degraded-local-shadow` holati diagnostics’da qoladi; fallback nusxa o‘chirilmaydi.
- **No IndexedDB support:** mavjud localStorage state saqlanadi va fallback aniq ko‘rsatiladi.
- **Quota honesty:** `StorageManager.persist()` so‘rovi grantni kafolatlamaydi; quota estimate ham browser tomonidan berilgan taxminiy ko‘rsatkichdir.
- **Backup before destructive action:** restore/reset’dan oldin full-device snapshot olinadi; reset faqat tasdiqdan keyin amalga oshadi.
- **Legacy backup compatibility:** schema 1 importida Stage84 Speaking audio store saqlab qolinadi; schema 2 barcha uchta audio store’ni restore qiladi.
- **No cloud transfer:** Stage 95 barcha progressni qurilmada saqlaydi; serverga yuborish funksiyasi qo‘shilmagan.
