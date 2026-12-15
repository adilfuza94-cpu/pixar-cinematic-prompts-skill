# AI Cinema Studio

Pixar uslubidagi 9:16 reel (taxminan 45 soniya) ishlab chiqarish liniyasi.
`skills/pixar-cinematic-prompts` skilli bilan birga ishlaydi.

```
script.json -> storyboard (promptlar) -> ElevenLabs rasm -> ElevenLabs video (ixtiyoriy) -> ElevenLabs ovoz -> FFmpeg montaj -> FINAL_REEL.mp4
```

## Talablar
- Python 3.9+ (qo'shimcha kutubxona kerak emas)
- FFmpeg (Windows: `winget install Gyan.FFmpeg`)
- ElevenLabs API kaliti (`images`, `clips` va `voice` bosqichlari uchun, bitta kalit)

## Ishlash tartibi
```
cd studio
python studio.py new reel1            # loyiha papkasi
# projects/reel1/script.json ni tahrirlang (sahnalar, ovoz matni, personaj)
python studio.py storyboard reel1     # projects/reel1/prompts.md (ko'rib chiqish uchun)
```
1. Kalit:
```
copy .env.example .env                # ELEVENLABS_API_KEY ni yozing
```
2. Rasmlar (ElevenLabs):
```
python studio.py images reel1         # images/01.png, 02.png, ...
```
3. Ixtiyoriy, AI video (ElevenLabs, rasmdan video):
```
python studio.py clips reel1          # clips/01.mp4, ... (klip rasmdan ustun turadi)
```
4. Ovoz:
```
python studio.py voice reel1          # voice/01.mp3 ...
```
`clips` ni ovozdan keyin ishga tushirsangiz, har bir klip uzunligi ovozga moslab tanlanadi (4, 6 yoki 8 soniya).
5. Montaj:
```
python studio.py status reel1         # nima yetishmayotganini ko'rish
python studio.py assemble reel1       # output/FINAL_REEL.mp4
```

## Personaj bir xil chiqishi
- Eng yaxshi natija: personaj rasmini (masalan, ona va qizning yuzi aniq ko'rinadigan rasm) `projects/reel1/ref/` ga qo'ying. 5 tagacha rasm. Ular har bir sahna uchun namuna bo'ladi.
- `ref/` bo'sh bo'lsa, 1-sahna rasmi keyingi sahnalar uchun namuna bo'ladi. Shuning uchun avval 1-sahnani yarating va yoqsa davom eting:
```
python studio.py images reel1 --only 1
python studio.py images reel1         # qolganlari 1-sahnaga qarab
```
- Promptlarga skilldagi "identical facial features ... no drift" qulfi va negative prompt avtomatik qo'shiladi. Videoda klip aynan shu rasmdan boshlanadi.

## images / clips sozlamalari
- Bitta sahnani qayta yaratish: `python studio.py images reel1 --only 3 --force`
- Rasm modeli: standart `gemini-3-pro-image`, 9:16, 2K. Boshqasi: `--model gpt-image-2` yoki `.env` da `ELEVENLABS_IMAGE_MODEL`.
- Video modeli: standart `veo-3.1-fast-generate-001`, 9:16, 720p, ovozsiz. Sifatliroq: `--model veo-3.1-generate-001 --resolution 1080p`. Yoki `.env` da `ELEVENLABS_VIDEO_MODEL`.
- Video qimmat: `clips` boshlashdan oldin jami soniyani ko'rsatib, tasdiq so'raydi (`--yes` bilan so'ramaydi). Xato bo'lgan generatsiyalar uchun kredit olinmaydi.
- Bor fayllar qayta yaratilmaydi, shuning uchun to'xtab qolsa, buyruqni qayta ishga tushirish kifoya.
- Rasmni o'zingiz boshqa joyda yasasangiz ham bo'ladi: `images/NN.png` deb saqlang, `clips` uni yuklab ishlatadi.

## Qanday ishlaydi
- Har bir sahna davomiyligi uning ovozi uzunligiga (+0.35 s) teng, shuning uchun ovoz va rasm doim mos tushadi. Ovoz bo'lmasa, `script.json` dagi `duration` ishlatiladi.
- Rasmlarga sekin zoom (kirish/chiqish navbatma-navbat) qo'shiladi.
- Subtitrlar `voiceover` matnidan 3 so'zlik bo'laklarda avtomatik yasaladi (`--no-subs` bilan o'chadi).
- `music/` ichidagi birinchi `.mp3` past ovozda qo'shiladi (`--music fayl.mp3`, `--music-volume 0.15`).
- Natija: 1080x1920, 30 fps, H.264 + AAC.

## Eslatma
- `voice.model` standart `eleven_v3` (ko'p tillarni qo'llaydi). O'zbekcha talaffuzni avval bitta jumlada sinab ko'ring; kerak bo'lsa `script.json` da `voice_id` yoki modelni almashtiring.
- CapCut bilan qo'lda sayqal berishni xohlasangiz, `output/_work` ni saqlash uchun `assemble --keep` ishlating.
