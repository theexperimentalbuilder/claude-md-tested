# Video 2 — "Your CLAUDE.md Might Be Making Claude Worse (I Tested It)"

Numbers in double braces are filled from `results/summary.json` by `build_data.py` (template: SCRIPT.template.md). Never type them by hand.
Spoken numbers are written out for TTS where needed; exact strings go on screen.

## SCRIPT

### 0:00 — Hook
**VO:** Every Claude Code tutorial tells you the same thing. Step one: run slash init, and let Claude write a CLAUDE.md for your project.
[ON SCREEN] init-A-1 recording: /init writes 48 lines.

**VO:** But a new study from E T H Zurich found that these files don't make coding agents any better at their tasks. They just make them more expensive. So I tested it myself. Thirty-six runs, three different setups, one real open source project. And the best file I tested was nine lines long.
[ON SCREEN] Paper headline card → "36 runs · 3 setups · 1 repo" → C-minimal.md (9 lines).

### 0:35 — What CLAUDE.md is
**VO:** Quick refresher. CLAUDE.md is a plain text file in your project. Claude Code reads it at the start of every session and keeps it in context for the whole conversation. So it's the place for things you'd otherwise have to explain again every time, like how to run the tests, or a rule your team always follows.
[ON SCREEN] Diagram: CLAUDE.md → loaded into the context window of every request.

**VO:** And there's a cost. Everything in that file rides along with every single request Claude makes. Prompt caching makes that cheap, but the bigger cost is what the file makes Claude do. Every instruction is something it will try to follow, whether or not it helps the task in front of it.
[ON SCREEN] Token meter: the file's tokens repeat on each of ~10 requests; "instructions → actions".

### 1:20 — The study
**VO:** The study is called Evaluating AGENTS dot M D. It was presented at I C L R twenty twenty-six, and it won runner-up best paper at the workshop. The researchers ran several coding agents and models on real GitHub issues, with and without a context file.
[ON SCREEN] Paper title card, authors, ETH Zurich SRI Lab, ICLR 2026 MemAgents.

**VO:** Three findings. One: context files did not improve task success. Files written by a model actually lowered it slightly. Two: they raised the cost by over twenty percent. Three: the agents did follow the instructions. They tested more and explored more files. It just didn't turn into more solved tasks. Their advice: describe only minimal requirements.
[ON SCREEN] Three stat cards: "success ≈ unchanged" · "cost +20%" · "instructions followed → more exploring". Quote: "describe only minimal requirements".

**VO:** That's a benchmark though. I wanted to see what happens with Claude Code, on a normal project, with the file people actually use.
[ON SCREEN] Transition to my test.

### 2:25 — My test setup
**VO:** The project is Click, the popular Python library for building command line tools. Seventeen source files, about thirteen thousand lines of code, and a test suite with over two and a half thousand tests. It ships with no CLAUDE.md of its own.
[ON SCREEN] Repo stats card: pallets/click @ 08b803c · 17 files · 12,839 lines · 2,550 tests passing.

**VO:** Setup A has no file at all. Setup B is exactly what slash init generated: forty-eight lines covering commands, conventions and a full architecture tour. Setup C is a file I wrote by hand. Nine lines, only things Claude can't figure out by reading the code. The exact test command for this machine, and the house rules.
[ON SCREEN] Three file cards side by side: A (empty), B (48 lines, scrolling), C (9 lines).

**VO:** Then four tasks, the kind you'd actually hand to Claude. Hex colors for styled text. A "did you mean" hint when someone picks an invalid choice. A file extension filter for paths. And a brand new duration type.
[ON SCREEN] Four task cards.

**VO:** Every task ran three times with every setup. Same model, Sonnet, same starting commit, same prompt. That's thirty-six runs. I graded each one with hidden tests Claude never saw, then ran the full test suite on top.
[ON SCREEN] Grid 4 tasks × 3 setups × 3 runs = 36. Grading pipeline: diff → hidden tests → full suite.

### 4:00 — Results: correctness
**VO:** First, the question everyone cares about. Did the file make Claude solve more tasks? No. All three setups passed the hidden tests on {{CORRECT_ALL}} of the tasks. Exactly what the study found. On tasks like these, a context file doesn't make the model any smarter.
[ON SCREEN] Results card: hidden tests passed A {{A_CORRECT}} · B {{B_CORRECT}} · C {{C_CORRECT}}.

### 4:30 — Where the /init file hurts
**VO:** So where's the difference? Watch this run with the slash init file. The file says run tests with uv run pytest. That's how the project's maintainers work. But this machine doesn't have uv installed. So Claude tries it, it fails, it tries again, then it goes looking for another way.
[ON SCREEN] Recording t1-hexcolor-B-2: `uv run pytest` → "uv: command not found" (×2) → fallback. Callouts.

**VO:** The file was accurate for the people who wrote the project. It was wrong for this machine. And Claude trusted it. Even with no file, Claude guessed uv {{A_UV_TOTAL}} times, because the project ships a uv lock file. With the slash init file telling it to, that jumped to {{B_UV_TOTAL}}, and every one of them failed. With the minimal file, which names the right command, it never tried once.
[ON SCREEN] Bar chart: failed uv commands per setup A {{A_UV_TOTAL}} · B {{B_UV_TOTAL}} · C {{C_UV_TOTAL}}.

