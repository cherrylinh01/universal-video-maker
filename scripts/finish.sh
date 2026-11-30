#!/bin/bash
# Hoàn thiện: loudnorm + bản đầy đủ + bản nén nhúng PowerPoint/điện thoại + poster + kiểm tra ffprobe (mọi khung hình 16:9 / 9:16)
# Dùng: finish.sh out/raw.mp4 Ten_Video [giây_lấy_poster=3.4] [crf_nhung=26]
set -e
RAW="$1"; NAME="$2"; PT="${3:-3.4}"; CRF="${4:-26}"
ffmpeg -y -loglevel error -i "$RAW" -af loudnorm=I=-16:TP=-1.5:LRA=11 -c:v libx264 -crf 18 -preset medium -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart "$NAME.mp4"
ffmpeg -y -loglevel error -i "$NAME.mp4" -c:v libx264 -crf "$CRF" -preset medium -pix_fmt yuv420p -profile:v high -c:a aac -b:a 128k -movflags +faststart "${NAME}_nhung_bai.mp4"
ffmpeg -y -loglevel error -ss "$PT" -i "$NAME.mp4" -frames:v 1 -q:v 2 "${NAME}_poster.jpg"
for f in "$NAME.mp4" "${NAME}_nhung_bai.mp4"; do echo "$f: $(ffprobe -v error -show_entries format=duration,size -of csv=p=0 "$f") (giây,byte)"; ffprobe -v error -select_streams v -show_entries stream=width,height,r_frame_rate -of csv=p=0 "$f"; done
ffmpeg -hide_banner -i "$NAME.mp4" -af ebur128 -f null - 2>&1 | grep -A1 "Integrated" | head -2
