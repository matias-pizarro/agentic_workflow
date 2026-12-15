#!/bin/sh
# Task 346's live run, about 13 minutes: a real pi (the installed extensions,
# so the v2.39.0 heartbeat) in a tmux server of its own, its window "seatlive",
# writing its status file to a throwaway folder; this worktree's team.sh status
# and waiting, with a throwaway tools/remote naming it, read that folder while
# pi runs, then 11 minutes after pi is stopped.
# Run from the worktree: OUTPUT_DIR=<folder> sh .scratch/coach/346-live/run.sh
set -u
repo=$(pwd)
output=${OUTPUT_DIR:?OUTPUT_DIR names the folder that keeps the outputs}
mkdir -p "$output"
run=$(mktemp -d "${TMPDIR:-/tmp}/coach-346.XXXXXX")
server=coach-346-$$
trap 'tmux -L "$server" kill-server 2> /dev/null; rm -rf "$run"' EXIT
mkdir -p "$run/status" "$run/spool"
printf 'seatlive\tlive-sbx\n' > "$run/remote"
failure_count=0
ok() { echo "ok   $*"; }
bad() { echo "FAIL $*"; failure_count=$((failure_count + 1)); }
team() { TEAM_REMOTE=$run/remote TEAM_STATUS_DIR=$run/status TEAM_SPOOL=$run/spool sh "$repo/tools/team.sh" "$@" 2>&1; }
row() { team status | grep '^seatlive@live-sbx '; }

tmux -L "$server" new-session -d -s seat -x 160 -y 40 -n seatlive -e TEAM_STATUS_DIR="$run/status" pi
sleep 12
tmux -L "$server" send-keys -t seat:seatlive -l 'Reply with exactly this one line and nothing else: STATUS seat=seatlive state=waiting-for-PM for=PM open=1 worst=low ask="346 live"'
sleep 0.5
tmux -L "$server" send-keys -t seat:seatlive Enter
sleep 30
echo "     $(date -u +%T) the file: $(cat "$run/status/seatlive" 2> /dev/null)"
row | grep -q '(status file) state=waiting-for-PM open=1' && ok "status, pi running: $(row)" || bad "status, pi running: $(row)"
team waiting | grep -qF '| seatlive@live-sbx | 1 open, worst low: 346 live |' && ok "waiting, pi running: $(team waiting | grep seatlive)" || bad "waiting, pi running: $(team waiting)"

echo "== pi stopped at $(date -u +%T); 11 minutes"
tmux -L "$server" kill-server
sleep 660
echo "     $(date -u +%T) the file: $(cat "$run/status/seatlive" 2> /dev/null)"
row | grep -q '\[STALE 1[01]m: no heartbeat, its pi is likely gone\]' && ok "status, pi gone: $(row)" || bad "status, pi gone: $(row)"
team waiting | grep -q '| seatlive@live-sbx | STALE 1[01]m: no heartbeat' && ok "waiting, pi gone: $(team waiting | grep seatlive)" || bad "waiting, pi gone: $(team waiting)"
team status > "$output/status-after.txt"
team waiting > "$output/waiting-after.txt"

[ "$failure_count" -eq 0 ] && echo "live run passed" || { echo "live run: $failure_count failed"; exit 1; }
