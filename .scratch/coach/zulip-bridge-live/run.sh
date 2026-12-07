#!/bin/sh
# Live run of the Zulip bridge, local side only (the window's terms): two sides
# on this host, each with its own throwaway tmux server (tmux -L), agents,
# remote and spool files and bridge, talking through the real channel
# sandbox-host-1-1 with postmaster's bots lead (10) and architect (11).
#   side A, where=bt-host: the lead (a real pi pane, @role=lead); lifecycle=no
#   side B, where=bt-sbx: seat bt-beta (a real pi pane); lifecycle=yes
# Each criterion's read is printed ok/FAIL; the script goes on after a FAIL and
# exits 1 at the end if any failed. Phases: PHASES="1 2 3 4 5 6" (default all).
# Run from the worktree: sh .scratch/coach/zulip-bridge-live/run.sh
set -u
repo=$(pwd)
ts=$repo/tools/team.sh
zb=${ZB:-$repo/tools/zulip-bridge} # ZB: another bridge, to show a check failing on it (rule 14)
d=$(mktemp -d "$repo/.scratch/coach/zulip-bridge-live/run.XXXX")
fails=0
ok() { echo "ok   $*"; }
bad() { echo "FAIL $*"; fails=$((fails + 1)); }
waitfor() { _s=$1; shift; _i=0; while [ "$_i" -lt "$_s" ]; do "$@" && return 0; sleep 1; _i=$((_i + 1)); done; return 1; }
screen() { tmux -L "$1" capture-pane -p -J -S -200 -t "$2"; }
has() { screen "$1" "$2" | grep -qF -- "$3"; }
phase() { case " ${PHASES:-0 1 2 3 4 5 6} " in *" $1 "*) return 0 ;; esac; return 1; }

site=https://zulip.dkl.cat
lead_key=/home/mpizarro/.config/sandbox/zulip-lead.key
arch_key=/home/mpizarro/.config/sandbox/zulip-architect.key
pi_real='pi --no-session --no-tools -na'

side() { # name where reader lifecycle lead's key bt-beta's key
  mkdir -p "$d/$1/tools" "$d/$1/state" "$d/$1/root"
  printf '%s\n' "site=$site" channel=sandbox-host-1-1 "where=$2" user_id=8 lead_bot=lead "reader=$3" \
    "bot=lead lead-bot@zulip.dkl.cat 10 $5" "bot=bt-beta architect-bot@zulip.dkl.cat 11 $6" \
    "lifecycle=$4" "root=$d/$1/root" "team_sh=$ts" "state_dir=$d/$1/state" > "$d/$1/conf"
}
# Start-time refusals: the bridge stops before any call to Zulip.
refuses() { # name text-expected: bridge on that side's conf exits non-zero saying it
  # In a tmux server of its own, so a bridge ending with kill 0 (a54d953's)
  # takes nothing else down; a bridge still running after 20 s refused nothing.
  rm -f "$d/refusal.out" "$d/refusal.rc"
  tmux -L bt-none new-session -d "env $(envs "$1" bt-none) timeout 20 sh $zb $d/$1/conf > $d/refusal.out 2>&1; echo \$? > $d/refusal.rc"
  waitfor 30 test -s "$d/refusal.rc"
  tmux -L bt-none kill-server 2> /dev/null
  [ "$(cat "$d/refusal.rc" 2> /dev/null)" = 1 ] || return 1
  grep -qF -- "$2" "$d/refusal.out"
}
envs() { # name tmux
  echo "TEAM_TMUX=$2 TEAM_AGENTS=$d/$1/tools/agents TEAM_REMOTE=$d/$1/tools/remote TEAM_SPOOL=$d/$1/tools/spool TEAM_QIDS=$d/$1/tools/qids TEAM_LEDGER=$d/$1/tools/ledger TEAM_POLL=1 TEAM_WAIT=600"
}
run_on() { # name tmux command...: team.sh on that side, outside any pane
  _n=$1 _t=$2; shift 2
  env -u TMUX -u TMUX_PANE $(envs "$_n" "$_t") "$@"
}
start_bridge() { # name tmux
  tmux -L "$2" new-window -d -n bridge "env $(envs "$1" "$2") sh $zb $d/$1/conf 2>&1 | tee -a $d/$1/bridge.log"
  waitfor 30 grep -q running "$d/$1/bridge.log"
}
stop_bridge() { # tmux
  tmux -L "$1" kill-window -t bridge 2> /dev/null
  sleep 2
}
post_as() { # key email topic content
  printf 'user = "%s:%s"\n' "$2" "$(cat "$1")" |
    curl -sS --fail-with-body --config - -X POST "$site/api/v1/messages" --data type=stream \
      --data-urlencode "to=sandbox-host-1-1" --data-urlencode "topic=$3" --data-urlencode "content=$4" > /dev/null
}

