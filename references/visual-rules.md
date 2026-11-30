# Quy tắc chống "AI slop"

"AI slop" = hình lộn xộn, chữ đè lên mặt/nút, icon tự vẽ thô, bố cục ngẫu nhiên. Mọi preset đã tuân theo các quy tắc dưới đây; khi tự thêm hình/ảnh/preset phải giữ đúng.

## 1. Safe Zone (vùng an toàn) — `src/core/layout.ts`
Mọi chữ, icon, nhân vật quan trọng phải nằm trong vùng an toàn; vùng đỏ chỉ để nền/ảnh tràn.

| Khung | Kích thước | Lề trái | Lề phải | Trên | Dưới | Phụ đề |
|---|---|---|---|---|---|---|
| 16:9 | 1920×1080 | 120 | 120 | 80 | 80 (+ dải phụ đề ~190 khi bật phụ đề) | đáy ≈ y 1010, ≤44 ký tự/dòng, cỡ 52 |
| 9:16 | 1080×1920 | 65 | **150** (nút tim/bình luận/chia sẻ) | **230** (tên kênh, thanh trạng thái) | **420** (mô tả, nút, thanh tiến trình) | đáy ≈ y 1480, ≤24 ký tự/dòng, cỡ 64 |

- Bật `meta.debugSafe:true` → vẽ khung xanh (an toàn), vùng đỏ (cấm), đường xanh dương (đáy phụ đề) lên still để kiểm tra bằng mắt. **Tắt trước khi render thật.**
- Phụ đề luôn nằm trong vùng an toàn, nền mờ, tối đa 1 dòng hiển thị, từ đã đọc đổi màu.
- Nút/đối tượng bấm được của UI giả (preset saas-tech) không bị phụ đề/icon khác che; zoom camera dùng `box` để không cắt mất khung quan trọng.

## 2. Không đặt chữ/icon đè lên mặt nhân vật hoặc vùng nút bấm
- **Nhân vật (người que, 3D, A-roll):** chữ ở dải dưới hoặc trên đầu. Bong bóng thoại của `stickman-2d` neo phía trên đỉnh đầu (cao hơn 70px để tay giơ không chạm); icon/props đặt ở khoảng trống giữa nhân vật (`items.x` 40–60%), không đặt trong 12% quanh đầu.
- **A-roll:** mặt người nói thường ở nửa trên. Phụ đề ở đáy (mặc định). Nếu mặt ở thấp (người ngồi, cận cảnh) → `style.subYFrac` ≈ 0.12 (phụ đề lên trên) và kiểm still. B-roll toàn khung chỉ dùng khi không cần thấy mặt; không chèn trong vài giây đầu.
- **Watermark/logo của nền tảng AI** nằm ở góc: không che đè lên nó bằng chữ; đừng hướng dẫn xoá (xem `style-3d-ai.md`).
- Kiểm: xem still ở khung có nhân vật/mặt rõ nhất và khung có phụ đề dài nhất.

## 3. Icon vector chuẩn / ảnh thật, không tự vẽ minh hoạ thô
- Icon: **lucide** qua `<Icon name="Rocket"/>` (PascalCase, nét đều, tô màu theo chủ đề). Không dùng emoji (hiển thị khác nhau theo máy, trông rẻ); `lint_visual.py` báo lỗi nếu có emoji.
- Minh hoạ thao tác phần mềm: **ảnh chụp màn hình thật** (crop sát, có khung highlight), không tự vẽ giả UI trong preset giáo dục. Giả UI chỉ dùng cho preset saas-tech (khối kính trừu tượng + icon).
- Ảnh/video thực: dùng nguồn có giấy phép (Pexels, Pixabay, ảnh của chính người dùng). Ghi nguồn khi cần. Không dùng ảnh AI có chữ (chữ sai chính tả/dấu).
- Nhân vật: dùng bộ nhân vật dựng sẵn (người que, 8 nhân vật giấy cắt). Không vẽ thêm bằng `<path>` ngẫu nhiên; nếu cần thêm hãy thêm vào bộ rồi xem bảng `Cast`.

## 4. Chữ và bố cục
- Mỗi cảnh một ý. Tiêu đề ≤ 9 từ; bullet ≤ 10 từ (16:9) / ≤ 8 (9:16); ≤ 4 bullet; cỡ chữ nội dung ≥ 44px (16:9) / ≥ 46px (9:16) — đọc được trên điện thoại.
- Tương phản: chữ tối trên nền sáng (educational) hoặc chữ sáng trên nền tối (saas); không chữ xám nhạt dưới 16px-tương-đương.
- Không > 2 font; tiếng Việt dùng Times New Roman (educational) hoặc Be Vietnam Pro — luôn có dấu đầy đủ (kiểm still, nhất là ở/ờ/ỡ, "ươ").
- Chuyển động có mục đích: xuất hiện theo lời đọc, zoom vào đúng thứ đang nói. Không hiệu ứng trang trí ngẫu nhiên, không xoay/nhấp nháy liên tục.
- Ngắt cảnh: cảnh < 1,6 s hoặc > 14 s là dấu hiệu sai nhịp.

## 5. Quy trình kiểm bắt buộc trước khi render đầy đủ
1. `python3 scripts/lint_visual.py data.json` — không có LỖI (cảnh báo phải xem xét).
2. Still `debugSafe:true` cho: cảnh mở đầu, mỗi kiểu cảnh, cảnh phụ đề dài nhất, cảnh có nhân vật — 16:9 và 9:16 nếu xuất cả hai.
3. Soát bằng mắt: không chữ/icon trong vùng đỏ, không chạm mặt nhân vật, không chữ bị cắt, không dấu tiếng Việt lỗi.
4. Tắt `debugSafe`, render, `ffprobe` (kích thước, thời lượng), đo LUFS (`finish.sh`).
