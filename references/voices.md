# Giọng edge-tts đã dùng / có sẵn

Tiếng Việt: `vi-VN-NamMinhNeural` (nam, đã dùng, rate -5%), `vi-VN-HoaiMyNeural` (nữ).

Tiếng Anh (đã kiểm tra có trong `edge-tts --list-voices`):
| Vùng | Nữ | Nam | Ghi chú |
|---|---|---|---|
| Anh (GB) | Sonia, Libby, Maisie | Ryan, Thomas | Sonia + Ryan: nghe "sang", đã dùng cho Anna/Ben |
| Mỹ (US) | Aria, Jenny, Ava, Emma, Michelle, Ana (giọng trẻ em) | Guy, Andrew, Brian, Christopher, Eric, Roger, Steffan | Aria + Guy: rõ, chuẩn cho học sinh |
| Úc (AU) | Natasha | WilliamMultilingual | |
| Canada | Clara | Liam | |
| Ireland | Emily | Connor | |
| Ấn Độ | Neerja, NeerjaExpressive | Prabhat | |
| Singapore / Philippines / NZ / Nam Phi | Luna / Rosa / Molly / Leah | Wayne / James / Mitchell / Luke | |

Hậu tố `Neural` bắt buộc: `en-GB-SoniaNeural`.

Gợi ý ghép cặp: Sonia+Ryan (Anh, sang), Aria+Guy (Mỹ, rõ), Natasha+William (Úc), Ana (bé gái) + Andrew để làm hội thoại trẻ em – người lớn. Giọng khác vùng giúp học sinh làm quen nhiều giọng nhưng nên giữ cùng vùng trong một bài cho dễ nghe.
Tốc độ: -8% … -5%; nghỉ giữa lượt 0,5 giây (hằng `GAP` trong `Fruit.tsx`).
Tên riêng/thương hiệu tiếng Việt: dùng `subs` đọc theo phiên âm (vd Prompt→"prôm", Blooket→"blu kết"); chữ hiển thị giữ nguyên.