**VO:** And here's the part that actually matters. When the test command failed, Claude often gave up on testing. Look at the end of this run. It says: please run the tests before committing, I haven't run them. With the slash init file, Claude got the test suite running in only {{B_VERIFIED}} of twelve runs. With no file, {{A_VERIFIED}}. With the nine-line file, all twelve.
[ON SCREEN] End of t1-hexcolor-B-2: "Please run uv run pytest … before committing" highlighted → bars: runs where Claude ran the tests A {{A_VERIFIED}}/12 · B {{B_VERIFIED}}/12 · C 12/12.

**VO:** That's the trap with generated files. They describe the project the way it looks from the repo. They can't know your machine, your team, or which parts actually matter.
[ON SCREEN] "/init sees the repo. It can't see your machine."

### 5:25 — Cost and speed
**VO:** Now cost. With no file, the average task cost {{A_COST}}. The slash init file cost {{B_COST}}, that's {{B_VS_A}} more. Smaller than the study's twenty percent, but the same direction. And the nine-line file cost {{C_COST}}, which is {{C_VS_A}} than no file at all.
[ON SCREEN] Cost bars per setup with deltas.

**VO:** Notice the file itself isn't what costs money. The slash init file adds about {{B_FILE_TOKENS}} tokens to every request, and with caching that's a fraction of a cent. The cost comes from behavior. With the long file, Claude made {{B_CALLS}} model calls per task on average. With the short one, {{C_CALLS}}. Fewer detours, fewer retries.
[ON SCREEN] Start-context bars (A {{A_START}} · B {{B_START}} · C {{C_START}}) then model calls per task.

### 6:15 — Where a CLAUDE.md wins
**VO:** But here's the part the headline misses. A CLAUDE.md does help, just not with solving the task. It helps with doing the task your team's way.
[ON SCREEN] Title card: "Where it wins: house rules".

**VO:** Click has rules. Every change gets an entry in the changelog. New features get a "version added" note in the docs. And every change comes with tests. I scored every run on those three rules. With no file, Claude followed {{A_RULES_PCT}} of them. With the slash init file, {{B_RULES_PCT}}. With the nine-line file, {{C_RULES_PCT}}. Every rule, in every run.
[ON SCREEN] Rules scoreboard: changelog / versionadded / tests, per setup, with the run grid lighting up.

**VO:** And one more check. After each run, I ran Click's full test suite. With no file, {{A_SUITE_FAIL}} of the twelve runs broke an existing test. With the slash init file, {{B_SUITE_FAIL}}. With the minimal file, {{C_SUITE_FAIL}}.
[ON SCREEN] Suite-broken counts per setup.

**VO:** Six of those seven failures were the same hidden rule. Click keeps its imports light, so some modules get imported inside functions, not at the top of a file. There's a test that enforces it. And neither file mentioned it, including mine.
[ON SCREEN] Diff: `import difflib` added at top of types.py → FAILED tests/test_imports.py::test_light_imports.

**VO:** That's exactly how Anthropic says you should grow this file. Add a line when Claude makes the same mistake twice. Not before. So that rule just earned its place as line ten.
[ON SCREEN] Docs quote: "Add to it when Claude makes the same mistake a second time" → line 10 added to C-minimal.md.

### 7:35 — Scoreboard
**VO:** So here's the full scoreboard. Same correctness everywhere. The slash init file was the most expensive, and it sent Claude after commands that didn't work on this machine. The nine-line file was the cheapest, needed the fewest model calls, tested its own work every time, broke the fewest tests, and it was the only one that followed every rule in every run.
[ON SCREEN] Scoreboard table: correct · cost · model calls · ran tests · rules · suite broken · failed commands, winner highlighted.

**VO:** To be fair: this is one project, four tasks and one model. Twelve runs per setup is enough to see a pattern, not enough to prove one. Your numbers will be different, so test it on your own repo.
[ON SCREEN] Caveats card.

### 8:15 — How to write a good one
**VO:** So how do you write a good one? Start from the slash init file if you like, then cut. Delete the architecture tour. Claude reads the code faster than it reads your summary of it. Delete anything it would figure out on its own, like the language or the folder layout. Delete generic advice like write clean code.
[ON SCREEN] B-init.md being edited: architecture/overview lines struck in red.

**VO:** Keep commands that work on your machine, exactly as you'd type them. Keep rules that aren't obvious from the code. And keep it short. Anthropic's own docs say under two hundred lines, and the shorter it is, the more reliably Claude follows it.
[ON SCREEN] Kept lines highlighted green; final file = 10 lines.

### 8:55 — Checklist
**VO:** Here's the checklist. Screenshot this one.
[ON SCREEN] Checklist card.

### 9:05 — Outro
**VO:** All three files, the four tasks, the hidden tests and the scripts are free on GitHub, link in the description. Run it on your own project and post your numbers in the comments. I'm curious if yours match mine. And if you want more tests like this, with real numbers instead of vibes, subscribe.
[ON SCREEN] End card: GitHub kit link, subscribe.

---
## Sources
- Gloaguen et al., "Evaluating AGENTS.md: Are Repository-Level Context Files Helpful for Coding Agents?", ICLR 2026 MemAgents workshop (oral, runner-up best paper). https://arxiv.org/abs/2602.11988 · https://www.sri.inf.ethz.ch/publications/gloaguen2026agentsmd
- Claude Code docs, "How Claude remembers your project": https://code.claude.com/docs/en/memory
- Test repo: https://github.com/pallets/click @ 08b803c
