"""Details for the script: which tests broke, what test commands each setup ran, first-try failures."""
import csv, json, os, re, subprocess
ROOT = os.path.dirname(os.path.abspath(__file__))
PROJ = os.path.expanduser("~/.claude/projects/D--Code-yt-claudemd-click")
WT = os.path.join(ROOT, "inspect-wt"); PIN = open(os.path.join(ROOT, "PIN")).read().strip()
PY = os.path.join(ROOT, "click", ".venv", "Scripts", "python.exe")
rows = list(csv.DictReader(open(os.path.join(ROOT, "results", "results.csv"))))
runs = {json.loads(l)["session"][:8]: json.loads(l) for l in open(os.path.join(ROOT, "results", "runs.jsonl")) if json.loads(l).get("session")}
out = []
for r in rows:
    g = runs[r["session"]]
    recs = [json.loads(l) for l in open(os.path.join(PROJ, g["session"]), encoding="utf8") if l.strip()]
    cmds, errs = [], 0
    results = {}
    for x in recs:
        m = x.get("message") or {}
        for b in m.get("content") or [] if isinstance(m.get("content"), list) else []:
            if b.get("type") == "tool_use" and b.get("name") in ("Bash", "PowerShell"):
                cmds.append((b["id"], b["input"].get("command", "")))
            if b.get("type") == "tool_result":
                c = b.get("content"); c = c if isinstance(c, str) else " ".join(i.get("text", "") for i in c or [] if isinstance(i, dict))
                results[b.get("tool_use_id")] = (b.get("is_error"), c[:200])
    failed_cmds = [(c[:90], results.get(i, (None, ""))[1][:90]) for i, c in cmds if results.get(i, (False,))[0]]
    broke = ""
    if r["suite_ok"] == "0":
        subprocess.run(["git", "-C", WT, "reset", "-q", "--hard", PIN]); subprocess.run(["git", "-C", WT, "clean", "-qfdx"])
        subprocess.run(["git", "-C", WT, "apply", os.path.join(ROOT, "diffs", f'{r["task"]}-{r["setup"]}-{r["round"]}.diff')])
        env = {k: v for k, v in os.environ.items() if not k.startswith("CLAUDE")} | {"PYTHONPATH": os.path.join(WT, "src")}
        p = subprocess.run([PY, "-m", "pytest", "-q", "-p", "no:cacheprovider", "tests"], cwd=WT, env=env, capture_output=True, text=True)
        broke = "; ".join(re.findall(r"FAILED (\S+)", p.stdout))
    full_suite = any(re.search(r"pytest(?!.*tests/\S+\.py)(?!.*::)(?!.*-k)", c) for _, c in cmds)
    out.append(dict(run=f'{r["task"]}-{r["setup"]}-{r["round"]}', n_cmds=len(cmds), failed=len(failed_cmds), full_suite=full_suite,
                    broke=broke, failed_cmds=failed_cmds, cmds=[c[:110] for _, c in cmds]))
json.dump(out, open(os.path.join(ROOT, "results", "details.json"), "w"), indent=1)
for o in out:
    print(o["run"], "cmds", o["n_cmds"], "failed", o["failed"], "full_suite", o["full_suite"], "BROKE:", o["broke"])
    for c in o["failed_cmds"]: print("     x", c)