side A bt-host lead no "$lead_key" -
side B bt-sbx bt-beta yes - "$arch_key"
printf 'bt-beta\tbt-sbx\n' > "$d/A/tools/remote"
printf 'lead\tbt-host\n' > "$d/B/tools/remote"
printf 'Ceremony: none (the user, "bt-test", 1 Dec 2026 22:30)\n' > "$d/B/root/task.md"
printf 'bt-beta\t%s\t%s\t00000000-0000-0000-0000-000000000000\n' "$d/B/root" "$d/B/root/task.md" > "$d/B/tools/agents"
: > "$d/A/tools/agents"

if phase 0; then
  echo "== 0. start-time refusals (no call to Zulip)"
  cp "$d/A/conf" "$d/A/conf.keep"
  sed 's/^channel=.*/channel=Seats/' "$d/A/conf.keep" > "$d/A/conf"
  refuses A "the user's phone channel" && ok "0. channel=Seats refused, any case" || bad "0. channel=Seats not refused"
  sed "s|^bot=bt-beta \(.*\) 11 -|bot=bt-beta \1 11 $arch_key|" "$d/A/conf.keep" > "$d/A/conf"
  refuses A "runs on bt-sbx: its bot line carries '-'" && ok "0. a key file on another host's seat's line refused" || bad "0. remote key not refused"
  printf 'bt-beta\n' > "$d/A/tools/remote"
  cp "$d/A/conf.keep" "$d/A/conf"
  refuses A 'is not "name<TAB>where"' && ok "0. a malformed tools/remote line refused" || bad "0. malformed remote not refused"
  printf 'bt-beta\tbt-sbx\n' > "$d/A/tools/remote"
  sed 's/^where=.*/where=bt host/' "$d/A/conf.keep" > "$d/A/conf"
  refuses A "where is letters, digits" && ok "0. a where with a space refused" || bad "0. bad where not refused"
  cp "$d/A/conf.keep" "$d/A/conf"
  mkdir -p "$d/A/tools/spool/bridge.lock" && echo 999999 > "$d/A/tools/spool/bridge.lock/pid"
  refuses A "held by pid 999999, which is gone" && ok "0. a lock left by a gone bridge is never taken over, its pid named" || bad "0. stale lock taken over"
  rm -rf "$d/A/tools/spool/bridge.lock"
fi
if [ "${PHASES:-}" = 0 ]; then echo "run dir: $d"; [ "$fails" -eq 0 ] && echo "live run passed" || { echo "live run: $fails failed"; exit 1; }; exit 0; fi

tmux -L bt-a new-session -d -s a -n lead -x 160 -y 45 -c "$d" "$pi_real"
tmux -L bt-a set -p -t a:lead @role lead
tmux -L bt-b new-session -d -s b -n bt-beta -x 160 -y 45 -c "$d" "$pi_real"
sleep 8
start_bridge A bt-a && ok "bridge A started" || bad "bridge A did not start: $(tail -3 "$d/A/bridge.log")"
start_bridge B bt-b && ok "bridge B started" || bad "bridge B did not start: $(tail -3 "$d/B/bridge.log")"
sleep 3

