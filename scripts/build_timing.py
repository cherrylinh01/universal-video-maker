#!/usr/bin/env python3
"""LÕI CHUNG: script.json -> giọng đọc + đo thời lượng từng câu + mốc từ -> data.json (frame-sync cho Remotion).

Dùng:
  python build_timing.py script.json [thư_mục_project=.] [--export-only]

script.json:
{
  "meta": {"preset":"educational-clean|stickman-2d|saas-tech", "aspect":"16:9|9:16", "fps":30,
           "title":"...", "subtitles":true, "autoSfx":false, "debugSafe":false, "lang":"vi"},
  "source": "edge-tts" | "files" | "elevenlabs",     # nguồn giọng (xem references/voice-bilingual.md)
  "rate": "-6%",                                      # chỉ edge-tts
  "voices": {"vi":"vi-VN-HoaiMyNeural","en":"en-US-AriaNeural"},   # theo ngôn ngữ; ghi đè bằng seg.voice
  "respell": {"Claude":"clốt","API":"ây pi ai"},      # chỉ đổi cách ĐỌC (TTS), không đổi chữ hiển thị
  "denoise": false,                                   # source=files: lọc ồn bằng FFmpeg
  "gap": 0.25, "lead": 0.35, "tail": 0.45,            # giây: nghỉ giữa các đoạn / trước / sau cảnh
  "scenes": [
    {"id":"s1", "speaker":"Anna",                    # speaker: tuỳ chọn (stickman dùng để nhép miệng)
     "say":[{"lang":"vi","text":"Xin chào"},{"lang":"en","text":"Hello","file":"raw/s1_1.mp3"}],
     "visual": {...}}                                # định dạng riêng của từng preset (references/styles-presets.md)
  ]
}
- Cảnh có "text": "..." + "lang" thay cho "say" nếu chỉ 1 đoạn.
- source=elevenlabs: chạy với --export-only để ghi elevenlabs_segments.json (đã tách theo ngôn ngữ + respell);
  tạo mp3 trên ElevenLabs, lưu đúng đường dẫn "file" rồi chạy lại với source "files".
- source=files: mỗi đoạn cần "file" (đường dẫn trong public/, vd raw/s1_0.mp3 hoặc đường dẫn tuyệt đối).
Ghi: public/audio/<id>.mp3 (đã nối đoạn + cắt lặng cuối), data.json (giây; Remotion đổi sang frame).
Cần: ffmpeg/ffprobe; pip install edge-tts (nếu source=edge-tts).
"""
import asyncio, hashlib, json, os, re, subprocess, sys, tempfile, wave

def run(cmd): subprocess.run(cmd, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE)

