---
name: universal-video-maker
description: Sản xuất video cho BẤT KỲ chủ đề và phong cách nào bằng Remotion + FFmpeg + TTS/Whisper. Lõi chung (giọng đọc, đo thời lượng từng câu, đồng bộ frame, xuất 16:9/9:16, vòng phản hồi, commit Git) + 10 preset giao diện — educational-clean, stickman-2d, saas-tech, aroll-broll, vox-explainer (tin tức/bản đồ/lịch sử), kinetic-typography (trích dẫn/trailer theo beat), short-form-hook (TikTok/Reels/Shorts), data-storytelling (biểu đồ/so sánh), code-terminal (lập trình/AI), whiteboard-sketch (tóm tắt sách/đào tạo) — cùng educational-classic (hướng dẫn giấy cắt + ảnh chụp màn hình, giống Fliki nhưng sạch, video chèn vào slide), paper-craft (hội thoại tiếng Anh giấy cắt) và hậu kỳ video 3D AI. Tự ánh xạ từ khoá yêu cầu sang preset, cho phép trộn 2 preset trong một video. Có quy tắc chống "AI slop" (safe zone, icon vector), giọng song ngữ Anh–Việt. LUÔN hỏi 4 thông số và cho duyệt phân cảnh trước khi viết code.
---

# Universal Video Maker

Một **lõi** (script → giọng → mốc thời gian → data.json → Remotion → loudnorm/xuất) + **10 preset giao diện**. Thêm phong cách mới = thêm 1 file preset; âm thanh/thời lượng/xuất file không đổi. Sơ đồ luồng đầy đủ: `references/workflow.md`.

```
yêu cầu ─▶ [0] HỎI 4 thông số + duyệt phân cảnh ─▶ [1] dựng project ─▶ [2] script.json + build_timing.py (giọng, thời lượng, data.json)
      ─▶ [3] kiểm tra (lint + still) ⟲ sửa ─▶ [4] render + finish.sh ─▶ [5] người dùng duyệt ⟲ sửa theo cảnh ─▶ [6] commit_video.sh
```

## BƯỚC 0 — BẮT BUỘC: hỏi trước khi làm (Interactive Scoping)
Mỗi lần skill được gọi, **trước khi viết bất kỳ code/script nào**, hỏi ngắn gọn đúng 4 thông số (AskUserQuestion, một lần, 4 câu; thông số nào người dùng đã nêu rõ thì bỏ câu đó và xác nhận trong 1 dòng):

| # | Thông số | Lựa chọn |
|---|---|---|
| 1 | **Chủ đề** | tự do: nội dung, người xem, thời lượng, ngôn ngữ |
| 2 | **Phong cách (preset)** | đặt **đề xuất của skill (theo bảng ánh xạ bên dưới) làm lựa chọn đầu tiên "(Recommended)"**, kèm lý do 1 dòng; các lựa chọn còn lại là 2–3 preset gần nhất |
| 3 | **Khung hình** | 16:9 (1920×1080) · 9:16 (1080×1920) — gợi ý mặc định theo preset (bảng dưới) |
| 4 | **Nguồn giọng** | edge-tts miễn phí · ElevenLabs (người dùng tự tạo mp3) · giọng thu thật (+ lọc ồn) · không lời (nhạc/SFX) |

Sau đó **viết bảng phân cảnh để duyệt** (chưa sinh code):
```
| # | ~Giây | Preset | Lời đọc (chữ hiển thị) | Hình/visual (kind + nội dung chính) | SFX/nhạc |
```
Quy tắc: mỗi cảnh một ý, 3–10 giây, ≤ 25 từ (≤ 18 nếu 9:16; short-form 6–12 từ/cảnh), tổng thời lượng ước ≈ 2,3 từ/giây (Việt) / 2,5 (Anh). Hỏi "Duyệt / sửa cảnh nào?" và **chờ xác nhận**. Sửa theo góp ý, chỉ khi duyệt mới sang Bước 1.

### Chọn preset tự động (ánh xạ từ khoá)
Cách làm: đọc yêu cầu, chấm điểm từng preset — **+3** nếu người dùng gọi tên preset, **+2** cho tín hiệu nền tảng/định dạng (TikTok/Reels/Shorts → `short-form-hook`; "có sẵn video quay/phỏng vấn/vlog" → `aroll-broll`), **+1** cho mỗi từ khoá khớp. Preset điểm cao nhất = đề xuất chính; **không tự chọn âm thầm** — luôn nêu đề xuất + lý do ở câu hỏi số 2. Nếu không từ khoá nào khớp: hỏi người dùng mô tả mục đích thay vì đoán.

