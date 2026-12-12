#!/usr/bin/env bash
# Remotion -> FFmpeg -> Instagram Reels / TikTok / Shorts uchun tayyor MP4
#
#   bash scripts/export.sh            # PNG kadrlar + ovoz -> out/reel_final.mp4
#   bash scripts/export.sh --fast     # Remotion MP4 ni FFmpeg bilan qayta kodlash
set -euo pipefail
cd "$(dirname "$0")/.."

COMP=MotivationReel
FPS=30
OUT=out/reel_final.mp4
mkdir -p out

# Ixtiyoriy: oʻzingizning Chrome/Chromium yoʻlingiz (aks holda Remotion oʻzi yuklab oladi)
BROWSER_ARGS=()
if [[ -n "${REMOTION_BROWSER:-}" ]]; then BROWSER_ARGS=(--browser-executable="$REMOTION_BROWSER"); fi

if [[ "${1:-}" == "--fast" ]]; then
  # 1) Remotion oʻzi MP4 yaratadi (ovoz bilan)
  npx remotion render "$COMP" out/reel_raw.mp4 "${BROWSER_ARGS[@]}"
  # 2) FFmpeg: Reels standartiga keltirish
  ffmpeg -y -i out/reel_raw.mp4 \
    -c:v libx264 -profile:v high -level 4.1 -preset slow -crf 18 \
    -pix_fmt yuv420p -r $FPS -g $((FPS * 2)) \
    -c:a aac -b:a 192k -ar 48000 -ac 2 \
    -af "loudnorm=I=-14:TP=-1.5:LRA=11" \
    -movflags +faststart "$OUT"
else
  # 1) Kadrlar (PNG ketma-ketligi) va ovozni alohida chiqarish
  rm -rf out/frames
  npx remotion render "$COMP" out/frames --sequence --image-format=png \
    --image-sequence-pattern='frame-[frame].[ext]' "${BROWSER_ARGS[@]}"
  npx remotion render "$COMP" out/audio.wav --codec=wav "${BROWSER_ARGS[@]}"
  # 2) FFmpeg bilan yigʻish (450 kadr -> frame-000.png ... frame-449.png)
  ffmpeg -y -framerate $FPS -i out/frames/frame-%03d.png -i out/audio.wav \
    -c:v libx264 -profile:v high -level 4.1 -preset slow -crf 18 \
    -pix_fmt yuv420p -g $((FPS * 2)) \
    -c:a aac -b:a 192k -ar 48000 -ac 2 \
    -af "loudnorm=I=-14:TP=-1.5:LRA=11" \
    -shortest -movflags +faststart "$OUT"
fi

echo
ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate:format=duration -of compact "$OUT"
echo "Tayyor: $OUT"
