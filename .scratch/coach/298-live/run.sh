#!/bin/sh
# Task 298's live run: a throwaway bridge (where=bt-sbx, lifecycle=yes) on the
# real channel sandbox-host-1-1, in its own tmux server, takes a real retire
# verb (refused for want of a check-out, so nothing is retired), then a
# message after it. Retire and refresh check the seat's paths in the bridge's
# own shell, where the fault was; spawn checks them in a $( ), so it never
# showed it. Run in sandbox-host-1-1, from the worktree:
#   BRIDGE=<zulip-bridge to run> sh .scratch/coach/298-live/run.sh <run dir>
# The lead's bot of this throwaway conf is coach's bot (13), the only bot with
# a key here that may send lifecycle verbs to it; seat bt-beta reads and replies
# with librarian's bot (15). Neither bot's posts are taken in by the session's
# own bridge (a seat of its host) or the laptop's (topics for no seat there).
# Prints ok/FAIL per check; exits 1 if any failed.
set -u
repo=$(pwd)
bridge=${BRIDGE:-$repo/tools/zulip-bridge}
team=$repo/tools/team.sh
run=$1
mkdir -p "$run/root/gamma" "$run/tools" "$run/state"
fails=0
ok() { echo "ok   $*"; }
bad() { echo "FAIL $*"; fails=$((fails + 1)); }
waitfor() { _seconds=$1; shift; attempt=0; while [ "$attempt" -lt "$_seconds" ]; do "$@" && return 0; sleep 1; attempt=$((attempt + 1)); done; return 1; }
site=https://zulip.dkl.cat
coach_key=$HOME/.config/zulip-bridge/coach.key
librarian_key=$HOME/.config/zulip-bridge/librarian.key
# A tmux server of this run's own, removed when the run ends, however it ends.
server=bt-298-$$
trap 'tmux -L "$server" kill-server 2> /dev/null' EXIT

printf '%s\n' "site=$site" channel=sandbox-host-1-1 where=bt-sbx user_id=8 lead_bot=lead reader=bt-beta \
  "bot=lead coach-bot@zulip.dkl.cat 13 -" "bot=bt-beta librarian-bot@zulip.dkl.cat 15 $librarian_key" \
  lifecycle=yes "root=$run/root" "team_sh=$team" "state_dir=$run/state" > "$run/conf"
printf 'lead\tbt-host\n' > "$run/tools/remote"
printf 'Ceremony: none (coach, "task 298 live run", 6 Dec 2026 14:10)\n\nReply with only OK.\n' > "$run/root/gamma/task.md"
printf 'bt-beta\t%s\t%s\t00000000-0000-0000-0000-000000000000\n' "$run/root/gamma" "$run/root/gamma/task.md" > "$run/tools/agents"
environment="TEAM_TMUX=$server TEAM_AGENTS=$run/tools/agents TEAM_REMOTE=$run/tools/remote TEAM_SPOOL=$run/tools/spool TEAM_QIDS=$run/tools/qids TEAM_LEDGER=$run/tools/ledger TEAM_POLL=1 TEAM_WAIT=600"

post_as_lead() { # topic content
  printf 'user = "coach-bot@zulip.dkl.cat:%s"\n' "$(cat "$coach_key")" |
    curl -sS --fail-with-body --config - -X POST "$site/api/v1/messages" --data type=stream \
      --data-urlencode "to=sandbox-host-1-1" --data-urlencode "topic=$1" --data-urlencode "content=$2" > /dev/null
}
bridge_running() { pgrep -f "sh $bridge $run/conf" > /dev/null; }

tmux -L "$server" new-session -d -s b -n bt-beta -x 160 -y 45 -c "$run" "pi --no-session --no-tools -na"
sleep 8
tmux -L "$server" new-window -d -n bridge "env $environment sh $bridge $run/conf > $run/bridge.log 2>&1; echo \"bridge exited rc=\$?\" >> $run/bridge.log"
waitfor 30 grep -q running "$run/bridge.log" && ok "bridge started" || bad "bridge did not start: $(tail -3 "$run/bridge.log")"
sleep 3

post_as_lead bridge@bt-sbx "retire bt-beta"
waitfor 60 grep -q "lifecycle message .* from user id 13" "$run/bridge.log" && ok "the retire verb was handled: $(grep 'lifecycle message' "$run/bridge.log" | tail -1)" || bad "the retire verb was not handled"
sleep 15
bridge_running && ok "the bridge still runs after the verb" || bad "the bridge stopped after the verb: $(tail -2 "$run/bridge.log" | tr '\n' ' ')"

post_as_lead bt-beta "task 298 live run: reply with only OK"
if waitfor 60 grep -q "delivered to bt-beta" "$run/bridge.log"; then ok "a message after the verb was delivered to bt-beta"; else bad "the message after the verb was not delivered"; fi
tmux -L "$server" capture-pane -p -J -t b:bt-beta | grep -qF "task 298 live run" && ok "... and typed in bt-beta's pane" || bad "... not in bt-beta's pane"

echo "run dir: $run"
[ "$fails" -eq 0 ] && echo "live run passed" || { echo "live run: $fails failed"; exit 1; }
