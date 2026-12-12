# lemo-opuscar

Animatsiya video yaratish skill'i: g'oyadan tayyor vertikal (9:16) animatsion videogacha.

```
g'oya -> ssenariy -> personaj "bibliyasi" -> kadrlar ro'yxati -> rasmlar -> AI video -> ovoz -> montaj -> MP4
```

- `skills/lemo-opuscar/SKILL.md` — asosiy ish tartibi
- `references/styles.md` — uslublar (3D, 2D ertak, plastilin, qog'oz, flat, akvarel)
- `references/motion.md` — kamera harakatlari va image-to-video qoidalari
- `references/story-templates.md` — ssenariy shablonlari (o'zbekcha misollar)

Montaj uchun repodagi `studio/studio.py` ishlatiladi.

## O'rnatish (Claude Code)
```
/plugin marketplace add adilfuza94-cpu/pixar-cinematic-prompts-skill
/plugin install lemo-opuscar@pixar-cinematic-prompts
```
Keyin: `/lemo-opuscar:lemo-opuscar <g'oya>`
