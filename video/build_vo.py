"""Extract VO paragraphs from SCRIPT.md -> video/src/vo.json, and (if present) real VO durations.
Usage: python video/build_vo.py
- vo.json: [{id, section, text, words, est_s, audio_s|null}]
- If video/public/vo/<id>.mp3 exists (generated later by ElevenLabs), its real length is used.
"""
import json, os, re, subprocess

ROOT = os.path.dirname(os.path.abspath(__file__))
script = open(os.path.join(ROOT, "..", "SCRIPT.md"), encoding="utf8").read()
body = script.split("## SCRIPT", 1)[1].split("\n---", 1)[0]
WPS = 2.55  # ElevenLabs default pace ~153 wpm; replaced by real lengths once audio exists

out, section, n = [], "", 0
for line in body.splitlines():
    m = re.match(r"### (\d+:\d+) — (.+)", line)
    if m: section = m.group(2).strip(); continue
    if line.startswith("**VO:**"):
        n += 1
        text = line[len("**VO:**"):].strip().replace("`", "")
        words = len(text.split())
        vid = f"vo{n:02d}"
        mp3 = os.path.join(ROOT, "public", "vo", f"{vid}.mp3")
        audio = None
        if os.path.exists(mp3):
            audio = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", mp3],
                                         capture_output=True, text=True).stdout.strip())
        out.append(dict(id=vid, section=section, text=text, words=words, est_s=round(words / WPS + 0.7, 2), audio_s=audio))

json.dump(out, open(os.path.join(ROOT, "src", "vo.json"), "w", encoding="utf8"), indent=1, ensure_ascii=False)
tot = sum((o["audio_s"] or o["est_s"]) for o in out)
print(f"{len(out)} VO paragraphs, {sum(o['words'] for o in out)} words, ~{tot/60:.1f} min")
for o in out: print(o["id"], f"{o['est_s']:5.1f}s", o["section"][:28].ljust(28), o["text"][:60])
