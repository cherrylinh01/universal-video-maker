# Style presets (10 phong cách)

Mọi preset dùng chung: lõi thời gian (`data.json`), phụ đề karaoke trong vùng an toàn (trừ preset tự vẽ phụ đề — ghi rõ), SFX (`meta.autoSfx:true`), `meta.aspect` 16:9/9:16, `meta.debugSafe`, nhạc nền (`meta.music`, `meta.musicVol`), `meta.bpm`.
`visual` nằm trong từng cảnh của script.json. Mục (item/bullet/card/node) xuất hiện theo lời đọc: có `key` (từ khoá trong lời đọc) thì hiện đúng lúc nói từ đó, không thì chia đều.
**Trộn 2 preset trong một video**: đặt `"preset":"tên"` ở cấp cảnh (ghi đè `meta.preset`); cùng `aspect`; tối đa 2 preset. Ví dụ `examples/combo-edu-code/`.

Vùng an toàn chung (`core/layout.ts`): 16:9 lề 120/80, phụ đề đáy ≈ y1010; 9:16 lề trái 65, **phải 150**, **trên 230**, **dưới 420**, phụ đề đáy ≈ y1480. Chi tiết `visual-rules.md`.

## Bảng nhận diện

| Preset | Dùng khi | Từ khoá yêu cầu điển hình | Khung nên dùng | `visual.kind` |
|---|---|---|---|---|
| `educational-clean` | bài giảng, hướng dẫn thao tác từng bước | bài giảng, hướng dẫn, các bước, tutorial, slide, giáo viên, học sinh | 16:9 | title · steps · summary |
| `stickman-2d` | kể chuyện/giải thích khái niệm bằng nhân vật | người que, hoạt hình đơn giản, hội thoại, kể chuyện, giải thích khái niệm | 16:9 | (bg + actors + items) |
| `saas-tech` | giới thiệu sản phẩm/phần mềm | sản phẩm, app, SaaS, startup, ra mắt, tính năng, quảng cáo công nghệ | 16:9 / 9:16 | hero · features · stat · ui |
| `aroll-broll` | có video quay sẵn | video quay, A-roll, B-roll, phỏng vấn, vlog, phụ đề video có sẵn | cả hai | (Aroll) |
| `vox-explainer` | phân tích tin tức/địa lý/lịch sử | tin tức, phân tích, bản đồ, lịch sử, địa lý, vì sao…, explainer, phóng sự | 16:9 | collage · map · stat |
| `kinetic-typography` | trích dẫn, trailer, recap sự kiện | trích dẫn, quote, trailer, recap, chữ chuyển động, lyric, nhịp nhạc | 9:16 / 16:9 | (words) |
| `short-form-hook` | video dọc ngắn | TikTok, Reels, Shorts, video ngắn, viral, hook, 15–60 giây | 9:16 | (bg + hook) |
| `data-storytelling` | phân tích số liệu/so sánh | số liệu, biểu đồ, thống kê, báo cáo, so sánh, vs, tăng trưởng, doanh thu | 16:9 | bars · line · counter · versus |
| `code-terminal` | kỹ thuật/lập trình/AI | code, lập trình, terminal, lệnh, CLI, API, cài đặt, debug, hướng dẫn AI/dev | 16:9 | terminal · code |
| `whiteboard-sketch` | tóm tắt sách/đào tạo nội bộ | tóm tắt sách, đào tạo, mindmap, sơ đồ tư duy, quy trình, bảng trắng, onboarding | 16:9 | title · mindmap · flow |
| `educational-classic` *(từ skill cũ)* | video hướng dẫn giấy cắt có nhân vật + ảnh chụp màn hình công cụ, giữ nguyên giao diện cũ | hướng dẫn viết prompt AI, giáo viên THCS, nhân vật giáo viên, giống Fliki nhưng sạch, chèn vào slide | 16:9 | (TutorialV2) |
| `paper-craft` *(legacy)* | hội thoại giấy cắt 2 người (tiếng Anh cho trẻ em) | giấy cắt, trẻ em, hội thoại tiếng Anh, từ vựng, Anna/Ben | 16:9 | (Fruit) |
| `ai-3d-overlay` *(legacy)* | hậu kỳ clip 3D do Gemini/Veo | Veo, Gemini, 3D Pixar, nối clip | 16:9 | (Overlay) |

