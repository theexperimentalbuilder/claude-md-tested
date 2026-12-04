"""Generate the ElevenLabs voiceover, one mp3 per VO paragraph, then refresh timings.
Usage:
  set ELEVENLABS_API_KEY (and optionally ELEVENLABS_VOICE_ID, default "Adam")
  python video/generate_vo.py            # all missing paragraphs
  python video/generate_vo.py vo05 vo18  # re-generate specific ones
Then: python video/build_vo.py && (cd video && npx remotion render src/index.tsx Main out/final.mp4)

Uses request stitching (previous/next text) so the voice sounds continuous across paragraphs.
"""
import json, os, sys, urllib.request

ROOT = os.path.dirname(os.path.abspath(__file__))
_env = next((p for p in (os.path.join(ROOT, "..", ".env"), "D:/Code/yt-codemode/.env") if os.path.exists(p)), "")  # KEY=value lines, gitignored
if os.path.exists(_env):
    for line in open(_env, encoding="utf8"):
        if "=" in line and not line.lstrip().startswith("#"):
            k, v = line.strip().split("=", 1); os.environ.setdefault(k.strip(), v.strip().strip('"'))
KEY = os.environ.get("ELEVENLABS_API_KEY") or sys.exit("Put ELEVENLABS_API_KEY=... in .env at the repo root first.")
VOICE = os.environ.get("ELEVENLABS_VOICE_ID", "B5TINlEiQB4GrqpLijjQ")  # "Justin - Warm"
MODEL = os.environ.get("ELEVENLABS_MODEL", "eleven_v4")
vo = json.load(open(os.path.join(ROOT, "src", "vo.json"), encoding="utf8"))
outdir = os.path.join(ROOT, "public", "vo"); os.makedirs(outdir, exist_ok=True)
only = set(sys.argv[1:])

for i, v in enumerate(vo):
    path = os.path.join(outdir, f"{v['id']}.mp3")
    if (only and v["id"] not in only) or (not only and os.path.exists(path)):
        continue
    body = {
        "text": v["text"], "model_id": MODEL,
        "voice_settings": {"stability": 0.45, "similarity_boost": 0.8, "style": 0.0, "use_speaker_boost": True},
        "previous_text": vo[i - 1]["text"] if i else None,
        "next_text": vo[i + 1]["text"] if i + 1 < len(vo) else None,
    }
    if os.environ.get("ELEVENLABS_STITCH", "1") == "0":
        body.pop("previous_text"); body.pop("next_text")
    req = urllib.request.Request(
        f"https://api.elevenlabs.io/v1/text-to-speech/{VOICE}?output_format=mp3_44100_128",
        data=json.dumps(body).encode(), headers={"xi-api-key": KEY, "Content-Type": "application/json"})
    with urllib.request.urlopen(req) as r, open(path, "wb") as fh:
        fh.write(r.read())
        cost = r.headers.get("character-cost")
    print("wrote", path, "credits:", cost)
print("done. Now run: python video/build_vo.py")
