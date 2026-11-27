# Stage 109 — Azure audio maxfiyligi va guardian nazorati

## Default holat

Azure cloud integratsiyasi `enabled=false`. Public Worker ham `ENABLE_AZURE_SPEECH=false`. Shu sabab default build'da audio tashqi xizmatga yuborilmaydi va guardian approval input ko'rsatilmaydi. Lokal pauza tahlili ishlashda davom etadi.

## Ovoz ma'lumotlari

Ovoz va undan olingan transcript shaxsiy yoki sensitive ma'lumot bo'lishi mumkin. Microsoft o'zining real-time Speech-to-text xizmatida audio Azure server xotirasida qayta ishlanishi va at-rest saqlanmasligini, real-time Speech-to-text va Pronunciation Assessment uchun customer data no-data-trace siyosatini ko'rsatadi. Shuningdek, audio/transcription logging alohida yoqilishi mumkin; u default holatda o'chiq, lekin custom Speech endpoint yoki resurs sozlamalari farq qilishi mumkin.

Stage 109:
- Speech SDK `enableAudioLogging()` metodini chaqirmaydi.
- Batch transcription yoki custom speech endpoint ishlatmaydi.
- Audio'ni Cloudflare token Worker'iga yubormaydi.
- Faqat explicit, clip-specific upload roziligi va guardian supervision bo'lsa browserdan Azure'ga yuboradi.
- Transcript va tahlil xulosasini learner device'dagi progress state'ga saqlaydi; bu lokal progressni qurilma egasi boshqarishi va o'chirishi kerak.

Azure resursini boshqaruvchi adult/project owner logging yoqilmaganini, custom endpoint ishlatilmayotganini va resursning region/terms sozlamalari mosligini faollashtirishdan oldin tasdiqlashi kerak. Microsoft hujjatlari huquqiy maslahat emas; zarur ruxsat va qonuniy talablarni loyiha egasi tekshiradi.

## Guardian approval modeli

- Learner checkbox'i yolg'iz yetarli emas.
- Adult/project owner alohida approval code yaratib, faqat uning SHA-256 hash'ini Worker Secret sifatida boshqaradi.
- Har bir clip uchun learner upload roziligi alohida so'raladi.
- Worker IP rate-limitni approval code tekshiruvidan oldin bajaradi; keyin guardian hash, Turnstile success va hostname tekshiruvi ishlaydi.
- Approval code shared approval factor hisoblanadi; u shaxsni mustaqil tasdiqlamaydi. Ota-ona/vasiy kodni o'zi boshqarishi, learner bilan nazorat ostida ishlatishi kerak.
- Haqiqiy secret, approval code yoki API key hech qachon GitHub repoga, chatga yoki public ZIP'ga kiritilmaydi.

## Loyiha holati

Bu repo'da live Azure resource, Cloudflare Worker, Turnstile, API key yoki guardian secret yo'q. Cloud faollashtirilmagan. Hozirgi testlar mock va synthetic audio bilan local/security contract'ni tekshiradi; haqiqiy audio cloud'ga yuborilmagan.

## Rasmiy manbalar

- Microsoft Learn — Speech-to-text data and privacy: https://learn.microsoft.com/en-us/azure/foundry/responsible-ai/speech-service/speech-to-text/data-privacy-security
- Microsoft Learn — Audio and transcription logging: https://learn.microsoft.com/en-us/azure/ai-services/speech-service/logging-audio-transcription
- Microsoft Learn — Pronunciation Assessment: https://learn.microsoft.com/en-us/azure/ai-services/speech-service/how-to-pronunciation-assessment
- Microsoft Learn — Supported pronunciation locales: https://learn.microsoft.com/en-us/azure/ai-services/speech-service/language-support