Quy tắc ánh xạ và kết hợp: xem `SKILL.md` mục "Chọn preset".

---

## #1 `educational-clean`
> Khác `educational-classic` (mục Legacy): `educational-clean` là giao diện tối giản nền trắng, Times New Roman, do lõi `build_timing.py` tự sinh thời gian; còn `educational-classic` là giao diện giấy cắt + Playfair Display của skill cũ.
- **Bảng màu:** nền `#FFFFFF`; mực `#111827`; phụ `#4B5563`; nhấn xanh `#1D4ED8`; kẻ `#E5E7EB`; highlight đỏ `#EF4444`; phụ đề nền `rgba(17,24,39,.82)`, từ đã đọc `#FDE047`.
- **Font:** **Times New Roman** (stack `Times New Roman, Times, Tinos, Liberation Serif`), đủ dấu Việt. Tiêu đề 84px bold (9:16: 76), bullet 46px, chip bước 36px in hoa.
- **Bố cục/vùng an toàn:** 16:9 — cột trái 44% (chip bước → tiêu đề → bullet), cột phải ảnh chụp màn hình; 9:16 — tiêu đề → ảnh → bullet dọc, đáy ở `h−560` (trên dải phụ đề). Đường kẻ mảnh phía trên.
- **Chuyển động:** fade-in 0,3 s; bullet trượt lên 22px + hiện theo `key`/chia đều; bullet đang nói in đậm; highlight đỏ phóng lên sau 0,6 s kèm làm mờ phần còn lại.
- **Âm thanh:** chỉ giọng đọc; `autoSfx` không dùng; nhạc nền (nếu có) ≤ 0.10 để chữ rõ.
```json
{"kind":"title","title":"…","sub":"…"}
{"kind":"steps","step":1,"stepLabel":"Bước","title":"…","bullets":["…",{"text":"…","key":"từ khoá"}],
 "image":"images/a.png","imageRatio":1.6,"highlight":{"x":0.2,"y":0.28,"w":0.6,"h":0.1}}   // highlight: tỉ lệ 0–1 trên ảnh
{"kind":"summary","title":"Ghi nhớ","bullets":["…"]}                                       // dấu tích xanh
```
Ảnh trong `public/images/`; dùng ảnh chụp thật, crop sát.

## #2 `stickman-2d`
- **Bảng màu:** nền `#FAFAF7`; nét `#1C1917`; nhân vật tự chọn màu nét (gợi ý `#1D4ED8`, `#B91C1C`); lưới `#E7E5E4`; phụ đề nền `rgba(28,25,23,.8)`.
- **Font:** Be Vietnam Pro 800 (tiêu đề 72), 600 (bong bóng 40), 700 (tên 34).
- **Bố cục:** mặt đất tại `contentBottom−30`; nhân vật co theo khoảng trống (tiêu đề +120px, bong bóng +230px); `actors.x` 25–75%; `items` ở khoảng giữa; bong bóng neo trên đỉnh đầu 70px — không che mặt.
- **Chuyển động:** khớp (vai/khuỷu/hông/gối) nội suy 0,35 s giữa tư thế; nhép miệng theo mốc từ của `scene.speaker`; chớp mắt 3,4 s; `walk` lắc chân.
- **Âm thanh:** giọng đọc; có thể thêm `pop` thủ công qua `sfx`.
```json
{"bg":"plain|grid|board","title":"…","boardLines":["…"],
 "actors":[{"who":"An","name":"An","x":30,"pose":[{"at":0,"pose":"stand"},{"at":1.2,"pose":"point"}],
            "color":"#1D4ED8","accessory":"cap","flip":false,"scale":1,"bubble":"Hiểu rồi!"}],
 "items":[{"icon":"Apple","x":50,"y":34,"size":110,"color":"#DC2626","label":"…","key":"táo"}]}
```
Tư thế: `stand wave point pointup think shrug happy sad explain walk sit`; phụ kiện `cap glasses hair tie`. Cảnh cần `"speaker":"An"`. Thêm tư thế: sửa `POSES` (góc từ hướng thẳng xuống, dương = sang phải).

