"""Word timings for the Shorts + transcription QA of every VO paragraph.
Usage: ../.venv-asr/Scripts/python words.py   -> src/words.json, out/vo_qa.txt"""
import json, os, re, difflib, subprocess
import numpy as np
from faster_whisper import WhisperModel

ROOT = os.path.dirname(os.path.abspath(__file__))
vo = json.load(open(os.path.join(ROOT, "src", "vo.json"), encoding="utf8"))
m = WhisperModel("small.en", device="cpu", compute_type="int8")
norm = lambda s: re.sub(r"[^a-z0-9 ]", "", s.lower().replace("-", " ")).split()
words, qa = {}, []
for v in vo:
    # decode with ffmpeg (the bundled PyAV rejects faster-whisper's open() arguments)
    raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", os.path.join(ROOT, "public", "vo", f"{v['id']}.mp3"),
                          "-f", "f32le", "-ac", "1", "-ar", "16000", "-"], capture_output=True, check=True).stdout
    segs, _ = m.transcribe(np.frombuffer(raw, np.float32), word_timestamps=True, language="en")
    ws = [[round(w.start, 2), round(w.end, 2), w.word.strip()] for s in segs for w in s.words]
    words[v["id"]] = ws
    heard = " ".join(w[2] for w in ws)
    a, b = norm(v["text"]), norm(heard)
    ratio = difflib.SequenceMatcher(None, a, b).ratio()
    diffs = [f"{' '.join(a[i1:i2])!r} -> {' '.join(b[j1:j2])!r}" for op, i1, i2, j1, j2 in difflib.SequenceMatcher(None, a, b).get_opcodes() if op != "equal"]
    qa.append(f"{v['id']} {ratio:.2f}  " + " | ".join(diffs))
    print(qa[-1][:200], flush=True)
json.dump(words, open(os.path.join(ROOT, "src", "words.json"), "w", encoding="utf8"))
open(os.path.join(ROOT, "out", "vo_qa.txt"), "w", encoding="utf8").write("\n".join(qa) + "\n")
