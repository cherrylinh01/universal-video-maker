#!/bin/bash
# Lọc ồn + chuẩn hoá giọng thu thật bằng FFmpeg.
# Dùng: denoise.sh in.(wav|mp3|m4a|mp4) out.(wav|mp3|m4a) [mức_giảm_ồn_dB=12] [rnn_model.rnnn]
# Chuỗi lọc: cắt âm trầm <80Hz -> giảm ồn nền (afftdn, hoặc arnndn nếu có model) -> nén nhẹ -> loudnorm -16 LUFS.
# Mức 8-12: ồn nhẹ (quạt, điều hoà); 15-20: ồn nặng nhưng tiếng có thể "ù/nước". Luôn nghe lại đoạn mẫu.
set -e
IN="$1"; OUT="$2"; NR="${3:-12}"; MODEL="$4"
if [ -n "$MODEL" ]; then NF="arnndn=m=$MODEL"; else NF="afftdn=nr=$NR:nf=-30:tn=1"; fi
ffmpeg -y -loglevel error -i "$IN" -vn -af "highpass=f=80,$NF,acompressor=threshold=-20dB:ratio=3:attack=5:release=80,loudnorm=I=-16:TP=-1.5:LRA=11" -ar 44100 "$OUT"
ffprobe -v error -show_entries format=duration -of csv=p=0 "$OUT" | xargs printf "OK %s s -> $OUT\n"