if phase 1; then
  echo "== 1. the lead's send to a remote seat reaches its pane, prefixed"
  m="bt-test one: reply with only OK"
  run_on A bt-a env TEAM_ROLE=lead sh "$ts" send bt-beta "$m" | sed 's/^/   /'
  [ -n "$(ls "$d/A/tools/spool/to-bt-beta/out" 2> /dev/null)" ] || waitfor 1 false || true
  if waitfor 60 has bt-b b:bt-beta "lead@bt-host, via Zulip, "; then ok "1. typed in bt-beta's pane as 'lead@bt-host, via Zulip, hh:mm: ...'"; else bad "1. not in bt-beta's pane"; fi
  has bt-b b:bt-beta "$m" && ok "1. ... with the text" || bad "1. text missing"
  [ -z "$(ls "$d/A/tools/spool/to-bt-beta/out" 2> /dev/null)" ] && ok "1. A's outbox empty after posting" || bad "1. A's outbox not empty"
fi

if phase 2; then
  echo "== 2. a remote seat's report reaches the lead's pane"
  run_on B bt-b sh "$ts" report "bt-beta: bt-test two: reply with only OK" | sed 's/^/   /'
  if waitfor 60 has bt-a a:lead "bt-beta@bt-sbx, via Zulip, "; then ok "2. typed in the lead's pane as 'bt-beta@bt-sbx, via Zulip, ...'"; else bad "2. not in the lead's pane"; fi
fi

if phase 3; then
  echo "== 4. a bot message starting /reload with an ESC sequence: prefixed, ESC stripped"
  post_as "$lead_key" lead-bot@zulip.dkl.cat bt-beta "$(printf '/reload \033[31mbt-test three\nsecond line')"
  # Its lines kept apart since task 315 (CHK-CO-Q11): it was "delivered on one line".
  if waitfor 60 has bt-b b:bt-beta "bt-test three" && screen bt-b b:bt-beta | grep -qE '^[[:space:]]*second line[[:space:]]*$'; then ok "4. delivered, its two lines kept apart"; else bad "4. not delivered with its lines apart"; fi
  line=$(screen bt-b b:bt-beta | grep -F "bt-test three" | tail -1)
  case $line in *"via Zulip, "[0-2][0-9]:[0-5][0-9]": /reload [31mbt-test three"*) ok "4. starts with the sender, then '/reload [31m...' as text" ;; *) bad "4. line: $line" ;; esac
  tmux -L bt-b capture-pane -p -e -J -S -200 -t b:bt-beta | grep -F "bt-test three" | grep -q "$(printf '\033')\[31mbt" && bad "4. an ESC reached the pane" || ok "4. no ESC sequence reached the pane (capture-pane -e)"
  long=$(jq -rn '"x" * 4100')
  post_as "$lead_key" lead-bot@zulip.dkl.cat bt-beta "bt-test long $long"
  if waitfor 60 has bt-b b:bt-beta "[cut at 4000 characters]"; then ok "4. a 4100-character text is cut at 4000, said"; else bad "4. no cut marker"; fi
fi

