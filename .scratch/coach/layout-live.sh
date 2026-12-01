#!/bin/sh
# Live check for feat/layout-guideline (.scratch/coach/task-layout-guideline.md):
# install.mjs into a throwaway HOME, three runs (no AGENTS.md; the user's own
# text; a rerun), each read back; then a file with a marker twice, refused.
# Run from the worktree: sh .scratch/coach/layout-live.sh
set -eu
repo=$(pwd)
home=$(mktemp -d "$repo/.scratch/coach/layout-home.XXXX")
mkdir -p "$home/.pi/agent"
printf '{}\n' > "$home/.pi/agent/settings.json"
ctx="$home/.pi/agent/AGENTS.md"
run() { HOME=$home node "$repo/tools/extensions/install.mjs" > /dev/null; }

echo "== 1. no AGENTS.md"
run
grep -c 'agentic_workflow:writing:' "$ctx"
head -3 "$ctx"

echo "== 2. the user's own text kept, block replaced"
printf 'My own line.\n\n' > "$ctx"
run
head -1 "$ctx"
grep -c 'agentic_workflow:writing:' "$ctx"
cp "$ctx" "$home/after2"

echo "== 3. rerun, unchanged"
run
cmp "$ctx" "$home/after2" && echo unchanged

echo "== 4. a marker twice, refused"
cat "$ctx" "$home/after2" > "$home/twice" && cp "$home/twice" "$ctx"
if run 2> "$home/err"; then echo "NOT refused"; else echo "refused: $(head -1 "$home/err")"; fi
cmp "$ctx" "$home/twice" && echo "file left as it was"

echo "home: $home"
