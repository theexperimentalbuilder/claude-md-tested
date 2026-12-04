#!/usr/bin/env bash
# Usage: ./run.sh <task> <A|B|C>
#   A = no CLAUDE.md   B = the /init-generated CLAUDE.md (claude-md/B-init.md)   C = minimal hand-written (claude-md/C-minimal.md)
# Resets the click clone to the pinned commit, installs the chosen CLAUDE.md, then opens an interactive Claude Code session.
set -e
cd "$(dirname "$0")"
task="$1"; setup="$2"
if [ "$task" = init ]; then prompt="/init"; else
  [ -f "tasks/$task.txt" ] || { echo "no task tasks/$task.txt"; ls tasks; exit 1; }
  prompt="$(cat "tasks/$task.txt")"; fi
PIN=$(cat PIN)
cd click
# Start Claude Code as a normal top-level session even if launched from another agent
# (inherited CLAUDE_* markers turn transcript saving off).
for v in $(env | grep -o '^CLAUDE[A-Z_]*'); do unset "$v"; done
export CLAUDE_CODE_DISABLE_AUTO_MEMORY=1
git reset -q --hard "$PIN" && git clean -qfdx -e .venv -e CLAUDE.md
rm -f CLAUDE.md
case "$setup" in
  A) ;;
  B) cp ../claude-md/B-init.md CLAUDE.md ;;
  C) cp ../claude-md/C-minimal.md CLAUDE.md ;;
  *) echo "setup must be A, B or C"; exit 1 ;;
esac
echo "$(date -u +%FT%TZ) $task $setup" >> ../runs.log
echo ">>> $task   setup $setup   ($( [ -f CLAUDE.md ] && wc -l < CLAUDE.md || echo 0 ) lines of CLAUDE.md)"
# project,local setting sources: the user's personal ~/.claude CLAUDE.md, skills and plugins stay out of the test.
exec claude --model sonnet --permission-mode auto --setting-sources project,local \
  --settings '{"autoMemoryEnabled":false}' "$prompt"
