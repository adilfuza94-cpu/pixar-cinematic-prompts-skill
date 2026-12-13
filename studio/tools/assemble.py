"""Assemble a vertical reel from a studio project, driven by <project>/cut.json.

    python studio/tools/assemble.py studio/projects/<name>

cut.json keys (all optional except scenes):
  total        target length in seconds (segment length is derived from it)
  xfade        crossfade between scenes, seconds (default 0.4)
  scenes       [{"caption": "...", "y": 560, "speed": 1.0}]  y = caption top in px (optional)  one per images/NN.png | clips/NN.mp4
  zoom         Ken-Burns zoom amount for stills (default 0.08)
  voice        true -> voice/NN.mp3 placed at voice_delay inside each scene
  voice_delay  seconds (default 0.7)
  sfx          [{"file": "sfx/kiss1.mp3", "scene": 1, "at": 0.9, "gain": 1.0}]
  music        {"file": "music/x.wav", "gain": 0.2}
  style        caption style: "box" or "outline" (default "outline")
Clips are time-stretched to fit the segment (faster if longer than the segment).
"""
import json, subprocess, sys
from pathlib import Path

W, H, FPS = 1080, 1920, 30
P = Path(sys.argv[1]).resolve()
cfg = json.loads((P / "cut.json").read_text(encoding="utf-8"))
scenes = cfg["scenes"]; n = len(scenes)
XF = cfg.get("xfade", 0.4)
SEG = (cfg["total"] + (n - 1) * XF) / n if "total" in cfg else cfg.get("seg", 5.0)
total = n * SEG - (n - 1) * XF
starts = [i * (SEG - XF) for i in range(n)]
work = P / "output" / "_work"; work.mkdir(parents=True, exist_ok=True)


def run(cmd):
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode:
        sys.exit(r.stderr[-2000:])
    return r.stdout


def dur(f):
    return float(run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(f)]))


# 1. one SEG-long 1080x1920 segment per scene
segs = []
for i in range(1, n + 1):
    out = work / f"seg{i:02d}.mp4"; clip = P / "clips" / f"{i:02d}.mp4"; img = P / "images" / f"{i:02d}.png"
    if clip.exists():
        k = max(1.0, dur(clip) / SEG) * scenes[i - 1].get("speed", 1.0)
        vf = (f"setpts=PTS/{k:.4f},scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H},fps={FPS},"
              f"tpad=stop_mode=clone:stop_duration={SEG},trim=duration={SEG},setsar=1,format=yuv420p")
        run(["ffmpeg", "-y", "-i", str(clip), "-an", "-vf", vf, "-c:v", "libx264", "-crf", "18", str(out)])
    else:
        fr = int(round(SEG * FPS)); z = cfg.get("zoom", 0.08)
        vf = (f"scale={W*2}:{H*2},zoompan=z='1+{z}*on/{fr}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)'"
              f":d={fr}:s={W}x{H}:fps={FPS},setsar=1,format=yuv420p")
        run(["ffmpeg", "-y", "-loop", "1", "-i", str(img), "-vf", vf, "-frames:v", str(fr),
             "-c:v", "libx264", "-crf", "18", str(out)])
    segs.append(out)

# 2. captions (ASS)
def ts(t):
    return f"{int(t // 3600)}:{int(t % 3600 // 60):02d}:{t % 60:05.2f}"

if cfg.get("style", "outline") == "box":
    style = "Style: S,DejaVu Sans,58,&H00283848,&H00283848,&H00E8F4FA,&H00E8F4FA,1,0,0,0,100,100,0,0,3,22,0,2,90,90,360,1"
else:  # warm brown text, thick cream outline, soft shadow: readable on light and dark frames
    style = "Style: S,DejaVu Sans,66,&H00284A6B,&H00284A6B,&H00E6F6FB,&H64000000,1,0,0,0,100,100,1,0,1,7,2,8,80,80,250,1"
ass = ["[Script Info]", "ScriptType: v4.00+", f"PlayResX: {W}", f"PlayResY: {H}", "", "[V4+ Styles]",
       "Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, "
       "Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, "
       "MarginR, MarginV, Encoding", style, "", "[Events]",
       "Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text"]
for st, sc in zip(starts, scenes):
    if sc.get("caption"):
        ass.append(f"Dialogue: 0,{ts(st + 0.25)},{ts(st + SEG - XF - 0.05)},S,,0,0,0,,"
                   f"{{\\fad(180,180)" + (f"\\pos(540,{sc['y']})" if "y" in sc else "") + f"}}{sc['caption']}")
(work / "subs.ass").write_text("\n".join(ass), encoding="utf-8")

# 3. picture: xfade chain + captions
args = sum([["-i", str(s)] for s in segs], [])
fc, prev = [], "[0:v]"
for i in range(1, n):
    fc.append(f"{prev}[{i}:v]xfade=transition=fade:duration={XF}:offset={starts[i]:.3f}[x{i}]"); prev = f"[x{i}]"
fc.append(f"{prev}subtitles={work / 'subs.ass'}[v]")

# 4. sound: voice + sfx + music, mixed
idx, mix = n, []
def add(path, delay, gain, extra=""):
    global idx
    args.extend(["-i", str(P / path)])
    d = int(delay * 1000)
    fc.append(f"[{idx}:a]aresample=44100,{extra}adelay={d}|{d},volume={gain}[s{idx}]"); mix.append(f"[s{idx}]")
    idx += 1

if cfg.get("voice"):
    for i in range(1, n + 1):
        if (P / "voice" / f"{i:02d}.mp3").exists():
            add(f"voice/{i:02d}.mp3", starts[i - 1] + cfg.get("voice_delay", 0.7), 1.6)
for s in cfg.get("sfx", []):
    add(s["file"], starts[s["scene"] - 1] + s["at"], s.get("gain", 1.0))
if cfg.get("music"):
    m = cfg["music"]
    add(m["file"], 0, m.get("gain", 0.2), f"atrim=0:{total},afade=t=out:st={total - 2}:d=2,")
if not mix:  # silent track so players still see audio
    args.extend(["-f", "lavfi", "-t", str(total), "-i", "anullsrc=r=44100:cl=stereo"]); mix.append(f"[{idx}:a]")
fc.append("".join(mix) + f"amix=inputs={len(mix)}:normalize=0,alimiter=limit=0.95,"
          f"apad,atrim=0:{total}[a]")

out = P / "output" / "FINAL_REEL.mp4"
run(["ffmpeg", "-y", *args, "-filter_complex", ";".join(fc), "-map", "[v]", "-map", "[a]",
     "-c:v", "libx264", "-crf", "19", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k",
     "-movflags", "+faststart", "-t", f"{total:.3f}", str(out)])
print(f"{out}  {total:.2f}s  (segment {SEG:.2f}s)")
