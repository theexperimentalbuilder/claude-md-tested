"""Record one benchmark run unattended.
Usage: python rec.py <task> <A|B|C> [tag]   (task 'init' = run /init and save claude-md/B-init.md)
Opens a mintty window running run.sh, records that window with ffmpeg (gdigrab hwnd),
waits until Claude's session log shows the final answer, then stops recording and closes the window.
"""
import glob, json, os, subprocess, sys, time

ROOT = os.path.dirname(os.path.abspath(__file__))
PROJ = os.path.expanduser("~/.claude/projects/D--Code-yt-claudemd-click")
task, mode = sys.argv[1], sys.argv[2]
tag = sys.argv[3] if len(sys.argv) > 3 else time.strftime("%H%M%S")
title = f"REC-{task}-{mode}-{tag}"
out = os.path.join(ROOT, "rec", f"{task}-{mode}-{tag}.mp4")
os.makedirs(os.path.dirname(out), exist_ok=True)
MAX_S = 15 * 60

def ps(cmd):
    return subprocess.run(["powershell", "-NoProfile", "-Command", cmd], capture_output=True, text=True).stdout.strip()

def hwnd_pid():
    o = ps(f"Get-Process mintty -EA SilentlyContinue | ? {{$_.MainWindowTitle -like '{title}*'}} | select -First 1 | % {{ \"$($_.MainWindowHandle) $($_.Id)\" }}")
    return tuple(int(x) for x in o.split()) if o else (None, None)

before = set(glob.glob(os.path.join(PROJ, "*.jsonl")))
t0 = time.time()
subprocess.Popen(["C:/Program Files/Git/usr/bin/mintty.exe", "-t", title, "-s", "110,32", "-p", os.environ.get("REC_POS", "-2400,60"), "-o", "FontHeight=14",
                  "-o", "Font=Cascadia Mono", "-e", "/usr/bin/bash", "-lc", f"cd /d/Code/yt-claudemd && ./run.sh {task} {mode}; sleep 600"])
hwnd = pid = None
for _ in range(40):
    hwnd, pid = hwnd_pid()
    if hwnd: break
    time.sleep(0.25)
if not hwnd: sys.exit("window not found")
# Capture with PrintWindow so the run records correctly even while other windows cover it
# (ffmpeg gdigrab only grabs what is visible on screen and gives a white frame when occluded).
import ctypes, ctypes.wintypes as W, threading
u32, g32 = ctypes.windll.user32, ctypes.windll.gdi32
class BIH(ctypes.Structure):
    _fields_ = [("biSize", W.DWORD), ("biWidth", W.LONG), ("biHeight", W.LONG), ("biPlanes", W.WORD), ("biBitCount", W.WORD),
                ("biCompression", W.DWORD), ("biSizeImage", W.DWORD), ("a", W.LONG), ("b", W.LONG), ("c", W.DWORD), ("d", W.DWORD)]
time.sleep(0.5)
rc = W.RECT(); u32.GetClientRect(hwnd, ctypes.byref(rc)); CW, CH = rc.right // 2 * 2, rc.bottom // 2 * 2
def grab():
    hdc = u32.GetWindowDC(hwnd); mdc = g32.CreateCompatibleDC(hdc); bmp = g32.CreateCompatibleBitmap(hdc, CW, CH); g32.SelectObject(mdc, bmp)
    u32.PrintWindow(hwnd, mdc, 3)
    bi = BIH(ctypes.sizeof(BIH), CW, -CH, 1, 32, 0, 0, 0, 0, 0, 0); buf = ctypes.create_string_buffer(CW * CH * 4)
    g32.GetDIBits(mdc, bmp, 0, CH, buf, ctypes.byref(bi), 0)
    g32.DeleteObject(bmp); g32.DeleteDC(mdc); u32.ReleaseDC(hwnd, hdc)
    return buf.raw
FPS = 10
ff = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "bgra", "-s", f"{CW}x{CH}", "-r", str(FPS), "-i", "-",
                       "-c:v", "libx264", "-preset", "veryfast", "-crf", "18", "-pix_fmt", "yuv420p", out], stdin=subprocess.PIPE)
