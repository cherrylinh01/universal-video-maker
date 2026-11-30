# A-roll + B-roll (không kèm video mẫu vì file quay thuộc về người dùng)
```bash
python scripts/transcribe.py ~/video_quay.mp4 . --lang vi --model small          # -> aroll.json (+ copy video vào public/aroll.mp4)
python scripts/broll_plan.py aroll.json public/broll                              # đặt B-roll: coffee-pour.mp4, laptop_code.jpg...
# sửa tay aroll.json nếu cần (từ sai, cue lệch), thêm style: {"aspect":"9:16","focusX":0.5}
npx remotion still src/index.ts Aroll out/a.png --frame=90 --props=aroll.json    # kiểm tra
npx remotion render src/index.ts Aroll out/raw.mp4 --props=aroll.json
```
