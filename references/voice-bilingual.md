# Giọng đọc: song ngữ Anh–Việt, ElevenLabs, giọng thu thật

`scripts/build_timing.py` xử lý ba nguồn qua `"source"`: `edge-tts` | `files` | (xuất cho) `elevenlabs`. Cảnh có thể gồm nhiều đoạn `say` với `lang` khác nhau; mỗi đoạn dùng giọng của ngôn ngữ đó, nối lại thành 1 file/cảnh, có nghỉ `gap` (0,25 s) giữa đoạn.

## 1. Song ngữ trong cùng một cảnh
```json
{"id":"s3","say":[
  {"lang":"vi","text":"Từ này đọc là"},
  {"lang":"en","text":"strawberry"},
  {"lang":"vi","text":"nghĩa là quả dâu tây."}]}
```
- **Tách đoạn theo ngôn ngữ** (không để 1 giọng đọc cả hai): giọng Việt đọc từ Anh bằng âm Việt hoá, giọng Anh đọc tiếng Việt sai dấu. Nên đặt từ/câu Anh thành đoạn `en` riêng.
- Mỗi đoạn có thể ghi đè giọng: `"voice":"en-GB-RyanNeural"` (chọn giọng ở `voices.md`). Gợi ý: giọng Việt nữ `vi-VN-HoaiMyNeural`, nam `vi-VN-NamMinhNeural`; Anh `en-US-AriaNeural`/`en-GB-SoniaNeural`.
- Phụ đề hiển thị đúng chữ của từng đoạn; mỗi từ trong `data.json` mang `lang` (hiện chưa tô màu riêng theo ngôn ngữ — muốn thì thêm vào `core/Subtitle.tsx`).
- Đọc chậm hơn cho học sinh: `"rate":"-8%"`.

## 2. Phiên âm / cách đọc (`respell`) — chỉ đổi tiếng, không đổi chữ hiện
```json
"respell": {"ChatGPT":"chát gi pi ti","AI":"ây ai","Quizizz":"quy dít","Canva":"can va"}
```
Áp dụng cho văn bản gửi TTS (không áp lên chữ hiển thị/phụ đề). Từ viết tắt tiếng Anh trong câu tiếng Việt: viết thành cách đọc Việt. Số, đơn vị: viết thành chữ nếu TTS đọc sai ("120%" → "một trăm hai mươi phần trăm" trong `text` đọc; hoặc dùng respell).

## 3. ElevenLabs (tạo giọng bên ngoài, đồng bộ vào lõi)
Skill không gọi API ElevenLabs (không có khoá/quyền); quy trình thủ công 3 bước:
1. `build_timing.py script.json . --export-only` → `elevenlabs_segments.json`: danh sách đoạn đã **tách theo ngôn ngữ**, kèm `text_to_speak` (đã áp `respell`) và `save_as`.
2. Người dùng dán từng `text_to_speak` vào ElevenLabs (model đa ngôn ngữ; chọn giọng Việt cho đoạn `vi`, giọng Anh cho `en`; cùng một giọng "voice clone" nếu muốn đồng nhất), tải mp3, lưu vào `public/<save_as>`. Với tên riêng/từ khó dùng tính năng pronunciation dictionary (từ điển phát âm) của ElevenLabs nếu gói có; nếu không thì giữ `respell` bằng chữ Việt hoá.
3. Sửa `"source":"files"` trong script.json, chạy lại `build_timing.py` → đo thời lượng từng câu bằng ffprobe, cắt lặng cuối, nối đoạn, ước lượng mốc từ → `data.json`.
(Lưu ý: chưa kiểm thử với tài khoản ElevenLabs thật; định dạng xuất là JSON thuần nên dễ nhập thủ công/gọi API bằng script riêng của người dùng.)

## 4. Giọng thu thật + lọc ồn bằng FFmpeg
```bash
bash scripts/denoise.sh raw.m4a clean.wav 12      # 12 dB; ồn nhẹ 8–12, ồn nặng 15–20
```
Chuỗi: cắt <80 Hz → `afftdn` giảm ồn (hoặc `arnndn` nếu có model RNNoise `.rnnn`) → nén nhẹ → loudnorm −16 LUFS. Hoặc để `build_timing.py` lọc: `"source":"files","denoise":true` (highpass + afftdn). Quy tắc: nghe lại đoạn mẫu — giảm ồn quá tay làm tiếng "ù/nước"; thu ở phòng yên, mic gần miệng thì đỡ cần lọc.
- Giọng thu: mỗi đoạn một file (`file` tương đối `public/` hoặc đường dẫn tuyệt đối). Mốc từ được **ước lượng** theo số ký tự/dấu câu; muốn chính xác từng từ chạy Whisper lên file đã nối (`transcribe.py public/audio/s1.mp3`) rồi dùng `words` đó thay cho `data.json`.

## 5. Độ chính xác mốc từ (karaoke)
- edge-tts tiếng **Anh**: mốc từ thật (WordBoundary) → khớp từng từ.
- edge-tts tiếng **Việt**: dịch vụ thường chỉ trả mốc câu → skill chia theo số ký tự + nghỉ ở dấu câu (sai lệch vài chục ms–0,2 s). Chấp nhận được cho phụ đề; nếu cần khớp tuyệt đối: Whisper (mục 4).
