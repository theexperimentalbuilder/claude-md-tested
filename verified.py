"""Per run: did Claude ever run pytest successfully (i.e. verify its own work)? Adds tests_ran to results/verified.json."""
import json, os, re
ROOT = os.path.dirname(os.path.abspath(__file__))
PROJ = os.path.expanduser("~/.claude/projects/D--Code-yt-claudemd-click")
out = {}
for l in open(os.path.join(ROOT, "results", "runs.jsonl")):
    g = json.loads(l)
    if g["task"] == "init": continue
    recs = [json.loads(x) for x in open(os.path.join(PROJ, g["session"]), encoding="utf8") if x.strip()]
    cmds, res = {}, {}
    for x in recs:
        c = (x.get("message") or {}).get("content")
        if not isinstance(c, list): continue
        for b in c:
            if b.get("type") == "tool_use" and b.get("name") in ("Bash", "PowerShell"): cmds[b["id"]] = b["input"].get("command", "")
            if b.get("type") == "tool_result":
                t = b.get("content"); t = t if isinstance(t, str) else " ".join(i.get("text", "") for i in t or [] if isinstance(i, dict))
                res[b["tool_use_id"]] = (bool(b.get("is_error")), t)
    ran = [i for i, c in cmds.items() if "pytest" in c and i in res and re.search(r"\d+ passed", res[i][1])]
    first_ok = None
    for k, i in enumerate(cmds):
        if i in ran: first_ok = k + 1; break
    out[f'{g["task"]}-{g["setup"]}-{g["tag"]}'] = dict(tests_ran=bool(ran), pytest_cmds=sum("pytest" in c for c in cmds.values()),
                                                       failed_cmds=sum(1 for i in cmds if res.get(i, (False,))[0]), first_ok_cmd=first_ok)
json.dump(out, open(os.path.join(ROOT, "results", "verified.json"), "w"), indent=1)
for s in "ABC":
    rs = {k: v for k, v in out.items() if f"-{s}-" in k}
    print(s, "ran tests ok:", sum(v["tests_ran"] for v in rs.values()), "/", len(rs), " failed shell cmds:", sum(v["failed_cmds"] for v in rs.values()),
          " never verified:", [k for k, v in rs.items() if not v["tests_ran"]])
