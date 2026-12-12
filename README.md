# pixar-cinematic-prompts-skill

Agent skill for generating precise, consistent Pixar/Disney-quality 3D cinematic silent image-to-video prompts.

Focus: character consistency, golden-hour lighting, vertical 9:16, slow camera, Uzbek cultural authenticity, gentle medical/educational scenes, and hero product reveals.

## Structure

```
skills/pixar-cinematic-prompts/
├── SKILL.md
├── CHANGELOG.md
├── evals/
└── references/
```

## lemo-opuscar — animatsiya video skill'i

`plugins/lemo-opuscar/` — g'oyadan tayyor 9:16 animatsion videogacha (ssenariy, personaj, kadrlar, AI video, ovoz, montaj). O'rnatish: [plugins/lemo-opuscar/README.md](plugins/lemo-opuscar/README.md).

## AI Cinema Studio

`studio/` papkasida ssenariydan tayyor 9:16 reelgacha bo'lgan liniya bor (ElevenLabs ovozi + FFmpeg montaj). Qarang: [studio/README.md](studio/README.md).

Compatible with agents that support the Agent Skills / SKILL.md format.

Created 2026-11-17.