| Từ khoá trong yêu cầu | Preset | Khung mặc định |
|---|---|---|
| bài giảng, hướng dẫn từng bước, tutorial, slide, học sinh/giáo viên, quy trình thao tác | `educational-clean` | 16:9 |
| người que, hoạt hình đơn giản, hội thoại, kể chuyện, giải thích khái niệm | `stickman-2d` | 16:9 |
| sản phẩm, app, SaaS, startup, ra mắt, tính năng, quảng cáo công nghệ, infographic | `saas-tech` | 16:9 / 9:16 |
| video quay sẵn, A-roll, B-roll, phỏng vấn, vlog, thêm phụ đề cho video | `aroll-broll` | theo video |
| tin tức, phân tích, bản đồ, lịch sử, địa lý, "vì sao…", phóng sự, explainer | `vox-explainer` | 16:9 |
| trích dẫn, quote, trailer, recap, chữ chuyển động, lyric, theo nhịp nhạc | `kinetic-typography` | 9:16 / 16:9 |
| TikTok, Reels, Shorts, video ngắn, viral, hook, 15–60 giây | `short-form-hook` | 9:16 |
| số liệu, biểu đồ, thống kê, báo cáo, so sánh, vs, tăng trưởng, doanh thu | `data-storytelling` | 16:9 |
| code, lập trình, terminal, lệnh, CLI, API, cài đặt, debug, hướng dẫn AI/dev | `code-terminal` | 16:9 |
| tóm tắt sách, đào tạo nội bộ, mindmap, sơ đồ tư duy, bảng trắng, onboarding | `whiteboard-sketch` | 16:9 |
| hướng dẫn viết prompt AI cho giáo viên, nhân vật giáo viên + ảnh chụp màn hình công cụ, "giống Fliki nhưng sạch", chèn vào slide | `educational-classic` (legacy, giữ nguyên giao diện skill cũ) | 16:9 |
| giấy cắt, trẻ em, hội thoại tiếng Anh, từ vựng · Veo/Gemini 3D (legacy) | `paper-craft` · `ai-3d-overlay` | 16:9 |

Thông số kỹ thuật từng preset (bảng màu, font, vùng an toàn, chuyển động, âm thanh) và định dạng `visual`: **`references/styles-presets.md`**.

### Kết hợp 2 preset trong một video
Dùng khi nội dung có 2 loại cảnh khác bản chất. Cách làm: `meta.preset` = preset chủ đạo (≥ 60% cảnh, thường là cảnh mở/kết), cảnh khác ghi đè bằng `"preset":"tên"` ở cấp cảnh. Ràng buộc: **tối đa 2 preset**, **cùng `aspect`**, cảnh mở và cảnh kết dùng preset chủ đạo, đổi preset ở ranh giới ý (không đổi giữa lập luận), `lint_visual.py` cảnh báo nếu > 2. Công thức gợi ý:

| Nội dung | Chủ đạo + phụ | Ví dụ |
|---|---|---|
| Hướng dẫn kỹ thuật | `educational-clean` + `code-terminal` | mở/ghi nhớ dạng bước, phần thao tác dạng terminal (`examples/combo-edu-code/`) |
| Báo cáo/phân tích có số liệu | `vox-explainer` + `data-storytelling` | bối cảnh bằng collage/bản đồ, phần số dùng biểu đồ |
| Tóm tắt sách | `whiteboard-sketch` + `kinetic-typography` | sơ đồ ý chính + câu trích đắt giá chạy chữ |
| Quảng cáo ngắn | `short-form-hook` + `saas-tech` | hook dọc, rồi demo giao diện (9:16) |
| Video quay + đồ hoạ | `aroll-broll` (Aroll) rồi ghép `Universal` bằng ffmpeg concat | phần đồ hoạ dựng riêng, nối bằng `scripts/join_clips.sh` |

## BƯỚC 1 — Dựng project
```bash
SK=~/.claude/skills/universal-video-maker
cp -R $SK/template ./video-project && cd video-project && npm install
python3 -m venv .venv && .venv/bin/pip install edge-tts mutagen          # macOS: PEP668 nên dùng venv
# aroll-broll: thêm  .venv/bin/pip install faster-whisper "av>=14,<17"
bash $SK/scripts/make_sfx.sh .                                           # whoosh/pop/click/ding/scribble (template đã có sẵn)
```