## #3 `saas-tech`
- **Bảng màu:** nền gradient `#1E2A5A → #0B1020 → #070A14` + lưới trắng 8%; chữ `#F8FAFC`; phụ `#94A3B8`; nhấn cyan `#22D3EE`, tím `#A78BFA`; thẻ kính `rgba(255,255,255,.10→.04)` viền `rgba(255,255,255,.18)`.
- **Font:** Be Vietnam Pro 800 (tiêu đề 92–108), 600–500 (nội dung 32–48).
- **Bố cục:** hero giữa; features lưới 3 cột (9:16: 1 cột) cao ≤ 440; stat số 200+ + biểu đồ cột; ui = cửa sổ app + nút gradient + con trỏ.
- **Chuyển động:** pop thẻ 0,45 s; camera zoom có `box` (không cắt vùng cần xem), dim thẻ không focus; số đếm lên; con trỏ di chuyển → click → sóng lan.
- **Âm thanh:** `autoSfx`: whoosh 0.35 đầu cảnh, pop 0.3–0.4 mỗi thẻ/dòng, click 0.6 khi bấm, ding 0.25 khi số liệu. Nhạc nền ≤ 0.12.
```json
{"kind":"hero","badge":"NEW","icon":"Rocket","title":"…","sub":"…"}
{"kind":"features","title":"…","focus":{"card":1},"cards":[{"icon":"Bell","title":"…","text":"…","key":"alerts"}]}
{"kind":"stat","label":"…","value":120,"prefix":"","suffix":"%","bars":[20,40,70,100],"sub":"…"}
{"kind":"ui","title":"App","button":"Bắt đầu","rows":[{"icon":"Database","text":"…"}],"cursor":{"at":4.2}}
```
Camera tự chọn: `"camera":{"from":{"x":.5,"y":.5,"z":1},"to":{"x":.3,"y":.4,"z":1.25}}`.

## #4 `aroll-broll`
- **Bảng màu:** nền đen (video chiếm toàn khung); phụ đề chữ trắng nền `rgba(0,0,0,.55)`, từ đã đọc `#FACC15`, từ khớp B-roll `#34D399`.
- **Font:** Be Vietnam Pro 700, 52 (16:9) / 64 (9:16).
- **Bố cục:** A-roll `object-fit: cover` (`style.focusX` căn vùng cắt khi 16:9→9:16); B-roll phủ toàn khung; phụ đề ở đáy vùng an toàn (`style.subYFrac` đổi nếu đè mặt).
- **Chuyển động:** B-roll mờ vào/ra 6 frame, zoom nhẹ 6%; không chèn trong `--first` giây đầu.
- **Âm thanh:** giữ tiếng A-roll gốc; B-roll tắt tiếng; (tuỳ chọn) lọc ồn A-roll bằng `denoise.sh` trước khi dựng; loudnorm ở `finish.sh`.
Composition riêng `Aroll` (props = `aroll.json`):
```bash
.venv/bin/python $SK/scripts/transcribe.py video.mp4 . --lang vi --model small [--denoise]   # -> aroll.json (+ copy video vào public/)
.venv/bin/python $SK/scripts/broll_plan.py aroll.json public/broll                            # chèn B-roll theo từ khoá
npx remotion render src/index.ts Aroll out/raw.mp4 --props=aroll.json
```
B-roll đặt tên theo từ khoá (`coffee-pour.mp4`) hoặc `public/broll/library.json`. `broll_plan.py`: `--first`, `--max-cover` (40%), `--gap`, mỗi file ≤ 2 lần; **xem lại cues rồi sửa tay**. Whisper `tiny/base` sai dấu Việt → dùng `small`+; sửa chính tả transcript trước khi render.

