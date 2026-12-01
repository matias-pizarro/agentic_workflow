#!/bin/sh
# Live check for feat/layout-guideline (.scratch/coach/task-layout-guideline.md):
# install.mjs into a throwaway HOME; each case reads the result back and the
# script stops at the first read that doesn't match (F11).
# Run from the worktree: sh .scratch/coach/layout-live.sh
set -eu
repo=$(pwd)
home=$(mktemp -d "$repo/.scratch/coach/layout-home.XXXX")
agent=$home/.pi/agent
mkdir -p "$agent"
printf '{}\n' > "$agent/settings.json"
ctx=$agent/AGENTS.md
start='<!-- agentic_workflow:writing:start -->'
run() { HOME=$home node "$repo/tools/extensions/install.mjs" > "$home/out" 2> "$home/err"; }
# KEEP_GOING=1 reports every failing read instead of stopping at the first
# (to show each case failing on the code before the fix: rule 14).
fail() { echo "FAIL: $*"; [ "${KEEP_GOING:-}" = 1 ] || exit 1; }
ok() { echo "ok   $*"; }
markers() { grep -c 'agentic_workflow:writing:' "$1"; }

# 1. No AGENTS.md: created with the block; the setting is on.
run || fail "1: exit $?"
[ "$(markers "$ctx")" = 2 ] || fail "1: markers"
[ "$(head -1 "$ctx")" = "$start" ] || fail "1: first line"
grep -q '"defaultInheritGlobalContext": true' "$agent/settings.json" || fail "1: setting"
ok "1. created, and subagents.defaultInheritGlobalContext true"

# 2. The user's text around a stale block: block replaced, text kept.
printf 'Mine above.\n\n%s\nSTALE\n<!-- agentic_workflow:writing:end -->\n\nMine below.\n' "$start" > "$ctx"
chmod 600 "$ctx"
run || fail "2: exit $?"
[ "$(head -1 "$ctx")" = "Mine above." ] || fail "2: text above"
[ "$(tail -1 "$ctx")" = "Mine below." ] || fail "2: text below"
! grep -q STALE "$ctx" || fail "2: stale block kept"
grep -q 'The point first' "$ctx" || fail "2: new block missing"
[ "$(stat -f %Lp "$ctx")" = 600 ] || fail "2: mode $(stat -f %Lp "$ctx")"
ok "2. stale block replaced, the user's text above and below kept, mode 600 kept"

# 3. Rerun: same bytes, same inode (not rewritten).
cp "$ctx" "$home/before3"
inode=$(stat -f %i "$ctx")
run || fail "3: exit $?"
cmp -s "$ctx" "$home/before3" || fail "3: changed"
[ "$(stat -f %i "$ctx")" = "$inode" ] || fail "3: rewritten"
grep -q 'already in' "$home/out" || fail "3: output"
ok "3. rerun leaves the file untouched"

# 4. A symlink: the target rewritten, the link kept.
mv "$ctx" "$home/real-AGENTS.md"
printf 'Linked.\n' > "$home/real-AGENTS.md"
ln -s "$home/real-AGENTS.md" "$ctx"
run || fail "4: exit $?"
[ -L "$ctx" ] || fail "4: link replaced"
[ "$(markers "$home/real-AGENTS.md")" = 2 ] || fail "4: target not written"
ok "4. written through the symlink, the link kept"
rm "$ctx"; cp "$home/before3" "$ctx"

# 5. A marker twice: refused, exit 1, file untouched, the rest installed.
cat "$home/before3" "$home/before3" > "$ctx"
cp "$ctx" "$home/twice"
rm -f "$agent/prompts/open-questions.md"
if run; then fail "5: accepted"; fi
cmp -s "$ctx" "$home/twice" || fail "5: file changed"
grep -q 'exactly once' "$home/err" || fail "5: message"
[ -f "$agent/prompts/open-questions.md" ] || fail "5: the rest not installed"
ok "5. refused (exit 1), file untouched, prompts still installed"
cp "$home/before3" "$ctx"

# 6. A CLAUDE.md beside it: warned.
printf 'x\n' > "$agent/CLAUDE.md"
run || fail "6: exit $?"
grep -q 'may hide AGENTS.md' "$home/err" || fail "6: no warning"
rm "$agent/CLAUDE.md"
ok "6. warns about a CLAUDE.md that would hide AGENTS.md"

echo "home: $home"
