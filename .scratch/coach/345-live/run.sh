#!/bin/sh
# Task 345's live run: this worktree's team.sh doctor, with only a grown line,
# on the real wiki (read only), then on a throwaway clone of it, its log grown
# by lines appended until the limit.
# Run from the worktree: WIKI=<the wiki's clone> sh .scratch/coach/345-live/run.sh
set -u
repo=$(pwd)
wiki=${WIKI:?WIKI names the wiki clone to read}
run=$(mktemp -d "${TMPDIR:-/tmp}/coach-345.XXXXXX")
trap 'rm -rf "$run"' EXIT
failure_count=0
ok() { echo "ok   $*"; }
bad() { echo "FAIL $*"; failure_count=$((failure_count + 1)); }
expect_for() { # wiki
  printf 'grown %s/sources/lint-*.md 150 %s/decision-team-shape.md %s/log-*.md | the log grew about 150 lines since the last lint: run the lint by hand (decision-chief-of-staff-skill.md)\n' "$1" "$1" "$1" > "$run/expect"
}
doctor() { TEAM_EXPECT=$run/expect sh "$repo/tools/team.sh" doctor 2>&1; }

echo "== the real wiki, $(git -C "$wiki" log -1 --format='%h %cI')"
lint=$(git -C "$wiki" ls-files 'sources/lint-*.md' | sort | tail -1)
added=$(git -C "$wiki" log -1 --format=%h --diff-filter=A -- "$lint")
echo "     newest lint $lint, added in $added; decision-team-shape.md then $(git -C "$wiki" show "$added:decision-team-shape.md" | wc -l | tr -d ' ') lines, now $(wc -l < "$wiki/decision-team-shape.md" | tr -d ' ')"
expect_for "$wiki"
out=$(doctor) && ok "doctor: $out" || bad "doctor on the real wiki: $out"

echo "== a throwaway clone, its log grown"
git clone -q "$wiki" "$run/wiki"
expect_for "$run/wiki"
out=$(doctor) && ok "the clone as is: $out" || bad "the clone as is: $out"
since=$(git -C "$run/wiki" show "$(git -C "$run/wiki" log -1 --format=%H --diff-filter=A -- "$lint"):decision-team-shape.md" | wc -l)
grown=$(($(wc -l < "$run/wiki/decision-team-shape.md") - since))
i=$grown
while [ "$i" -lt 149 ]; do echo "- a line $i" >> "$run/wiki/decision-team-shape.md"; i=$((i + 1)); done
out=$(doctor) && ok "149 lines: $out" || bad "149 lines: $out"
# A monthly page no clone holds (CO-Q268 (a)).
echo "- line 150, on a new monthly page" > "$run/wiki/log-2099-12.md"
if out=$(doctor); then bad "150 lines held: $out"
elif printf '%s\n' "$out" | grep -qF "got 150 lines since ${lint##*/}"; then ok "150 lines, one on log-2099-12.md: $(printf '%s\n' "$out" | tr '\n' '|')"
else bad "150 lines failed otherwise: $out"; fi
date -u +%F > "$run/wiki/sources/lint-2099-01-01.md"
git -C "$run/wiki" add -A
git -C "$run/wiki" -c user.name=live -c user.email=live@invalid -c core.hooksPath=/dev/null commit -q -m "a new lint"
out=$(doctor) && ok "after a new lint is committed: $out" || bad "after a new lint: $out"

[ "$failure_count" -eq 0 ] && echo "live run passed" || { echo "live run: $failure_count failed"; exit 1; }