## #5 `vox-explainer`  (tin tức / địa lý / lịch sử)
- **Bảng màu:** giấy `#F3EDE0` + hạt giấy; mực `#161616`; đỏ nhấn `#E5322D`; vàng highlight `#FFD23F`; xám `#5A5448`; phụ đề nền `rgba(22,22,22,.8)`.
- **Font:** tiêu đề **Playfair Display 700** (76; gạch nền vàng "highlighter"), nhãn/chú thích Be Vietnam Pro 700–800 (28–56).
- **Bố cục:** tiêu đề trên trái; collage: ảnh viền trắng như ảnh in, xoay ±4°, tâm `x,y` (% khung), `w` % bề rộng, ≤ 4 ảnh; map: ảnh bản đồ trong khung viền đen, `contain` theo `imageRatio`, toạ độ highlight/mũi tên 0–1 **trên ảnh**; stat: số 150–200px giữa khung trên ảnh nền mờ 28%.
- **Chuyển động:** ảnh bay vào xoay (±12°→góc cuối) + Ken Burns 6%; highlight tô vàng 45% + viền đỏ nhịp thở; mũi tên vẽ dần (dashoffset) + nhãn; số liệu phóng 0.8→1.
- **Âm thanh:** whoosh 0.22 đầu cảnh, pop 0.3 mỗi ảnh/highlight/mũi tên, ding 0.3 khi số liệu; giọng đọc trầm, tốc độ −4%; nhạc nền ≤ 0.10, nhạc nền êm (piano/ambient).
```json
{"kind":"collage","title":"…","photos":[{"src":"images/a.jpg","x":28,"y":58,"w":26,"rot":-4,"caption":"…","key":"từ khoá"}]}
{"kind":"map","title":"…","image":"images/map.png","imageRatio":1.6,"highlights":[{"shape":"circle|rect","x":0.5,"y":0.45,"w":0.2,"h":0.2,"label":"…","key":"…"}],"arrows":[{"from":[.15,.7],"to":[.82,.25],"label":"…"}]}
{"kind":"stat","value":"3,2 triệu","label":"…","sub":"…","image":"images/bg.jpg"}
```
Bản đồ/ảnh phải là ảnh có giấy phép (Wikimedia, Natural Earth…); preset không tự vẽ bản đồ.

## #6 `kinetic-typography`  (trích dẫn / trailer / recap)
- **Bảng màu (tương phản cao, 4 cặp nền/chữ luân phiên):** `#0A0A0A/#FFFFFF`, `#FACC15/#0A0A0A`, `#FFFFFF/#0A0A0A`, `#E11D48/#FFFFFF`; chữ nhấn `accent` (`#FACC15`, hoặc `#E11D48` trên nền vàng).
- **Font:** Be Vietnam Pro **800 IN HOA**, 150 (9:16) / 190 (16:9), nhấn ×1.18, letterSpacing −2; tự co theo độ dài từ.
- **Bố cục:** tối đa `maxWords` (3) từ xếp dọc ở giữa vùng an toàn, từ hiện tại 100% — từ cũ mờ 28%; thanh tiến độ mảnh ở đáy vùng an toàn. **Phụ đề tắt** (`ownSubtitles`).
- **Chuyển động:** mỗi từ nảy từ 155% → 100% trong 0,14 s + xoay ±4°; **theo nhịp `meta.bpm`** (mặc định 120): toàn bộ phình 3,5% rồi co mỗi beat, loé trắng 12% đầu beat; đổi cặp màu mỗi 4 beat và khi gặp từ nhấn → chuyển cảnh nhanh. Cảnh nên 2–5 giây.
- **Âm thanh:** `meta.music` (file trong `public/`), `musicVol` 0.25–0.5 (nhạc là nhân vật chính, giọng đọc 1.0); whoosh 0.3 đầu cảnh, pop 0.5 ở từ nhấn. **bpm phải khớp nhạc** (đo bằng app/Tap tempo); cần chỉnh pha thì thêm `"lead"` cho cảnh đầu.
```json
{"emphasis":["Stop","perfect"],"accent":"#FACC15","pair":0,"maxWords":3,"bpm":120}
```
Lời đọc = nội dung chữ; có thể để im lặng (không giọng) bằng cách dùng `"source":"files"` với file câm hoặc đặt `"extra"` rồi chỉ dùng nhạc.

