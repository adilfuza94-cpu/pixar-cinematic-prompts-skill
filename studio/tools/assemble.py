"""Assemble Oyijonning bo'salari: 6 scenes x 5s, xfade, voice per scene, music, ASS subtitles."""
import subprocess, sys
from pathlib import Path

P = Path(sys.argv[1])
SEG, XF, VO_DELAY = 5.0, 0.5, 0.7
LINES = ["Har kuni ertalab…", "o'yin paytida…", "hatto u xafa bo'lganda ham…",
         "va yulduzlar chiqqanda…", "Har bir bo'sa — «seni sevaman» degani.",
         "Bugun bolangizni o'pdingizmi?"]
W, H, FPS = 1080, 1920, 30
work = P / "output" / "_work"; work.mkdir(parents=True, exist_ok=True)

def run(cmd):
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode: sys.exit(r.stderr[-2000:])

# 1. normalise each scene to a 5 s 1080x1920 segment
segs = []
for i in range(1, 7):
    out = work / f"seg{i:02d}.mp4"; clip = P / "clips" / f"{i:02d}.mp4"; img = P / "images" / f"{i:02d}.png"
    if clip.exists():
        vf = (f"scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H},fps={FPS},"
              f"tpad=stop_mode=clone:stop_duration={SEG},trim=duration={SEG},setsar=1,format=yuv420p")
        run(["ffmpeg", "-y", "-i", str(clip), "-an", "-vf", vf, "-c:v", "libx264", "-crf", "18", str(out)])
    else:
        frames = int(SEG * FPS)
        vf = (f"scale={W*2}:{H*2},zoompan=z='1+0.06*on/{frames}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)'"
              f":d={frames}:s={W}x{H}:fps={FPS},setsar=1,format=yuv420p")
        run(["ffmpeg", "-y", "-loop", "1", "-i", str(img), "-vf", vf, "-frames:v", str(frames),
             "-c:v", "libx264", "-crf", "18", str(out)])
    segs.append(out)

# 2. subtitles (ASS)
def ts(t):
    return f"{int(t//3600)}:{int(t%3600//60):02d}:{t%60:05.2f}"
starts = [i * (SEG - XF) for i in range(6)]
ass = ["[Script Info]", "ScriptType: v4.00+", f"PlayResX: {W}", f"PlayResY: {H}", "",
       "[V4+ Styles]",
       "Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, "
       "Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding",
       "Style: S,DejaVu Sans,58,&H00283848,&H00283848,&H00E8F4FA,&H00E8F4FA,1,0,0,0,100,100,0,0,3,22,0,2,90,90,360,1",
       "", "[Events]", "Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text"]
for st, line in zip(starts, LINES):
    a, b = st + VO_DELAY - 0.2, st + SEG - XF - 0.05
    ass.append(f"Dialogue: 0,{ts(a)},{ts(b)},S,,0,0,0,,{{\\fad(200,200)}}{line}")
(work / "subs.ass").write_text("\n".join(ass), encoding="utf-8")

# 3. video: xfade chain + subtitles
inputs = sum([["-i", str(s)] for s in segs], [])
fc, prev = [], "[0:v]"
for i in range(1, 6):
    off = i * (SEG - XF)
    fc.append(f"{prev}[{i}:v]xfade=transition=fade:duration={XF}:offset={off}[x{i}]"); prev = f"[x{i}]"
total = 6 * SEG - 5 * XF
fc.append(f"{prev}subtitles={work/'subs.ass'}[v]")
# 4. audio: voices delayed + music ducked
ai = len(segs)
aud_in, amix = [], []
for i in range(1, 7):
    aud_in += ["-i", str(P / "voice" / f"{i:02d}.mp3")]
    d = int((starts[i-1] + VO_DELAY) * 1000)
    fc.append(f"[{ai+i-1}:a]adelay={d}|{d},volume=1.6[a{i}]"); amix.append(f"[a{i}]")
music = P / "music" / "lullaby.wav"
aud_in += ["-i", str(music)]
fc.append(f"[{ai+6}:a]volume=0.22,atrim=0:{total},afade=t=out:st={total-2}:d=2[m]")
fc.append("".join(amix) + f"[m]amix=inputs=7:normalize=0,alimiter=limit=0.95,atrim=0:{total}[a]")
out = P / "output" / "FINAL_REEL.mp4"
run(["ffmpeg", "-y", *inputs, *aud_in, "-filter_complex", ";".join(fc), "-map", "[v]", "-map", "[a]",
     "-c:v", "libx264", "-crf", "19", "-preset", "medium", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k",
     "-movflags", "+faststart", "-t", str(total), str(out)])
print(out, total)
