#!/usr/bin/env python3
"""AI Cinema Studio - Pixar uslubidagi 9:16 reel ishlab chiqarish liniyasi.

Bosqichlar:
  new         yangi loyiha papkasi yaratadi
  storyboard  script.json dan rasm va video promptlarini chiqaradi (prompts.md)
  voice       ElevenLabs orqali har bir sahna uchun ovoz yaratadi
  assemble    rasm/klip + ovoz + subtitr + musiqa -> FINAL_REEL.mp4 (FFmpeg)
  status      loyihada nima tayyor, nima yetishmayotganini ko'rsatadi

Faqat standart Python (3.9+) va FFmpeg kerak. Windows, macOS, Linux.
"""
import argparse, json, os, shutil, subprocess, sys, urllib.request, urllib.error
from pathlib import Path

ROOT = Path(__file__).resolve().parent
PROJECTS = ROOT / "projects"
W, H, FPS = 1080, 1920, 30
IMG_EXT = (".png", ".jpg", ".jpeg", ".webp")
PAD = 0.35  # har bir sahna ovozidan keyingi pauza (soniya)

STYLE = ("ultra-realistic Pixar/Disney 3D animation style, soft skin shading, detailed fabric, "
         "cinematic depth of field, warm golden-hour lighting with gentle rim light, floating dust motes, "
         "vertical 9:16 composition")
LOCK = "identical facial features and proportions across all shots, same character, no drift"
NEGATIVE = ("talking mouth, distorted hands, extra fingers, inconsistent face, text, watermark, "
            "harsh unmotivated lighting, graphic or distressing imagery")


def die(msg):
    sys.exit(f"Xato: {msg}")


def load_env():
    env = ROOT / ".env"
    if env.exists():
        for line in env.read_text(encoding="utf-8").splitlines():
            line = line.strip()
            if line and not line.startswith("#") and "=" in line:
                k, v = line.split("=", 1)
                os.environ.setdefault(k.strip(), v.strip().strip('"').strip("'"))


def project_dir(name):
    p = PROJECTS / name
    if not p.exists():
        die(f"'{name}' loyihasi topilmadi. Avval: python studio.py new {name}")
    return p


def load_script(p):
    f = p / "script.json"
    if not f.exists():
        die(f"{f} yo'q")
    data = json.loads(f.read_text(encoding="utf-8"))
    if not data.get("scenes"):
        die("script.json da 'scenes' bo'sh")
    return data


def run(cmd, cwd=None):
    r = subprocess.run(cmd, cwd=cwd, capture_output=True, text=True)
    if r.returncode != 0:
        die(f"{cmd[0]} xatosi:\n{r.stderr[-1500:]}")
    return r.stdout


def need_ffmpeg():
    for t in ("ffmpeg", "ffprobe"):
        if not shutil.which(t):
            die(f"{t} topilmadi. Windows: 'winget install Gyan.FFmpeg', keyin terminalni qayta oching.")


def probe(path):
    out = run(["ffprobe", "-v", "error", "-show_entries", "format=duration",
               "-of", "default=nw=1:nk=1", str(path)])
    return float(out.strip())


def find_visual(p, n):
    for ext in (".mp4", ".mov"):
        c = p / "clips" / f"{n:02d}{ext}"
        if c.exists():
            return "clip", c
    for ext in IMG_EXT:
        i = p / "images" / f"{n:02d}{ext}"
        if i.exists():
            return "image", i
    return None, None


# ---------------------------------------------------------------- new
def cmd_new(a):
    p = PROJECTS / a.name
    if p.exists():
        die(f"{p} allaqachon bor")
    for d in ("images", "clips", "voice", "music", "output"):
        (p / d).mkdir(parents=True)
    shutil.copy(ROOT / "templates" / "script.json", p / "script.json")
    print(f"Yaratildi: {p}\nKeyingi qadam: {p / 'script.json'} ni tahrirlang, so'ng: python studio.py storyboard {a.name}")


