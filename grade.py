"""Grade one saved run diff: apply to a clean worktree at PIN, run the hidden test + the full existing suite.
Usage: python grade.py <diff-file> <task>    -> prints JSON {hidden_pass, hidden_total, suite_ok, changes_md, versionadded, tests_added}
"""
import json, os, re, subprocess, sys
ROOT = os.path.dirname(os.path.abspath(__file__))
WT = os.path.join(ROOT, "grade-wt")
PY = os.path.join(ROOT, "click", ".venv", "Scripts", "python.exe")
PIN = open(os.path.join(ROOT, "PIN")).read().strip()
diff, task = sys.argv[1], sys.argv[2]
def sh(*a, **k): return subprocess.run(a, capture_output=True, text=True, **k)
if not os.path.isdir(WT):
    sh("git", "-C", os.path.join(ROOT, "click"), "worktree", "add", "--detach", WT, PIN)
sh("git", "-C", WT, "reset", "-q", "--hard", PIN); sh("git", "-C", WT, "clean", "-qfdx")
d = open(diff, encoding="utf8").read()
applied = True
if d.strip():
    r = sh("git", "-C", WT, "apply", "--whitespace=nowarn", os.path.abspath(diff))
    applied = r.returncode == 0
hidden = os.path.join(ROOT, "hidden", f"test_{task.replace('-', '_')}.py")
env = dict(os.environ, PYTHONPATH=os.path.join(WT, "src"))
env = {k: v for k, v in env.items() if not k.startswith("CLAUDE")}
def pytest(*args):
    r = sh(PY, "-m", "pytest", "-q", "-p", "no:cacheprovider", "--rootdir", WT, "-c", os.path.join(WT, "pyproject.toml"), *args, cwd=WT, env=env)
    m = dict((k, int(v)) for v, k in re.findall(r"(\d+) (passed|failed|error|errors)", r.stdout.splitlines()[-1] if r.stdout.strip() else ""))
    return r, m
r, m = pytest(hidden)
hp, hf = m.get("passed", 0), m.get("failed", 0) + m.get("error", 0) + m.get("errors", 0)
ht = hp + hf or 1
r2, m2 = pytest("tests")
files = re.findall(r"^diff --git a/(\S+)", d, re.M)
added = "\n".join(l for l in d.splitlines() if l.startswith("+") and not l.startswith("+++"))
out = dict(applied=applied, hidden_pass=hp, hidden_total=ht, hidden_ok=hp == ht and applied,
           suite_ok=r2.returncode == 0, suite_failed=m2.get("failed", 0) + m2.get("error", 0) + m2.get("errors", 0),
           changes_md="CHANGES.md" in files, versionadded=bool(re.search(r"version(added|changed)::", added)),
           tests_added=any(f.startswith("tests/") for f in files), files=files)
print(json.dumps(out))
