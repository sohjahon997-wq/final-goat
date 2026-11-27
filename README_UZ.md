# Stage 109 · Azure Speech token gateway

Bu Worker audio yoki transcript qabul qilmaydi. U faqat qisqa muddatli Azure Speech token beradi; audio SDK orqali brauzerdan Azure xizmatiga to'g'ridan-to'g'ri uzatiladi.

## Xavfsizlik shartlari
- `ENABLE_AZURE_SPEECH=false` — default va public repoda shunday qoladi.
- Aniq `ALLOWED_ORIGINS`; wildcard CORS yo'q.
- Turnstile Siteverify va hostname allowlist.
- Cloudflare rate-limit binding bo'lmasa, fail-closed.
- Server tomonda guardian approval code SHA-256 tekshiruvi.
- Azure subscription key, Turnstile secret va guardian hash faqat Worker secrets; hech qachon frontend yoki GitHub commit ichida emas.
- IP rate-limit guardian approval hash tekshiruvidan oldin bajariladi; Worker insecure HTTP origin'larni rad etadi.
- Endpoint faqat `{locale,purpose,turnstileToken,guardianApprovalCode}` qabul qiladi. Audio, transcript, student ID va boshqa fieldlar qat'iy rad etiladi.
- Token javobi `no-store`; Worker kodida request body, approval code yoki token log qilinmaydi; token 9 daqiqalik deb belgilanadi. Bu Cloudflare platformasining barcha operational logging sozlamalari uchun mutlaq 'zero logs' kafolati emas.
- Guardian approval code — adult nazoratida bo‘ladigan shared approval factor; u shaxsni mustaqil tekshiradigan identity proof emas.
- Audio browser’dan Azure’ga to‘g‘ridan-to‘g‘ri yuboriladi va transcript/pronunciation uchun ikkita alohida pass ishlaydi. Worker audio yoki transcriptni ko‘rmaydi.

## Deployment
Bu konfiguratsiyani faqat voyaga yetgan loyiha egasi yoki vakolatli administrator, tashkilotning maxfiylik va safeguarding siyosati bilan mosligini tasdiqlagandan keyin ko'rib chiqishi mumkin. O'quvchi audio faylini cloud'ga yuborish uchun guardian approval va shu clip uchun alohida rozilik talab qilinadi. Ushbu repoda hech qanday haqiqiy Azure/Turnstile secret yo'q; live deployment yoki cloud xizmat faollashtirilgan deb hisoblanmaydi.

## Azure ma'lumot maxfiyligi
Microsoft real-time Speech-to-text jarayonida audio Azure server xotirasida qayta ishlanishi va at-rest saqlanmasligini, real-time Speech-to-text hamda Pronunciation Assessment uchun no-data-trace siyosatini hujjatlashtirgan. Audio/transcription logging alohida yoqilishi mumkin va default holatda o‘chiq; custom endpoint logging sozlamalari ustun bo‘lishi mumkin. Ushbu loyiha `enableAudioLogging()` chaqirmaydi va custom endpoint ishlatmaydi. Faollashtirishdan oldin adult resource owner Azure logging sozlamasini tekshirishi va barcha zarur roziliklarni olishi kerak.

Rasmiy manbalar:
- https://learn.microsoft.com/en-us/azure/foundry/responsible-ai/speech-service/speech-to-text/data-privacy-security
- https://learn.microsoft.com/en-us/azure/ai-services/speech-service/logging-audio-transcription
- https://learn.microsoft.com/en-us/azure/ai-services/speech-service/how-to-pronunciation-assessment
