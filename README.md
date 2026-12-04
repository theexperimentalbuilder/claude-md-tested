# claude-md-tested

Does a CLAUDE.md actually help Claude Code? This is the test kit from the video
**"Your CLAUDE.md Might Be Making Claude Worse (I Tested It)"** on The Experimental Builder.

## The test
- **Repo:** [pallets/click](https://github.com/pallets/click) pinned to `08b803c` (see `PIN`)
- **Model:** Claude Sonnet 5.5 in interactive Claude Code, `--permission-mode auto`
- **Setups:**
  - **A:** no CLAUDE.md
  - **B:** the unedited `/init` output ([`claude-md/B-init.md`](claude-md/B-init.md), 48 lines)
  - **C:** a hand-written file ([`claude-md/C-minimal.md`](claude-md/C-minimal.md), 9 lines)
- **Tasks:** four prompts in [`tasks/`](tasks/): hex colours, a "did you mean" hint, a Path suffix filter, and a Duration type
- **Runs:** 4 tasks × 3 setups × 3 runs = 36
- **Grading:** each run's diff is checked with hidden tests Claude never sees ([`hidden/`](hidden/)), then Click's full test suite, then three house rules (CHANGES.md entry, `versionadded`, tests added)

## Results (12 runs per setup)
| | A: none | B: /init | C: minimal |
|---|---|---|---|
| Hidden tests passed | 12/12 | 12/12 | 12/12 |
| Avg cost per task | 18.1¢ | 18.9¢ | 16.6¢ |
| Model calls per task | 10.3 | 10.0 | 7.3 |
| Claude got the tests running | 10/12 | 4/12 | 12/12 |
| House rules followed | 81% | 89% | 100% |
| Broke an existing test | 3/12 | 3/12 | 1/12 |
| `uv` attempts (not installed) | 10 | 24 | 0 |

Per-run data: [`results/results.csv`](results/results.csv). Diffs: [`diffs/`](diffs/).
This is one repo, four tasks and one model. It shows a pattern; it doesn't prove one.

## Run it on your own repo
Windows + Git Bash is what I used. The scripts are small, so adapt them:
1. Clone your target repo into `click/` (or rename it in the scripts), write `PIN`, and set up its test environment.
2. Write your prompts in `tasks/`, hidden tests in `hidden/`, and your CLAUDE.md variants in `claude-md/`.
3. `./run.sh <task> <A|B|C>` runs one interactive session. `python rec.py <task> <setup> <round>` records and grades it unattended, and `batch.sh` runs everything.
4. `python analyze.py` writes the summary; `python verified.py` checks whether Claude ran the tests itself.

Runs use `--setting-sources project,local` and turn auto-memory off, so your personal `~/.claude` setup doesn't leak into the test.

Post your numbers in the video comments.
