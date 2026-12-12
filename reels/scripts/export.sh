#!/usr/bin/env bash
# Remotion -> FFmpeg -> Instagram Reels / TikTok / Shorts uchun tayyor MP4
#
#   bash scripts/export.sh                          # MotivationReel -> out/MotivationReel.mp4
#   bash scripts/export.sh StickmanLesson           # stickman video -> out/StickmanLesson.mp4
#   bash scripts/export.sh StickmanLesson --fast    # Remotion MP4 + FFmpeg qayta kodlash (tezroq)
set -euo pipefail
cd "$(dirname "$0")/.."

COMP=MotivationReel
FAST=0
for a in "$@"; do
  case "$a" in
    --fast) FAST=1 ;;
    *) COMP="$a" ;;
  esac
done

FPS=30
OUT="out/${COMP}.mp4"
WORK="out/_${COMP}"
mkdir -p out "$WORK"

# Ixtiyoriy: oʻzingizning Chrome/Chromium yoʻlingiz (aks holda Remotion oʻzi yuklab oladi)
BROWSER_ARGS=()
if [[ -n "${REMOTION_BROWSER:-}" ]]; then BROWSER_ARGS=(--browser-executable="$REMOTION_BROWSER"); fi

# Reels uchun umumiy FFmpeg sozlamalari
ENC=(-c:v libx264 -profile:v high -level 4.1 -preset slow -crf 18
     -pix_fmt yuv420p -r $FPS -g $((FPS * 2))
     -c:a aac -b:a 192k -ar 48000 -ac 2
     -af "loudnorm=I=-14:TP=-1.5:LRA=11"
     -movflags +faststart)

if [[ $FAST == 1 ]]; then
  # 1) Remotion oʻzi MP4 yaratadi (ovoz bilan)  2) FFmpeg standartga keltiradi
  npx remotion render "$COMP" "$WORK/raw.mp4" "${BROWSER_ARGS[@]}"
  ffmpeg -y -i "$WORK/raw.mp4" "${ENC[@]}" "$OUT"
else
  # 1) Kadrlar (PNG) va ovoz alohida
  rm -rf "$WORK/frames"
  npx remotion render "$COMP" "$WORK/frames" --sequence --image-format=png \
    --image-sequence-pattern='frame-[frame].[ext]' "${BROWSER_ARGS[@]}"
  npx remotion render "$COMP" "$WORK/audio.wav" --codec=wav "${BROWSER_ARGS[@]}"
  # 2) FFmpeg bilan yigʻish (frame-000.png yoki frame-0000.png — raqam uzunligi avtomatik)
  frames=("$WORK"/frames/frame-*.png)
  num=${frames[0]##*/frame-}; num=${num%.png}
  ffmpeg -y -framerate $FPS -i "$WORK/frames/frame-%0${#num}d.png" -i "$WORK/audio.wav" \
    "${ENC[@]}" -shortest "$OUT"
fi

echo
ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate,pix_fmt:format=duration -of compact "$OUT"
echo "Tayyor: $OUT"