if phase 4; then
  echo "== 5. lifecycle verbs"
  mkdir -p "$d/B/root/gamma"
  printf 'Ceremony: none (the user, "bt-test", 1 Dec 2026 22:30)\n\nbt-test: reply with only OK.\n' > "$d/B/root/gamma/task.md"
  post_as "$arch_key" architect-bot@zulip.dkl.cat bridge@bt-host "refresh lead"
  waitfor 30 grep -q "lifecycle=no" "$d/A/bridge.log" && ok "5. A (lifecycle=no) refuses a verb" || bad "5. A did not refuse"
  post_as "$lead_key" lead-bot@zulip.dkl.cat bridge@bt-sbx "spawn bt-gamma $d/B/root/gamma $d/B/root/gamma/task.md"
  waitfor 30 grep -q "lowercase letters only" "$d/B/bridge.log" && ok "5. B refuses a name that isn't lowercase letters" || bad "5. bad name not refused"
  post_as "$lead_key" lead-bot@zulip.dkl.cat bridge@bt-sbx "spawn gamma /shared/x $d/B/root/gamma/task.md"
  waitfor 30 grep -q "never under /shared" "$d/B/bridge.log" && ok "5. B refuses a working directory under /shared" || bad "5. /shared not refused"
  post_as "$lead_key" lead-bot@zulip.dkl.cat bridge@bt-sbx "rm -rf $d"
  waitfor 30 grep -q 'Refused: the verbs are' "$d/B/state/reply" && ok "5. B refuses a verb outside the list" || bad "5. other verb not refused"
  post_as "$arch_key" architect-bot@zulip.dkl.cat bridge@bt-sbx "spawn gamma $d/B/root/gamma $d/B/root/gamma/task.md"
  sleep 15
  tmux -L bt-b list-windows -F '#{window_name}' | grep -qx gamma && bad "5. a local seat's bot spawned a seat" || ok "5. B ignores a verb from a seat's bot of its own host"
  post_as "$lead_key" lead-bot@zulip.dkl.cat bridge@bt-sbx "spawn gamma $d/B/root/gamma $d/B/root/gamma/task.md"
  if waitfor 60 sh -c "tmux -L bt-b list-windows -F '#{window_name}' | grep -qx gamma"; then ok "5. the lead's bot spawns a seat on B"; else bad "5. no spawn: $(tail -2 "$d/B/bridge.log")"; fi
fi

if phase 5; then
  echo "== 6. bridge stopped: the message waits, then is posted once on restart"
  stop_bridge bt-a
  run_on A bt-a env TEAM_ROLE=lead sh "$ts" send bt-beta "bt-test six: reply with only OK" > /dev/null
  run_on A bt-a sh "$ts" status 2>&1 | grep -q "VIA BRIDGE to-bt-beta.*NO BRIDGE" && ok "6. status shows it waiting, NO BRIDGE" || bad "6. status: $(run_on A bt-a sh "$ts" status 2>&1 | grep VIA)"
  sleep 10
  has bt-b b:bt-beta "bt-test six" && bad "6. delivered with no bridge" || ok "6. not delivered while A's bridge is down"
  start_bridge A bt-a
  if waitfor 60 has bt-b b:bt-beta "bt-test six"; then ok "6. delivered after the restart"; else bad "6. not delivered after the restart"; fi
  sleep 10
  [ "$(screen bt-b b:bt-beta | grep -c 'bt-test six')" -le 2 ] && ok "6. delivered once (the echo and pi's line at most)" || bad "6. delivered more than once"
fi

if phase 6; then
  echo "== 3. a sender that is neither a team bot nor the user is ignored"
  stop_bridge bt-b
  sed -i '' 's/^bot=lead lead-bot@zulip.dkl.cat 10 -/bot=lead lead-bot@zulip.dkl.cat 12 -/' "$d/B/conf"
  start_bridge B bt-b
  post_as "$lead_key" lead-bot@zulip.dkl.cat bt-beta "bt-test unknown sender"
  waitfor 30 grep -q "ignored message .* from user id 10" "$d/B/bridge.log" && ok "3. user id 10, unknown to B's conf, ignored and logged" || bad "3. not logged"
  has bt-b b:bt-beta "bt-test unknown sender" && bad "3. typed anyway" || ok "3. nothing typed"
fi

stop_bridge bt-a; stop_bridge bt-b
tmux -L bt-a kill-server 2> /dev/null; tmux -L bt-b kill-server 2> /dev/null
echo "run dir: $d (bridge logs A/bridge.log, B/bridge.log)"
[ "$fails" -eq 0 ] && echo "live run passed" || { echo "live run: $fails failed"; exit 1; }
