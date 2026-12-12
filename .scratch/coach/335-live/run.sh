#!/bin/sh
# Task 335's live run of the pane notice: a real pi loading only this
# worktree's open-questions.ts, in a tmux server of its own, writes one
# question holding a relative path, then one holding only a full path.
# Its status file goes to a throwaway folder, never the session's
# TEAM_STATUS_DIR (the first run's seatone file, 12 Dec 13:34:50 UTC).
# Run from the worktree: OUTPUT_DIR=<folder> sh .scratch/coach/335-live/run.sh
set -u
repo=$(pwd)
output=${OUTPUT_DIR:?OUTPUT_DIR names the folder that keeps the outputs}
mkdir -p "$output"
server=coach-335-$$
status_dir=$(mktemp -d "${TMPDIR:-/tmp}/coach-335-status.XXXXXX")
trap 'tmux -L "$server" kill-server 2> /dev/null; rm -rf "$status_dir"' EXIT
failure_count=0
ok() { echo "ok   $*"; }
bad() { echo "FAIL $*"; failure_count=$((failure_count + 1)); }
pane() { tmux -L "$server" capture-pane -p -J -S -200 -t seat:seatone; }
turn() { # prompt
  tmux -L "$server" send-keys -t seat:seatone -l "$1"
  sleep 0.5
  tmux -L "$server" send-keys -t seat:seatone Enter
  sleep 30
}

tmux -L "$server" new-session -d -s seat -x 200 -y 50 -n seatone -e TEAM_STATUS_DIR="$status_dir" "pi -ne -e $repo/tools/extensions/open-questions.ts"
sleep 12

echo "== a question holding a relative path"
turn 'Reply with exactly these two lines and nothing else: first line "❓ ZZ-Q1 – Read .scratch/net-cutover/checklist.md before the cutover?" second line "STATUS seat=seatone state=idle open=0"'
pane > "$output/pane-relative.txt"
grep -q "not from /: .scratch/net-cutover/checklist.md" "$output/pane-relative.txt" &&
  ok "the notice names the path: $(grep -o 'not from /: [^;]*' "$output/pane-relative.txt" | tail -1)" || bad "no notice for the relative path"

echo "== a question holding only a full path, a URL and a branch"
tmux -L "$server" send-keys -t seat:seatone -l '/clear'
sleep 0.5
tmux -L "$server" send-keys -t seat:seatone Enter
sleep 3
before=$(pane | grep -c "not from /")
turn 'Reply with exactly these two lines and nothing else: first line "❓ ZZ-Q2 – Read /shared/agentic-workflow/html/page.html and https://github.com/a/b.md on feat/335-x?" second line "STATUS seat=seatone state=idle open=0 pointer=/shared/agentic-workflow/html/page.html"'
pane > "$output/pane-full.txt"
after=$(grep -c "not from /" "$output/pane-full.txt")
[ "$after" -le "$before" ] && ok "no new notice ($before before, $after after)" || bad "a notice for full paths: $(grep 'not from /' "$output/pane-full.txt" | tail -1)"

[ -s "$status_dir/seatone" ] && ok "the status file went to the throwaway folder: $(cat "$status_dir/seatone")" || bad "no status file in $status_dir"
[ "$failure_count" -eq 0 ] && echo "live run passed" || { echo "live run: $failure_count failed"; exit 1; }
