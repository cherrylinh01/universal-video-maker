#!/usr/bin/env python3
"""Kiểm tra quy tắc chống "AI slop" trên data.json TRƯỚC khi render (xem references/visual-rules.md).
Dùng: python lint_visual.py data.json      -> in cảnh báo; thoát mã 1 nếu có LỖI.
"""
import json, re, sys
d = json.load(open(sys.argv[1])); m = d["meta"]; v916 = m["aspect"]=="9:16"
EMOJI = re.compile("[\U0001F300-\U0001FAFF☀-➿️]")
MAXB = 10 if not v916 else 8; MAXSUB = 42 if not v916 else 26
PRESETS = {"educational-clean","stickman-2d","saas-tech","vox-explainer","kinetic-typography","short-form-hook","data-storytelling","code-terminal","whiteboard-sketch"}
err, warn = [], []
used = {m["preset"]} | {sc["preset"] for sc in d["scenes"] if sc.get("preset")}
for p_ in used:
    if p_ not in PRESETS: err.append(f"preset '{p_}' không tồn tại (có: {', '.join(sorted(PRESETS))})")
if len(used) > 2: warn.append(f"đang trộn {len(used)} preset ({', '.join(sorted(used))}); khuyến nghị tối đa 2 để giữ nhất quán")
if "short-form-hook" in used and not v916: warn.append("short-form-hook nên dùng khung 9:16")
if "kinetic-typography" in used and m.get("subtitles", True): warn.append("kinetic-typography: nên đặt meta.subtitles=false (chữ chính là hình)")
for sc in d["scenes"]:
    i = sc["id"]; vis = sc.get("visual",{}); texts = [vis.get(k,"") for k in ("title","sub","caption","label")] + [b if isinstance(b,str) else b.get("text","") for b in vis.get("bullets",[])]
    for t in texts + [sc["text"]]:
        if EMOJI.search(t or ""): err.append(f"{i}: emoji trong chữ ('{t[:30]}') — dùng icon vector (lucide) thay emoji")
    if sc["dur"] < 1.6: warn.append(f"{i}: cảnh {sc['dur']}s quá ngắn, khó đọc")
    if sc["dur"] > 14: warn.append(f"{i}: cảnh {sc['dur']}s quá dài, nên cắt thành 2 cảnh")
    for b in vis.get("bullets",[]):
        t = b if isinstance(b,str) else b.get("text","")
        if len(t.split()) > MAXB: warn.append(f"{i}: bullet {len(t.split())} từ (>{MAXB}): '{t[:40]}…'")
    if len(vis.get("title","").split()) > 9: warn.append(f"{i}: tiêu đề >9 từ")
    for a in vis.get("actors",[]):
        if not (0 <= a.get("x",50) <= 100): err.append(f"{i}: nhân vật {a.get('who')} ngoài khung (x={a.get('x')})")
    for it in vis.get("items",[]):
        if "icon" in it and not re.fullmatch(r"[A-Z][A-Za-z0-9]+", it["icon"]): err.append(f"{i}: icon '{it['icon']}' phải là tên lucide (PascalCase), vd 'Rocket'")
    if v916 and any(len(w["w"])>18 for w in sc["words"]): warn.append(f"{i}: từ rất dài trong phụ đề 9:16")
    kn = vis.get("kind")
    for l in vis.get("lines", []):
        if len(l.get("text","")) > (30 if v916 else 56): warn.append(f"{i}: dòng terminal {len(l['text'])} ký tự (>{30 if v916 else 56}) — sẽ tràn cửa sổ")
    if kn == "code":
        for ln in str(vis.get("code","")).split("\n"):
            if len(ln) > (28 if v916 else 50): warn.append(f"{i}: dòng code {len(ln)} ký tự — sẽ tràn cửa sổ, ngắt dòng"); break
        if len(str(vis.get("code","")).strip().split("\n")) > 10: warn.append(f"{i}: code >10 dòng — khó đọc, tách cảnh hoặc dùng highlight+zoom")
    if kn == "mindmap" and not 3 <= len(vis.get("nodes",[])) <= 6: warn.append(f"{i}: mindmap nên có 3–6 nhánh")
    if kn == "bars" and len(vis.get("items",[])) > 6: warn.append(f"{i}: biểu đồ cột >6 mục")
    if kn == "versus" and len(vis.get("rows",[])) > 5: warn.append(f"{i}: versus >5 hàng")
    if kn == "counter" and len(vis.get("items",[])) > 3: warn.append(f"{i}: counter >3 số")
    if kn == "collage" and len(vis.get("photos",[])) > 4: warn.append(f"{i}: collage >4 ảnh — rối")
    pr = sc.get("preset") or m["preset"]
    if pr == "short-form-hook" and len(vis.get("hook","")) > 32: warn.append(f"{i}: hook >32 ký tự — khó đọc trong 3 giây")
    if not vis: warn.append(f"{i}: cảnh chưa có visual")
print("\n".join(["LỖI  "+e for e in err]+["CẢNH BÁO  "+w for w in warn]) or "Sạch: không có vi phạm.")
sys.exit(1 if err else 0)
