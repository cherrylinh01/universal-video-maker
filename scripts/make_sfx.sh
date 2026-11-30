#!/bin/bash
# Tạo hiệu ứng âm thanh bằng FFmpeg (không bản quyền): whoosh, pop, click, ding  -> public/sfx/*.mp3
# Dùng: make_sfx.sh [thư_mục_project=.]
set -e
D="${1:-.}/public/sfx"; mkdir -p "$D"
f() { ffmpeg -y -loglevel error "$@"; }
# whoosh: nhiễu hồng quét dải tần, vào/ra mượt
f -f lavfi -i "anoisesrc=d=0.6:c=pink:a=0.9" -af "bandpass=f=900:width_type=h:w=1400,highpass=f=300,afade=t=in:d=0.25,afade=t=out:st=0.25:d=0.35,volume=1.6" "$D/whoosh.mp3"
# pop: sin tần thấp-cao rất ngắn
f -f lavfi -i "sine=f=620:d=0.12" -af "afade=t=out:st=0.02:d=0.1,volume=0.9" "$D/pop.mp3"
# click: nhiễu trắng cực ngắn
f -f lavfi -i "anoisesrc=d=0.05:c=white:a=0.8" -af "highpass=f=1800,afade=t=out:st=0.01:d=0.04" "$D/click.mp3"
# ding: hai nốt
f -f lavfi -i "sine=f=1175:d=0.5" -af "afade=t=out:st=0.05:d=0.45,volume=0.5" "$D/ding.mp3"
# scribble: nhiễu dải cao ngắn như nét bút lông
f -f lavfi -i "anoisesrc=d=0.5:c=white:a=0.6" -af "bandpass=f=3200:width_type=h:w=2500,tremolo=f=18:d=0.7,afade=t=in:d=0.05,afade=t=out:st=0.3:d=0.2,volume=0.8" "$D/scribble.mp3"
ls -la "$D"
