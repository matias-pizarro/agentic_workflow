#!/bin/sh
# Local checks of MD_HTML_PAGES (task-sandbox-pages.md), before the run on the
# shared volume: real md-html and open-questions.ts's pageFor, on this host.
# Usage, from the worktree: sh .scratch/coach/sandbox-pages-live/local.sh [md-html] [open-questions.ts]
set -u
wt=$(pwd)
MH=${1:-$wt/tools/md-html}
OQ=${2:-$wt/tools/extensions/open-questions.ts}
here=$(cd "$(dirname "$0")" && pwd)
out=/agents/sessions/freebsd/sandbox/runs/coach-sandbox-pages
rm -rf "$out"; mkdir -p "$out/src"
md=$out/src/note.md
printf '# A note\n\nWritten for the pages check.\n' > "$md"
fails=0
ok() { echo "ok   $*"; }
bad() { echo "FAIL $*"; fails=$((fails + 1)); }

# 1. With MD_HTML_PAGES, the page goes under it, mirroring the full path.
want=$out/pages${md%.md}.html
got=$(MD_HTML_PAGES=$out/pages node "$MH" "$md" 2>&1)
[ "$got" = "$want" ] && [ -s "$want" ] && ok "MD_HTML_PAGES: the page is written at $want, and printed" || bad "MD_HTML_PAGES: printed '$got', wanted $want"

# 2. Without it, under <root>/html as before (<root>: two levels above tools/).
root=$(cd "$(dirname "$MH")/../.." && pwd)
want2=$root/html${md%.md}.html
got2=$(env -u MD_HTML_PAGES node "$MH" "$md" 2>&1)
[ "$got2" = "$want2" ] && ok "no MD_HTML_PAGES: the page goes to <root>/html as before ($want2)" || bad "no MD_HTML_PAGES: printed '$got2', wanted $want2"
rm -f "$want2"

# 3. A relative MD_HTML_PAGES is refused, exit 2.
MD_HTML_PAGES=pages node "$MH" "$md" > "$out/rel.out" 2>&1; rc=$?
[ "$rc" = 2 ] && grep -q 'not an absolute path' "$out/rel.out" && ok "a relative MD_HTML_PAGES is refused (exit 2)" || bad "relative MD_HTML_PAGES: exit $rc, $(cat "$out/rel.out")"

# 4. One inside a git work tree is refused, exit 1, as <root>/html is today.
MD_HTML_PAGES=$wt/.scratch/pages node "$MH" "$md" > "$out/repo.out" 2>&1; rc=$?
[ "$rc" = 1 ] && grep -q 'inside a git work tree' "$out/repo.out" && ok "an MD_HTML_PAGES inside a git work tree is refused (exit 1)" || bad "MD_HTML_PAGES in a repo: exit $rc, $(cat "$out/repo.out")"

# 4b. A missing folder, then "..", leading into the work tree is refused too
#     (review F1): the check reads the folder the page would be written to.
MD_HTML_PAGES=$out/missing/../../../worktrees/aw/feat/sandbox-pages/.scratch/pages node "$MH" "$md" > "$out/dots.out" 2>&1; rc=$?
[ "$rc" = 1 ] && grep -q 'inside a git work tree' "$out/dots.out" && ok "an MD_HTML_PAGES reaching the work tree through a missing folder and .. is refused (exit 1)" || bad "MD_HTML_PAGES with ..: exit $rc, $(cat "$out/dots.out")"
rm -rf "$wt/.scratch/pages"

# 5. pageFor names what md-html wrote, with and without the variable.
p1=$(MD_HTML_PAGES=$out/pages node -e 'import(process.argv[1]).then((m) => console.log(m.pageFor(process.argv[2], process.argv[3])))' "$OQ" "$md" "$MH" 2>&1)
[ "$p1" = "$want" ] && ok "pageFor with MD_HTML_PAGES names md-html's page" || bad "pageFor with MD_HTML_PAGES: '$p1', wanted $want"
p2=$(env -u MD_HTML_PAGES node -e 'import(process.argv[1]).then((m) => console.log(m.pageFor(process.argv[2], process.argv[3])))' "$OQ" "$md" "$MH" 2>&1)
[ "$p2" = "$want2" ] && ok "pageFor without it names <root>/html as before" || bad "pageFor without: '$p2', wanted $want2"
p3=$(MD_HTML_PAGES=pages node -e 'import(process.argv[1]).then((m) => console.log(String(m.pageFor(process.argv[2], process.argv[3]))))' "$OQ" "$md" "$MH" 2>&1)
[ "$p3" = undefined ] && ok "pageFor names no page for a relative MD_HTML_PAGES, which md-html refuses (review F2)" || bad "pageFor with a relative MD_HTML_PAGES: '$p3'"

rm -rf "$out"
[ "$fails" -eq 0 ] && echo "local checks passed" || echo "local checks FAILED ($fails)"
exit "$fails"
