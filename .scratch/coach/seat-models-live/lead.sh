#!/bin/sh
# Live check of the lead's refresh with the model map (review finding 3):
# real pi as the lead on a throwaway tmux server (-L sml), mapped to
# fable-5-2, started on the default model; team.sh refresh lead; the new
# session runs on fable-5-2. Usage: lead.sh <team.sh to test>
set -u
TS=${1:?team.sh path}
L=$(cd "$(dirname "$0")" && pwd)
W=$L/work-lead
rm -rf "$W"; mkdir -p "$W/cwd" "$W/sessions" "$W/handoffs" "$W/checkouts"
export TEAM_TMUX=sml TEAM_SPOOL=$W/spool TEAM_AGENTS=$W/agents TEAM_QIDS=$W/qids \
  TEAM_LEDGER=$W/ledger TEAM_HANDOFFS=$W/handoffs TEAM_CHECKOUTS=$W/checkouts \
  TEAM_MODELS=$W/models TEAM_WAIT=600 TEAM_START_WAIT=90 \
  PI_CODING_AGENT_SESSION_DIR=$W/sessions
t() { command tmux -L sml "$@"; }
say() { printf '%s %s\n' "$(date '+%T')" "$*"; }
footer() { t capture-pane -p -J -t "$1" | grep -E 'claude-(fable|opus|sonnet|haiku)' | tail -1; }
waitfor() { # window text seconds
  i=0
  while [ $i -lt "$3" ]; do
    t capture-pane -p -J -t "$1" 2> /dev/null | grep -qF -- "$2" && return 0
    sleep 1; i=$((i + 1))
  done
  return 1
}
# The model in pi's footer line, not anywhere on the screen.
shows() { # window model
  i=0
  until footer "$1" | grep -qF -- "$2" || [ $i -ge 90 ]; do sleep 1; i=$((i + 1)); done
  if footer "$1" | grep -qF -- "$2"; then say "PASS $1 shows $2: $(footer "$1")"; else say "FAIL $1 does not show $2: $(footer "$1")"; fi
}

t kill-server 2> /dev/null && sleep 2
old=$(uuidgen | tr '[:upper:]' '[:lower:]')
t new-session -d -s sml -n lead -x 200 -y 50 -c "$W/cwd" "TEAM_ROLE=lead pi --session-id $old; exec bash"
t set -p -t sml:lead @role lead
printf '%s\n' 'lead claude-bridge/claude-fable-5-2' > "$TEAM_MODELS"
say "the lead starts on the default model, session $old"
shows lead claude-opus-5-5
i=0
until [ "$(t display -p -t sml:lead '#{@session-id}')" = "$old" ] || [ $i -ge 30 ]; do sleep 1; i=$((i + 1)); done

say "refresh lead"
sh "$TS" refresh lead "live check" "sml 14:45"
i=0 new=$old
while [ $i -lt 600 ]; do
  new=$(t display -p -t sml:lead '#{@session-id}' 2> /dev/null)
  [ -n "$new" ] && [ "$new" != "$old" ] && break
  sleep 2; i=$((i + 2))
done
[ "$new" != "$old" ] && say "lead refreshed: $old -> $new" || say "FAIL lead not refreshed in 600 s"
shows lead claude-fable-5-2
t send-keys -t sml:lead Escape
sleep 2
say "the new lead session's model, as recorded:"
grep -o '"modelId":"[^"]*"' "$W"/sessions/*"$new".jsonl | uniq -c
grep . "$W/spool/log" 2> /dev/null | tail -5
say "done"
