---
name: lemo-opuscar
description: "Create a finished animated video (animatsiya video) end to end: idea -> script -> character bible -> shot list -> keyframe images -> image-to-video clips -> voiceover/SFX -> assembled vertical 9:16 MP4. Use when the user asks to make, plan or produce an animated video, cartoon, multfilm, animatsiya, animated reel/short/TikTok, 3D or 2D animated story, or an animated explainer, in Uzbek or any language. Not for a single prompt only (use pixar-cinematic-prompts) or for editing live-action footage."
type: workflow
lifecycle: active
---

# Lemo Opuscar — Animated Video Studio

Turn a one-line idea into a finished animated video. Default output: vertical 9:16, 1080x1920, 30–60 s, consistent characters, voiceover with word-synced subtitles, light music.

Talk to the user in their language (usually Uzbek). Write image/video prompts in English: generation models follow English best. Keep voiceover in the user's language.

## 0. Brief (one round of questions at most)

Extract or default:

| Field | Default |
|---|---|
| Topic / story | required — ask if missing |
| Audience | general family audience |
| Length | 45 s (6–8 scenes) |
| Style | Pixar-style 3D (see `references/styles.md` for 2D, clay, storybook, anime-inspired, paper-cut) |
| Language | Uzbek (Latin) |
| Sound | narrator voiceover + soft music; "silent" = music + SFX only |
| Format | 9:16 vertical |
| Ending | CTA line (subscribe / follow / product) only if asked |

If only the topic is given, state the defaults in one line and proceed. Never recreate an existing film's characters, names or look: design original characters.

## 1. Script

- Structure: **Hook (0–3 s) → Setup → Turn → Payoff → (CTA)**. Templates in `references/story-templates.md`.
- Word budget: ~2.2 words/s for Uzbek, ~2.5 for English. A 5 s scene ≈ 10–12 words.
- One idea per scene. Hook must be a question, surprise or strong image.
- Show, don't narrate what is already visible.

Show the script as a table (Scene · Role · Voiceover · Visual) and get a quick OK before spending generation credits.

## 2. Character bible (the consistency anchor)

For each character write one locked description and reuse it **verbatim** in every prompt:

```
LEMO: 7-year-old Uzbek boy, round face, big warm brown eyes, short black hair with a cowlick,
light-olive skin, mustard-yellow hoodie with a small star patch, navy shorts, red sneakers.
```

- Fix: age, face shape, eyes, hair, skin, outfit colours + materials, one signature prop.
- Generate a **character reference sheet** first (front, 3/4, side, neutral expression, plain background). Use it as the reference image for every keyframe.
- Same for key locations (one "set" description reused).

## 3. Shot list

Per scene: duration (5 s or 10 s — match video model clip lengths), shot size, camera move, action, lighting, SFX. Rules:

- Alternate shot sizes (wide → medium → close) to keep rhythm.
- One camera move per shot, slow (push-in, dolly, orbit, crane, static). See `references/motion.md`.
- Keep light direction and colour temperature continuous within a sequence.
- Characters must not speak on camera unless lip-sync is planned: "mouth closed / natural non-speaking".

## 4. Prompts

**Keyframe (image) prompt** = `[shot size + subject action] , [CHARACTER BIBLE verbatim] , [SET] , [lighting] , [STYLE PRESET] , vertical 9:16, [consistency lock]`

**Video (image-to-video) prompt** = `[camera move], [one main action, subtle secondary motion], [ambient motion: hair, cloth, particles], keep face and proportions identical to the source image, no new characters, smooth natural motion, vertical 9:16`

**Negative**: `extra fingers, distorted hands, face drift, inconsistent outfit, text, watermark, logo, flicker, morphing, talking mouth, harsh lighting, scary or graphic imagery`

Full prompt patterns and examples: `references/motion.md`, `references/styles.md`.

## 5. Generate

**Never use ElevenLabs** (no ElevenLabs connector tools, no `studio.py voice`) — the user has ruled it out.

Default: deliver a **prompt pack** (`prompts.md`: character-sheet prompt, keyframe prompts, image-to-video prompts, negative prompt, shot list with camera moves) for the user to run in their own image/video tool, then assemble what they bring back (`images/NN.png`, `clips/*.mp4`). Use any other generation tool only if the user names it.

1. Character sheet first; every keyframe uses it as reference.
2. Image-to-video: one camera move per clip, strong and explicit (dolly-in to close-up, low-angle orbit, tilt down from window, crane up) — static clips read as "no movement".
3. **Confirm with the user before anything that spends their credits.**

Sound without ElevenLabs: user-supplied audio, or locally synthesized (`studio/tools/lullaby.py` for music; SFX built with ffmpeg/numpy). Voiceover only if the user provides a recording.

Check every keyframe before animating: face, outfit, hands, colours match the bible. Regenerate only the failing shot.

## 6. Assemble

Use the repo's studio pipeline (`studio/studio.py`, needs FFmpeg):

```
cd studio
python studio.py new <name>           # writes projects/<name>/script.json
# fill script.json: title, character (bible), style_extra, voice, scenes[role, duration, voiceover, visual, motion]
python studio.py storyboard <name>    # prompts.md / prompts.json
# put files: images/01.png..  clips/01.mp4..  voice/01.mp3..  music/*.mp3
python studio.py status <name>
python studio.py assemble <name>      # output/FINAL_REEL.mp4 (1080x1920, subtitles, music ducked)
```

Scene length follows its voiceover (+0.35 s). Clips override images; images get a slow Ken-Burns zoom.

For dynamic edits (many short shots, several angles per clip) use `studio/tools/edit.py <project>` with `edit.json`: each shot picks a clip/image, in-point, duration, speed and a virtual camera `crop: [cx, cy, zoom_start, zoom_end]` for punch-in close-ups; hard cuts by default, `"trans": "fade"` for dissolves; SFX placed at absolute times. 2–3 angles per scene (wide → medium → close) keep a 20 s reel lively.

## 7. QA checklist (before delivering)

- [ ] Hook lands in the first 3 s; first frame is strong as a thumbnail
- [ ] Same face/outfit in every shot; no extra fingers or morphing
- [ ] Voice matches picture; subtitles readable, inside safe zone (not bottom 15 %)
- [ ] No text/watermarks generated inside images
- [ ] Music under voice (~15 %), no clipping
- [ ] Total length within target

## 8. Deliver

1. Final MP4 path (or the flow link).
2. Script + character bible (to reuse for the next episode — series consistency).
3. Post kit: title, 2-line caption, 5–8 hashtags, thumbnail prompt.

## Common adjustments

| Request | Action |
|---|---|
| "Multfilm uslubida" / for kids | `storybook-2d` or `pixar-3d`, brighter palette, slower pacing, simpler words |
| Series / next episode | Reuse character bible + set verbatim; new script only |
| Product inside story | Product appears in Turn, hero close-up in Payoff (see pixar-cinematic-prompts hero template) |
| Faster/viral pacing | 2–3 s shots, more cuts, punchy SFX on each cut |
| Face drift | Shorter clips, stronger reference, less motion, regenerate keyframe |
| Uzbek authenticity | Real Uzbek names, atlas/adras patterns, doppi, tandir, mahalla courtyards, Registan-like tilework (generic, not a specific copyrighted design) |