## #7 `short-form-hook`  (TikTok / Reels / Shorts)
- **Bảng màu:** nền ảnh/video/gradient (`grad:0–3`: tím-hồng-cam, xanh-chàm, lục-lam, cam-đỏ-tím); chữ trắng viền đen 10px; **tông nhấn `#FFE600`** (đổi bằng `tone`); hook chữ `#111` trên nền `tone`.
- **Font:** Be Vietnam Pro 800 IN HOA 112px (cụm), hook 58px.
- **Bố cục:** **chỉ 9:16.** Phụ đề **từng cụm 2–4 từ** (`chunk`, ngắt ở dấu câu) đặt **giữa vùng an toàn** (trung điểm giữa y=230 và y=1500 ≈ 865); hook ở đầu vùng an toàn trong 3 giây đầu; không có gì trong 230px trên/420px dưới/150px phải.
- **Chuyển động:** cắt khung mỗi `cutEvery` = 2,5 s (đổi ngẫu nhiên 2–3): luân phiên punch-in 1,14 ↔ 1,0 + trôi chậm 5%, đổi điểm tựa; cụm nảy 82%→100%; từ đang nói đổi màu nhấn. Khuyến nghị đổi `bg` mỗi cảnh (cảnh 3–6 giây).
- **Âm thanh:** giọng đọc nhanh hơn (`rate` +4…+8%), `lead`/`tail` ≤ 0.2 (cắt khoảng lặng); whoosh 0.3 + pop 0.4 ở hook; nhạc nền `musicVol` 0.12–0.2. Video ngắn: 15–60 giây, câu hook trong 3 giây đầu (lint cảnh báo hook >32 ký tự).
```json
{"hook":"3 LỖI HỌC TIẾNG ANH","bg":"images/a.jpg | video:broll/a.mp4 | grad:0","chunk":3,"cutEvery":2.5,"tone":"#FFE600"}
```

## #8 `data-storytelling`  (số liệu / so sánh)
- **Bảng màu:** nền sáng `#F8FAFC`; mực `#0F172A`; phụ `#64748B`; lưới `#E2E8F0`; thẻ `#FFFFFF`; **phân loại:** `#2563EB`, `#F97316`, `#0D9488`, `#DB2777`, `#7C3AED` (đủ tương phản trên nền sáng; không dùng đỏ-xanh lục đôi một); cúp `#F59E0B`.
- **Font:** Be Vietnam Pro 800 cho số (`tabular-nums` để số đếm không nhảy), 600 cho nhãn (38–42), tiêu đề 64.
- **Bố cục:** bars: nhãn trái – thanh – số (≤ 6 mục, tự sắp giảm dần); line: trục có lưới 5 mức, nhãn trục x, nhãn cuối đường; counter: 1–3 thẻ viền trên màu; versus: 2 thẻ đầu (màu riêng) + ≤ 5 hàng, bên thắng được tô nền nhạt + dấu tích, kết bằng cúp + tỉ số.
- **Chuyển động:** thanh mọc 0,9 s so le; đường vẽ dần theo thời lượng lời đọc; số đếm lên bằng `ease`; hàng versus hiện đúng lúc nói, tỉ số cập nhật theo hàng.
- **Âm thanh:** whoosh 0.25 đầu cảnh, ding 0.2 khi biểu đồ/bộ đếm bắt đầu, pop 0.35 mỗi hàng đối đầu; nhạc nền ≤ 0.10.
```json
{"kind":"bars","title":"…","unit":"","sort":true,"items":[{"label":"A","value":820,"color":"#2563EB"}]}
{"kind":"line","title":"…","unit":"","xLabels":["T1","T2"],"series":[{"name":"Mới","color":"#2563EB","points":[12,18]}]}
{"kind":"counter","title":"…","items":[{"label":"…","value":120000,"prefix":"","suffix":"%","icon":"Users"}]}
{"kind":"versus","left":{"name":"Pro","icon":"Zap","color":"#2563EB"},"right":{"name":"Basic"},"rows":[{"label":"Giá","l":199,"r":79,"unit":"","lowerBetter":true}]}
```
Quy tắc dữ liệu: **luôn ghi nguồn + đơn vị** trong `title`/lời đọc; trục bắt đầu từ 0 với biểu đồ cột; đừng đoán số — số liệu lấy từ người dùng.

