# Stage120 — Cloudflare Smart Fix / Writing Worker deployment guide

Bu qo‘llanma Worker kodini hisob egasi tomonidan xavfsiz ishga tushirish uchun. Stage120 ZIP’da hech qanday OpenAI API key, Turnstile secret yoki sizning Cloudflare hisobingizga tegishli deployment tokeni yo‘q. Worker hozircha **deploy qilinmagan**.

## 1. Cloudflare qiymatlarini tayyorlash

- GitHub Pages origin: `https://<GITHUB_OWNER>.github.io` — repository yo‘li (`/final-goat/`) Origin tarkibiga kirmaydi.
- Turnstile hostname: `<GITHUB_OWNER>.github.io`.
- Worker base URL: Cloudflare deploy’dan keyin beriladigan `https://<WORKER_NAME>.<ACCOUNT_SUBDOMAIN>.workers.dev` yoki sizning custom Worker hostname’ingiz.
- `namespace_id` Cloudflare hisobingizda unique bo‘lishi kerak; `wrangler.toml` dagi `1061001` qiymati namuna/loyiha qiymati. Agar hisobda band bo‘lsa, boshqa **positive integer** tanlang.

## 2. Wrangler config’ni sozlash

`serverless/cloudflare-worker/wrangler.toml` ichidagi:

```toml
[vars]
ALLOWED_ORIGINS = "https://<GITHUB_OWNER>.github.io"
TURNSTILE_HOSTNAMES = "<GITHUB_OWNER>.github.io"
OPENAI_MODEL = "gpt-6.2-astra"
```

`ALLOWED_ORIGINS` bir nechta ruxsat etilgan origin bo‘lsa vergul yoki nuqtali vergul bilan ajratiladi; faqat kerakli aniq HTTPS originlarni kiriting. `TURNSTILE_HOSTNAMES` hostname’larni vergul bilan ajratib oladi. Localhost’ni production allowlist’ga qo‘shmang.

`AI_RATE_LIMITER` 5 request / 60 sec / Cloudflare location bilan sozlangan. Cloudflare rate limit’lari location-local va approximate; ular butun dunyo bo‘yicha mutlaq global limit emas. Hisobdagi namespace ID uniqueness’ni tekshiring.

## 3. Worker’ni deploy qilish

Terminal’da:

```bash
cd serverless/cloudflare-worker
npx wrangler login
npx wrangler whoami
```

OpenAI secret va Turnstile secret’ni Wrangler prompt orqali qo‘shing (qiymatni chat, source code, JSON yoki log’ga yozmang):

```bash
npx wrangler secret put OPENAI_API_KEY
npx wrangler secret put TURNSTILE_SECRET
```

`wrangler secret put` yangi Worker versiyasini deploy qiladi. Birinchi secret qo‘shilgach ikkinchi secret ham qo‘shilmaguncha `/api/health` `configured:false` ko‘rsatishi mumkin; ikkisi ham sozlangandan keyin final deploy qiling:

```bash
npx wrangler deploy
npx wrangler secret list
```

`secret list` faqat nomlarni ko‘rsatadi; qiymatlarni ko‘rsatmaydi. Cloudflare Worker access/permission talablariga rioya qiling. API key’ni hech qachon `vars`, frontend JS, `data/*.json`, GitHub Pages yoki `endpoint_url` ichiga qo‘ymang.

## 4. Health check

Deploy’dan keyin:

```bash
curl -sS "https://<WORKER_NAME>.<ACCOUNT_SUBDOMAIN>.workers.dev/api/health"
```

Kutilyotgan response’da `ok:true`, `configured:true`, `provider:"openai-responses"`, `storage:"stateless"` bo‘lishi kerak. `configured:false` bo‘lsa, API key, Turnstile secret, model var va rate-limit binding sozlamalarini tekshiring. Health check OpenAI billing yoki real essay response sifatini o‘zi isbotlamaydi.

## 5. Frontend public config’ni ulash

`data/stage106-ai-writing-scoring.json` ichida:

- `serverless.endpoint_url` — Worker’ning **base origin** URL’i (`https://...workers.dev`), `/api/assess` yoki `/api/smart-fix` yo‘lini qo‘shmang.
- `serverless.turnstile_site_key` — Turnstile’ning **public site key** qiymati. Bu secret emas, lekin faqat shu hostname uchun yaratilgan bo‘lishi kerak.
- `TURNSTILE_SECRET` esa faqat Cloudflare Worker’da qoladi.

Frontend shu base URL’ga `/api/assess` va `/api/smart-fix` yo‘llarini qo‘shadi. Config o‘zgargach Pages artifact’ni qayta build qilib, GitHub Pages’ga deploy qiling.

## 6. Yakuniy smoke tekshiruv

1. `/api/health` `configured:true` qaytarsin.
2. App’dagi Writing AI panelida Turnstile widget yuklansin.
3. Synthetic, shaxsiy bo‘lmagan Task 2 draft bilan `/api/assess` va `/api/smart-fix` tekshirilsin.
4. CORS faqat siz belgilagan origin’dan ishlasin; boshqa origin 403 olishi kerak.
5. Rate limit 429 siyosati tekshirilsin; u approximate/region-based ekanini hisobga oling.
6. DevTools Network/console va Cloudflare logs’da draft yoki API key yozib olinmayotganini tekshiring. Worker source `store:false`, stateless javob va generic error’larni saqlaydi.
7. Foydalanuvchiga natija **AI practice estimate**, rasmiy IELTS examiner score emasligini ko‘rsating.

## 7. IELTS mezon va model siyosati

Worker Task 1/2 uchun IELTS Writing’ning to‘rtta mezonini alohida tekshiradi, original draft ichida bor exact quote’larni validatsiya qiladi va umumiy Task score’ni AI’dan qabul qilmaydi. Task 1 diagram data’ni original rasm bilan solishtirmaydi — learner-transcribed visual brief sifatida belgilaydi. Mavjud model config OpenAI Responses API uchun `gpt-6.2-astra` ni ishlatadi; hisobingizda model access va API billing mavjudligini o‘zingiz tekshiring.

## Rasmiy yo‘riqnomalar

- Wrangler deploy/secret buyruqlari: https://developers.cloudflare.com/workers/wrangler/commands/workers/
- Worker secrets: https://developers.cloudflare.com/workers/configuration/secrets/
- Rate limit binding: https://developers.cloudflare.com/workers/runtime-apis/bindings/rate-limit/
- OpenAI GPT-6.2 Astra model docs: https://developers.openai.com/api/docs/models/gpt-6.2-astra
