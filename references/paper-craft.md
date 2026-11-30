# paper-craft & educational-classic (gộp từ skill cũ `tao-video-giao-duc`)

Hai video đã chạy thật bằng quy trình này: (1) **hướng dẫn viết prompt AI** cho giáo viên THCS — tiếng Việt, 1 giọng, 8 cảnh, ảnh chụp màn hình công cụ (`educational-classic`, composition `TutorialV2`); (2) **hội thoại tiếng Anh 2 giọng** — 63 giây, 25 cảnh (`paper-craft`, composition `Fruit`). Hình vẽ 100% bằng code (SVG) nên **không watermark, không chữ AI vẽ sai, không lỗi dấu tiếng Việt**.

## Hai kiểu video
1. **Hội thoại / nhiều người nói** (`src/legacy/Fruit.tsx`): mỗi lượt thoại = 1–3 cảnh (solo/duo/fruit), phụ đề karaoke theo người nói, bong bóng tên, cảnh từ vựng tùy chọn.
2. **Hướng dẫn có ảnh chụp màn hình** (`TutorialV2`): 1 giọng, `src/legacy/tutorialShots.ts` mô tả ~30–40 cú máy (nền, nhân vật, ảnh chụp, tiêu đề, thẻ từ khóa), `src/legacy/TutorialV2.tsx` render; dữ liệu `examples/tutorial-vi/` (`scenes_timing.json` = thời lượng cảnh = âm thanh + 0,6 s; `words.json`; `script.json`; `audio/scene_1..8.mp3`). Ảnh chụp ở `public/images/` (cắt vùng cần, rộng ≤ 1800 px).

## Chạy educational-classic (TutorialV2)
```bash
cp -R $SK/template ./video-project && cd video-project && npm install
bash $SK/scripts/enable_tutorial_vi.sh .     # chép giọng mẫu + tạo ảnh chụp GIẢ nếu chưa có
# thay public/images/{quizizz_ai,blooket_2_play,linkedin_3_profile,fliki_2_workflow}.png bằng ảnh thật
npx remotion render src/index.ts TutorialV2 out/raw.mp4 --codec=h264 --crf=16
bash $SK/scripts/finish.sh out/raw.mp4 ../Ten_Video 3.4 26
```
Làm video hướng dẫn mới theo khuôn này: sửa `tutorialShots.ts` (tiêu đề `T(id)`, cú máy `SHOTS`, lớp phủ `OVERLAYS`), tạo giọng từng cảnh `public/audio/scene_N.mp3` (edge-tts, vd `vi-VN-NamMinhNeural`), cập nhật `scenes_timing.json` (`audio`, `duration` = audio + 0,6 s, `frames` = duration×30, `subs`) và `words.json` (mốc từ). Cách nhanh hơn cho video mới: dùng preset `educational-clean` (lõi `build_timing.py` tự sinh các file thời gian).
Ảnh chụp màn hình mẫu **không** kèm theo (ảnh giao diện của bên thứ ba); `enable_tutorial_vi.sh` tạo ảnh giả để render thử.

## Bước 0 — hỏi người dùng (nếu chưa rõ)
Chủ đề/kịch bản; số người nói và giọng (`voices.md`); nhân vật (`CAST_LIST` trong `src/legacy/paper.tsx`); thời lượng (thường 60–75 giây; kịch bản ngắn thì thêm phần từ vựng); nơi lưu file; có cần bản nhúng PowerPoint ≤ 30 MB không; tên riêng/thương hiệu cần đọc theo phiên âm không.

## Hội thoại giấy cắt (`Fruit`) — Bước 1–5
```bash
cp -R $SK/template ./video-project && cd video-project && npm install
python3 -m venv .venv && .venv/bin/pip install edge-tts mutagen
```
`template/src/legacy/` có sẵn: `paper.tsx` (bối cảnh, đạo cụ, 8 nhân vật, filter đổ bóng/hạt giấy), `Fruit.tsx` (intro, cảnh thoại, từ vựng, thẻ kết, phụ đề karaoke, bong bóng tên), `Cast.tsx` (bảng xem trước nhân vật), `TutorialV2.tsx`, font nhúng cục bộ (Be Vietnam Pro, Playfair Display).

**Giọng + mốc từ:** viết `script.json` theo mô tả đầu `scripts/gen_voice.py` (voices, cast, meta, lines, vocab, subs), rồi
`.venv/bin/python $SK/scripts/gen_voice.py script.json .` → `public/audio/fruit/*.mp3` (đã cắt lặng cuối) + `fruit_data.json` (mốc từng từ). Tốc độ −8%…−5%; tự timeout 60 s + thử lại 5 lần. Báo "số từ lệch" thì sửa cách viết hoặc dùng `subs`.

