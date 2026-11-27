# Stage 106 — model va platforma tekshiruvi (2026-11-24)

- Default model ID: `gpt-6.2-astra`.
- OpenAI API model katalogi GPT-6.2 Astra'ni Responses API uchun ko‘rsatadi va Structured Outputs’ni qo‘llab-quvvatlashini bildiradi.
- OpenAI Structured Outputs qo‘llanmasi `gpt-6.2-astra`ni yangi loyihalar uchun mos model sifatida ko‘rsatadi.
- Cloudflare Workers secrets hujjati `npx wrangler secret put <KEY>` usulini tasdiqlaydi; secret qiymati `[vars]` yoki browser config ichiga yozilmaydi.

Rasmiy manbalar (tekshiruv sanasi: 2026-11-24):
- https://developers.openai.com/api/docs/models/gpt-6.2-astra
- https://developers.openai.com/api/docs/guides/structured-outputs?api-mode=responses
- https://developers.cloudflare.com/workers/configuration/secrets/

`gpt-6.2-astra` tanlovi yuqori sifatga yo‘naltirilgan; API usage pullik bo‘lishi mumkin. Public deploy faqat loyiha egasi usage limitlari va billingni ko‘rib chiqqandan keyin faollashtiriladi. Ushbu hujjat live Worker deploy qilinganini anglatmaydi.
