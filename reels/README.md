# Uz Reels — Remotion (15 s, 1080×1920, 30 fps)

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
npm run export          # yoki: bash scripts/export.sh
```
Bu skript:
1. Remotion bilan 450 ta PNG kadr chiqaradi → `out/frames/frame-000.png … frame-449.png`
2. Ovozni alohida chiqaradi → `out/audio.wav`
3. FFmpeg bilan yigʻadi → **`out/reel_final.mp4`**

Tezroq variant (Remotion MP4 ni FFmpeg bilan qayta kodlash): `bash scripts/export.sh --fast`

### 2-usul: qoʻlda (Windows PowerShell / CMD da ham ishlaydi)
```bash
npx remotion render MotivationReel out/frames --sequence --image-format=png --image-sequence-pattern="frame-[frame].[ext]"
npx remotion render MotivationReel out/audio.wav --codec=wav

ffmpeg -y -framerate 30 -i out/frames/frame-%03d.png -i out/audio.wav ^
  -c:v libx264 -profile:v high -level 4.1 -preset slow -crf 18 -pix_fmt yuv420p -g 60 ^
  -c:a aac -b:a 192k -ar 48000 -ac 2 -af "loudnorm=I=-14:TP=-1.5:LRA=11" ^
  -shortest -movflags +faststart out/reel_final.mp4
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
ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate,pix_fmt:format=duration -of compact out/reel_final.mp4
```
Kutilgan natija: `h264 1080x1920 30/1 yuv420p`, `aac`, `duration=15.000000`.

## Muammolar
- **Chrome yuklab olinmayapti** (internet cheklangan): oʻzingizdagi Chrome/Chromium yoʻlini bering:
  `REMOTION_BROWSER=/path/to/chrome bash scripts/export.sh`
- **Shrift boshqacha koʻrinadi**: kompyuterga [Inter](https://rsms.me/inter/) shriftini oʻrnating yoki `fontFamily` ni oʻzgartiring.
