#!/bin/sh
# Task 388's round 1 live run: the given diff-page on a throwaway git repo
# holding each case the review found, and on the real GLOSSARY.md case.
# Run: OUTPUT_DIR=<folder> sh .scratch/coach/388-live/run.sh <diff-page> <label> <agentic_workflow clone>
set -u
diff_page=${1:?the diff-page to run}
label=${2:?a label for the outputs}
clone=${3:?an agentic_workflow clone holding aa77f26 and f41bf9a}
output=${OUTPUT_DIR:?OUTPUT_DIR names the folder that keeps the outputs}
mkdir -p "$output"
run=$(mktemp -d "${TMPDIR:-/tmp}/coach-388.XXXXXX")
trap 'rm -rf "$run"' EXIT
failure_count=0
ok() { echo "ok   $*"; }
bad() { echo "FAIL $*"; failure_count=$((failure_count + 1)); }
commit() { git -C "$run" add -A && git -C "$run" -c user.name=live -c user.email=live@invalid -c core.hooksPath=/dev/null commit -q -m "$1"; }

git init -q "$run"
printf '# Page\n\n## Why\n\nfirst why\n\n## Why\n\nsecond why\n\n## Why 2\n\nthe literal why 2\n' > "$run/repeat.md"
printf '# Fences\n\n~~~~\n```\n## Not a heading\n~~~~\n\n## Real\n\nreal text\n' > "$run/fence.md"
printf '# Spaces\n\n## Line\n\nends here\n' > "$run/spaces.md"
printf '# Renamed\n\n## Part\n\nold text\n' > "$run/kind.md"
commit base
base=$(git -C "$run" rev-parse HEAD)
printf '# Page\n\n## Why\n\nfirst why\n\n## Why 2\n\nthe literal why 2\n' > "$run/repeat.md"
printf '# Fences\n\n~~~~\n```\n## Not a heading\n~~~~\n\n## Real\n\nreal text, changed\n' > "$run/fence.md"
printf '# Spaces\n\n## Line\n\nends here  \n' > "$run/spaces.md"
git -C "$run" mv kind.md kind.txt
printf '# Renamed\n\n## Part\n\nnew text\n' > "$run/kind.txt"
printf '# Added\n\n## New part\n\nnew page\n' > "$run/added.md"
commit change
head=$(git -C "$run" rev-parse HEAD)
page=$output/$label-cases.md
node "$diff_page" "$run" "$base" "$head" "$label: the review's cases" "$page" > /dev/null || bad "diff-page failed on the cases"

# The second "Why" was removed; the literal "Why 2" is unchanged: the removed
# one must show, and the literal one must not.
grep -q 'second why' "$page" && ! grep -q 'the literal why 2' "$page" &&
  ok "a removed second 'Why' shows, and the unchanged literal 'Why 2' is left out" ||
  bad "the removed second 'Why' is missing, or 'Why 2' is shown as changed"
grep -q '^\*Not a heading\*' "$page" && bad "a heading inside a four-tilde fence started a section" || ok "a heading inside a four-tilde fence starts no section"
grep -q 'real text, changed' "$page" && ok "the real heading after the fence shows its change" || bad "the change after the fence is missing"
grep -q 'Only trailing spaces changed' "$page" && ok "a trailing-spaces change shows, marked" || bad "a trailing-spaces change is hidden"
awk '/kind.txt/ { f = 1 } f && /^```/ { found = 1 } END { exit !found }' "$page" && ok "a .md renamed to .txt shows its lines fenced" || bad "a .md renamed to .txt shows as prose"
grep -q 'this section is new' "$page" && ok "an added page shows its sections as new" || bad "an added page is missing"
node "$diff_page" "$clone" aa77f26 f41bf9a "$label: GLOSSARY.md" "$output/$label-glossary.md" GLOSSARY.md > /dev/null &&
  awk '/^\*Builder\*/ { b = 1 } b && /^> \*\*Builder\*\*/ { n++ } END { exit !(n >= 2) }' "$output/$label-glossary.md" &&
  ok "GLOSSARY.md: Builder shown against Builder" || bad "GLOSSARY.md: Builder not paired with itself"
[ "$failure_count" -eq 0 ] && echo "$label: live run passed" || { echo "$label: $failure_count failed"; exit 1; }
