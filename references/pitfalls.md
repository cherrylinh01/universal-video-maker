# Lỗi cần tránh (đã gặp thật)

## Giọng đọc
- edge-tts có thể treo vô hạn → luôn `asyncio.wait_for(...,60)` + thử lại (đã có trong `gen_voice.py`).
- Mốc từ (WordBoundary) đo **sớm ~0,1 giây** so với âm thanh thật → bù `SHIFT` (đã có trong `Fruit.tsx`).
- Đoạn lặng cuối ~0,3–0,9 giây → cắt theo mốc từ cuối + 0,22 giây (đã làm).
- Tên riêng đọc sai → dùng `subs` phiên âm; số từ hiển thị và số mốc phải bằng nhau.
- Câu cuối bị cắt: kiểm tra `tdur` ≥ mốc từ cuối.

## Chữ và phụ đề
- **Từ đang đọc phóng to (scale) làm dính chữ bên cạnh** → chỉ đổi màu + gạch chân, không scale.
- Phụ đề trắng trên nền sáng không đọc được → luôn có thanh nền tối mờ + viền màu theo người nói.
- Câu dài >60 ký tự: giảm cỡ chữ (56px), tối đa 2 dòng Anh + 1–2 dòng Việt; kiểm tra không tràn khung.
- Chữ số kiểu cổ (Playfair "3" trông như "3" thấp) → `fontVariantNumeric: 'lining-nums'`.
- Dấu tiếng Việt lỗi → font nhúng cục bộ có subset `vietnamese` (không dựa font hệ thống).
- Không để AI vẽ chữ trong hình; mọi chữ là text thật (bảng đen, thẻ từ).

## Hình
- Tay nhân vật (pose point/wave) che chữ hoặc trái cây → đổi pose (`wave`/`idle`) hoặc dời đối tượng; kiểm tra các cảnh có tiêu đề.
- Trái cây màu cam trên giá sách/bảng khó thấy → dùng nền `plain` hoặc `class`.
- Bong bóng/thẻ từ chồng lên nhau hoặc lên mặt nhân vật → kiểm tra khung `fruit` có thẻ `tags`.
- Gradient scrim bị lộ cạnh cứng → dải mờ rộng, nhiều điểm dừng.
- Hàng trái cây ở thẻ kết bị tay nhân vật che → thu hẹp hàng (x 570–1350).
- Tóc "hói": phần tóc trước phải đủ cao (đã chỉnh cho teacher/boy).

## Kỹ thuật
- pip bị PEP668 trên macOS → dùng venv.
- `rm` có ký tự đại diện/biến có thể bị chặn → tạo thư mục mới thay vì xóa.
- Remotion: render dài chạy nền; không `pkill` bừa (làm exit 144).
- Ảnh gốc của người dùng (vd `fliki_3_result.png`) không ghi đè; thêm file `.jpg` bên cạnh.
- Không sửa `.pptx`/`.py` của người dùng; chỉ tạo file mới.
- Không nhắc tên Claude/ChatGPT/Gemini trong video nếu người dùng cấm; ảnh chụp màn hình thật có thể chứa tên người/thương hiệu → báo cho người dùng.
- Ảnh chụp màn hình có thể hiện tên cũ của dịch vụ (vd Quizizz → "Wayground AI") → báo trước.

## Bổ sung cho lõi chung (universal-video-maker)
- **edge-tts tiếng Việt thường không trả mốc từ** → mốc karaoke là ước lượng (xem `voice-bilingual.md`). Đừng hứa khớp từng từ nếu chưa chạy Whisper.
- **edge-tts đôi khi `ConnectionClosedBeforeAudio`** (nghẽn/đổi giọng): script tự thử lại 5 lần × timeout 60 s; chạy lại sau ít phút nếu vẫn lỗi.
- **faster-whisper + `av` mới**: `TypeError: open() got an unexpected keyword argument 'metadata_errors'` → `pip install "av>=14,<17"`.
- **Remotion chỉ đọc file trong `public/`** (hoặc `--public-dir`). Video A-roll ngoài `public/` được `transcribe.py` tự copy thành `public/aroll.<đuôi>`.
- **`--props` là CHÍNH data.json** (không bọc `{data:…}`); thiếu `--public-dir` khi render từ thư mục con sẽ báo thiếu audio.
- **Times New Roman** có sẵn trên macOS/Windows; trên Linux/CI dùng Tinos/Liberation Serif (đã nằm trong stack) hoặc cài `fonts-liberation`. Kiểm dấu tiếng Việt ở still.
- **Zoom camera cắt mất chữ**: dùng `box` (đã có sẵn trong saas-tech); nếu tự thêm zoom, tính vùng phải nhìn thấy.
- **`debugSafe:true` còn bật khi render thật** → khung xanh/đỏ lọt vào video. Tắt trước khi render.
- **Emoji làm icon** → khác nhau theo máy; dùng lucide (`lint_visual.py` báo lỗi).
- **Cảnh quá dài lời** (> 25 từ ở 16:9, > 18 ở 9:16) → phụ đề nhảy nhiều dòng, khó đọc; tách cảnh.
