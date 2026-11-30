# Phong cách 2: hoạt hình 3D kiểu Pixar bằng AI tạo video (Gemini / Veo / Flow)

Phân tích từ video mẫu `gemini_generated_video_c94cfcd5.mp4`: 1280x720, 24 fps, 20 giây, âm thanh AAC stereo 48 kHz (do AI tạo sẵn, có tiếng thoại và nhạc nền nhẹ), 1 bối cảnh phòng ngủ ấm áp.
- Nhân vật: bé trai Leo (tóc nâu xoăn, áo hoodie ghép mảng màu) và linh vật "bookmark" màu cam có tua vàng, mắt to biểu cảm. Cuốn sách cổ mở ra thế giới thu nhỏ 3D (lâu đài, tàu buồm, cây, thác nước) cùng hạt sáng lấp lánh.
- Máy quay: cận mặt, đẩy nhẹ vào, đổi góc giữa các nhịp thoại; ánh sáng ấm, độ sâu trường ảnh mờ hậu cảnh.
- 4 câu thoại: "Let's find a great story!" / "Look at this magical world, Leo!" / "Wow, it is so beautiful!" / "Every page has a brand new adventure!". Thoại nhép môi khớp tiếng.
- Lỗi của mô hình thấy được: phụ đề tự chèn ghi sai tên người nói ("Character A", "Character Ber", "Character Ara"), nhãn không nhất quán; có biểu tượng lấp lánh (watermark) góc dưới phải.

## Khác với phong cách giấy cắt
Không dựng được bằng Remotion/SVG. Quy trình là: viết lệnh (prompt) → để người dùng tạo clip bằng công cụ AI (Claude không có công cụ tạo video này) → hậu kỳ bằng skill (nối clip, lớp phủ phụ đề/tiêu đề, loudnorm, bản nén).

## Bước A — Viết "hồ sơ nhân vật" và kịch bản cảnh
1. Hồ sơ nhân vật (dán NGUYÊN VĂN vào mọi prompt để giữ nhất quán), ví dụ: *"Leo: 8-year-old boy, messy curly brown hair, freckles, big brown eyes, colorful patchwork hoodie (teal, yellow, coral). Bookmark: living orange paper bookmark mascot with a golden tassel on top, big teal eyes, small arms."*
2. Bối cảnh cố định: *"cozy child's bedroom, warm afternoon light, wooden desk, bookshelves, rainbow drawings on the wall."*
3. Chia clip ≤ 8 giây (giới hạn thường gặp của mỗi lần tạo); mỗi clip 1–2 câu thoại.

## Bước B — Mẫu prompt cho mỗi clip
```
Pixar-style 3D animated film, soft cinematic lighting, shallow depth of field, 16:9.
[Hồ sơ nhân vật] [Bối cảnh]
Action: <chuyện xảy ra, 1–2 câu>.
Camera: <close-up / slow push-in / over-the-shoulder>.
Dialogue (lip-synced, clear friendly voices):
Leo says: "Let's find a great story!"
Bookmark says: "Look at this magical world, Leo!"
Audio: soft gentle background music, natural voices.
IMPORTANT: no subtitles, no captions, no on-screen text, no logos.
```
- Luôn ghi **"no subtitles / no on-screen text"**: mô hình tự chèn phụ đề sai tên (đã gặp). Phụ đề đúng sẽ thêm ở hậu kỳ.
- Thoại tiếng Anh đơn giản, câu ngắn (≤ 8–10 từ) để môi nhép và tiếng rõ. Tiếng Việt: kiểm tra kỹ phát âm, nếu lỗi thì chuyển sang phong cách giấy cắt (giọng edge-tts ổn định hơn).
- Muốn đổi giọng sang edge-tts: yêu cầu "no speech, characters speak silently" rồi ghép tiếng sau — nhưng **mất nhép môi**, chỉ nên dùng khi nhân vật không nhìn thẳng vào máy.

## Bước C — Giữ liên tục giữa các clip
- Clip sau dùng ảnh đầu = khung cuối clip trước: `scripts/last_frame.sh clip1.mp4 clip1_last.png` (chế độ image-to-video / "extend").
- Giữ hồ sơ nhân vật và bối cảnh y nguyên; chỉ đổi Action/Camera/Dialogue.

## Bước D — Hậu kỳ (đã có công cụ)
1. Nối: `scripts/join_clips.sh ghep.mp4 clip1.mp4 clip2.mp4 …` (chuẩn hóa 1280x720/24fps, cắt thẳng để giữ khớp tiếng).
2. Lớp phủ: chép `ghep.mp4` vào `public/clip.mp4`; sửa `overlay.json` (tiêu đề mở đầu, thẻ kết, danh sách thoại có `who`, `en`, `vi`, `start`, `end` theo giây — xem bằng cách phát video hoặc lấy khung mỗi 0,5 giây), rồi
   `npx remotion render src/index.ts Overlay out/raw.mp4 --codec=h264 --crf=16` (composition `Overlay`, tự phóng lên 1920x1080, `cover:true` để lấp đầy khung).
   Phụ đề kiểu karaoke là ước lượng đều từng từ trong [start,end], đủ cho video ngắn; muốn khớp từng từ phải có mốc từ riêng.
3. Hoàn thiện: `scripts/finish.sh out/raw.mp4 ../Ten_Video 3 26` (loudnorm, bản nén ≤30 MB, poster, ffprobe).
Ghi chú: ffmpeg trên máy này **không có libass**, nên không dùng được bộ lọc `subtitles=`; dùng composition `Overlay` thay thế.

## Lưu ý về watermark và nhãn AI
- Bản tải về từ Gemini có biểu tượng lấp lánh nhỏ ở góc dưới phải khung hình (thấy trong video mẫu) cùng dấu nhận diện ẩn. Skill này **không** hướng dẫn xóa/che các dấu đó. Nếu người dùng cần video sạch dấu, hãy dùng phong cách giấy cắt (tự vẽ bằng code, không watermark) hoặc kiểm tra điều khoản/gói dịch vụ của công cụ tạo video, và nên ghi chú "video tạo bằng AI" khi dùng trong bài giảng.
- Báo người dùng các giới hạn: nhân vật có thể lệch giữa các clip, thoại có thể sai chữ, thời lượng/phiên bản mô hình thay đổi theo gói.

## Chọn phong cách
| | Giấy cắt (Remotion) | 3D AI (Gemini/Veo) |
|---|---|---|
| Kiểm soát chữ/dấu tiếng Việt | Hoàn toàn | Kém (AI tự vẽ/ghi chữ) |
| Watermark | Không | Có ở bản tải thường |
| Nhất quán nhân vật | Tuyệt đối | Cần mẹo (hồ sơ nhân vật, khung cuối) |
| Giọng đọc | edge-tts nhiều giọng, mốc từ chính xác | Giọng AI nhép môi, ít kiểm soát |
| Vẻ ngoài | Phẳng, giản dị, sạch | Điện ảnh, cuốn hút |
| Chi phí/thời gian | Tạo trong máy, ~3 phút/lần render | Phụ thuộc hạn mức tạo clip |
