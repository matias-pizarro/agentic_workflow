#!/bin/sh
# Task 256's live run: two throwaway tmux servers sharing a throwaway status
# folder. Server coach256seat runs seat "seatone", a real pi loading only this
# branch's open-questions.ts; server coach256board runs this branch's board
# (seats view) and a pi window "lead" loading only its beep.ts. No jail has a
# speaker: the board's PATH starts with a beep that logs each call.
# Run from the worktree: sh .scratch/coach/256-live/run.sh <run dir> <output dir>
# About 16 minutes: one step waits for the seat's file to go stale.
set -u
repo=$(pwd)
run=$1
output=$2
mkdir -p "$run/status" "$run/shim" "$run/logs" "$output"
: > "$run/agents"
printf 'seatone\tseat-host\n' > "$run/remote"
printf '#!/bin/sh\necho "beep $(date -u +%%T)" >> %s/logs/beep.log\n' "$run" > "$run/shim/beep"
chmod +x "$run/shim/beep"
: > "$run/logs/beep.log"
fails=0
ok() { echo "ok   $*"; }
bad() { echo "FAIL $*"; fails=$((fails + 1)); }
beeps() { wc -l < "$run/logs/beep.log" | tr -d ' '; }
board_row() { tmux -L coach256board capture-pane -p -t team:board | grep -F "seatone@seat-host"; }
seat_turn() { # STATUS fields after "state="
  tmux -L coach256seat send-keys -t seats:seatone -l "Reply with exactly this one line and nothing else: STATUS seat=seatone state=$1"
  sleep 0.5
  tmux -L coach256seat send-keys -t seats:seatone Enter
  sleep 25
}
lead_types() {
  tmux -L coach256board send-keys -t team:lead -l "$1"
  sleep 0.5
  tmux -L coach256board send-keys -t team:lead Enter
  sleep 2
}

tmux -L coach256board new-session -d -s team -x 160 -y 30 -n shell
tmux -L coach256board set -g @beep-all on
tmux -L coach256board new-window -d -t team -n board "env PATH=$run/shim:/usr/bin:/bin:/usr/local/bin TEAM_TMUX=coach256board TEAM_STATUS_DIR=$run/status TEAM_REMOTE=$run/remote TEAM_AGENTS=$run/agents TEAM_LEDGER=$run/ledger node $repo/tools/board.mjs seats"
tmux -L coach256board new-window -d -t team -n lead -e TEAM_REMOTE="$run/remote" "pi -ne -e $repo/tools/extensions/beep.ts"
tmux -L coach256seat new-session -d -s seats -x 160 -y 40 -n seatone -e TEAM_STATUS_DIR="$run/status" "pi -ne -e $repo/tools/extensions/open-questions.ts"
sleep 10

echo "== 1. shown, and the signal on newly waiting"
seat_turn "idle open=0"
board_row | grep -q " idle " && ok "1. idle shown: $(board_row)" || bad "1. idle not shown: $(board_row)"
seat_turn 'waiting-for-PM for=PM open=1 worst=medium ask="live one"'
sleep 3
board_row | grep -q "waiting-for-PM" && ok "1. waiting shown: $(board_row)" || bad "1. waiting not shown"
[ "$(beeps)" = 3 ] && ok "1. 3 beeps" || bad "1. $(beeps) beeps"

echo "== 2. /mute <remote seat>"
lead_types "/mute seatone"
[ "$(tmux -L coach256board show -gv @beep-seatone 2> /dev/null)" = off ] && ok "2. @beep-seatone off" || bad "2. @beep-seatone not off"
seat_turn "idle open=0"
seat_turn 'waiting-for-PM for=PM open=1 worst=medium ask="live two, muted"'
sleep 3
[ "$(beeps)" = 3 ] && ok "2. no beep while muted" || bad "2. $(beeps) beeps while muted"
lead_types "/beep-from all"
tmux -L coach256board show -gv @beep-seatone > /dev/null 2>&1 && bad "2. /beep-from all left @beep-seatone set" || ok "2. /beep-from all cleared @beep-seatone"

echo "== 3. stale after 10 minutes, and no new signal when it is current again, still waiting (F1)"
written=$(date +%s)
while [ $(($(date +%s) - written)) -lt 640 ]; do sleep 20; done
board_row | grep -q "stale" && ok "3. stale shown: $(board_row)" || bad "3. not stale: $(board_row)"
tmux -L coach256board capture-pane -p -t team:board > "$output/board-stale.txt"
seat_turn 'waiting-for-PM for=PM open=1 worst=medium ask="live three, still waiting"'
sleep 3
board_row | grep -q "waiting-for-PM" && ok "3. current again: $(board_row)" || bad "3. not current again"
[ "$(beeps)" = 3 ] && ok "3. no beep: the seat was waiting before" || bad "3. $(beeps) beeps: a seat still waiting beeped again"

echo "== 4. the signal still plays on a new wait"
seat_turn "idle open=0"
seat_turn 'waiting-for-PM for=PM open=1 worst=medium ask="live four"'
sleep 3
[ "$(beeps)" = 6 ] && ok "4. 3 more beeps" || bad "4. $(beeps) beeps"

cp "$run/status/seatone" "$output/status-seatone.json"
cp "$run/logs/beep.log" "$output/beep.log"
tmux -L coach256seat capture-pane -p -S -300 -t seats:seatone > "$output/seat-pane.txt"
tmux -L coach256board capture-pane -p -t team:lead > "$output/lead-pane.txt"
tmux -L coach256seat kill-server
tmux -L coach256board kill-server
[ "$fails" -eq 0 ] && echo "live run passed" || { echo "live run: $fails failed"; exit 1; }
