# AI Cinema Studio

Pixar uslubidagi 9:16 reel (taxminan 45 soniya) ishlab chiqarish liniyasi.
`skills/pixar-cinematic-prompts` skilli bilan birga ishlaydi.

```
script.json -> storyboard (promptlar) -> rasm / AI video -> ElevenLabs ovoz -> FFmpeg montaj -> FINAL_REEL.mp4
```

## Talablar
- Python 3.9+ (qo'shimcha kutubxona kerak emas)
- FFmpeg (Windows: `winget install Gyan.FFmpeg`)
- ElevenLabs API kaliti (faqat `voice` bosqichi uchun)

## Ishlash tartibi
```
cd studio
python studio.py new reel1            # loyiha papkasi
# projects/reel1/script.json ni tahrirlang (sahnalar, ovoz matni, personaj)
python studio.py storyboard reel1     # projects/reel1/prompts.md
```
1. `prompts.md` dagi rasm promptlaridan rasmlar yarating -> `images/01.png`, `02.png`, ...
2. Ixtiyoriy: rasmlarni AI videoga aylantiring -> `clips/01.mp4`, ... (klip rasmdan ustun turadi).
3. Ovoz:
```
copy .env.example .env                # ELEVENLABS_API_KEY ni yozing
python studio.py voice reel1          # voice/01.mp3 ...
```
4. Montaj:
```
python studio.py status reel1         # nima yetishmayotganini ko'rish
python studio.py assemble reel1       # output/FINAL_REEL.mp4
```

## Qanday ishlaydi
- Har bir sahna davomiyligi uning ovozi uzunligiga (+0.35 s) teng, shuning uchun ovoz va rasm doim mos tushadi. Ovoz bo'lmasa, `script.json` dagi `duration` ishlatiladi.
- Rasmlarga sekin zoom (kirish/chiqish navbatma-navbat) qo'shiladi.
- Subtitrlar `voiceover` matnidan 3 so'zlik bo'laklarda avtomatik yasaladi (`--no-subs` bilan o'chadi).
- `music/` ichidagi birinchi `.mp3` past ovozda qo'shiladi (`--music fayl.mp3`, `--music-volume 0.15`).
- Natija: 1080x1920, 30 fps, H.264 + AAC.

## Eslatma
- `voice.model` standart `eleven_v3` (ko'p tillarni qo'llaydi). O'zbekcha talaffuzni avval bitta jumlada sinab ko'ring; kerak bo'lsa `script.json` da `voice_id` yoki modelni almashtiring.
- CapCut bilan qo'lda sayqal berishni xohlasangiz, `output/_work` ni saqlash uchun `assemble --keep` ishlating.
