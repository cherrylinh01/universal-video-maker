#!/bin/bash
# Chuẩn bị tài nguyên để render composition TutorialV2 (preset educational-classic):
#   - chép 8 file giọng mẫu (vi-VN-NamMinhNeural) vào public/audio/scene_N.mp3
#   - tạo ảnh chụp màn hình GIẢ (placeholder) nếu bạn chưa có: public/images/{quizizz_ai,blooket_2_play,linkedin_3_profile,fliki_2_workflow}.png
# Dùng: enable_tutorial_vi.sh [thư_mục_project=.]   Sau đó: npx remotion render src/index.ts TutorialV2 out/raw.mp4
# Ảnh thật (chụp màn hình công cụ bạn dạy) đặt đè vào public/images/ cùng tên, rộng ≤1800px, cắt sát vùng cần xem.
set -e
P="${1:-.}"; S="$(cd "$(dirname "$0")/.." && pwd)"
mkdir -p "$P/public/audio" "$P/public/images"
cp "$S"/template/examples/tutorial-vi/audio/scene_*.mp3 "$P/public/audio/"
for n in quizizz_ai blooket_2_play linkedin_3_profile fliki_2_workflow; do
  [ -f "$P/public/images/$n.png" ] || ffmpeg -y -loglevel error -f lavfi -i "color=c=0xF3F4F6:s=1600x900" -vf "drawbox=x=0:y=0:w=1600:h=70:c=0xE5E7EB:t=fill,drawbox=x=60:y=130:w=1480:h=90:c=white:t=fill,drawbox=x=60:y=260:w=1480:h=520:c=white:t=fill,drawbox=x=1180:y=810:w=360:h=60:c=0x1D4ED8:t=fill" -frames:v 1 "$P/public/images/$n.png" && echo "tạo ảnh giả $n.png (thay bằng ảnh thật)"
done
echo "OK"
