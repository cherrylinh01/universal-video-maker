# Luồng làm việc của skill

## Sơ đồ tổng thể (Mermaid)
```mermaid
flowchart TD
  A[Prompt người dùng] --> B{Bước 0: Interactive Scoping}
  B -->|hỏi 4 thông số| C[Chủ đề · Preset · 16:9/9:16 · Nguồn giọng]
  K[Bảng ánh xạ từ khoá → preset] -.đề xuất.-> C
  C --> D[Bảng phân cảnh: # · giây · preset · lời · visual · SFX]
  D --> E{Người dùng duyệt?}
  E -->|sửa| D
  E -->|duyệt| F[Bước 1: copy template, npm install, venv]
  F --> G[Bước 2: viết script.json]
  G --> H{Nguồn giọng}
  H -->|edge-tts| I[build_timing.py: TTS + mốc từ]
  H -->|ElevenLabs| J[--export-only → người dùng tạo mp3 → source=files]
  H -->|giọng thu| L[denoise + ffprobe đo thời lượng]
  H -->|A-roll| M[transcribe.py Whisper → broll_plan.py → aroll.json]
  I & J & L --> N[data.json: start/dur/words/visual theo giây]
  N --> O[lint_visual.py]
  M --> P
  O --> P[remotion still: debugSafe + mỗi kiểu cảnh]
  P --> Q{Đạt quy tắc visual-rules + pitfalls?}
  Q -->|không, ≤3 vòng| G
  Q -->|đạt| R[Bước 4: remotion render Universal/Aroll → raw.mp4]
  R --> S[finish.sh: loudnorm, full + nhúng + poster, ffprobe]
  S --> T{Bước 5: người dùng duyệt?}
  T -->|góp ý theo id cảnh| G
  T -->|xong| U[Bước 6: commit_video.sh → Git, không push]
  U --> V[Báo cáo: file, thời lượng, đã/chưa kiểm, commit]
```

## Sơ đồ ASCII
```
 Prompt ──▶ [0] HỎI 4 THÔNG SỐ  ◀── bảng ánh xạ từ khoá→preset (đề xuất "Recommended")
              │  Chủ đề · Preset(1–2) · 16:9|9:16 · Nguồn giọng
              ▼
        BẢNG PHÂN CẢNH ──(sửa)──┐        ★ chưa có code nào trước khi duyệt
              │ duyệt            │
              ▼                  │
 [1] copy template · npm install · venv
              ▼
 [2] script.json ──▶ build_timing.py ─┬ edge-tts ─────────┐
        (visual theo preset,          ├ ElevenLabs(export)┼─▶ public/audio/<id>.mp3 + data.json
         "preset" theo cảnh)          └ giọng thu+denoise ┘      (start, dur, words[s,e], visual)
        A-roll: transcribe.py → broll_plan.py → aroll.json
              ▼
 [3] lint_visual.py ─▶ remotion still (debugSafe) ─▶ xem ảnh ──(lỗi)──▶ sửa script.json ─┐
              │ đạt                                                                        │
              ▼                                           (chỉ cảnh đổi gọi lại TTS) ◀──┘
 [4] remotion render → raw.mp4 ─▶ finish.sh (loudnorm −16 LUFS, full + _nhung_bai + poster, ffprobe)
              ▼
 [5] gửi người dùng ──(góp ý theo id cảnh)──▶ quay lại [2]/[3] ──▶ render lại
              │ "xong"
              ▼
 [6] commit_video.sh ─▶ Git (script+data+src+public; không mp4; không push) ─▶ BÁO CÁO
```

## Giải thích từng bước
**Bước 0 — Nhận prompt & hỏi.** Skill chấm điểm từ khoá để đề xuất preset (tên preset +3, tín hiệu nền tảng +2, từ khoá +1; xem `SKILL.md`) nhưng luôn hỏi người dùng 4 thông số: chủ đề, preset (đề xuất đứng đầu), khung hình (mặc định theo preset), nguồn giọng. Sau đó viết **bảng phân cảnh** có cột preset (cho phép trộn tối đa 2 preset cùng `aspect`) và chờ duyệt. Không sinh code trước khi duyệt — để tránh làm lại cả video vì hiểu sai ý.

**Bước 1 — Dựng project.** Copy `template/` → `npm install`, venv Python (`edge-tts`, tuỳ chọn `faster-whisper`), tạo SFX bằng FFmpeg. Template chứa lõi (`src/core`), 9 preset Remotion (`src/presets`), `Aroll`, phần legacy.

**Bước 2 — Giọng nói & thời lượng (lõi).** `script.json` → `build_timing.py`: (a) tách từng cảnh thành các đoạn theo ngôn ngữ, mỗi đoạn một giọng, áp `respell`; (b) tạo mp3 (edge-tts, hoặc dùng file ElevenLabs/giọng thu đã lọc ồn), cắt lặng cuối, nối đoạn có nghỉ `gap`; (c) **đo thời lượng bằng ffprobe** và lấy mốc từ (WordBoundary tiếng Anh; ước lượng theo ký tự + dấu câu cho tiếng Việt); (d) `dur = lead + giọng + tail` → cộng dồn thành `start` → `data.json`. Remotion đổi giây→frame bằng `round(giây×fps)`, tổng = `ceil(totalSec×fps)`. Có **cache theo cảnh** (băm lời+giọng+tốc độ): cảnh không đổi không gọi lại TTS → vòng sửa nhanh và nhất quán. A-roll: `transcribe.py` (Whisper) cho transcript có mốc từ, `broll_plan.py` chèn B-roll theo từ khoá.

