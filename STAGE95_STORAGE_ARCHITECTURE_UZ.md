# IELTS Boost · Stage 95 — Storage Architecture

## Maqsad

Stage 95 o‘quvchi progressini browser `localStorage` cheklovlariga bog‘lab qo‘ymasdan IndexedDB-first qatlamiga o‘tkazadi. Bu bosqich 84 kunlik curriculum, statik Reading article materiallari, kundalik article vocabulary va asosiy 19K vocabulary indexini o‘zgartirmaydi.

## Asosiy IndexedDB

- Database: `IELTSBoostState`
- Version: `1`
- `records` store: `key` primary key; Main progress, legacy profile, Advanced Studio va Stage 58 fallback state.
- `meta` store: migratsiya versiyasi, vaqt va ko‘chirilgan keylar haqida metadata.
- `rollback` store: migratsiya oldidan localStorage’dan olingan tekshirilgan source snapshot.

Migratsiya qilinadigan legacy keylar:

1. `ielts-boost-rebuilt-1.0`
2. `ielts-boost-state-v1`
3. `IELTSBoost_PlanA_Stage4050_v1`
4. `IELTSBoost_Stage58_Fallback_v1`

## Migratsiya va yozish qoidasi

1. Browser storage API va IndexedDB mavjudligi tekshiriladi.
2. Legacy localStorage qiymatlari va oldingi IDB yozuvlari o‘qiladi.
3. Source snapshot `rollback` store’ga yoziladi.
4. IDB transaction yakunlangach, har bir key qayta o‘qilib value bilan solishtiriladi.
5. Faqat read-back teng bo‘lgandan keyin localStorage’dagi migration source nusxasi olib tashlanadi.
6. Runtime sinxron API talab qilgani uchun keyingi yozuv avval cache + vaqtinchalik localStorage shadow’ga, so‘ng IDB transaction’ga yuboriladi. Transaction va read-back muvaffaqiyatli bo‘lsa shadow o‘chiriladi.
7. Yozuv xatosida shadow saqlanadi, `degraded-local-shadow` holati va oxirgi xato diagnostics’da ko‘rsatiladi.
8. IndexedDB umuman ishlamasa, mavjud localStorage ma’lumotlari o‘chirilmaydi va aniq `localstorage-fallback` holati bilan platforma ishlashda davom etadi.

Yozuvlar key bo‘yicha ketma-ketlashtiriladi; bir nechta tez save bo‘lsa, oxirgi generation natijasi qoladi. O‘chirish tombstone bilan ifodalanadi, shunda eski nusxa qayta tiklanib ketmaydi.

## StorageManager

- `navigator.storage.persist()` ishga tushishda so‘raladi; Settings panelidan qayta so‘rash ham mumkin.
- `navigator.storage.estimate()` usage/quota holatini ko‘rsatadi.
- 92% projected quota chegarasi `checkQuota()` orqali baholanadi.
- Persistent storage grant brauzerga bog‘liq; grant berilmasa ham IndexedDB ishlashi mumkin. `persist()` hech qachon ma’lumot o‘chmasligiga mutlaq kafolat sifatida talqin qilinmaydi.

## Speaking audiosi

Stage 84 Speaking audio allaqachon alohida bazada saqlanadi:

- Database: `ielts-boost-speaking-clips-v1`
- Store: `clips`
- Key path: `id`
- Blob bilan birga day, part, MIME type, duration, timestamp, filename va source ID saqlanadi.

Stage 95 ushbu audio DB’ni qayta yaratmaydi va ko‘chirmaydi; mavjud blob yozuvlarini full-device backup/restore jarayoniga qo‘shadi.

## Full-device backup schema 2

`IELTSBoost.FullDeviceBackup` schema `2` uchta audio omborini o‘z ichiga oladi:

1. `IELTSBoostMedia/media`
2. `IELTSBoostPlanA_Audio_v1/clips`
3. `ielts-boost-speaking-clips-v1/clips`

Backup importdan oldin JSON, schema, key uniqueness, Blob/base64 format va byte-size yaxlitligini tekshiradi. Restore oldidan rollback snapshot olinadi. Har qanday DB yozuvi xato bo‘lsa, oldingi uchala media store va progress nusxalarini qaytarishga harakat qiladi.

Schema `1` eski backup’larda Stage84 Speaking store mavjud emas. Bunday backup import qilinganda Main va Studio audio qaytariladi, ammo joriy qurilmadagi Speaking audio tozalanmaydi; u o‘z joyida saqlanadi.

## Qayta tiklash

Settings panelida:

- to‘liq qurilma backup export/import;
- storage diagnostics;
- persistent storage so‘rash;
- recovery JSON export (joriy IDB yozuvlari va migratsiyadan oldingi source snapshot);
- compatibility localStorage nusxasini tiklash (IDB yozuvlari o‘chirilmasdan).

Recovery JSON eksporti o‘quvchi tomonidan boshqariladi; hech qanday cloud upload qo‘shilmagan.

## Scope himoyasi

Stage 93 protected manifest bo‘yicha 84 kunlik curriculum, kundalik Reading article vocabulary, 84 ta daily Listening MP3 va canonical static data fayllari o‘zgarmasligi kerak. Stage 95 faqat storage adapter, bootstrap, Settings diagnostics, backup manager, service worker shell/cache metama’lumotlari va tegishli test/doc fayllarini yangilaydi.
