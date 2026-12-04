"""Builds video/src/data.json from results + session logs, and fills {{PLACEHOLDERS}} in SCRIPT.template.md -> SCRIPT.md.
Usage: python build_data.py"""
import csv, json, os, re, subprocess
ROOT = os.path.dirname(os.path.abspath(__file__))
S = json.load(open(os.path.join(ROOT, "results", "summary.json")))
rows = list(csv.DictReader(open(os.path.join(ROOT, "results", "results.csv"))))
for r in rows:
    for k, v in r.items():
        try: r[k] = float(v) if "." in v else int(v)
        except (ValueError, TypeError): pass
O = S["overall"]
setups = "ABC"
uv = {s: int(sum(r["uv_attempts"] for r in rows if r["setup"] == s)) for s in setups}
suite_fail = {s: sum(1 for r in rows if r["setup"] == s and not r["suite_ok"]) for s in setups}
rules = {s: {k: sum(r[k] for r in rows if r["setup"] == s) for k in ("changes_md", "versionadded", "tests_added")} for s in setups}
n = {s: sum(1 for r in rows if r["setup"] == s) for s in setups}
correct = {s: sum(r["correct"] for r in rows if r["setup"] == s) for s in setups}

rec_len = {}
for f in sorted(os.listdir(os.path.join(ROOT, "rec"))):
    if f.endswith(".mp4"):
        d = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", os.path.join(ROOT, "rec", f)],
                           capture_output=True, text=True).stdout.strip()
        rec_len[f[:-4]] = round(float(d), 2)

ver = json.load(open(os.path.join(ROOT, "results", "verified.json")))
verified = {s: sum(v["tests_ran"] for k, v in ver.items() if f"-{s}-" in k) for s in setups}
failed_cmds = {s: sum(v["failed_cmds"] for k, v in ver.items() if f"-{s}-" in k) for s in setups}
read = lambda p: open(os.path.join(ROOT, p), encoding="utf8").read()
data = dict(
    verified=verified, failed_cmds=failed_cmds, overall=O, by_task=S["by_task"], n=n, correct=correct, uv=uv, suite_fail=suite_fail, rules=rules,
    runs=[{k: r[k] for k in ("task", "setup", "round", "correct", "suite_ok", "changes_md", "versionadded", "tests_added",
                              "cost_usd", "api_calls", "uv_attempts", "start_context", "seconds")} for r in rows],
    files=dict(B=read("claude-md/B-init.md"), C=read("claude-md/C-minimal.md")),
    rec_len=rec_len,
    repo=dict(name="pallets/click", commit=read("PIN").strip()[:7], src_files=17, src_lines=12839, tests_passing=2550),
)
json.dump(data, open(os.path.join(ROOT, "video", "src", "data.json"), "w", encoding="utf8"), indent=1, ensure_ascii=False)

# ---- spoken values for the script ----
ONES = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
TENS = "_ _ twenty thirty forty fifty sixty seventy eighty ninety".split()
def words(x):
    x = int(x)
    if x < 20: return ONES[x]
    if x < 100: return TENS[x // 10] + ("" if x % 10 == 0 else "-" + ONES[x % 10])
    return str(x)
def cents(usd):  # 0.1812 -> "eighteen point one cents"
    c = round(usd * 100, 1); i, d = int(c), int(round((c - int(c)) * 10))
    return f"{words(i)} point {words(d)} cents" if d else f"{words(i)} cents"
pct = lambda a, b: (a / b - 1) * 100
fill = {
    "CORRECT_ALL": "every one",
    "A_CORRECT": f"{correct['A']}/{n['A']}", "B_CORRECT": f"{correct['B']}/{n['B']}", "C_CORRECT": f"{correct['C']}/{n['C']}",
    "A_UV_TOTAL": words(uv["A"]), "B_UV_TOTAL": words(uv["B"]), "C_UV_TOTAL": words(uv["C"]),
    "A_COST": cents(O["A"]["cost_usd"]), "B_COST": cents(O["B"]["cost_usd"]), "C_COST": cents(O["C"]["cost_usd"]),
    "B_VS_A": f"{words(round(pct(O['B']['cost_usd'], O['A']['cost_usd'])))} percent",
    "C_VS_A": f"{words(round(-pct(O['C']['cost_usd'], O['A']['cost_usd'])))} percent less",
    "B_VS_C": f"{words(round(pct(O['B']['cost_usd'], O['C']['cost_usd'])))} percent",
    "B_FILE_TOKENS": f"{words(round((O['B']['start_context'] - O['A']['start_context']) / 100) / 10 if False else 0)}",
    "B_CALLS": f"{O['B']['api_calls']:.0f}", "C_CALLS": f"{O['C']['api_calls']:.0f}",
    "A_START": f"{O['A']['start_context']:,.0f}", "B_START": f"{O['B']['start_context']:,.0f}", "C_START": f"{O['C']['start_context']:,.0f}",
    "A_RULES_PCT": f"{words(round(O['A']['rules_followed'] / 3 * 100))} percent",
    "B_RULES_PCT": f"{words(round(O['B']['rules_followed'] / 3 * 100))} percent",
    "C_RULES_PCT": "all of them",
    "A_VERIFIED": words(verified["A"]), "B_VERIFIED": words(verified["B"]),
    "A_SUITE_FAIL": words(suite_fail["A"]), "B_SUITE_FAIL": words(suite_fail["B"]), "C_SUITE_FAIL": words(suite_fail["C"]),
}
extra_tokens = O["B"]["start_context"] - O["A"]["start_context"]
fill["B_FILE_TOKENS"] = {True: "eighteen hundred"}.get(1700 <= extra_tokens < 1900, f"{extra_tokens:.0f}")
tpl = read("SCRIPT.template.md")
missing = sorted(set(re.findall(r"\{\{(\w+)\}\}", tpl)) - set(fill))
if missing: raise SystemExit(f"no value for {missing}")
out = re.sub(r"\{\{(\w+)\}\}", lambda m: fill[m.group(1)], tpl)
dup = [w for w in re.findall(r"\b(\w+) \1\b", out, re.I) if w.lower() != "twenty"]  # "twenty twenty-six" is fine
if dup: raise SystemExit(f"doubled words after filling: {dup}")
open(os.path.join(ROOT, "SCRIPT.md"), "w", encoding="utf8", newline="\n").write(out)
print(json.dumps(dict(uv=uv, suite_fail=suite_fail, rules=rules, correct=correct, extra_tokens=extra_tokens,
                      cost={s: O[s]["cost_usd"] for s in setups}, calls={s: O[s]["api_calls"] for s in setups}), indent=None))
print({k: v for k, v in fill.items()})
