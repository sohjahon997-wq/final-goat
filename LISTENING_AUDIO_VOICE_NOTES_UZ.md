# Listening audio voice notes — Stage 89/90

## Nima o‘zgardi?

Mavjud 84 kunlik `Host:` / `Guest:` transcriptlar asosida 84 ta MP3 qayta yaratildi. Har bir audio ichida erkak va ayol synthetic British English voice ishlatiladi. Ovoz roli kunlar orasida almashadi:

- Toq kun: Host = male (`en-gb`), Guest = female (`en-gb variant=3`, SSML).
- Juft kun: Host = female, Guest = male.

Bu bilan har kuni ikki xil speaker ovozi eshitiladi, 84 kun davomida narrator roli ham almashinadi.

## Texnik format

- eSpeak 1.48.15 offline TTS.
- FFmpeg MP3 encoding va loudness normalization.
- Mono, 22,050 Hz, 40 kbps.
- 84 fayl: `audio/listening-day-01.mp3` … `audio/listening-day-84.mp3`.
- Jami davomiylik: 13,318 soniya (taxminan 222 daqiqa).
- Har bir track uchun MP3 hash, transcript hash, file size, duration, speaker assignment va engine provenance `data/listening-voice-manifest.json` ichida yozilgan.

## Transcript fidelity

Generator Host/Guest label’larini jim metadata sifatida talqin qiladi; label’siz paragraf oldingi speaker rolini davom ettiradi. Label’dan tashqari transcript matni verbatim generator input sifatida ishlatiladi. `app-data.json` dagi `audio_transcript_sha256` audio yaratilgan transcript snapshot’ini, `audio_sha256` esa tayyor MP3 baytlarini identifikatsiya qiladi.

Hash mosligi matn generator input sifatida aynan o‘sha nusxa bo‘lganini tasdiqlaydi; u audio ichida har bir fonema yoki so‘z mustaqil tinglovchi tomonidan to‘liq eshitib tekshirilganini anglatmaydi. ASR yoki professional human proof-listening bajarilmagan.

## Ovoz sifati va cheklovlar

Ovozlar eSpeak synthetic, biroz robotik. Bu inson narrator, neural TTS yoki native-speaker yozuvi emas. `male` va `female` — tanlangan eSpeak profil variantlari. Ularning jins/aksent yorliqlari mustaqil fonetik audit yoki demografik identifikatsiya emas. Matn va recordinglar IELTS Boost’ning supplementary practice materiallari; official IELTS recording deb hisoblanmaydi.

## Reproduction

`tools/generate_listening_audio.py` local eSpeak + FFmpeg talab qiladi. Original script va manifest birga saqlangan. Generatorni qayta ishga tushirishdan oldin 84 transcript aynan kutilgan manbadan ekanini, vositalar versiyasini va MP3 output hash’larini qayta tekshiring.


Final GOAT Stage92 relizida 84 MP3, transcript hash va voice-profile manifest saqlangan. Production preflight ularni yana tekshiradi.


## Stage 98 — qurilma-native ikki alohida ovoz

Stage98 Listening Mock Lab browser `speechSynthesis` ovozlarini o‘qiy oladi. Learner qurilmada o‘rnatilgan ikkita turli inglizcha voice’ni Female va Male rollariga alohida tanlaydi; har bir rol `Host:` / `Guest:` label’lariga qarab dialog davomida ishlatiladi. Brauzer voice metadata’si jinsni ishonchli ko‘rsatmaydi, shuning uchun ikkala preview eshitilib, rollar foydalanuvchi tomonidan tayinlanadi. Bu native ovozning tabiiyligi telefon/kompyuter OS’i, brauzer va o‘rnatilgan TTS paketiga bog‘liq; barcha qurilmalarda bir xil ovoz yoki bir xil talaffuz kafolatlanmaydi.

Ikki alohida native voice topilmasa yoki tanlangan voice keyinroq yo‘qolsa, Stage98 oldindan paketlangan dual-profile MP3’ga qaytadi. MP3’lar eSpeak 1.48.15 synthetic British-English profillaridir; ular ham real inson yozuvi yoki neural TTS emas va ayrim qurilmalarda robotik eshitilishi mumkin. Native TTS ijrosi internet talab qilishi mumkin (voice package va OS’ga bog‘liq); MP3 fallback internetdan birinchi marta yuklangandan keyin Service Worker audio cache orqali offline qayta ishlatiladi.

## Stage98 Listening Mock tarkibi

10 ta to‘liq practice set × 40 savol = 400 savol; har biri 4 bo‘limdan, bo‘limiga 10 savoldan va 8 ta original track’dan tuzilgan. 80 ta track o‘zaro takrorlanmaydi; 81–84-kunlar adaptiv pool’da qoladi. Barcha 84 MP3 va 420 source question saqlangan. Har bir bo‘lim bir marta boshlanadi; app yopilishi/yashirilishi playback’ni to‘xtatishi mumkin, boshlangan audio qayta ijro etilmaydi. 30 daqiqalik sinov timer’i bor, ammo bu official IELTS platforma yoki rasmiy band konvertori emas.