stop = threading.Event()
def capture():
    nxt = time.time()
    while not stop.is_set():
        ff.stdin.write(grab()); nxt += 1 / FPS
        time.sleep(max(0, nxt - time.time()))
cap = threading.Thread(target=capture, daemon=True); cap.start()
def snap(path):
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "bgra", "-s", f"{CW}x{CH}", "-i", "-", "-frames:v", "1", path], input=grab())

def session_done(path):
    """Finished = last meaningful record is an assistant message with stop_reason end_turn, quiet for 6s."""
    try:
        recs = [json.loads(l) for l in open(path, encoding="utf8") if l.strip()]
    except Exception:
        return False
    msgs = [r for r in recs if r.get("type") in ("user", "assistant")]
    if not msgs or msgs[-1]["type"] != "assistant": return False
    if (msgs[-1].get("message") or {}).get("stop_reason") != "end_turn": return False
    return time.time() - os.path.getmtime(path) > 6

import ctypes
def post_chars(s):
    """Type into the mintty window without focusing it (WM_CHAR via PostMessage)."""
    for ch in s:
        ctypes.windll.user32.PostMessageW(hwnd, 0x0102, ord(ch), 0); time.sleep(0.03)

if os.environ.get("REC_TRUST"):
    time.sleep(6); post_chars("\x1b[B"); time.sleep(0.8); post_chars("\r")
DISMISS = os.environ.get("REC_DISMISS")  # e.g. "3\r" to answer a one-time popup after the answer
status, sess = "timeout", None
while time.time() - t0 < MAX_S:
    time.sleep(2)
    new = set(glob.glob(os.path.join(PROJ, "*.jsonl"))) - before
    if new:
        sess = max(new, key=os.path.getmtime)
        if session_done(sess): status = "done"; break
    elif time.time() - t0 > 45 and status != "stuck":
        status = "stuck"  # no session log after 45s: probably a prompt waiting on screen
        snap(os.path.join(ROOT, "rec", f"stuck-{tag}.png"))
        print("STUCK", os.path.join(ROOT, "rec", f"stuck-{tag}.png"), flush=True)
if DISMISS and status == "done":
    time.sleep(2); post_chars(DISMISS.encode().decode("unicode_escape")); time.sleep(2)
time.sleep(3)  # let the viewer read the final answer
stop.set(); cap.join(5); ff.stdin.close(); ff.wait(60)
subprocess.run(["taskkill", "/F", "/T", "/PID", str(pid)], capture_output=True)
# Save what the agent changed, then grade it against the hidden tests.
CLICK = os.path.join(ROOT, "click")
res = dict(task=task, setup=mode, tag=tag, status=status, video=out, session=sess and os.path.basename(sess), secs=round(time.time() - t0))
if task == "init":
    src_md = os.path.join(CLICK, "CLAUDE.md")
    if os.path.exists(src_md):
        import shutil; shutil.copy(src_md, os.path.join(ROOT, "claude-md", f"B-init-{tag}.md"))
        res["init_lines"] = sum(1 for _ in open(src_md, encoding="utf8"))
else:
    subprocess.run(["git", "-C", CLICK, "add", "-A", "-N"], capture_output=True)
    d = subprocess.run(["git", "-C", CLICK, "diff", "--binary"], capture_output=True, text=True, encoding="utf8").stdout
    dpath = os.path.join(ROOT, "diffs", f"{task}-{mode}-{tag}.diff")
    os.makedirs(os.path.dirname(dpath), exist_ok=True); open(dpath, "w", encoding="utf8", newline="\n").write(d)
    g = subprocess.run([sys.executable, os.path.join(ROOT, "grade.py"), dpath, task], capture_output=True, text=True)
    try: res.update(json.loads(g.stdout.strip().splitlines()[-1]))
    except Exception: res["grade_error"] = (g.stdout + g.stderr)[-500:]
os.makedirs(os.path.join(ROOT, "results"), exist_ok=True)
open(os.path.join(ROOT, "results", "runs.jsonl"), "a", encoding="utf8").write(json.dumps(res) + "\n")
print(json.dumps(res))
