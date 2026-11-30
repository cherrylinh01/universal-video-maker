#!/bin/bash
# Nối nhiều clip AI (cùng nhân vật) thành 1 file, đồng bộ 24fps/1280x720 + âm thanh 48kHz, cắt thẳng (không làm mờ chuyển để giữ khớp tiếng)
# Dùng: join_clips.sh out.mp4 clip1.mp4 clip2.mp4 ...
set -e
OUT="$1"; shift; LIST=$(mktemp); N=0
for f in "$@"; do
  T="$(mktemp -d)/c$N.mp4"
  ffmpeg -y -loglevel error -i "$f" -vf "scale=1280:720:force_original_aspect_ratio=decrease,pad=1280:720:(ow-iw)/2:(oh-ih)/2,fps=24,format=yuv420p" -c:v libx264 -crf 14 -preset fast -ar 48000 -ac 2 -c:a aac -b:a 192k "$T"
  echo "file '$T'" >> "$LIST"; N=$((N+1))
done
ffmpeg -y -loglevel error -f concat -safe 0 -i "$LIST" -c copy "$OUT" && echo "đã nối $N clip -> $OUT ($(ffprobe -v error -show_entries format=duration -of csv=p=0 "$OUT") giây)"
