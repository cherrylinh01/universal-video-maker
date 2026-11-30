#!/bin/bash
# Lấy khung hình cuối của clip để làm ảnh đầu cho clip kế tiếp (image-to-video) -> giữ nhân vật/bối cảnh liên tục
# Dùng: last_frame.sh clip1.mp4 clip1_last.png
ffmpeg -y -loglevel error -sseof -0.1 -i "$1" -frames:v 1 -update 1 "$2" && echo "đã ghi $2"