## #9 `code-terminal`  (kỹ thuật / lập trình / AI)
- **Bảng màu (kiểu GitHub Dark):** nền khung `#010409`; cửa sổ `#0D1117`, thanh tiêu đề `#161B22`, viền `#30363D`; chữ `#E6EDF3`; lệnh/prompt xanh `#3FB950`; từ khoá `#D2A8FF`; chuỗi `#A5D6FF`; số `#FFA657`; tham số `-x` `#79C0FF`; chú thích `#8B949E`; dải highlight `rgba(255,214,10,.14)` + viền trái `#E3B341`.
- **Font:** monospace hệ thống (`ui-monospace, SF Mono, Menlo, Consolas, Liberation Mono`) 40px (9:16: 36), dòng cao ×1.55; phụ đề Be Vietnam Pro.
- **Bố cục:** cửa sổ rộng hết vùng an toàn, căn giữa dọc; đèn giao thông; số dòng (code); ≤ 10 dòng, dòng ≤ 50 ký tự (9:16: 28) — lint cảnh báo.
- **Chuyển động:** gõ chữ đều trong [lead+0.3, lead+0.8×lời]; con trỏ khối nhấp nháy 2 Hz; dòng `out` hiện tức thì sau lệnh; **highlight + zoom** ×1.5 (9:16 ×1.35) vào các dòng ở `highlightAt` (mặc định 60% lời đọc), các dòng khác mờ 55%; zoom giữ trọn bề rộng chữ (`box`).
- **Âm thanh:** click 0.3 lúc bắt đầu gõ, pop 0.4 khi highlight (không gắn tiếng phím từng ký tự — gây mệt); nhạc nền ≤ 0.08 hoặc không có.
```json
{"kind":"terminal","title":"Terminal","lines":[{"type":"cmd","text":"npm install"},{"type":"out","text":"added 148 packages","color":"#3FB950"}],"highlight":{"lines":[1]},"highlightAt":3.0}
{"kind":"code","file":"app.py","lang":"py|js|ts|bash|json","code":"def add(a, b):\n    return a + b\n","highlight":{"lines":[2]}}
```
Lệnh/đoạn code phải là **thật và đã chạy được**; viết tên lệnh trong `respell` để TTS đọc đúng ("npm" → "en pi em").

