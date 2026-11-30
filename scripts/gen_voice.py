#!/usr/bin/env python3
"""Tạo giọng đọc nhiều người nói (edge-tts) + mốc thời gian từng từ + cắt lặng cuối.

Dùng:  python gen_voice.py script.json [thư_mục_project]
script.json:
{
  "rate": "-6%",                       # tốc độ chung (-8%..-5% nghe rõ, "sang")
  "voices": {"Anna": "en-GB-SoniaNeural", "Ben": "en-GB-RyanNeural"},
  "cast": {"Anna":"girl","Ben":"boy"},   # (tuỳ chọn) teacher|boy|girl|man|grandma|girl2|boy2|girl3
  "meta": {"label":"…","title":"…","sub":"…","endTitle":"…","endSub":"…","vocabTitle":"…"},  # chữ mở đầu/kết
  "subs": [["Quizizz","quy dít"]],     # (tuỳ chọn) thay cách đọc, chỉ ảnh hưởng tiếng, KHÔNG ảnh hưởng chữ hiển thị
  "lines": [{"who":"Anna","en":"Hello!","vi":"Xin chào!"}],   # "en" là chữ hiển thị+đọc; "vi" là dòng phụ (tuỳ chọn)
  "vocab": [{"who":"Anna","en":"a mango","vi":"xoài","key":"mango"}]  # (tuỳ chọn) phần từ vựng
}
Ghi: public/audio/fruit/t{i}.mp3 (lines), vt{i}.mp3 (vocab) và fruit_data.json
{lines:[{who,en,vi,tdur,ev:[[từ,bắt_đầu,kết_thúc],...]}], vocab:[...]}  -> Fruit.tsx đọc file này.
Cần: pip install edge-tts mutagen ; ffmpeg trong PATH.
"""
import asyncio, json, subprocess, sys, os
import edge_tts
from mutagen.mp3 import MP3

def main():
    spec = json.load(open(sys.argv[1]))
    root = sys.argv[2] if len(sys.argv) > 2 else "."
    out = os.path.join(root, "public/audio/fruit"); os.makedirs(out, exist_ok=True)
    rate = spec.get("rate", "-6%"); voices = spec["voices"]; subs = spec.get("subs", [])
    def tts_text(t):
        for a, b in subs: t = t.replace(a, b)
        return t

    async def one(path, who, text):
        c = edge_tts.Communicate(tts_text(text), voices[who], rate=rate, boundary="WordBoundary"); ev = []
        with open(path, "wb") as f:
            async for x in c.stream():
                if x["type"] == "audio": f.write(x["data"])
                elif x["type"] == "WordBoundary": ev.append((x["text"], x["offset"] / 1e7, (x["offset"] + x["duration"]) / 1e7))
        return ev

    def trim(src, dst, end):  # cắt phần lặng cuối, fade 80ms
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", src, "-t", f"{end:.3f}", "-af", f"afade=t=out:st={end-0.08:.3f}:d=0.08",
                        "-c:a", "libmp3lame", "-q:a", "2", dst], check=True)
        return MP3(dst).info.length

    async def run(items, prefix, tprefix):
        res = []
        for i, it in enumerate(items):
            raw = os.path.join(out, f"{prefix}{i}.mp3"); ev = None
            for _ in range(5):  # edge-tts đôi khi treo -> timeout + thử lại
                try: ev = await asyncio.wait_for(one(raw, it["who"], it["en"]), 60); break
                except Exception as e: print("retry", e)
            assert ev, f"không tạo được giọng cho: {it['en']}"
            ntok = len(it["en"].split())
            assert ntok == len(ev), f"số từ lệch ({ntok} chữ vs {len(ev)} mốc): '{it['en']}' — đổi cách viết/subs để mỗi từ đọc 1 mốc"
            tdur = trim(raw, os.path.join(out, f"{tprefix}{i}.mp3"), ev[-1][2] + 0.22)
            os.remove(raw)
            res.append({**it, "tdur": tdur, "ev": ev}); print(i, it["who"], round(tdur, 2), "s")
        return res

    lines = asyncio.run(run(spec["lines"], "l", "t"))
    vocab = asyncio.run(run(spec.get("vocab", []), "v", "vt")) if spec.get("vocab") else []
    json.dump({"cast": spec.get("cast", {}), "meta": spec.get("meta", {}), "lines": lines, "vocab": vocab}, open(os.path.join(root, "fruit_data.json"), "w"), ensure_ascii=False, indent=1)
    print("tổng thoại:", round(sum(l["tdur"] for l in lines), 1), "s")

main()
