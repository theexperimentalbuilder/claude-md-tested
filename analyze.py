"""Joins Claude Code session logs with the graded runs (results/runs.jsonl) and compares the three CLAUDE.md setups.
Usage: python analyze.py   -> prints per-run table + averages, writes results/results.csv and results/summary.json"""
import csv, json, os, statistics as st
from datetime import datetime

ROOT = os.path.dirname(os.path.abspath(__file__))
PROJ = os.path.expanduser("~/.claude/projects/D--Code-yt-claudemd-click")
# Sonnet 5.5, USD per million tokens (platform.claude.com pricing, Nov 2026)
P = dict(inp=2.00, w5m=2.50, w1h=4.00, read=0.10, out=10.00)
ts = lambda s: datetime.fromisoformat(s.replace("Z", "+00:00"))


def session_stats(path):
    recs = [json.loads(l) for l in open(path, encoding="utf8") if l.strip()]
    reqs, tools, times, reads, bash = {}, 0, [], 0, []
    for r in recs:
        if r.get("timestamp"): times.append(ts(r["timestamp"]))
        m = r.get("message") or {}
        if r.get("type") == "assistant":
            u, rid = m.get("usage"), r.get("requestId")
            if u and rid and (u.get("input_tokens", 0) + u.get("cache_read_input_tokens", 0) + u.get("cache_creation_input_tokens", 0)) > 0:
                reqs[rid] = u
            for b in m.get("content") or []:
                if isinstance(b, dict) and b.get("type") == "tool_use":
                    tools += 1
                    reads += b.get("name") in ("Read", "Grep", "Glob")
                    if b.get("name") in ("Bash", "PowerShell"): bash.append((b.get("input") or {}).get("command", ""))
    s = lambda k: sum(x.get(k, 0) or 0 for x in reqs.values())
    w1h = sum((x.get("cache_creation") or {}).get("ephemeral_1h_input_tokens", 0) for x in reqs.values())
    w5m = s("cache_creation_input_tokens") - w1h
    cost = (s("input_tokens") * P["inp"] + w5m * P["w5m"] + w1h * P["w1h"] + s("cache_read_input_tokens") * P["read"] + s("output_tokens") * P["out"]) / 1e6
    ctx = lambda u: u.get("input_tokens", 0) + u.get("cache_read_input_tokens", 0) + u.get("cache_creation_input_tokens", 0)
    v = list(reqs.values())
    failed_test_cmds = sum(1 for c in bash if "uv run" in c)
    return dict(api_calls=len(reqs), tool_calls=tools, read_calls=reads, bash_calls=len(bash), uv_attempts=failed_test_cmds,
                start_context=ctx(v[0]) if v else 0, final_context=ctx(v[-1]) if v else 0,
                input_total=s("input_tokens") + s("cache_read_input_tokens") + s("cache_creation_input_tokens"),
                output_tokens=s("output_tokens"), cost_usd=round(cost, 4),
                seconds=round((max(times) - min(times)).total_seconds()) if times else 0)


rows = []
for line in open(os.path.join(ROOT, "results", "runs.jsonl"), encoding="utf8"):
    g = json.loads(line)
    if g["task"] == "init" or not g.get("session") or g.get("status") != "done": continue
    row = dict(task=g["task"], setup=g["setup"], round=g["tag"], session=g["session"][:8],
               correct=int(bool(g.get("hidden_ok"))), hidden=f'{g.get("hidden_pass")}/{g.get("hidden_total")}',
               suite_ok=int(bool(g.get("suite_ok"))), changes_md=int(bool(g.get("changes_md"))),
               versionadded=int(bool(g.get("versionadded"))), tests_added=int(bool(g.get("tests_added"))))
    row.update(session_stats(os.path.join(PROJ, g["session"])))
    row["rules_followed"] = row["changes_md"] + row["versionadded"] + row["tests_added"]
    rows.append(row)
rows.sort(key=lambda r: (r["task"], r["setup"], r["round"]))
os.makedirs(os.path.join(ROOT, "results"), exist_ok=True)
if rows:
    with open(os.path.join(ROOT, "results", "results.csv"), "w", newline="") as fh:
        w = csv.DictWriter(fh, rows[0].keys()); w.writeheader(); w.writerows(rows)
cols = ["task", "setup", "round", "correct", "hidden", "suite_ok", "rules_followed", "start_context", "api_calls", "tool_calls", "uv_attempts", "cost_usd", "seconds"]
print(" | ".join(cols)); [print(" | ".join(str(r[c]) for c in cols)) for r in rows]

KEYS = ["correct", "suite_ok", "changes_md", "versionadded", "tests_added", "rules_followed", "start_context", "api_calls", "tool_calls", "read_calls", "cost_usd", "seconds", "input_total", "output_tokens", "uv_attempts"]
def agg(rs): return {k: round(st.mean(r[k] for r in rs), 4) for k in KEYS} | {"n": len(rs)}
summary = {"overall": {}, "by_task": {}}
for s in "ABC":
    rs = [r for r in rows if r["setup"] == s]
    if rs: summary["overall"][s] = agg(rs)
for t in sorted({r["task"] for r in rows}):
    summary["by_task"][t] = {s: agg([r for r in rows if r["task"] == t and r["setup"] == s]) for s in "ABC" if any(r["task"] == t and r["setup"] == s for r in rows)}
json.dump(summary, open(os.path.join(ROOT, "results", "summary.json"), "w"), indent=1)
print("\nOverall by setup (A none / B /init / C minimal):")
for s, a in summary["overall"].items():
    print(f"  {s}: n={a['n']} correct={a['correct']:.0%} suite_ok={a['suite_ok']:.0%} rules={a['rules_followed']:.2f}/3 "
          f"cost=${a['cost_usd']:.3f} start_ctx={a['start_context']:.0f} calls={a['api_calls']:.1f} time={a['seconds']:.0f}s uv={a['uv_attempts']:.1f}")