## #10 `whiteboard-sketch`  (tóm tắt sách / đào tạo nội bộ)
- **Bảng màu:** bảng `#FDFDFB` + khung `#CBD5E1`; bút đen `#1F2937`; màu bút luân phiên `#2563EB #DC2626 #16A34A #D97706 #7C3AED #0891B2`; phụ đề nền `rgba(31,41,55,.85)`.
- **Font:** **Patrick Hand** (chữ viết tay, có đủ dấu Việt; file đóng sẵn) 56 (nhánh), 84–140 (tiêu đề); icon lucide nét 2.2.
- **Bố cục:** mindmap: tâm giữa khung, 3–6 nhánh xếp quanh elip (rx 36% bề rộng, ry 36% chiều cao), mỗi nhánh một vòng "khoanh bút" + chữ; flow: ngang so le (16:9) hoặc dọc (9:16) nối mũi tên; tiêu đề gạch chân nguệch ngoạc.
- **Chuyển động:** nét **vẽ dần** (`stroke-dashoffset`, pathLength=1) 0,5–0,7 s, nét rung nhẹ có hạt (giống tay vẽ), mũi tên vẽ sau đường nối, chữ hiện sau khi khoanh xong; thứ tự theo mạch thoại (`key`).
- **Âm thanh:** `scribble` 0.3 mỗi nét (FFmpeg nhiễu dải cao + tremolo); giọng đọc bình tĩnh −4%; nhạc nền ≤ 0.08.
```json
{"kind":"title","title":"…","sub":"…"}
{"kind":"mindmap","center":{"text":"…","icon":"Brain"},"nodes":[{"text":"…","icon":"Eye","color":"#2563EB","key":"từ khoá"}]}
{"kind":"flow","title":"…","steps":[{"text":"…","icon":"Bell","key":"…"}]}
```
Mỗi nút ≤ 3 từ (dài hơn sẽ tràn khoanh); ≥ 3 và ≤ 6 nhánh.

---

## Legacy (gộp từ skill `tao-video-giao-duc`)
- **`educational-classic`** — giữ nguyên 100% video hướng dẫn cũ: composition `TutorialV2` (`src/legacy/TutorialV2.tsx` + `tutorialShots.ts`; dữ liệu `examples/tutorial-vi/`). Bảng màu `#0F172A/#0284C7/#2563EB/#F59E0B/#F0F9FF` trên nền kraft `#EBD3A4`; Playfair Display 700 (tiêu đề) + Be Vietnam Pro; bố cục tiêu đề căn phải trên nền gradient, nhân vật bên trái; khung ảnh chụp màn hình viền vàng 7px tâm (960,450) `contain`; giấy ghi chú 3 màu trên bảng lie; thẻ từ khoá; karaoke gạch chân. Đặc tả đầy đủ, lệnh chạy, quy tắc ảnh chụp: `references/paper-craft.md`. Chuẩn bị: `scripts/enable_tutorial_vi.sh`.
- `paper-craft` (giấy cắt, hội thoại 2 người, từ vựng): `src/legacy/Fruit.tsx` + `scripts/gen_voice.py` + `fruit_data.json`; 8 nhân vật (`npx remotion still src/index.ts Cast out/cast.png`). Chỉ 16:9.
- `ai-3d-overlay` (hậu kỳ clip Gemini/Veo): `references/style-3d-ai.md`, composition `Overlay` + `overlay.json`.

## Thêm preset mới (5 bước)
1. Tạo `src/presets/MyStyle.tsx` xuất `{Scene, font, sfx?, subStyle?, ownSubtitles?}` với `Scene: React.FC<PresetProps>` (`meta, scene, t(giây trong cảnh), w, h, aspect, safe`).
2. Đăng ký trong `PRESETS` ở `src/core/Universal.tsx`; thêm tên vào `PRESETS` của `scripts/lint_visual.py`.
3. Dùng `contentBottom()`, `safe`, `revealTimes()`, `isSpeaking()`, `Cam`, `Icon` — đừng tự đặt toạ độ ngoài vùng an toàn.
4. Mô tả đủ 5 mục (bảng màu, font, bố cục/vùng an toàn, chuyển động, âm thanh) + `visual` ở file này và dòng trong bảng nhận diện + `SKILL.md`.
5. Render still 16:9 và 9:16 với `debugSafe:true` trước khi dùng.
