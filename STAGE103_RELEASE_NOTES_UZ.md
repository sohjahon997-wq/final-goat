# Stage 103 Release Notes — Academic Collocation Lab

**Release:** `103.0.0-academic-collocation-lab`  
**Parent compatibility release:** `92.0.0-final-goat`

## Qo‘shilgan

- Vocabulary Master ichidan ochiladigan Stage 103 modal.
- Pearson ACL manifesti: 2,469 target entry, sakkiz POS pattern va manba taqsimoti.
- Layout-preserved TXT, CSV va JSON local import parserlari.
- Unique/contiguous ID, valid POS, completeness va exact-category integrity checks.
- 16 original IELTS Boost starter practice item.
- Library qidiruvi va POS filtri.
- Multiple-choice collocation recognition mashqlari.
- Writing/Speaking original context cue va learner sentence application. POS oilasiga mos cue’lar noto‘g‘ri tayyor gap fragmentini bermaslik uchun yozilgan.
- Recognition va application uchun alohida progress dalili.
- Mavjud Stage 89 FSRS-6 scheduler bilan integratsiya (`acl:` namespace).
- Modal accessibility: focus placement, Tab trap, Escape close va focus restore.
- Offline PWA shell, Stage 92 required-module gate va Stage 103 CI testlari.

## Ataylab kiritilmagan

Pearson ACL'ning to‘liq 2,469 bandli publisher ro‘yxati public ZIP ichiga nusxalanmagan. Foydalanuvchi o‘zining qonuniy nusxasini brauzer ichida local import qilishi mumkin. Public paketda to‘liq ro‘yxat o‘rniga manifest, parser, schema, testlar va mustaqil yozilgan 16 starter item mavjud.

## Muhim cheklovlar

- Fresh install'da to‘liq ACL avtomatik yuklanmaydi; 16 original starter item bilan ochiladi.
- To‘liq 2,469 itemli library ishlashi uchun foydalanuvchi ACL nusxasini import qilishi kerak.
- Sentence check target komponentlarni bitta uzluksiz phrase sifatida, source ichidagi parenthetical optional additions variantlari bilan tekshiradi; bu ma’no/grammatika tekshiruvchisi emas.
- Internal progress IELTS band yoki examiner verdict emas.
- Haqiqiy Android fizik qurilmasi va public GitHub Pages deploy Stage 103 lokal QA tarkibida tasdiqlanmagan; Stage 111 acceptance bosqichida qoladi.


Import bo‘yicha batafsil qadamlar: `STAGE103_IMPORT_GUIDE_UZ.md`.
