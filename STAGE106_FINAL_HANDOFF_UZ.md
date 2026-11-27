# Stage 106 — yakuniy production handoff (UZ)

## Hozirgi aniq holat

Stage 106 frontend, Cloudflare Worker source, strict JSON Schema, Stage 105 guardrail integration, evidence-quote validation, heuristic uncertainty, benchmark references va local human-vs-AI comparison kodlari release paketida mavjud. Default model ID `gpt-6.2-astra`; 2026-11-24 dagi OpenAI API model hujjatida u Responses API va Structured Outputs bilan qo‘llab-quvvatlanishi ko‘rsatilgan. Deploy’dan oldin model availability, usage limits va billingni loyiha egasi tasdiqlashi kerak. Stage 106 automated local tests this release's prior QA report documents; Stage 107 does not replace the Stage106 scoring module or its config.

**Live production deployment hali bajarilmagan.** Ushbu ish muhitida loyiha egasining Cloudflare akkaunti, Worker deploy ruxsati, OpenAI provider subscription/billing, API Secret, Turnstile Site/Secret pair va production GitHub Pages origin mavjud emas. Shuning uchun live deployment yoki live AI scoring PASS deb ko‘rsatilmaydi.

## Owner tomonidan bajariladigan yakunlash

Bu bosqichda faqat source/repository handoff tayyor. Cloudflare Worker deploy’i, provider credentials va live AI acceptance ushbu ZIP’da bajarilgan deb hisoblanmaydi; ularni faqat vakolatli loyiha egasi o‘z akkauntida bajarishi mumkin.

1. `serverless/cloudflare-worker/wrangler.toml` ichidagi placeholder origin va hostname'ni aynan production GitHub Pages origin'iga almashtiring.
2. Worker'ni Cloudflare'ga deploy qiling: `cd serverless/cloudflare-worker && npx wrangler deploy`.
3. API va Turnstile secretlarini Cloudflare Worker Secrets orqali qo‘shing. Ularning qiymatlarini source file, HTML, GitHub, ZIP yoki chatga yozmang.
4. `data/stage106-ai-writing-scoring.json` ichida faqat Worker'ning public HTTPS base URL'i va Turnstile public Site Key'ni kiriting. Turnstile Secret bu faylga kiritilmaydi.
5. `EXPECTED_ORIGIN` va `WORKER_BASE_URL` environment variables bilan `node scripts/check_stage106_live.mjs` ni ishga tushiring. Script secretlarni so‘ramaydi yoki ko‘rsatmaydi; faqat `/api/health` statusini tekshiradi.
6. Live assessment smoke sinovini loyiha egasi test essay bilan, rozilik checkbox'i va Turnstile verification orqali bajarsin. Shaxsiy ma'lumotlarni kiritmang. Paid API usage va provider retention shartlarini oldindan tekshiring.

## Qabul mezonlari

- Health response `configured: true` va release `106.0.0-calibrated-writing-ai-scoring` qaytaradi.
- Aniq production Origin allowlist'da va Turnstile hostname'da mavjud.
- Browser'ga OPENAI_API_KEY yoki TURNSTILE_SECRET yuborilmaydi.
- Rozilik bo'lmasa `/api/assess` POST yuborilmaydi.
- Task-specific response to'rtta mezonga ega, har bir quote draft ichida tekshiriladi, mean server tomonidan hisoblanadi.
- Worker prompt/draft'ni app database'ga yozmaydi; provider `store:false` ishlatiladi. Bu provider abuse-monitoring retention'ini nolga tenglashtirmaydi.
- Human-vs-AI comparison faqat lokalda saqlanadi va modelni qayta o‘qitmaydi.

## Muhim cheklov

Stage106 benchmarklar butun Task uchun 4, 5.5, 6 va 7.5 band namunalaridir. Ular to'rtta alohida criterion gold labels emas; tizim statistik jihatdan kalibrlangan deb da'vo qilinmaydi va rasmiy IELTS examiner o‘rnini bosmaydi.
