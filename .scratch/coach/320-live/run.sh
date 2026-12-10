#!/bin/sh
# Task 320's live run, about 26 minutes: a real pi (window "seatone", loading
# only this worktree's open-questions.ts, TEAM_STATUS_DIR set) takes one turn,
# then sits idle 11 minutes; it is stopped for 11 minutes; then started again
# and left without a turn. This worktree's board (seats view) reads the same
# throwaway folder throughout, from a tmux server of its own.
# Run from the worktree: OUTPUT_DIR=<folder> sh .scratch/coach/320-live/run.sh
set -u
repo=$(pwd)
output=${OUTPUT_DIR:?OUTPUT_DIR names the folder that keeps the outputs}
mkdir -p "$output"
run=$(mktemp -d "${TMPDIR:-/tmp}/coach-320.XXXXXX")
seat_server=coach-320-seat-$$
board_server=coach-320-board-$$
trap 'tmux -L "$seat_server" kill-server 2> /dev/null; tmux -L "$board_server" kill-server 2> /dev/null; rm -rf "$run"' EXIT
mkdir -p "$run/status"
: > "$run/agents"
printf 'seatone\tseat-host\n' > "$run/remote"
fails=0
ok() { echo "ok   $*"; }
bad() { echo "FAIL $*"; fails=$((fails + 1)); }
stamp() { jq -r .at "$run/status/seatone" 2> /dev/null; }
row() { tmux -L "$board_server" capture-pane -p -t board:board | grep -F "seatone@seat-host"; }
start_seat() {
  tmux -L "$seat_server" new-session -d -s seats -x 160 -y 40 -n seatone -e TEAM_STATUS_DIR="$run/status" "pi -ne -e $repo/tools/extensions/open-questions.ts"
  sleep 12
}

tmux -L "$board_server" new-session -d -s board -x 160 -y 30 -n board "env TEAM_TMUX=$board_server TEAM_STATUS_DIR=$run/status TEAM_REMOTE=$run/remote TEAM_AGENTS=$run/agents TEAM_LEDGER=$run/ledger node $repo/tools/board.mjs seats"
start_seat
tmux -L "$seat_server" send-keys -t seats:seatone -l 'Reply with exactly this one line and nothing else: STATUS seat=seatone state=waiting-for-PM for=PM open=1 worst=low ask="320 live"'
sleep 0.5
tmux -L "$seat_server" send-keys -t seats:seatone Enter
sleep 25
first=$(stamp)
echo "     $(date -u +%T) after the turn: at=$first; $(row)"
[ -n "$first" ] && ok "the turn wrote the file" || bad "no file after the turn"

echo "== 1. idle 11 minutes: the heartbeat keeps it current"
for minute in 1 2 3 4 5 6 7 8 9 10 11; do sleep 60; echo "     $(date -u +%T) at=$(stamp)"; done
after_idle=$(stamp)
[ "$after_idle" != "$first" ] && ok "the file's time moved while idle: $first -> $after_idle" || bad "the file's time did not move"
row | grep -q "waiting-for-PM" && ok "the board shows it current after 11 idle minutes: $(row)" || bad "the board shows: $(row)"
jq -e '.state == "waiting-for-PM" and .ask == "320 live"' "$run/status/seatone" > /dev/null && ok "the heartbeat kept the last fields" || bad "the fields changed: $(cat "$run/status/seatone")"
tmux -L "$board_server" capture-pane -p -t board:board > "$output/board-idle.txt"

echo "== 2. pi stopped 11 minutes: stale"
tmux -L "$seat_server" kill-server
sleep 660
row | grep -q "stale" && ok "the board shows it stale: $(row)" || bad "not stale: $(row)"
tmux -L "$board_server" capture-pane -p -t board:board > "$output/board-stopped.txt"

echo "== 3. pi started again, no turn: current at once, its last fields kept"
start_seat
sleep 5
row | grep -q "waiting-for-PM" && ok "current again without a turn: $(row)" || bad "not current: $(row)"
jq -e '.state == "waiting-for-PM" and .ask == "320 live"' "$run/status/seatone" > /dev/null && ok "the last fields taken from the file" || bad "fields: $(cat "$run/status/seatone")"
cp "$run/status/seatone" "$output/status-seatone.json"
[ "$fails" -eq 0 ] && echo "live run passed" || { echo "live run: $fails failed"; exit 1; }