# ---------------------------------------------------------------- storyboard
def cmd_storyboard(a):
    p = project_dir(a.name)
    s = load_script(p)
    char = s.get("character", "").strip()
    extra = s.get("style_extra", "").strip()
    items, md = [], [f"# {s.get('title', a.name)} - storyboard\n",
                     "Har bir rasmni `images/NN.png` (01, 02, ...) nomi bilan saqlang. "
                     "AI video qilsangiz, klipni `clips/NN.mp4` deb saqlang - u rasmdan ustun turadi.\n"]
    for i, sc in enumerate(s["scenes"], 1):
        img = ", ".join(x for x in [sc["visual"], char, extra, STYLE, LOCK] if x)
        vid = (f"Image-to-video, silent, no talking. {sc.get('motion', 'slow gentle push-in')}. "
               f"Natural subtle motion only, keep face and proportions identical to the source image, "
               f"soft golden light, dust motes drifting, vertical 9:16.")
        items.append({"scene": i, "image_prompt": img, "video_prompt": vid, "negative": NEGATIVE})
        md += [f"## Sahna {i:02d} - {sc.get('role', '')}".rstrip(" -"),
               f"**Ovoz:** {sc.get('voiceover', '')}\n", f"**Rasm prompt:**\n```\n{img}\n```",
               f"**Video prompt:**\n```\n{vid}\n```", f"**Negative:**\n```\n{NEGATIVE}\n```\n"]
    (p / "prompts.md").write_text("\n".join(md), encoding="utf-8")
    (p / "prompts.json").write_text(json.dumps(items, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"{len(items)} ta sahna uchun promptlar: {p / 'prompts.md'}")


# ---------------------------------------------------------------- voice
def tts(text, voice_id, model, key, settings):
    req = urllib.request.Request(
        f"https://api.elevenlabs.io/v1/text-to-speech/{voice_id}?output_format=mp3_44100_128",
        data=json.dumps({"text": text, "model_id": model, "voice_settings": settings}).encode(),
        headers={"xi-api-key": key, "Content-Type": "application/json", "Accept": "audio/mpeg"})
    try:
        with urllib.request.urlopen(req, timeout=120) as r:
            return r.read()
    except urllib.error.HTTPError as e:
        die(f"ElevenLabs {e.code}: {e.read().decode(errors='replace')[:400]}")


def cmd_voice(a):
    load_env()
    key = os.environ.get("ELEVENLABS_API_KEY")
    if not key:
        die("ELEVENLABS_API_KEY yo'q. studio/.env.example ni .env ga nusxalab kalitni yozing.")
    p = project_dir(a.name)
    s = load_script(p)
    v = s.get("voice", {})
    vid = a.voice_id or v.get("voice_id") or os.environ.get("ELEVENLABS_VOICE_ID")
    if not vid:
        die("voice_id kerak: script.json -> voice.voice_id yoki --voice-id")
    model = a.model or v.get("model") or os.environ.get("ELEVENLABS_MODEL", "eleven_v3")
    settings = v.get("settings", {"stability": 0.5, "similarity_boost": 0.8})
    (p / "voice").mkdir(exist_ok=True)
    for i, sc in enumerate(s["scenes"], 1):
        text = sc.get("voiceover", "").strip()
        out = p / "voice" / f"{i:02d}.mp3"
        if not text:
            continue
        if out.exists() and not a.force:
            print(f"  {out.name} bor, o'tkazib yuborildi (--force bilan qayta yaratiladi)")
            continue
        out.write_bytes(tts(text, vid, model, key, settings))
        print(f"  {out.name} tayyor")


# ---------------------------------------------------------------- assemble
def srt_time(t):
    ms = int(round(t * 1000))
    return f"{ms // 3600000:02d}:{ms // 60000 % 60:02d}:{ms // 1000 % 60:02d},{ms % 1000:03d}"


def make_srt(cues):
    return "\n".join(f"{i}\n{srt_time(s)} --> {srt_time(e)}\n{t}\n" for i, (s, e, t) in enumerate(cues, 1))


def chunk_cues(text, start, dur, per=3):
    words = text.split()
    if not words:
        return []
    chunks = [" ".join(words[i:i + per]) for i in range(0, len(words), per)]
    total = sum(len(c) for c in chunks)
    t, out = start, []
    for c in chunks:
        d = dur * len(c) / total
        out.append((t, t + d, c))
        t += d
    return out


def build_segment(kind, src, voice, dur, idx, out):
    frames = max(1, round(dur * FPS))
    if kind == "image":
        if idx % 2:
            z = f"1.12-0.12*on/{frames}"
        else:
            z = f"1+0.12*on/{frames}"
        vf = (f"scale={W * 3 // 2}:{H * 3 // 2}:force_original_aspect_ratio=increase,"
              f"crop={W * 3 // 2}:{H * 3 // 2},"
              f"zoompan=z='{z}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d={frames}:s={W}x{H}:fps={FPS},format=yuv420p")
        vin = ["-i", str(src)]
    else:
        vf = f"scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H},fps={FPS},format=yuv420p"
        vin = ["-stream_loop", "-1", "-i", str(src)]
    ain = ["-i", str(voice)] if voice else ["-f", "lavfi", "-i", "anullsrc=r=44100:cl=stereo"]
    cmd = ["ffmpeg", "-y", "-loglevel", "error", *vin, *ain,
           "-filter_complex", f"[0:v]{vf}[v];[1:a]aresample=44100,apad,atrim=0:{dur:.3f}[a]",
           "-map", "[v]", "-map", "[a]", "-t", f"{dur:.3f}",
           "-c:v", "libx264", "-preset", "veryfast", "-crf", "18", "-r", str(FPS),
           "-c:a", "aac", "-ar", "44100", "-ac", "2", str(out)]
    run(cmd)


SUB_STYLE = ("FontName=Arial,FontSize=14,Bold=1,PrimaryColour=&H00FFFFFF,OutlineColour=&H00000000,"
             "BorderStyle=1,Outline=3,Shadow=0,Alignment=2,MarginV=45")


def cmd_assemble(a):
    need_ffmpeg()
    p = project_dir(a.name)
    s = load_script(p)
    work = p / "output" / "_work"
    shutil.rmtree(work, ignore_errors=True)
    work.mkdir(parents=True)
    segs, cues, t = [], [], 0.0
    for i, sc in enumerate(s["scenes"], 1):
        kind, src = find_visual(p, i)
        if not kind:
            die(f"sahna {i:02d} uchun rasm yoki klip yo'q (images/{i:02d}.png yoki clips/{i:02d}.mp4)")
        vf = p / "voice" / f"{i:02d}.mp3"
        voice = vf if vf.exists() else None
        if voice:
            vdur = probe(voice)
            dur = vdur + PAD
        else:
            vdur, dur = 0.0, float(sc.get("duration", 5))
        seg = work / f"seg{i:02d}.mp4"
        print(f"Sahna {i:02d}: {kind}, {dur:.1f}s" + (", ovoz bor" if voice else ", ovozsiz"))
        build_segment(kind, src, voice, dur, i, seg)
        segs.append(seg)
        if a.subs and sc.get("voiceover"):
            cues += chunk_cues(sc["voiceover"], t, vdur if voice else dur - PAD)
        t += dur
    (work / "list.txt").write_text("".join(f"file '{x.name}'\n" for x in segs), encoding="utf-8")
    run(["ffmpeg", "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", "list.txt",
         "-c", "copy", "joined.mp4"], cwd=work)

    music = Path(a.music) if a.music else next(iter(sorted((p / "music").glob("*.mp3"))), None)
    final = p / "output" / "FINAL_REEL.mp4"
    cmd = ["ffmpeg", "-y", "-loglevel", "error", "-i", "joined.mp4"]
    vchain = "[0:v]null[v]"
    if cues:
        (work / "subs.srt").write_text(make_srt(cues), encoding="utf-8")
        vchain = f"[0:v]subtitles=subs.srt:force_style='{SUB_STYLE}'[v]"
    if music:
        cmd += ["-stream_loop", "-1", "-i", str(Path(music).resolve())]
        achain = (f"[1:a]volume={a.music_volume}[m];[0:a][m]amix=inputs=2:duration=first:"
                  f"dropout_transition=0,volume=2[a]")
    else:
        achain = "[0:a]anull[a]"
    cmd += ["-filter_complex", f"{vchain};{achain}", "-map", "[v]", "-map", "[a]",
            "-c:v", "libx264", "-preset", "medium", "-crf", "18", "-pix_fmt", "yuv420p",
            "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", "-shortest",
            str(final.resolve())]
    run(cmd, cwd=work)
    if not a.keep:
        shutil.rmtree(work, ignore_errors=True)
    print(f"\nTayyor: {final}  ({probe(final):.1f} soniya, {W}x{H})")


# ---------------------------------------------------------------- status
def cmd_status(a):
    p = project_dir(a.name)
    s = load_script(p)
    print(f"{s.get('title', a.name)}: {len(s['scenes'])} sahna")
    for i, sc in enumerate(s["scenes"], 1):
        kind, src = find_visual(p, i)
        has_v = (p / "voice" / f"{i:02d}.mp3").exists()
        print(f"  {i:02d}  vizual: {src.name if src else 'YO`Q':<10} ovoz: {'bor' if has_v else 'yo`q'}")


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest="cmd", required=True)
    for n, f, h in (("new", cmd_new, "yangi loyiha"), ("storyboard", cmd_storyboard, "promptlar"),
                    ("voice", cmd_voice, "ElevenLabs ovoz"), ("assemble", cmd_assemble, "montaj"),
                    ("status", cmd_status, "holat")):
        sp = sub.add_parser(n, help=h)
        sp.add_argument("name")
        sp.set_defaults(fn=f)
        if n == "voice":
            sp.add_argument("--voice-id")
            sp.add_argument("--model")
            sp.add_argument("--force", action="store_true")
        if n == "assemble":
            sp.add_argument("--music", help="musiqa fayli (standart: music/ ichidagi birinchi mp3)")
            sp.add_argument("--music-volume", type=float, default=0.15)
            sp.add_argument("--no-subs", dest="subs", action="store_false")
            sp.add_argument("--keep", action="store_true", help="vaqtinchalik fayllarni saqlash")
    a = ap.parse_args()
    a.fn(a)


if __name__ == "__main__":
    main()
