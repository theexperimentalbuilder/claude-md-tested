# Video 2 — Storyboard (draft v1, awaiting approval)

**Working title:** "Your CLAUDE.md Might Be Making Claude Worse (I Tested It)"
Alt titles: "I Tested 3 CLAUDE.md Files. The Best One Was Almost Empty." · "Stop Running /init (Measured)"
**Length:** ~9–10 min · faceless: screen recordings + animated cards + ElevenLabs VO (Justin - Warm)
**Promise to viewer:** in 10 minutes you'll know what to put in CLAUDE.md, what to delete, and why.

## The experiment (shapes the whole video)
- **Repo:** a well-known public Python repo pinned to one commit (candidate: pallets/click; not Flask, to avoid repeating video 1). It must not already ship its own CLAUDE.md/AGENTS.md.
- **3 setups:**
  - **A. No file**
  - **B. `/init` file**: whatever Claude Code generates, unedited
  - **C. Minimal hand-written file**: about 10 lines, only things the agent can't figure out by reading the code
- **4 tasks:** 3 ordinary bug fixes/features, plus 1 that depends on a non-obvious house rule (e.g. "every change needs a CHANGES entry in our format" or "run tests with this exact command"). This is where we expect a context file to actually help, and it gives the honest "where it wins" moment.
- **Measured from session logs:** tests pass yes/no, tokens, cost, time, files read. Every task runs 3 times per setup = 36 runs on the same model.
- If a result isn't clear-cut, we say so on screen.

## Scenes
| # | Time | Scene | On screen | VO gist |
|---|---|---|---|---|
| 1 | 0:00 | **Hook** | Typing `/init` → a 200-line CLAUDE.md scrolls past → hard cut to the paper headline: "no improvement… +20% cost" | "Everyone tells you to run /init first. A new study says that file may be doing nothing except costing you money. So I tested it." |
| 2 | 0:30 | **What CLAUDE.md is** | Animated diagram: CLAUDE.md is loaded into every prompt → a token meter fills up before you've typed anything | What it is, where it lives, that it's re-sent on every turn, and why that has a cost |
| 3 | 1:30 | **The study** | Paper title card (ETH Zurich, ICLR 2026) + 3 animated stat cards: success rate ≈ unchanged · cost over +20% · repo overviews didn't help | Fair summary: they're Python repos and benchmark tasks; their own conclusion is "describe only minimal requirements" |
| 4 | 2:30 | **My test setup** | Repo stats card (verified numbers), the 3 files side by side (A empty / B long / C short), the task list | "Same model, same commit, same prompt, three runs each." |
| 5 | 3:30 | **Tasks 1–3 (the normal ones)** | Time-lapsed terminal clips, then a results card per task: pass, tokens, cost for A/B/C | Where the long file adds cost but not results, or whatever we actually measure |
| 6 | 5:30 | **Task 4: where a CLAUDE.md wins** | Without the file, the agent misses the house rule; setup C gets it right on the first try | "This is what the file is for: things the agent can't discover on its own." |
| 7 | 6:30 | **Scoreboard** | Big table: pass rate, average cost, average tokens for A/B/C, with a highlighted winner | The headline number |
| 8 | 7:15 | **Writing a good one** | A /init file gets edited live: lines struck through in red (repo overview, folder tree, "write clean code"), lines kept in green (exact test command, odd conventions, don'ts) | 4 rules: keep it short · only non-obvious facts · commands over prose · delete anything the agent would figure out anyway |
| 9 | 8:30 | **Checklist** | ✅/❌ checklist card: what belongs in CLAUDE.md vs. what doesn't | Quick recap viewers can screenshot |
| 10 | 9:00 | **Outro** | Free kit on GitHub (the 3 files + test harness), "post your numbers in the comments", subscribe | CTA |

## Shorts (cut later from the same footage)
1. "Your /init file costs you X% more" (scenes 1+7)
2. "The only lines your CLAUDE.md needs" (scene 8)
3. "The one task where CLAUDE.md actually helped" (scene 6)

## Thumbnail direction (problem → fix → result)
Bloated CLAUDE.md (red, "200 lines") → scissors → tiny file (green, "10 lines") + measured result, e.g. "−X% cost, same results"

## Cost / effort
- 36 Claude Code runs on the normal plan, no extra API spend expected. Roughly a day of unattended recording.
- ElevenLabs: about 1,400 words of VO ≈ ~3.5K credits, spent only at the end after you approve a sample.