**Chỉnh hình:** `fruit_data.json`: `meta` (chữ mở đầu/kết), `cast` (tên → nhân vật), mỗi dòng có thể có `shots` và `fruit`; bỏ trống thì cảnh tự cắt ~2 giây. Chủ đề khác trái cây: thêm đạo cụ SVG kiểu `Mango` trong `Fruit.tsx` (tâm ở 0,0, bán kính ~120, `filter="url(#ps)"`) rồi thêm vào `FRUITS`. Xem nhân vật: `npx remotion still src/index.ts Cast out/cast.png`.

**Kiểm tra trước khi render đầy đủ:** `npx remotion still src/index.ts Fruit out/x.png --frame=N` ở giữa intro, mỗi kiểu cảnh (solo/duo/fruit), câu dài nhất, từ vựng, thẻ kết; xem từng ảnh. Danh sách lỗi: `pitfalls.md`.

**Render:** `npx remotion render src/index.ts Fruit out/raw.mp4 --codec=h264 --crf=16` (~3 phút/63 giây, chạy nền) rồi `finish.sh`.

## Thời lượng
Mục tiêu 60–75 giây (cảnh ~3 giây). Thoại ngắn → thêm cảnh từ vựng (`vocab`, mỗi từ ~2,7 giây) và/hoặc thẻ mở/kết 3–4 giây. Báo rõ phần tự thêm.

## Kiểm tra bắt buộc (legacy)
1. Mọi khung mẫu đã xem bằng mắt (intro, 3 kiểu cảnh, câu dài nhất, từ vựng, thẻ kết).
2. `ffprobe`: 1920×1080, 30 fps, thời lượng = tổng đã tính; bản nén ≤ 30 MB.
3. Loudnorm ≈ −16 LUFS (`finish.sh` in ra).
4. Phụ đề không tràn khung; từ đang đọc khớp tiếng (SHIFT).
5. Không chữ cấm/watermark; ghi rõ điều chưa kiểm tra (nghe lại giọng, xem hết từng cảnh).

## Báo cáo
Đường dẫn file, thời lượng, số cảnh, điều **đã** và **chưa** kiểm tra, mọi phần tự thêm để đủ thời lượng.

## Đặc tả giao diện cũ (educational-classic / paper-craft) — để giữ nguyên 100%
- **Bảng màu** (`legacy/theme.ts`, `C`): mực `#0F172A`, xanh trời `#0284C7`, xanh `#2563EB`, vàng `#F59E0B`, giấy `#FFFFFF`, băng `#F0F9FF`, phụ `#475569`; nền video `#EBD3A4` (giấy kraft); tiêu đề phụ nhãn vàng `#FBBF24`.
- **Font:** tiêu đề serif **Playfair Display 700** (lining-nums; 70px, 58px nếu dòng >20 ký tự), nhãn/phụ đề **Be Vietnam Pro** (nhãn 30px, letterSpacing 10, in hoa; mô tả 30px; phụ đề karaoke). Font nhúng cục bộ qua `fontCss()` (vietnamese/latin/latin-ext).
- **Bố cục tiêu đề (`TitleCard`):** khối căn **phải** (right 90, top 270, rộng 940) trên lớp phủ gradient tối từ phải (`rgba(15,23,42,.68→0)`, rộng 1500); nhãn vàng → 2 dòng serif trắng (gõ chữ 26 ký tự/giây) → vạch vàng 160×6 → mô tả. Nhân vật đứng **trái** (x≈470, scale 1.45).
- **Khung ảnh chụp màn hình (`ShotFrame`):** tâm (960,450), viền **7px vàng**, bo 30px, nền trắng, `object-fit: contain`, đổ bóng nâu, vào bằng spring (scale .92→1). Ghi chú dán lên bảng lie (`NoteSheets`): 3 tờ xanh `#3B82C4` / vàng `#F6D84A` / lục `#4DB36A` tại x = 650, 1030, 1410. Thẻ từ khoá (`Chip`) xếp dọc (cách 150px; chế độ `big` cách 250px).
- **Chuyển động:** cú máy `cam: inL|inR|out|inU` (đẩy/đi chậm), spring damping 15 (ảnh 18); `WORD_SHIFT` 0,12 s vì mốc từ edge-tts đo trước âm thanh ≈0,12 s; cảnh cuối mờ dần.
- **Phụ đề:** karaoke theo từ, từ đang đọc gạch chân xanh, không scale (tránh các từ dính nhau); dải mờ dưới cùng.
- **Quy tắc ảnh chụp:** crop sát vùng cần thao tác, ≤ 1800px rộng, đặt `public/images/`, tên theo công cụ + số bước (`quizizz_ai.png`), luôn có ≥ 1 cú máy "zoom" vào đúng nút/ô cần bấm.
