# universal-video-maker

Skill cho Claude Code: sản xuất video cho mọi chủ đề/phong cách bằng Remotion + FFmpeg + TTS/Whisper.
Lõi chung (giọng đọc, đo thời lượng, đồng bộ frame, xuất 16:9/9:16, vòng phản hồi, commit Git) + 10 preset: `educational-clean`, `stickman-2d`, `saas-tech`, `aroll-broll`, `vox-explainer`, `kinetic-typography`, `short-form-hook`, `data-storytelling`, `code-terminal`, `whiteboard-sketch` (+ legacy `paper-craft`, `ai-3d-overlay`). Có thể trộn 2 preset trong một video (`"preset"` ở cấp cảnh).

## Cài đặt
```bash
git clone <URL-repo-của-bạn> ~/.claude/skills/universal-video-maker
```
Mở lại Claude Code; skill tự xuất hiện. Cần: Node ≥ 18, Python ≥ 3.9, FFmpeg (có `ffprobe`).

## Dùng
Nhờ Claude: "làm video …" — skill sẽ hỏi 4 thông số (chủ đề, preset, khung hình, nguồn giọng), trình bảng phân cảnh để duyệt, rồi mới dựng.
Chi tiết: `SKILL.md`, `references/`.

## Kiểm thử đã làm
Render still cho cả 10 preset (đa số ở cả 16:9 và 9:16), render đầy đủ + `finish.sh` cho saas-tech 9:16 (21,5 s, −16,2 LUFS), cache giọng theo cảnh, `commit_video.sh`. Chưa kiểm: ElevenLabs thật, Whisper trên tiếng Việt, render đầy đủ (có tiếng) các preset còn lại, nhạc nền `meta.music`, nghe lại giọng.
