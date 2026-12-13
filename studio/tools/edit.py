"""Shot-based editor: many short shots, hard cuts or quick dissolves, punch-in crops for extra angles.

    python studio/tools/edit.py studio/projects/<name> [edit.json]

edit.json:
{
  "shots": [
    {"src": "clips/k1.mp4", "in": 0.0, "dur": 2.0, "speed": 1.2,
     "crop": [0.5, 0.45, 1.0, 1.6],        # optional virtual camera: cx, cy, zoom_start, zoom_end
     "caption": "Ertalab…", "cap_y": 250,   # optional
     "trans": "cut"}                        # "cut" (default) or "fade" into this shot
  ],
  "fade": 0.25,                             # duration of "fade" transitions
  "sfx": [{"file": "sfx/k1.wav", "t": 1.2, "gain": 1.0}],   # t = absolute time in the final cut
  "music": {"file": "music/x.wav", "gain": 0.2}
}
src may be a still image (png/jpg): it gets the crop move only.
"""
import json, subprocess, sys
from pathlib import Path

W, H, FPS = 1080, 1920, 30
P = Path(sys.argv[1]).resolve()
cfg = json.loads((P / (sys.argv[2] if len(sys.argv) > 2 else "edit.json")).read_text(encoding="utf-8"))
shots, FD = cfg["shots"], cfg.get("fade", 0.25)
CUT = 1 / FPS  # a hard cut is a one-frame xfade, so the timeline overlaps by one frame
work = P / "output" / "_edit"; work.mkdir(parents=True, exist_ok=True)


def run(cmd):
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode:
        sys.exit(" ".join(map(str, cmd))[:400] + "\n" + r.stderr[-2000:])


def camera(c, d):
    """zoompan virtual camera: zoom z0 -> z1 over the shot, centred on (cx, cy) in 0..1 coords."""
    cx, cy, z0, z1 = c
    n = max(1, int(d * FPS))
    z = f"({z0}+({z1}-{z0})*min(in/{n},1))"
    return (f"zoompan=z='{z}':x='max(0,min(iw-iw/zoom,{cx}*iw-iw/zoom/2))'"
            f":y='max(0,min(ih-ih/zoom,{cy}*ih-ih/zoom/2))':d=1:s={W}x{H}:fps={FPS},")


segs = []
for i, s in enumerate(shots):
    out = work / f"s{i:02d}.mp4"; src = P / s["src"]; d = s["dur"]; sp = s.get("speed", 1.0)
    cam = camera(s["crop"], d) if "crop" in s else ""
    base = f"scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H},"
    if src.suffix.lower() in (".png", ".jpg", ".jpeg", ".webp"):
        vf = f"scale={W*2}:{H*2},fps={FPS},{cam or camera([0.5,0.5,1,1.06],d)}setsar=1,format=yuv420p"
        run(["ffmpeg", "-y", "-loop", "1", "-t", str(d), "-i", str(src), "-vf", vf, "-r", str(FPS),
             "-c:v", "libx264", "-crf", "17", str(out)])
    else:
        vf = (f"setpts=(PTS-STARTPTS)/{sp},{base}fps={FPS},{('scale=%d:%d,' % (W*2, H*2) + cam) if cam else ''}"
              f"tpad=stop_mode=clone:stop_duration={d},trim=duration={d},setsar=1,format=yuv420p")
        run(["ffmpeg", "-y", "-ss", str(s.get("in", 0)), "-i", str(src), "-an", "-vf", vf,
             "-c:v", "libx264", "-crf", "17", str(out)])
    segs.append(out)

# timeline on the frame grid: a cut overlaps one frame, a fade overlaps FD; offsets must not drift
starts, f = [], 0
for i, s in enumerate(shots):
    if i:
        f -= round(FD * FPS) if s.get("trans") == "fade" else 1
    starts.append(f / FPS); f += round(s["dur"] * FPS)
total = f / FPS

args = sum([["-i", str(x)] for x in segs], [])
# normalise timebase/fps first, otherwise xfade drops frames between segments
fc = [f"[{i}:v]fps={FPS},settb=1/{FPS},setpts=PTS-STARTPTS[p{i}]" for i in range(len(segs))]
prev = "[p0]"
for i in range(1, len(segs)):
    if shots[i].get("trans") == "fade":
        fc.append(f"{prev}[p{i}]xfade=transition=fade:duration={round(FD * FPS) / FPS:.4f}:offset={starts[i] - 0.001:.4f}[x{i}]")
    else:  # hard cut == zero-length transition
        fc.append(f"{prev}[p{i}]xfade=transition=fade:duration={CUT:.4f}:offset={starts[i] - 0.001:.4f}[x{i}]")
    prev = f"[x{i}]"


def ts(x):
    return f"{int(x // 3600)}:{int(x % 3600 // 60):02d}:{x % 60:05.2f}"

style = "Style: S,DejaVu Sans,66,&H00284A6B,&H00284A6B,&H00E6F6FB,&H64000000,1,0,0,0,100,100,1,0,1,7,2,8,80,80,250,1"
ass = ["[Script Info]", "ScriptType: v4.00+", f"PlayResX: {W}", f"PlayResY: {H}", "", "[V4+ Styles]",
       "Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, "
       "Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, "
       "MarginR, MarginV, Encoding", style, "", "[Events]",
       "Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text"]
# a caption lasts until the next shot that has its own caption
cap_idx = [i for i, s in enumerate(shots) if s.get("caption")]
for k, i in enumerate(cap_idx):
    end = starts[cap_idx[k + 1]] if k + 1 < len(cap_idx) else total
    pos = f"\\pos(540,{shots[i]['cap_y']})" if "cap_y" in shots[i] else ""
    ass.append(f"Dialogue: 0,{ts(starts[i] + 0.15)},{ts(end - 0.1)},S,,0,0,0,,{{\\fad(150,150){pos}}}{shots[i]['caption']}")
(work / "subs.ass").write_text("\n".join(ass), encoding="utf-8")
fc.append(f"{prev}subtitles={work / 'subs.ass'}[v]")

idx, mix = len(segs), []
for s in cfg.get("sfx", []):
    args += ["-i", str(P / s["file"])]; dl = int(s["t"] * 1000)
    fc.append(f"[{idx}:a]aresample=44100,adelay={dl}|{dl},volume={s.get('gain', 1.0)}[a{idx}]"); mix.append(f"[a{idx}]"); idx += 1
if cfg.get("music"):
    m = cfg["music"]; args += ["-i", str(P / m["file"])]
    fc.append(f"[{idx}:a]aresample=44100,atrim=0:{total},afade=t=out:st={total-1.5}:d=1.5,volume={m.get('gain',0.2)}[a{idx}]")
    mix.append(f"[a{idx}]"); idx += 1
if not mix:
    args += ["-f", "lavfi", "-t", str(total), "-i", "anullsrc=r=44100:cl=stereo"]; mix.append(f"[{idx}:a]")
fc.append("".join(mix) + f"amix=inputs={len(mix)}:normalize=0,alimiter=limit=0.95,apad,atrim=0:{total}[a]")

out = P / "output" / "FINAL_EDIT.mp4"
run(["ffmpeg", "-y", *args, "-filter_complex", ";".join(fc), "-map", "[v]", "-map", "[a]", "-c:v", "libx264",
     "-crf", "19", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart",
     "-t", f"{total:.3f}", str(out)])
print(f"{out}  {total:.2f}s  {len(shots)} shots")
