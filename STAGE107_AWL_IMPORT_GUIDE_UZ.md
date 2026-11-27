# Stage 107 — shaxsiy AWL import qo‘llanmasi

Public release to‘liq Oxford/Academic Word List ro‘yxatini o‘z ichiga olmaydi. O‘zingizda foydalanish huquqi bo‘lgan nusxadan ma’lumotlarni local CSV, TXT yoki JSON fayliga tayyorlab, Writing Revision panelidagi “Import personal Academic Word List (AWL)” orqali yuklang. PDF bevosita qabul qilinmaydi.

## CSV

```csv
headword,forms,sublist
analyse,analysis;analytical;analyst,1
assume,assumption;assumed;assuming,1
```

## TXT

```text
analyse | analysis; analytical; analyst | 1
assume | assumption; assumed; assuming | 1
```

## JSON

```json
{
  "format": "IELTSBoost.AWLImport",
  "entries": [
    {"headword": "analyse", "forms": ["analysis", "analytical", "analyst"], "sublist": 1}
  ]
}
```

## Nima tekshiriladi?

- Headword bo‘sh bo‘lmasligi va 80 belgidan oshmasligi.
- Sublist 1–10 oralig‘ida butun son bo‘lishi.
- Duplicate headword rad etiladi.
- 570 qatorlik expected distribution: Sublist 1–9 da har birida 60 family, Sublist 10 da 30 family.
- 2 MB dan katta fayl qabul qilinmaydi.
- Import hash, fayl nomi, vaqt, format va source provenance faqat local app state’da saqlanadi.

**Muhim:** 570 qator va sublist taqsimotiga moslik faqat strukturaviy tekshiruv. Bu ro‘yxatdagi barcha headword/formlarning canonical AWL manbasiga aynan mosligini mustaqil tasdiqlamaydi. To‘liq original PDF’ni ommaviy ZIP’ga joylashtirmang.
