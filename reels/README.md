# Uz Reels — Remotion (1080×1920, 30 fps)

Loyihada 5 ta video bor:
- **MotivationReel** — 15 s, gradient fon, ovoz (pastda)
- **StickmanLesson** — 30 s, stickman hayot-darsi ([pastga oʻting](#stickmanlesson--30-s-hayot-darsi))
- **Islom01** — 39.5 s, islomiy maʼrifiy seriya, 1-qism ([pastga oʻting](#islomiy-stickman-seriyasi))
- **Islom02** — 45.5 s, 2-qism: „Doimiy amal" (Tomchi toshni teshadi)
- **Islom03** — 48.5 s, 3-qism: „Islom va zamon" (Qum soati, Asr surasi)

## MotivationReel — 15 s

Oʻzbekcha, energik motivatsion Reels: gradient fon, ovoz, soʻzma-soʻz subtitr, fade va scale animatsiyalar.

| # | Vaqt | Matn | Uslub |
|---|------|------|-------|
| 1 | 0–6 s | Xatolarni barchasi yaxshi boʻladi | **sekin**: soʻzlar blur+fade bilan chiqadi, sekin zoom (1 → 1.12) |
| 2 | 6–10 s | Vaqtini yoʻqotmang | **tez**: soʻzlar katta masshtabdan "urilib" tushadi (spring scale 2.4 → 1), silkinish, tez gradient |
| 3 | 10–15 s | Bugun boshlang | **CTA**: sarlavha scale-in, pulsatsiyalanuvchi "Hoziroq boshlash →" tugmasi, oxirida fade-out |

Har bir sahna fade bilan kiradi va chiqadi (10 kadr). Jami 450 kadr.

## Talablar
- Node.js 18+
- FFmpeg (Windows: `winget install Gyan.FFmpeg`, macOS: `brew install ffmpeg`)

## Ishga tushirish
```bash
cd reels
npm install
npm run studio        # brauzerda jonli koʻrish va tahrirlash
```

## Tahrirlash
Hammasi `src/config.ts` da:
- `text` — ekrandagi katta sarlavha
- `subtitle` — subtitr soʻzlari va ular ovozda boshlanadigan soniya (`at`)
- `voiceDelay` — ovoz sahna boshidan qancha keyin boshlanadi
- `seconds` — sahna uzunligi (jami 15 s boʻlishi kerak)
- `gradient` — fonning 3 ta rangi
- `CTA_BUTTON` — tugma matni

Animatsiyalar: `src/SceneView.tsx` (sarlavhalar), `src/Subtitle.tsx`, `src/GradientBackground.tsx`.

## Ovoz
`public/voice/01.mp3`, `02.mp3`, `03.mp3` — ElevenLabs, **Sardor** ovozi (`eleven_v4`).
Oʻz ovozingizni qoʻymoqchi boʻlsangiz, xuddi shu nomlar bilan almashtiring va `subtitle[].at` vaqtlarini yangilang.

## MP4 export (FFmpeg bilan)

### 1-usul: bitta buyruq (tavsiya etiladi)
```bash
npm run export          # yoki: bash scripts/export.sh MotivationReel
```
Bu skript:
1. Remotion bilan 450 ta PNG kadr chiqaradi → `out/frames/frame-000.png … frame-449.png`
2. Ovozni alohida chiqaradi → `out/audio.wav`
3. FFmpeg bilan yigʻadi → **`out/MotivationReel.mp4`**

Tezroq variant (Remotion MP4 ni FFmpeg bilan qayta kodlash): `bash scripts/export.sh MotivationReel --fast`

### 2-usul: qoʻlda (Windows PowerShell / CMD da ham ishlaydi)
```bash
npx remotion render MotivationReel out/frames --sequence --image-format=png --image-sequence-pattern="frame-[frame].[ext]"
npx remotion render MotivationReel out/audio.wav --codec=wav

ffmpeg -y -framerate 30 -i out/frames/frame-%03d.png -i out/audio.wav ^
  -c:v libx264 -profile:v high -level 4.1 -preset slow -crf 18 -pix_fmt yuv420p -g 60 ^
  -c:a aac -b:a 192k -ar 48000 -ac 2 -af "loudnorm=I=-14:TP=-1.5:LRA=11" ^
  -shortest -movflags +faststart out/MotivationReel.mp4
```
(macOS/Linux da `^` oʻrniga `\` ishlating.)

### FFmpeg parametrlari nima qiladi
| Parametr | Maʼnosi |
|----------|---------|
| `-framerate 30` | kadrlar 30 fps da oʻqiladi |
| `-c:v libx264 -profile:v high -level 4.1` | Instagram/TikTok qabul qiladigan H.264 |
| `-crf 18 -preset slow` | yuqori sifat (kichikroq fayl uchun `-crf 21`) |
| `-pix_fmt yuv420p` | barcha telefonlarda ochiladi (aks holda baʼzi pleyerlar qora ekran koʻrsatadi) |
| `-g 60` | har 2 soniyada kalit kadr |
| `-c:a aac -b:a 192k -ar 48000` | Reels uchun standart ovoz |
| `loudnorm=I=-14` | ovoz balandligini ijtimoiy tarmoqlar standartiga (−14 LUFS) keltiradi |
| `-movflags +faststart` | video yuklanayotganda darhol oʻynay boshlaydi |

### Tekshirish
```bash
ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate,pix_fmt:format=duration -of compact out/MotivationReel.mp4
```
Kutilgan natija: `h264 1080x1920 30/1 yuv420p`, `aac`, `duration=15.000000`.

## Muammolar
- **Chrome yuklab olinmayapti** (internet cheklangan): oʻzingizdagi Chrome/Chromium yoʻlini bering:
  `REMOTION_BROWSER=/path/to/chrome bash scripts/export.sh StickmanLesson`
- **Shrift boshqacha koʻrinadi**: kompyuterga [Inter](https://rsms.me/inter/) shriftini oʻrnating yoki `fontFamily` ni oʻzgartiring.

---

## StickmanLesson — 30 s hayot-darsi

Minimal qora chiziqli stickman, oq fon. Yagona rang — olov/nur (sariq-toʻq sariq).

| Vaqt | Hikoya | Nima koʻrinadi |
|------|--------|----------------|
| 0–5 s | Ogʻir toshni koʻtarmoqchi | Toshga yuradi, choʻkib ushlaydi, zoʻriqib titraydi — tosh tushib ketadi (zarb ovozi) |
| 5–12 s | Toʻxtaydi, ikkilanadi | Orqaga chekinadi, boshi egiladi, „?" belgisi; qoʻlini choʻzib-tortib oladi; kamera sekin yaqinlashadi |
| 12–20 s | Birinchi qadam | Qaddini rostlaydi, **birinchi qadam** (yerda toʻlqin), toshni boshi uzra koʻtaradi |
| 20–26 s | Olov/nur | Tosh yoriladi, ikkiga boʻlinadi, ichidan nur va olov uchqunlari otilib chiqadi |
| 26–30 s | Final + CTA | „Bir qadam — yangi dunyo" + „Birinchi qadamni BUGUN qoʻying →" + „Oʻzingiz va atrofingizdagilar uchun" |

**Audio** (`public/stickman/`, ElevenLabs):
- `music.mp3` — 30 s motivatsion kinematik musiqa (vokalsiz): jim piano → yurak urishi kabi ritm → baraban va torli cholgʻular kulminatsiyasi → kuchli yakun
- `thud.mp3` — tosh tushish zarbi, `burst.mp3` — yorilish va nur portlashi

**Export:**
```bash
npm run export:stickman      # yoki: bash scripts/export.sh StickmanLesson
```
Natija: **`out/StickmanLesson.mp4`** (1080×1920, 30 fps, 30.0 s, H.264 + AAC, yuv420p).

**Tahrirlash:**
- `src/stickman/episodes.ts` — har bir qismning subtitrlari (`loops` — soat chiqillashi kabi aylanib chalinadigan tovushlar), ovozi, final matni, CTA va SFX
- `src/stickman/story.ts` — stickman harakati (kalit kadrlar). Har bir qator `[kadr, { oʻzgarishlar }]` — faqat oʻzgargan qismni yozasiz, qolgani oldingi kadrdan olinadi
- `src/stickman/rig.ts` — skelet va IK (tizza/tirsak avtomatik bukiladi, oyoqlar yerda qoladi)
- `src/stickman/Rock.tsx`, `Light.tsx`, `Figure.tsx` — tosh, nur/olov, stickman chizmasi
- `src/stickman/config.ts` — ranglar va oʻlchamlar

---

## Islomiy stickman seriyasi

Har bir qism — bitta `Episode` (`src/stickman/episodes.ts`). Stickman animatsiyasi umumiy, lekin
5 ta faza (koʻtarish → ikkilanish → qadam → nur → final) **ovoz uzunligiga qarab avtomatik choʻziladi**,
shuning uchun video 30 soniyadan 1 daqiqagacha boʻlishi mumkin.

### 1-qism — `Islom01` (39.5 s): „Qiyinchilik bilan birga osonlik bor"
| Vaqt | Ovoz (Farrukh) |
|------|----------------|
| 0–8.6 s | Har birimizning yelkamizda ogʻir tosh bor. Qarz, kasallik… yoki yurakdagi gʻam. |
| 8.6–15.2 s | Baʼzan toʻxtab qolamiz. Ikkilanamiz. «Men buni koʻtara olmayman», deymiz. |
| 15.2–23 s | Lekin Alloh hech bir jonga toqatidan ortiq yuk yuklamaydi *(Baqara, 286)*. Demak, bu yukni siz koʻtara olasiz. |
| 23–29.4 s | Va Alloh vaʼda qilgan: albatta, qiyinchilik bilan birga osonlik bor. |
| 29.4–39.5 s | **Final:** Sharh surasi 5–6-oyatlar (arabcha + maʼnosi). „Bismilloh deb, bugun birinchi qadamni qoʻying. Bu videoni yuki ogʻir bir yaqiningizga yuboring." |

- **Musiqa yoʻq** — faqat yengil shamol ambienti (`public/islom/wind.mp3`) va SFX.
- **SFX** (`public/sfx/`): qadamlar, toshning gʻijirlashi, tosh tushishi, ikkilanishda yurak urishi,
  birinchi qadamda chuqur zarb, yorilish/nur, oyat chiqqanda jaranglash, CTA tugmasida „pop".
- **Effektlar** (`src/stickman/Effects.tsx`, `fx: true` bilan yoqiladi): chang zarralari, ekran silkinishi,
  nafas olish, ikkilanish buluti, yurak urishiga mos qorongʻilashuv (SFX bilan sinxron), birinchi qadam
  „portlashi" va oltin iz, zarb toʻlqini, yer oltin rangga kirishi, nihollar unib chiqishi,
  oyat qatorlari oʻngdan chapga yozilib chiqishi.
- Oyatlar sunʼiy ovozda **tilovat qilinmaydi**: ekranda arabcha matn, ovozda faqat maʼnosi.
- Arabcha shrift: **Amiri** (`public/fonts`, SIL Open Font License).

```bash
npm run export:islom01     # -> out/Islom01.mp4
```

### 2-qism — `Islom02` (45.5 s): „Doimiy amal"
Hikoya — **„Tomchi toshni teshadi"** (`src/stickman/stories/drop.tsx`):
| Vaqt | Nima boʻladi | Ovoz |
|------|--------------|------|
| 0–8.6 s | Katta bolgʻa bilan toshga bor kuchi bilan **bir marta** uradi — hech narsa | Koʻpchilik hayotini bir kunda oʻzgartirmoqchi boʻladi… |
| 8.6–15.4 s | Bolgʻani tashlab, yerga oʻtirib qoladi; osmondan **bitta tomchi** tushadi | Natija boʻlmasa — taslim boʻladi. Ammo qarang… |
| 15.4–23.6 s | Kosacha olib, har kuni bir tomchi tomizadi; **„1-kun … 40-kun"**, toshda chuqurcha oʻsadi | Tomchi kuchsiz. Lekin u har kuni tushadi… |
| 23.6–34 s | Tosh yoriladi, nur, nihollar | …tomchi toshni teshadi. Paygʻambarimiz (s.a.v.) aytganlar… |
| 34–45.5 s | Hadis (arabcha + maʼnosi), „2 rakat namoz / 1 sahifa Qurʼon / 1 zikr" yorliqlari, CTA | Bugun bitta kichik amal tanlang… |

Hadis: «أَحَبُّ الْأَعْمَالِ إِلَى اللَّهِ أَدْوَمُهَا وَإِنْ قَلَّ» — Imom Buxoriy va Imom Muslim rivoyati.

```bash
npm run export:islom02     # -> out/Islom02.mp4
```

### 3-qism — `Islom03` (48.5 s): „Islom va zamon"
Hikoya — **„Qum soati"** (`src/stickman/stories/time.tsx`):
| Vaqt | Nima boʻladi | Ovoz |
|------|--------------|------|
| 0–7 s | Telefonga tikilgan, bildirishnomalar otiladi; yonida qum soati, soat chiqillaydi | Bizning zamonda eng qimmat neʼmat — vaqt… |
| 7–15.2 s | „Ekran vaqti: … 6 soat 45 daq" (qizaradi), stickman bukchayib boradi | Bir video… yana bittasi… Qum esa toʻxtamaydi. |
| 15.2–26.2 s | **„Asr vaqti kirdi"** bildirishnomasi, „!", telefonni qoʻyib, qum soatiga boradi | Paygʻambarimiz (s.a.v.): «Ikki neʼmat… sogʻliq va boʻsh vaqt» |
| 26.2–38.8 s | Qum soatini agʻdaradi → nur; **1. Iymon 2. Solih amal 3. Haqni tavsiya 4. Sabrni tavsiya** | Alloh Asr surasida zamonga qasam ichadi… |
| 38.8–48.5 s | Asr surasi (arabcha + maʼnosi), CTA | Bugun ekran vaqtingizga qarang… |

Manbalar: Asr surasi (103:1–3); hadis «نِعْمَتَانِ مَغْبُونٌ فِيهِمَا كَثِيرٌ مِنَ النَّاسِ: الصِّحَّةُ وَالْفَرَاغُ» — Imom Buxoriy rivoyati.

```bash
npm run export:islom03     # -> out/Islom03.mp4
```

### Hikoyalar (stories)
Har bir qism `story` maydonida hikoyani tanlaydi (`src/stickman/storyDef.ts`):
- `ROCK_STORY` (`story.ts`) — ogʻir tosh: urinish → ikkilanish → birinchi qadam → nur
- `DROP_STORY` (`stories/drop.tsx`) — tomchi: bir zarba → taslim → har kuni bir tomchi → nur
- `TIME_STORY` (`stories/time.tsx`) — qum soati: telefon → ekran vaqti → „Asr vaqti" → qum soatini agʻdarish → nur

Hikoya — kalit kadrlar + voqealar (zarba, chang, yoriq, nur) + qoʻshimcha chizmalar (`Back`, `Front`, `Overlay`).
Yangi hikoya uchun `stories/` ga fayl qoʻshing.

### Yangi qism qoʻshish
1. ElevenLabs'da 5 ta ovoz yarating (har bir faza uchun bittadan) → `public/islom/ep04/v1.mp3 … v5.mp3`
2. `episodes.ts` da `ISLOM_04` yozing (`story` — qaysi hikoya): `phases` (ovoz uzunligiga qarab), `voices`, `subtitles`, `final`
3. Shu fayl oxiridagi `EPISODES` roʻyxatiga `Islom04: ISLOM_04` qoʻshing
4. `bash scripts/export.sh Islom04`

⚠️ Oyat va hadis matnlari hamda ularning tarjimasini joylashdan oldin ishonchli manba yoki ustoz bilan tekshirib oling.