def probe_dur(p):
    return float(subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",p]).decode().strip())

def to_wav(src, dst, denoise=False):
    af = ["highpass=f=80","afftdn=nr=12:nf=-30"] if denoise else []
    cmd = ["ffmpeg","-y","-loglevel","error","-i",src,"-ac","1","-ar","24000"]
    if af: cmd += ["-af",",".join(af)]
    run(cmd+[dst])

def trim_tail(wav, thr="-45dB"):
    """Cắt lặng cuối (giữ 0.2s)."""
    out = wav.replace(".wav","_t.wav")
    run(["ffmpeg","-y","-loglevel","error","-i",wav,"-af",f"areverse,silenceremove=start_periods=1:start_threshold={thr},areverse","-ar","24000","-ac","1",out])
    d = probe_dur(out)
    return (out, d+0.2) if d > 0.3 else (wav, probe_dur(wav))

def silence_wav(path, sec):
    with wave.open(path,"wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(24000); w.writeframes(b"\x00\x00"*int(24000*sec))

def concat_wavs(paths, dst):
    with wave.open(dst,"wb") as o:
        for i,p in enumerate(paths):
            with wave.open(p,"rb") as r:
                if i==0: o.setparams(r.getparams())
                o.writeframes(r.readframes(r.getnframes()))

def distribute(text, dur):
    """Không có mốc từ thật (edge-tts tiếng Việt thường chỉ trả mốc câu): chia theo số ký tự + nghỉ ở dấu câu."""
    toks = text.split()
    wt = [len(t)+1+(5 if t[-1:] in ",.;:!?…" else 0) for t in toks]  # dấu câu = chỗ ngắt hơi
    tot = sum(wt) or 1
    t0, res = 0.0, []
    for t,x in zip(toks,wt):
        d = dur*x/tot
        res.append({"w":t,"s":round(t0,3),"e":round(t0+d,3)}); t0 += d
    return res

def align_events(text, ev, dur):
    toks = text.split()
    if ev and len(ev)==len(toks):
        return [{"w":t,"s":round(a,3),"e":round(b,3)} for t,(_,a,b) in zip(toks,ev)]
    if ev:  # lệch số từ (dấu câu, số...) -> chia theo tỉ lệ mốc thật
        end = ev[-1][2]; return [{**w,"s":round(w["s"]*end/dur,3),"e":round(w["e"]*end/dur,3)} for w in distribute(text,dur)]
    return distribute(text, dur)

async def edge_one(path, voice, rate, text):
    import edge_tts
    c = edge_tts.Communicate(text, voice, rate=rate, boundary="WordBoundary"); ev=[]
    with open(path,"wb") as f:
        async for x in c.stream():
            if x["type"]=="audio": f.write(x["data"])
            elif x["type"]=="WordBoundary": ev.append((x["text"], x["offset"]/1e7, (x["offset"]+x["duration"])/1e7))
    return ev

def edge_tts_retry(path, voice, rate, text):
    for k in range(5):  # edge-tts đôi khi treo -> timeout 60s + thử lại
        try: return asyncio.run(asyncio.wait_for(edge_one(path,voice,rate,text),60))
        except Exception as e: print("  thử lại", k+1, type(e).__name__, e)
    raise SystemExit(f"Không tạo được giọng: {text[:50]}")

def norm_scene(sc):
    if "say" not in sc: sc["say"] = [{"lang":sc.get("lang","vi"),"text":sc["text"]}]
    return sc

def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    spec = json.load(open(args[0])); root = args[1] if len(args)>1 else "."
    export_only = "--export-only" in sys.argv
    meta = {"preset":"educational-clean","aspect":"16:9","fps":30,"subtitles":True,"lang":"vi",**spec.get("meta",{})}
    source = spec.get("source","edge-tts"); rate = spec.get("rate","-6%"); voices = spec.get("voices",{})
    respell = spec.get("respell",{}); gap = spec.get("gap",0.25); lead = spec.get("lead",0.35); tail = spec.get("tail",0.45)
    pub = os.path.join(root,"public"); os.makedirs(os.path.join(pub,"audio"),exist_ok=True)
    def spoken(t):
        for a,b in respell.items(): t = re.sub(rf"\b{re.escape(a)}\b", b, t)
        return t

    if export_only:
        segs=[]
        for sc in map(norm_scene, spec["scenes"]):
            for k,s in enumerate(sc["say"]):
                segs.append({"id":f"{sc['id']}_{k}","lang":s["lang"],"voice":s.get("voice") or voices.get(s["lang"]),"text_to_speak":spoken(s["text"]),"display_text":s["text"],"save_as":s.get("file") or f"raw/{sc['id']}_{k}.mp3"})
        json.dump(segs, open(os.path.join(root,"elevenlabs_segments.json"),"w"), ensure_ascii=False, indent=1)
        print(f"Đã ghi elevenlabs_segments.json ({len(segs)} đoạn). Tạo mp3 và lưu vào public/<save_as>, rồi đặt source=files."); return

    scenes, t = [], 0.0
    tmp = tempfile.mkdtemp()
    cpath = os.path.join(pub,"audio",".timing_cache.json")
    cache = json.load(open(cpath)) if os.path.exists(cpath) and "--no-cache" not in sys.argv else {}
    newcache = {}
    for sc in map(norm_scene, spec["scenes"]):
        # vòng phản hồi: cảnh không đổi lời/giọng/tốc độ thì dùng lại mp3 + mốc từ (không gọi lại TTS)
        key = hashlib.sha1(json.dumps([sc["say"],voices,rate,respell,gap,source,spec.get("denoise")],sort_keys=True,ensure_ascii=False).encode()).hexdigest()
        mp3c = os.path.join(pub,"audio",f"{sc['id']}.mp3")
        if cache.get(sc["id"],{}).get("key") == key and os.path.exists(mp3c):
            c = cache[sc["id"]]; words, speech = c["words"], c["speech"]; newcache[sc["id"]] = c
            dur = round(lead+speech+tail+sc.get("extra",0),3)
            scenes.append({"id":sc["id"],"start":round(t,3),"dur":dur,"lead":lead,"speech":speech,"audio":f"audio/{sc['id']}.mp3","speaker":sc.get("speaker"),"lang":sc["say"][0]["lang"],"text":" ".join(x["text"] for x in sc["say"]),"words":[{**w,"s":round(w["s"]+lead,3),"e":round(w["e"]+lead,3)} for w in words],"visual":sc.get("visual",{}),"sfx":sc.get("sfx",[]),**({"preset":sc["preset"]} if sc.get("preset") else {})})
            print(f"{sc['id']}: {dur:.2f}s  (dùng lại, không đổi)"); t += dur; continue
        parts, words, cursor, texts = [], [], 0.0, []
        for k,s in enumerate(sc["say"]):
            raw = os.path.join(tmp,f"{sc['id']}_{k}.src"); wav = os.path.join(tmp,f"{sc['id']}_{k}.wav"); ev=None
            if source=="files":
                f = s["file"]; f = f if os.path.isabs(f) else os.path.join(pub,f)
                to_wav(f, wav, spec.get("denoise",False))
            else:
                voice = s.get("voice") or voices.get(s["lang"]) or sys.exit(f"thiếu voices['{s['lang']}']")
                ev = edge_tts_retry(raw, voice, rate, spoken(s["text"])); to_wav(raw, wav)
            wav2, dur = trim_tail(wav)
            ws = align_events(s["text"], ev, dur if ev is None else max(dur-0.2, 0.1))
            for w in ws: words.append({**w,"s":round(w["s"]+cursor,3),"e":round(w["e"]+cursor,3),"lang":s["lang"]})
            parts.append(wav2); cursor += dur
            if k < len(sc["say"])-1:
                g = os.path.join(tmp,f"g{sc['id']}_{k}.wav"); silence_wav(g,gap); parts.append(g); cursor += gap
            texts.append(s["text"])
        joined = os.path.join(tmp,f"{sc['id']}.wav"); concat_wavs(parts, joined)
        mp3 = os.path.join(pub,"audio",f"{sc['id']}.mp3")
        run(["ffmpeg","-y","-loglevel","error","-i",joined,"-c:a","libmp3lame","-q:a","2",mp3])
        speech = probe_dur(mp3)
        newcache[sc["id"]] = {"key":key,"speech":round(speech,3),"words":[dict(w) for w in words]}
        for w in words: w["s"] = round(w["s"]+lead,3); w["e"] = round(w["e"]+lead,3)
        dur = round(lead+speech+tail+sc.get("extra",0),3)
        scenes.append({"id":sc["id"],"start":round(t,3),"dur":dur,"lead":lead,"speech":round(speech,3),"audio":f"audio/{sc['id']}.mp3",
                       "speaker":sc.get("speaker"),"lang":sc["say"][0]["lang"],"text":" ".join(texts),"words":words,
                       "visual":sc.get("visual",{}),"sfx":sc.get("sfx",[]),**({"preset":sc["preset"]} if sc.get("preset") else {})})
        print(f"{sc['id']}: {dur:.2f}s  ({len(words)} từ)"); t += dur
    json.dump(newcache, open(cpath,"w"), ensure_ascii=False)
    out = {"meta":meta,"totalSec":round(t,3),"scenes":scenes}
    json.dump(out, open(os.path.join(root,"data.json"),"w"), ensure_ascii=False, indent=1)
    print(f"Tổng: {t:.1f}s = {round(t*meta['fps'])} frame @ {meta['fps']}fps -> data.json")
main()
