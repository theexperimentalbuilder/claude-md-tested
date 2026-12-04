"""Re-grade every saved diff sequentially (rules out interference between grading and live runs).
A suite failure is re-run once; only failures that reproduce count. Rewrites results/runs.jsonl (backup kept)."""
import json, os, shutil, subprocess, sys
ROOT = os.path.dirname(os.path.abspath(__file__))
src = os.path.join(ROOT, "results", "runs.jsonl")
shutil.copy(src, src + ".bak")
lines = [json.loads(l) for l in open(src)]
seen, out = set(), []
for g in lines:
    key = (g["task"], g["setup"], g["tag"])
    if g["task"] == "init" or g.get("status") != "done" or key in seen or g["tag"] == "probe":
        if g["task"] == "init" and g["tag"] != "probe": out.append(g)
        continue
    seen.add(key)
    d = os.path.join(ROOT, "diffs", f'{g["task"]}-{g["setup"]}-{g["tag"]}.diff')
    res = None
    for attempt in range(2):
        r = json.loads(subprocess.run([sys.executable, os.path.join(ROOT, "grade.py"), d, g["task"]], capture_output=True, text=True).stdout.strip().splitlines()[-1])
        if res is None: res = r
        if r["suite_ok"]: res["suite_ok"], res["suite_failed"] = True, 0; break
    if res["suite_ok"] != g.get("suite_ok") or res["hidden_ok"] != g.get("hidden_ok"):
        print("changed:", key, "suite", g.get("suite_ok"), "->", res["suite_ok"], "hidden", g.get("hidden_ok"), "->", res["hidden_ok"])
    g.update(res); out.append(g)
open(src, "w").write("".join(json.dumps(x) + "\n" for x in out))
print(len(out), "records")
