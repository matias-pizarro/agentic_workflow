#!/bin/sh
# Live check of the per-seat model map (task-seat-models.md): real pi on a
# throwaway tmux server (-L sm). Usage: run.sh <team.sh to test>
# Leaves its panes up for the caller to read; the caller kills the server.
set -u
TS=${1:?team.sh path}
L=$(cd "$(dirname "$0")" && pwd)
W=$L/work
rm -rf "$W"; mkdir -p "$W/cwd" "$W/sessions" "$W/handoffs" "$W/checkouts"
export TEAM_TMUX=sm TEAM_SPOOL=$W/spool TEAM_AGENTS=$W/agents TEAM_QIDS=$W/qids \
  TEAM_LEDGER=$W/ledger TEAM_HANDOFFS=$W/handoffs TEAM_CHECKOUTS=$W/checkouts \
  TEAM_MODELS=$W/models TEAM_WAIT=600 TEAM_START_WAIT=90 \
  PI_CODING_AGENT_SESSION_DIR=$W/sessions
t() { command tmux -L sm "$@"; }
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
# The agent has answered: pi's footer counts tokens sent (↑) only after a reply.
answered() { # window
  i=0
  while [ $i -lt 120 ]; do
    footer "$1" | grep -q '↑' && { say "$1 answered"; return 0; }
    sleep 1; i=$((i + 1))
  done
  say "FAIL $1 did not answer in 120 s"
}
# A model shows in the window's footer within 90 s: yes or no.
shows() { # window model: in pi's footer line, not anywhere on the screen
  i=0
  until footer "$1" | grep -qF -- "$2" || [ $i -ge 90 ]; do sleep 1; i=$((i + 1)); done
  if footer "$1" | grep -qF -- "$2"; then say "PASS $1 shows $2: $(footer "$1")"; else say "FAIL $1 does not show $2: $(footer "$1")"; fi
}

t kill-server 2> /dev/null && sleep 2
t new-session -d -s sm -n lead -x 200 -y 50 bash
t set -p -t sm:lead @role lead
printf '%s\n' '# a comment line' 'fab claude-bridge/claude-fable-5-2  # Fable 5.2' > "$TEAM_MODELS"
printf '%s\n' 'Ceremony: none (the user, "live check", 2 Dec 2026 14:30)' '' \
  'A live check of team.sh. Reply with the single word OK, with no tool call, then your STATUS line.' > "$W/task.md"

say "phase 1: spawn fab (mapped to fable-5-2) and def (no line)"
sh "$TS" spawn fab "$W/cwd" "$W/task.md"
sh "$TS" spawn def "$W/cwd" "$W/task.md"
shows fab claude-fable-5-2
shows def claude-opus-5-5
answered def
answered fab

say "phase 2: revive def on its saved session after mapping it to fable-5-2"
printf '%s\n' 'def claude-bridge/claude-fable-5-2' >> "$TEAM_MODELS"
t kill-window -t sm:def
sleep 1
sh "$TS" revive def
shows def claude-fable-5-2
id=$(awk -F '\t' '$1 == "def" { print $4 }' "$TEAM_AGENTS")
waitfor def '↑' 30 && say "PASS def holds its old session $id (its reply's token count shows)" || say "FAIL def's old reply does not show"
t send-keys -t sm:def 'Reply with the single word YES2.' Enter
sleep 20
say "def's session $id, the models that answered, in order:"
grep -o '"model":"[^"]*"' "$W"/sessions/*"$id".jsonl | uniq -c

say "phase 3: refresh fab; the new session starts on fable-5-2"
old=$(awk -F '\t' '$1 == "fab" { print $4 }' "$TEAM_AGENTS")
sh "$TS" refresh fab "live check" "sm 14:30"
i=0
while [ $i -lt 600 ]; do
  new=$(awk -F '\t' '$1 == "fab" { print $4 }' "$TEAM_AGENTS")
  [ "$new" != "$old" ] && [ "$(t display -p -t sm:fab '#{@session-id}')" = "$new" ] && break
  sleep 2; i=$((i + 2))
done
[ "$new" != "$old" ] && say "fab refreshed: $old -> $new" || say "FAIL fab not refreshed in 600 s"
shows fab claude-fable-5-2
sleep 30
say "fab's new session $new, the models that answered:"
grep -o '"model":"[^"]*"' "$W"/sessions/*"$new".jsonl | uniq -c
grep . "$W/spool/log" 2> /dev/null | tail -5
say "done"
