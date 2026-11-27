# Stage 95 · Full-device Backup Schema 2

Format identifier: `IELTSBoost.FullDeviceBackup`

`schemaVersion: 2` quyidagi bo‘limlarni o‘z ichiga oladi:

- Main state: `ielts-boost-rebuilt-1.0`
- Legacy state: `ielts-boost-state-v1`
- Advanced Studio state: `IELTSBoost_PlanA_Stage4050_v1`
- Main media DB: `IELTSBoostMedia/media`
- Advanced Studio audio DB: `IELTSBoostPlanA_Audio_v1/clips`
- Stage84 Speaking audio DB: `ielts-boost-speaking-clips-v1/clips`

Har bir audio `Blob` base64 representation, MIME type va original byte size bilan saqlanadi. KeyPath asosidagi Studio/Speaking yozuvlarida `id` va qolgan metadata maydonlari saqlanadi. Import vaqtida duplicate key, schema mismatch, invalid base64 va byte-size mismatch rad etiladi.

Schema 1 importida Speaking bucket bo‘lmaganligi sababli current-device Speaking clips saqlanadi. Schema 2 esa barcha uchta audio store’ni almashtiradi. Restore jarayoni transaction xatosida rollback snapshot bilan avvalgi yozuvlarni qaytarishga harakat qiladi.
