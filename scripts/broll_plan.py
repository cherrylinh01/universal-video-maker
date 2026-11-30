#!/usr/bin/env python3
"""Tự chèn B-roll theo từ khoá: aroll.json + thư mục B-roll -> điền "cues" trong aroll.json.

Dùng: python broll_plan.py aroll.json public/broll [--len 2.6] [--gap 3] [--max-cover 0.4] [--first 2]
Cách khớp: mỗi file B-roll có thẻ (tags) lấy từ TÊN FILE ("coffee-pour_cup.mp4" -> coffee,pour,cup)
và/hoặc broll/library.json: [{"file":"a.mp4","tags":["cà phê","coffee"]}]. Từ trong transcript (bỏ từ dừng,
bỏ dấu khi so) trùng thẻ -> chèn tại thời điểm từ đó. Mỗi file dùng tối đa 2 lần, không sát nhau, không phủ quá
--max-cover tổng thời lượng, và không chèn trong --first giây đầu (giữ mặt người nói). Luôn xem lại cues.json.
"""
import json, os, re, sys, unicodedata
def arg(n,d): return float(sys.argv[sys.argv.index(n)+1]) if n in sys.argv else d
A, B = sys.argv[1], sys.argv[2]; L = arg("--len",2.6); GAP = arg("--gap",3); MAXC = arg("--max-cover",0.4); FIRST = arg("--first",2)
STOP = set("the a an and or but of to in on at for is are was were be i you he she it we they this that with as by from my your our their có là và của cho một những các này đó khi thì mà để được trong với không cũng rất đã sẽ đang như ở".split())
def norm(s): return re.sub(r"[^\w]","",unicodedata.normalize("NFD",s.lower()).encode("ascii","ignore").decode())
data = json.load(open(A)); lib = []
lj = os.path.join(B,"library.json")
if os.path.exists(lj): lib = json.load(open(lj))
have = {x["file"] for x in lib}
for f in sorted(os.listdir(B)):
    if f in have or not f.lower().endswith((".mp4",".mov",".webm",".jpg",".jpeg",".png")): continue
    lib.append({"file":f,"tags":[t for t in re.split(r"[-_. ]+",os.path.splitext(f)[0]) if t and not t.isdigit()]})
base = os.path.relpath(B, os.path.join(os.path.dirname(os.path.abspath(A)),"public"))
tags = [(x["file"],[norm(t) for t in x["tags"]]) for x in lib]
used, cues, last_end, covered = {}, [], -99, 0.0
for w in data["words"]:
    k = norm(w["w"])
    if not k or k in STOP or w["s"] < FIRST or w["s"] < last_end + GAP: continue
    for f,tg in tags:
        if k in tg and used.get(f,0) < 2 and covered+L <= MAXC*data["durationSec"]:
            end = min(w["s"]+L, data["durationSec"]-0.3)
            if end - w["s"] < 1.2: continue  # sát cuối video: bỏ cue quá ngắn
            cues.append({"start":round(w["s"],2),"end":round(end,2),"file":f"{base}/{f}","type":"image" if f.lower().endswith((".jpg",".jpeg",".png")) else "video","kw":w["w"]})
            used[f]=used.get(f,0)+1; last_end=end; covered+=end-w["s"]; break
data["cues"]=cues; json.dump(data, open(A,"w"), ensure_ascii=False, indent=1)
print(f"{len(cues)} cue B-roll, phủ {covered:.1f}s/{data['durationSec']}s:"); [print(" ",c["start"],c["end"],c["file"],"←",c["kw"]) for c in cues]
