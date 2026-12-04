"""Replace whisper's spelling with the script's words, keeping whisper's timings.
Fixes mis-hearings like "Claude" -> "clod"/"claw" in burned-in Shorts captions.
Usage: python align_words.py   (rewrites src/words.json; keeps src/words.raw.json)"""
import difflib, json, os, re, shutil
ROOT = os.path.dirname(os.path.abspath(__file__))
src = os.path.join(ROOT, "src", "words.json"); raw = os.path.join(ROOT, "src", "words.raw.json")
if not os.path.exists(raw): shutil.copy(src, raw)
W = json.load(open(raw, encoding="utf8"))
vo = {v["id"]: v["text"] for v in json.load(open(os.path.join(ROOT, "src", "vo.json"), encoding="utf8"))}
key = lambda s: re.sub(r"[^a-z0-9]", "", s.lower())
out = {}
for vid, ws in W.items():
    script = vo[vid].replace("slash init", "/init").split()
    a, b = [key(x) for x in script], [key(w[2]) for w in ws]
    res = []
    for op, i1, i2, j1, j2 in difflib.SequenceMatcher(None, a, b, autojunk=False).get_opcodes():
        if op == "equal":
            res += [[ws[j][0], ws[j][1], script[i]] for i, j in zip(range(i1, i2), range(j1, j2))]
        elif op in ("replace", "delete") and i2 > i1:
            # spread the script words over the whisper span (or right after the previous word)
            t0 = ws[j1][0] if j2 > j1 else (res[-1][1] if res else 0.0)
            t1 = ws[j2 - 1][1] if j2 > j1 else (ws[j1][0] if j1 < len(ws) else t0 + 0.3 * (i2 - i1))
            step = max(t1 - t0, 0.15 * (i2 - i1)) / (i2 - i1)
            res += [[round(t0 + k * step, 2), round(t0 + (k + 1) * step, 2), script[i]] for k, i in enumerate(range(i1, i2))]
    out[vid] = res
json.dump(out, open(src, "w", encoding="utf8"))
for vid in ("vo19", "vo13", "vo27"):
    print(vid, " ".join(w[2] for w in out[vid])[:110])
