#!/usr/bin/env python3
"""AI Cinema Studio - Pixar uslubidagi 9:16 reel ishlab chiqarish liniyasi.

Bosqichlar:
  new         yangi loyiha papkasi yaratadi
  storyboard  script.json dan rasm va video promptlarini chiqaradi (prompts.md)
  images      ElevenLabs orqali sahna rasmlarini yaratadi (images/NN.png)
  clips       ElevenLabs orqali rasmlardan AI video yaratadi (clips/NN.mp4)
  voice       ElevenLabs orqali har bir sahna uchun ovoz yaratadi
  assemble    rasm/klip + ovoz + subtitr + musiqa -> FINAL_REEL.mp4 (FFmpeg)
  status      loyihada nima tayyor, nima yetishmayotganini ko'rsatadi

Faqat standart Python (3.9+) va FFmpeg kerak. Windows, macOS, Linux.
"""
import argparse, json, mimetypes, os, shutil, subprocess, sys, time, urllib.request, urllib.error, uuid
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
    for d in ("ref", "images", "clips", "voice", "music", "output"):
        (p / d).mkdir(parents=True)
    shutil.copy(ROOT / "templates" / "script.json", p / "script.json")
    print(f"Yaratildi: {p}\nPersonaj rasmi bo'lsa, {p / 'ref'} ichiga qo'ying (ixtiyoriy).\nKeyingi qadam: {p / 'script.json'} ni tahrirlang, so'ng: python studio.py storyboard {a.name}")


# ---------------------------------------------------------------- storyboard
def cmd_storyboard(a):
    p = project_dir(a.name)
    s = load_script(p)
    char = s.get("character", "").strip()
    extra = s.get("style_extra", "").strip()
    items, md = [], [f"# {s.get('title', a.name)} - storyboard\n",
                     "Rasmlar: `python studio.py images <loyiha>` (yoki qo'lda `images/NN.png`). "
                     "AI video: `python studio.py clips <loyiha>` (yoki qo'lda `clips/NN.mp4`) - klip rasmdan ustun turadi.\n"]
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


# ---------------------------------------------------------------- images / clips (ElevenLabs)
API = "https://api.elevenlabs.io"
IMAGE_MODEL = "gemini-3-pro-image"          # ref rasmlar bilan personajni yaxshi saqlaydi
VIDEO_MODEL = "veo-3.1-fast-generate-001"   # image-to-video, 9:16
VEO_DURS = (4, 6, 8)
GEN_FILE = "_generations.json"              # sahna -> ElevenLabs generation_id


def api_key():
    load_env()
    key = os.environ.get("ELEVENLABS_API_KEY")
    if not key:
        die("ELEVENLABS_API_KEY yo'q. studio/.env.example ni .env ga nusxalab kalitni yozing.")
    return key


def api(method, path, key, body=None, retries=5):
    data = json.dumps(body).encode() if body is not None else None
    for attempt in range(retries):
        req = urllib.request.Request(f"{API}{path}", data=data, method=method,
                                     headers={"xi-api-key": key, "Content-Type": "application/json"})
        try:
            with urllib.request.urlopen(req, timeout=120) as r:
                return json.loads(r.read())
        except urllib.error.HTTPError as e:
            if e.code == 429 and attempt < retries - 1:
                time.sleep(2 ** attempt * 3)
                continue
            die(f"ElevenLabs {e.code}: {e.read().decode(errors='replace')[:600]}")
        except urllib.error.URLError as e:
            if attempt < retries - 1:
                time.sleep(3)
                continue
            die(f"ElevenLabs bilan aloqa yo'q: {e}")


def upload_asset(path, key):
    """Mahalliy rasmni ElevenLabs assets ga yuklaydi, asset_id qaytaradi."""
    boundary = uuid.uuid4().hex
    mime = mimetypes.guess_type(path.name)[0] or "image/png"
    body = b"".join([
        f"--{boundary}\r\nContent-Disposition: form-data; name=\"name\"\r\n\r\n{path.name}\r\n".encode(),
        f"--{boundary}\r\nContent-Disposition: form-data; name=\"asset\"; filename=\"{path.name}\"\r\n"
        f"Content-Type: {mime}\r\n\r\n".encode(), path.read_bytes(), f"\r\n--{boundary}--\r\n".encode()])
    req = urllib.request.Request(f"{API}/v1/assets", data=body, method="POST",
                                 headers={"xi-api-key": key, "Content-Type": f"multipart/form-data; boundary={boundary}"})
    try:
        with urllib.request.urlopen(req, timeout=300) as r:
            return json.loads(r.read())["asset_id"]
    except urllib.error.HTTPError as e:
        die(f"Asset yuklash {e.code}: {e.read().decode(errors='replace')[:400]}")


