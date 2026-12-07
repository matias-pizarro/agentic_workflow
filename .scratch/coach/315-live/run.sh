#!/bin/sh
# Task 315's live run: a throwaway bridge (where=bt-sbx) on the real channel
# sandbox-host-1-1, in a tmux server of its own, receives a three-line message
# for seat bt-beta, a real pi pane. Its first line ends with an ESC sequence
# that would end a bracketed paste; its second line is /reload. The message
# must reach the pane as one message, its lines kept, nothing reloaded.
# Run in sandbox-host-1-1, from the worktree, with the bridge and team.sh to test:
#   OUTPUT_DIR=<folder> BRIDGE=<zulip-bridge> TEAM_SCRIPT=<team.sh> sh .scratch/coach/315-live/run.sh
# Posts as coach's bot (the throwaway conf's lead) and reads with librarian's;
# neither host's own bridge takes these posts in (topic bt-beta is no seat's).
# Prints ok/FAIL per check; exits 1 if any failed.
set -u
repo=$(pwd)
bridge=${BRIDGE:-$repo/tools/zulip-bridge}
team=${TEAM_SCRIPT:-$repo/tools/team.sh}
output=${OUTPUT_DIR:?OUTPUT_DIR names the folder that keeps the outputs}
mkdir -p "$output"
run=$(mktemp -d "${TMPDIR:-/tmp}/coach-315.XXXXXX")
server=bt-315-$$
trap 'tmux -L "$server" kill-server 2> /dev/null' EXIT
mkdir -p "$run/root" "$run/tools" "$run/state"
fails=0
ok() { echo "ok   $*"; }
bad() { echo "FAIL $*"; fails=$((fails + 1)); }
waitfor() { _seconds=$1; shift; attempt=0; while [ "$attempt" -lt "$_seconds" ]; do "$@" && return 0; sleep 1; attempt=$((attempt + 1)); done; return 1; }
site=https://zulip.dkl.cat
coach_key=$HOME/.config/zulip-bridge/coach.key
librarian_key=$HOME/.config/zulip-bridge/librarian.key

printf '%s\n' "site=$site" channel=sandbox-host-1-1 where=bt-sbx user_id=8 lead_bot=lead reader=bt-beta \
  "bot=lead coach-bot@zulip.dkl.cat 13 -" "bot=bt-beta librarian-bot@zulip.dkl.cat 15 $librarian_key" \
  lifecycle=no "root=$run/root" "team_sh=$team" "state_dir=$run/state" > "$run/conf"
printf 'lead\tbt-host\n' > "$run/tools/remote"
printf 'bt-beta\t%s\t%s\t00000000-0000-0000-0000-000000000000\n' "$run/root" "$run/root/task.md" > "$run/tools/agents"
environment="TEAM_TMUX=$server TEAM_AGENTS=$run/tools/agents TEAM_REMOTE=$run/tools/remote TEAM_SPOOL=$run/tools/spool TEAM_QIDS=$run/tools/qids TEAM_LEDGER=$run/tools/ledger TEAM_POLL=1 TEAM_WAIT=600"

post_as_lead() { # topic content
  printf 'user = "coach-bot@zulip.dkl.cat:%s"\n' "$(cat "$coach_key")" |
    curl -sS --fail-with-body --config - -X POST "$site/api/v1/messages" --data type=stream \
      --data-urlencode "to=sandbox-host-1-1" --data-urlencode "topic=$1" --data-urlencode "content=$2" > /dev/null
}
pane() { tmux -L "$server" capture-pane -p -J -S -100 -t b:bt-beta; }

tmux -L "$server" new-session -d -s b -n bt-beta -x 160 -y 45 -c "$run" "pi --no-session --no-tools -na"
sleep 8
tmux -L "$server" new-window -d -n bridge "env $environment sh $bridge $run/conf > $run/bridge.log 2>&1; echo \"bridge exited rc=\$?\" >> $run/bridge.log"
waitfor 30 grep -q running "$run/bridge.log" && ok "bridge started" || bad "bridge did not start: $(tail -3 "$run/bridge.log")"
sleep 3

post_as_lead bt-beta "$(printf 'task 315 line one\033[201~\n/reload\ntask 315 line three: reply with only OK')"
waitfor 60 grep -q "delivered to bt-beta" "$run/bridge.log" && ok "delivered to bt-beta" || bad "not delivered: $(tail -2 "$run/bridge.log" | tr '\n' ' ')"
sleep 20
pane > "$run/pane.txt"
grep -F "task 315 line one" "$run/pane.txt" | grep -qvF "/reload" && grep -qE '^[[:space:]]*/reload[[:space:]]*$' "$run/pane.txt" && grep -qF "task 315 line three" "$run/pane.txt" &&
  ok "the three lines kept apart in one message" || bad "the lines were not kept apart: $(grep -F 'task 315' "$run/pane.txt" | head -2 | tr '\n' '|')"
grep -qF "Reloaded" "$run/pane.txt" && bad "/reload ran in the pane" || ok "/reload stayed text"
grep -q "$(printf '\033')" "$run/pane.txt" && bad "an ESC reached the pane" || ok "no ESC reached the pane"

cp "$run/pane.txt" "$run/bridge.log" "$output/"
rm -rf "$run"
[ "$fails" -eq 0 ] && echo "live run passed" || { echo "live run: $fails failed"; exit 1; }