## BƯỚC 2 — script.json → giọng + mốc thời gian
`script.json` theo mô tả đầu `scripts/build_timing.py`; `visual` theo `references/styles-presets.md`. Giọng/song ngữ/ElevenLabs/giọng thu: `references/voice-bilingual.md`; danh sách giọng: `references/voices.md`.
```bash
.venv/bin/python $SK/scripts/build_timing.py script.json .      # -> public/audio/<id>.mp3 + data.json (cảnh không đổi thì dùng lại, không gọi TTS)
python3 $SK/scripts/lint_visual.py data.json                    # quy tắc chống AI slop + kiểm tra riêng từng preset
```
ElevenLabs: `--export-only` (xem voice-bilingual). Giọng thu: `"source":"files"` (+ `"denoise":true`). A-roll: `transcribe.py` + `broll_plan.py` thay cho Bước 2.

## BƯỚC 3 — Kiểm tra trước khi render (vòng tự sửa, tối đa 3 vòng)
```bash
npx remotion still src/index.ts Universal out/s.png --frame=N --props=data.json    # Aroll: --props=aroll.json
```
`meta.debugSafe:true` vẽ vùng an toàn. Render ≥ 1 khung cho mỗi kiểu cảnh (đầu cảnh + giữa lời đọc + cảnh phụ đề dài nhất), xem từng ảnh bằng Read, đối chiếu `references/visual-rules.md` + `pitfalls.md`. Có lỗi → sửa `script.json`/preset → chạy lại Bước 2 (chỉ cảnh đã đổi tạo lại giọng) → still lại.

## BƯỚC 4 — Render và hoàn thiện
```bash
npx remotion render src/index.ts Universal out/raw.mp4 --props=data.json --codec=h264 --crf=16   # chạy nền
bash $SK/scripts/finish.sh out/raw.mp4 ../Ten_Video 3.4 26
```
`finish.sh`: loudnorm −16 LUFS, bản đầy đủ crf18, bản nén `_nhung_bai.mp4`, poster, ffprobe. Thời lượng phải bằng `data.json.totalSec` (±0,1 s). Tắt `debugSafe` trước khi render.

## BƯỚC 5 — Vòng phản hồi với người dùng
Gửi bản nén + poster + (nếu video dài) danh sách mốc cảnh `id → thời điểm`. Người dùng góp ý theo **id cảnh** ("s3 chữ quá nhỏ", "s5 đổi lời") → sửa đúng cảnh trong `script.json` → `build_timing.py` (chỉ cảnh đổi gọi lại TTS) → still cảnh đó → render lại → `finish.sh`. Lặp đến khi người dùng nói "xong"; mỗi vòng ghi 1 dòng đã đổi gì.

## BƯỚC 6 — Lưu phiên bản Git
```bash
bash $SK/scripts/commit_video.sh "v1: mô tả ngắn" .     # tạo repo + .gitignore nếu chưa có; KHÔNG push
```
Commit: `script.json`, `data.json`, `src/`, `public/` (ảnh, giọng, font). Không commit `.mp4`, `out/`, `node_modules`, `.venv`. Mỗi vòng phản hồi 1 commit (`v2: sửa s3…`) để quay lại được. **Chỉ push khi người dùng yêu cầu** (`git remote add origin <url> && git push -u origin main`).

## Báo cáo cuối
Đường dẫn file, thời lượng, số cảnh, preset (+ cảnh trộn), khung hình; điều **đã** kiểm (lint, still, ffprobe, LUFS) và **chưa** (nhất là: chưa nghe giọng; mốc từ tiếng Việt là ước lượng); phần tự thêm; hash commit.

## Tài liệu
- `references/styles-presets.md` — 10 preset: bảng nhận diện + thông số kỹ thuật + `visual`, cách thêm preset
- `references/visual-rules.md` — chống "AI slop": safe zone 16:9/9:16, icon, mặt nhân vật
- `references/voice-bilingual.md` — song ngữ Anh–Việt, ElevenLabs, giọng thu thật + lọc ồn
- `references/workflow.md` — sơ đồ luồng (Mermaid + ASCII), giải thích từng bước, cấu trúc project
- `references/voices.md`, `references/pitfalls.md` — giọng edge-tts; lỗi cần tránh
- `references/style-3d-ai.md` — legacy: video 3D do Gemini/Veo (cũng dùng `scripts/last_frame.sh`, `join_clips.sh`, composition `Overlay`)
- `references/paper-craft.md` — gộp từ skill cũ: quy trình `educational-classic` (TutorialV2) + `paper-craft` (Fruit) từng bước, đặc tả giao diện, kiểm tra bắt buộc
- Legacy code: `template/src/legacy/` (`Fruit`, `Cast`, `Overlay`, `TutorialV2`); `scripts/gen_voice.py`, `scripts/enable_tutorial_vi.sh`
