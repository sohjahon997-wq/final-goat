# Stage 109 — arxitektura (Uzbek)

## Data oqimi

1. Stage 99 Speaking Mock attempt ichidagi Part 1/2/3 clip ID va transcript metama'lumoti olinadi.
2. Audio blob faqat Stage 99 IndexedDB `clips` store'dan `getClipBlob()` read-only bridge orqali o'qiladi.
3. Local-only yo'l AudioContext yordamida 20 ms RMS frame'larni hisoblaydi. Hech qanday network upload qilinmaydi.
4. Agar learner transcript mavjud bo'lsa, gross WPM va estimated active WPM hisoblanadi. Stage 99 manual transcript manbasi alohida ko'rsatiladi.
5. AWL va ACL match'lar learner-local importlardan olinadi. Match soni to'g'ri kontekst yoki band dalili deb olinmaydi.
6. Analysis summary `stage109SpeakingIntelligence` key'ida lokal progressga saqlanadi; audio nusxasi yaratilmaydi.

## Optional Azure oqimi (default OFF)

- Public config `data/stage109-speaking-intelligence.json` ichida `cloud.enabled=false`; Worker `ENABLE_AZURE_SPEECH=false`.
- Cloud feature faqat HTTPS `/speech/token` endpoint, Turnstile public site key va zarur bo'lgan barcha adult-approval flag'lari to'g'ri sozlansa UI'da ko'rinadi.
- Guardian checkbox + adult tomonidan boshqariladigan approval code + aynan shu clip uchun upload consent talab qilinadi. Shared code serverda SHA-256 bilan tekshiriladi. Bu kod mustaqil identity proof emas; vasiy jarayonni o'zi nazorat qilishi kerak.
- Turnstile Worker tomonidan server-side tekshiriladi. Worker CORS exact HTTPS origin allowlist, IP rate limit, locale allowlist va request schema validation qo'llaydi.
- Worker audio yoki transcript olmaydi. U faqat qisqa muddatli Azure STS tokenni qaytaradi. Browser Speech SDK audio'ni to'g'ridan-to'g'ri Azure Speech endpoint'iga yuboradi.
- Speech SDK `enableAudioLogging()` chaqirilmaydi. Azure resursida custom endpoint yoki logging sozlamalari o'zgartirilsa, owner privacy review'ni qayta bajarishi kerak.
- Foydalanuvchi audio'si Worker yoki platformaning server storage'iga yozilmaydi. Azure token Worker'dan audio o'tmaydi.

## Speech analysis pipeline

- Blob → AudioContext decode → mono 16 kHz PCM16 conversion.
- 10 daqiqadan uzun clip tahlildan rad etiladi; 20 MB blob size cap ham qo'llanadi.
- Continuous recognition pipeline ishlatiladi. >30s audio uchun Microsoft continuous mode talabini qoplaydi; `EnableMiscue=false`.
- 1-pass: speech-to-text transcript + word offsets.
- 2-pass: unscripted Pronunciation Assessment. Word-level result mavjud bo'lsa, `PronunciationAssessment` metric'lari yig'iladi.
- `en-GB` default. `en-US` tanlansa ProsodyScore alohida ko'rsatiladi; `en-GB` uchun hech qachon prosody ko'rsatkichidan foydalanilmaydi.

## Natijalar va cheklovlar

- RMS silence — signal-amplitude heuristic; past ovoz, fon shovqini va nafas xatolik keltirishi mumkin.
- Word timestamp gaps — xizmat timestamp'lari orasidagi farq; examiner pause judgement emas.
- WPM — transcript tokenlari va clip davomiyligi; IELTS Fluency & Coherence band score emas.
- AWL/ACL exact matches — leksik dalil; appropriacy, meaning yoki grammar'ni tasdiqlamaydi.
- Azure Accuracy/Fluency/Prosody — provider pronunciation assistance; IELTS band yoki rasmiy examiner score emas.

## Microsoft reference links

- Pronunciation Assessment: https://learn.microsoft.com/en-us/azure/ai-services/speech-service/how-to-pronunciation-assessment
- Supported pronunciation locales: https://learn.microsoft.com/en-us/azure/ai-services/speech-service/language-support
- Speech-to-text data privacy: https://learn.microsoft.com/en-us/azure/foundry/responsible-ai/speech-service/speech-to-text/data-privacy-security
- Audio/transcription logging: https://learn.microsoft.com/en-us/azure/ai-services/speech-service/logging-audio-transcription