def wait_generation(kind, gen_id, key, every, limit):
    t0 = time.time()
    while True:
        r = api("GET", f"/v1/flows/{kind}/{gen_id}", key)
        st = r.get("status")
        if st == "completed":
            return r
        if st == "failed":
            return r
        if time.time() - t0 > limit:
            die(f"{gen_id} {limit // 60} daqiqada tugamadi. Keyinroq qayta ishga tushiring.")
        time.sleep(every)


def download(url, out):
    # imzolangan URL: API kalitini yubormaymiz
    with urllib.request.urlopen(url, timeout=300) as r:
        out.write_bytes(r.read())


def load_prompts(p, name):
    f = p / "prompts.json"
    if not f.exists() or f.stat().st_mtime < (p / "script.json").stat().st_mtime:
        print("prompts.json yangilanmoqda (storyboard)...")
        cmd_storyboard(argparse.Namespace(name=name))
    return json.loads(f.read_text(encoding="utf-8"))


def pick_scenes(items, only):
    if not only:
        return items
    want = {int(x) for x in only.replace(" ", "").split(",") if x}
    return [it for it in items if it["scene"] in want]


def load_gens(folder):
    f = folder / GEN_FILE
    return json.loads(f.read_text(encoding="utf-8")) if f.exists() else {}


def save_gens(folder, gens):
    (folder / GEN_FILE).write_text(json.dumps(gens, indent=2), encoding="utf-8")


def character_refs(p, key, gens):
    """ref/ papkasidagi personaj rasmlari (bir marta yuklanadi, asset_id saqlanadi)."""
    refs = []
    rdir = p / "ref"
    if not rdir.exists():
        return refs
    for f in sorted(x for x in rdir.iterdir() if x.suffix.lower() in IMG_EXT)[:5]:
        k = f"ref:{f.name}:{int(f.stat().st_mtime)}"
        if k not in gens:
            print(f"  personaj rasmi yuklanmoqda: ref/{f.name}")
            gens[k] = upload_asset(f, key)
        refs.append({"type": "asset", "asset_id": gens[k]})
    return refs


def cmd_images(a):
    key = api_key()
    p = project_dir(a.name)
    items = pick_scenes(load_prompts(p, a.name), a.only)
    folder = p / "images"
    folder.mkdir(exist_ok=True)
    gens = load_gens(folder)
    refs = character_refs(p, key, gens)
    save_gens(folder, gens)
    model = a.model or os.environ.get("ELEVENLABS_IMAGE_MODEL", IMAGE_MODEL)
    if refs:
        print(f"Personaj uchun {len(refs)} ta ref rasm ishlatiladi (ref/).")
    else:
        print("ref/ bo'sh: 1-sahna rasmi keyingi sahnalar uchun personaj namunasi bo'ladi.")
    for it in items:
        n = it["scene"]
        out = folder / f"{n:02d}.png"
        if any((folder / f"{n:02d}{e}").exists() for e in IMG_EXT) and not a.force:
            print(f"  {n:02d}: rasm bor, o'tkazib yuborildi (--force bilan qayta yaratiladi)")
            continue
        scene_refs = list(refs)
        if not scene_refs and n != 1:
            first = next((folder / f"01{e}" for e in IMG_EXT if (folder / f"01{e}").exists()), None)
            if gens.get("01"):
                scene_refs = [{"type": "generation", "generation_id": gens["01"]}]
            elif first:  # 01 qo'lda qo'yilgan: namuna sifatida yuklaymiz
                gens["ref:01"] = gens.get("ref:01") or upload_asset(first, key)
                save_gens(folder, gens)
                refs = [{"type": "asset", "asset_id": gens["ref:01"]}]
                scene_refs = list(refs)
        prompt = it["image_prompt"]
        if scene_refs:
            prompt = ("Use the reference image(s) for the exact same character(s): identical face, "
                      "hair/hijab, clothing and proportions. New scene: " + prompt)
        prompt += f". Avoid: {it['negative']}"
        body = {"model_id": model, "prompt": prompt, "aspect_ratio": "9:16"}
        if model.startswith(("gemini-3-pro", "gemini-3.1-flash-image", "gpt-image-2")):
            body["resolution"] = a.resolution
        if scene_refs:
            body["images"] = scene_refs
        print(f"  {n:02d}: generatsiya ({model})...", flush=True)
        g = api("POST", "/v1/flows/image", key, body)
        r = wait_generation("image", g["id"], key, every=3, limit=10 * 60)
        if r["status"] == "failed":
            print(f"  {n:02d}: XATO ({r.get('failure_reason')}): {r.get('error_message')}")
            continue
        download(r["content_url"], out)
        gens[f"{n:02d}"] = g["id"]
        save_gens(folder, gens)
        print(f"  {out.relative_to(p)} tayyor")