**Bước 3 — Dựng cảnh & kiểm tra.** `Universal` chọn preset theo `scene.preset || meta.preset`, đặt cảnh vào `Sequence` đúng frame, thêm audio, SFX, nhạc nền, phụ đề (trừ preset tự vẽ phụ đề). Trước khi render đầy đủ: `lint_visual.py` (emoji, chữ quá dài, nhánh/hàng quá nhiều, trộn >2 preset, dòng code tràn…) → `remotion still` với `debugSafe` cho từng kiểu cảnh → đọc ảnh bằng mắt theo `visual-rules.md` (vùng an toàn, không đè mặt, dấu tiếng Việt). Lỗi → sửa `script.json` → lại Bước 2 → still lại (tối đa 3 vòng tự sửa).

**Bước 4 — Render & xuất.** `remotion render … --props=data.json` (chạy nền); `finish.sh` loudnorm −16 LUFS, xuất bản đầy đủ (crf18), bản nén nhúng PowerPoint/điện thoại (crf26), poster, rồi ffprobe: thời lượng = `totalSec`, kích thước 1920×1080 hoặc 1080×1920, 30 fps, LUFS ≈ −16.

**Bước 5 — Vòng phản hồi.** Gửi bản nén + poster + mốc cảnh. Người dùng góp ý theo id cảnh; chỉ sửa cảnh đó trong `script.json`, `build_timing.py` (cache) → still cảnh đó → render lại → `finish.sh`. Lặp đến khi người dùng xác nhận.

**Bước 6 — Git.** `commit_video.sh "vN: …"` lưu kịch bản + dữ liệu + mã + tài nguyên (không mp4/out/node_modules/.venv), mỗi vòng phản hồi một commit để quay lại phiên bản trước. Không push trừ khi người dùng yêu cầu. Báo cáo cuối nêu rõ cái đã/chưa kiểm và hash commit.

## Cấu trúc project (sau khi copy `template/`)
```
video-project/
  data.json            # sinh bởi build_timing.py (props của composition Universal)
  aroll.json           # sinh bởi transcribe.py (props của composition Aroll)
  public/audio/*.mp3   # giọng từng cảnh;  public/sfx/*.mp3;  public/images/;  public/broll/;  public/fonts/
  src/core/            # LÕI: types, layout (safe zone), helpers, Subtitle, SafeGuides, Icon, fonts, Universal
  src/presets/         # educational-clean, stickman-2d, saas-tech
  src/Aroll.tsx        # preset aroll-broll
  src/legacy/          # paper-craft (Fruit, Cast), Overlay (video 3D AI)
```
Composition: `Universal` (kích thước/thời lượng/fps lấy từ data.json qua `calculateMetadata`, nên 16:9 hay 9:16 chỉ cần đổi `meta.aspect`), `Aroll`, `Overlay`, `Cast`, `Fruit`.

## Lõi thời gian (data.json)
- Mỗi cảnh: `start`, `dur = lead(0,35) + thời_lượng_giọng + tail(0,45)`, `words:[{w,s,e,lang}]` (giây, tính từ đầu cảnh), `audio`, `visual`, `sfx`.
- `build_timing.py` đo thời lượng bằng ffprobe sau khi cắt lặng cuối; Remotion đổi giây → frame (`Math.round(giây × fps)`) cho `Sequence`/`Audio`. Tổng frame = `ceil(totalSec × fps)`.
- Chỉnh nhịp: `"lead"`, `"tail"`, `"gap"` trong script.json; `"extra"` trên cảnh để kéo dài (cảnh nhìn hình không lời).

## Lệnh
```bash
.venv/bin/python $SK/scripts/build_timing.py script.json .
python3 $SK/scripts/lint_visual.py data.json
npx remotion still src/index.ts Universal out/a.png --frame=90 --props=data.json
npx remotion render src/index.ts Universal out/raw.mp4 --props=data.json --codec=h264 --crf=16     # chạy nền
bash $SK/scripts/finish.sh out/raw.mp4 ../Ten_Video 3.4 26
```
Muốn render nhiều video từ 1 template: giữ mỗi video một thư mục con có `data.json` + `public/` riêng và dùng `--props=<dir>/data.json --public-dir=<dir>/public`.

## Kiểm tra bắt buộc
1. `lint_visual.py` sạch. 2. Still + `debugSafe` (xem `visual-rules.md`). 3. Thời lượng ffprobe = `totalSec`. 4. LUFS ≈ −16 (`finish.sh`). 5. Kích thước 1920×1080 hoặc 1080×1920, 30 fps. 6. Nếu có thể, nghe lại giọng; nếu không, ghi rõ trong báo cáo.

## paper-craft (legacy)
Nhân vật giấy cắt (8 nhân vật), 2 người nói. Soạn `script.json` theo mô tả đầu `scripts/gen_voice.py` (khác định dạng `build_timing.py`), chạy `gen_voice.py script.json .` → `public/audio/fruit/*` + `fruit_data.json`; chỉnh `meta`, `cast`, `shots`; `npx remotion render src/index.ts Fruit out/raw.mp4`. Video hội thoại tiếng Anh 60–75 s thường ~25 cảnh; câu quá ngắn thì thêm phần từ vựng (`vocab`). Dữ liệu mẫu: `template/fruit_data.json`. Ví dụ hướng dẫn tiếng Việt có ảnh màn hình: `template/examples/tutorial-vi/`.

## ai-3d-overlay (legacy)
`references/style-3d-ai.md`: người dùng tự tạo clip Veo/Gemini theo prompt, rồi `scripts/last_frame.sh`, `scripts/join_clips.sh`, `overlay.json` + `npx remotion render src/index.ts Overlay …`. Skill không tạo được clip AI và không hướng dẫn xoá watermark.
