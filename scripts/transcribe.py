#!/usr/bin/env python3
"""A-roll: video/audio -> aroll.json (transcript có mốc từng từ) bằng Whisper.

Dùng: python transcribe.py video.mp4 [thư_mục_project=.] [--lang vi] [--model small] [--denoise]
Ghi: <project>/aroll.json {video, durationSec, fps, aspect, width, height, words:[{w,s,e}], segments:[{text,s,e}]}
Thứ tự thử: faster-whisper (pip install faster-whisper) -> openai-whisper (pip install openai-whisper) -> CLI `whisper`.
Model: tiny/base (nhanh, kém dấu tiếng Việt) | small (khuyên dùng) | medium/large-v3 (chính xác, chậm).
"""
import json, os, shutil, subprocess, sys, tempfile
def arg(n, d=None):
    return sys.argv[sys.argv.index(n)+1] if n in sys.argv else d
pos = [a for i,a in enumerate(sys.argv[1:],1) if not a.startswith("--") and (i<2 or not sys.argv[i-1].startswith("--") or sys.argv[i-1]=="--denoise")]
video = pos[0]; root = pos[1] if len(pos)>1 else "."
lang = arg("--lang"); model = arg("--model","small")
tmp = tempfile.mkdtemp(); wav = os.path.join(tmp,"a.wav")
af = ["-af","highpass=f=80,afftdn=nr=12:nf=-30"] if "--denoise" in sys.argv else []
subprocess.run(["ffmpeg","-y","-loglevel","error","-i",video,"-vn","-ac","1","-ar","16000",*af,wav],check=True)
pr = json.loads(subprocess.check_output(["ffprobe","-v","error","-select_streams","v:0","-show_entries","stream=width,height,r_frame_rate:format=duration","-of","json",video]))
st = pr["streams"][0]; num,den = map(int, st["r_frame_rate"].split("/")); fps = round(num/den)
words, segs = [], []
try:
    from faster_whisper import WhisperModel
    m = WhisperModel(model, device="cpu", compute_type="int8")
    it, info = m.transcribe(wav, language=lang, word_timestamps=True, vad_filter=True)
    for s in it:
        segs.append({"text":s.text.strip(),"s":round(s.start,3),"e":round(s.end,3)})
        for w in s.words: words.append({"w":w.word.strip(),"s":round(w.start,3),"e":round(w.end,3)})
    lang = info.language
except ImportError:
    try:
        import whisper
        r = whisper.load_model(model).transcribe(wav, language=lang, word_timestamps=True)
        lang = r["language"]
        for s in r["segments"]:
            segs.append({"text":s["text"].strip(),"s":round(s["start"],3),"e":round(s["end"],3)})
            for w in s["words"]: words.append({"w":w["word"].strip(),"s":round(w["start"],3),"e":round(w["end"],3)})
    except ImportError:
        sys.exit("Chưa cài Whisper. Chạy: pip install faster-whisper   (trong venv)")
w,h = st["width"], st["height"]
pubdir = os.path.join(os.path.abspath(root),"public"); os.makedirs(pubdir, exist_ok=True)
vabs = os.path.abspath(video)
if not vabs.startswith(pubdir + os.sep):  # Remotion chỉ đọc file trong public/
    import shutil; vabs = os.path.join(pubdir, "aroll" + os.path.splitext(video)[1]); shutil.copy(video, vabs)
out = {"video":os.path.relpath(vabs, pubdir),
       "durationSec":round(float(pr["format"]["duration"]),3),"fps":fps,"width":w,"height":h,"lang":lang,
       "aspect":"9:16" if h>w else "16:9","words":words,"segments":segs,"cues":[]}
json.dump(out, open(os.path.join(root,"aroll.json"),"w"), ensure_ascii=False, indent=1)
print(f"{len(words)} từ, {len(segs)} đoạn, ngôn ngữ {lang} -> aroll.json. Xem lại transcript, sửa từ sai trước khi dựng.")