def clip_seconds(p, n, sc):
    vf = p / "voice" / f"{n:02d}.mp3"
    if vf.exists() and shutil.which("ffprobe"):
        need = probe(vf) + PAD
    else:
        need = float(sc.get("duration", 5))
    return next((d for d in VEO_DURS if d >= need), VEO_DURS[-1])


def cmd_clips(a):
    key = api_key()
    p = project_dir(a.name)
    s = load_script(p)
    items = pick_scenes(load_prompts(p, a.name), a.only)
    model = a.model or os.environ.get("ELEVENLABS_VIDEO_MODEL", VIDEO_MODEL)
    (p / "clips").mkdir(exist_ok=True)
    igens = load_gens(p / "images")
    cgens = load_gens(p / "clips")
    todo = []
    for it in items:
        n = it["scene"]
        if (p / "clips" / f"{n:02d}.mp4").exists() and not a.force:
            print(f"  {n:02d}: klip bor, o'tkazib yuborildi (--force bilan qayta yaratiladi)")
            continue
        img = next((p / "images" / f"{n:02d}{e}" for e in IMG_EXT if (p / "images" / f"{n:02d}{e}").exists()), None)
        if not img:
            print(f"  {n:02d}: rasm yo'q, avval: python studio.py images {a.name}")
            continue
        todo.append((it, img, clip_seconds(p, n, s["scenes"][n - 1])))
    if not todo:
        return
    total = sum(d for _, _, d in todo)
    print(f"{len(todo)} ta klip, jami ~{total} soniya video ({model}). Bu ko'p kredit sarflaydi.")
    if not a.yes and input("Davom etamizmi? [y/N] ").strip().lower() not in ("y", "yes", "ha", "h"):
        print("Bekor qilindi.")
        return
    for it, img, dur in todo:
        n = it["scene"]
        gid = igens.get(f"{n:02d}")
        if gid:
            frame = {"type": "generation", "generation_id": gid}
        else:
            frame = {"type": "asset", "asset_id": upload_asset(img, key)}
        body = {"model_id": model, "prompt": it["video_prompt"], "aspect_ratio": "9:16",
                "duration_secs": dur, "start_frame": frame}
        if model.startswith("veo"):
            body.update(negative_prompt=it["negative"], generate_audio=False, resolution=a.resolution)
        elif model.startswith("bytedance-seedance"):
            body.update(generate_audio=False, resolution=a.resolution)
        print(f"  {n:02d}: video {dur}s generatsiya ({model})... bir necha daqiqa", flush=True)
        g = api("POST", "/v1/flows/video", key, body)
        r = wait_generation("video", g["id"], key, every=10, limit=30 * 60)
        if r["status"] == "failed":
            print(f"  {n:02d}: XATO ({r.get('failure_reason')}): {r.get('error_message')}")
            continue
        out = p / "clips" / f"{n:02d}.mp4"
        download(r["content_url"], out)
        cgens[f"{n:02d}"] = g["id"]
        save_gens(p / "clips", cgens)
        print(f"  {out.relative_to(p)} tayyor")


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
                    ("images", cmd_images, "ElevenLabs rasm"), ("clips", cmd_clips, "ElevenLabs video"),
                    ("voice", cmd_voice, "ElevenLabs ovoz"), ("assemble", cmd_assemble, "montaj"),
                    ("status", cmd_status, "holat")):
        sp = sub.add_parser(n, help=h)
        sp.add_argument("name")
        sp.set_defaults(fn=f)
        if n in ("images", "clips"):
            sp.add_argument("--model", help=f"standart: {IMAGE_MODEL if n == 'images' else VIDEO_MODEL}")
            sp.add_argument("--only", help="faqat shu sahnalar, masalan: 1,3")
            sp.add_argument("--force", action="store_true", help="bor fayllarni qayta yaratish")
            sp.add_argument("--resolution", default="2K" if n == "images" else "720p")
        if n == "clips":
            sp.add_argument("--yes", action="store_true", help="narx haqidagi savolni o'tkazib yuborish")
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
