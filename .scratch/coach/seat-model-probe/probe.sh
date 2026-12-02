#!/bin/sh
# Probe: which model a pi session runs on after a reload, by how its model was
# set. Real pi on a throwaway tmux server (-L smp). Each session first gets a
# reply, so pi has saved it, as every seat's session is.
#   plain: started with --model fable-5-2, no extension
#   slash: started on the default, then /model fable-5-2 picked
#   ext:   started on the default with the probe extension, the map naming
#          fable-5-2:high; which model answers its first message
# Then /reload-runtime (what reload_runtime runs) in each, and the model after.
set -u
P=$(cd "$(dirname "$0")" && pwd)
W=$P/work
rm -rf "$W"; mkdir -p "$W/sessions"
export PI_CODING_AGENT_SESSION_DIR=$W/sessions
t() { command tmux -L smp "$@"; }
say() { printf '%s %s\n' "$(date '+%T')" "$*"; }
footer() { t capture-pane -p -J -t "smp:$1" | grep -E '\(claude-bridge\)' | tail -1 | sed 's/.*(claude-bridge)/(claude-bridge)/; s/  */ /g'; }
idle() { # window: wait for pi to stop working
	i=0; sleep 3
	while t capture-pane -p -J -t "smp:$1" | tail -8 | grep -q Working && [ $i -lt 120 ]; do sleep 1; i=$((i + 1)); done
}
typein() { t send-keys -t "smp:$1" -l "$2"; sleep 1; t send-keys -t "smp:$1" Enter; sleep 3; }
answered() { # session id suffix: the models recorded as answering, in order
	grep -ho '"model":"[^"]*"' "$W"/sessions/*"$1".jsonl "$W"/sessions/*/*"$1".jsonl 2> /dev/null | uniq -c | tr '\n' ' '
}

t kill-server 2> /dev/null && sleep 2
printf 'ext claude-bridge/claude-fable-5-2:high\n' > "$W/models"
t new-session -d -s smp -n plain -x 200 -y 50 "pi --session-id 11111111-0000-4000-8000-000000000001 --model claude-bridge/claude-fable-5-2"
t set -g @team-models "$W/models"
t new-window -d -n slash "pi --session-id 11111111-0000-4000-8000-000000000002"
t new-window -d -n ext "pi -e $P/seat-model.ts --session-id 11111111-0000-4000-8000-000000000003 'Reply with the single word OK.'"
sleep 10
for w in plain slash ext; do say "$w at start: $(footer $w)"; done

t send-keys -t smp:slash -l '/model'; sleep 1; t send-keys -t smp:slash Enter; sleep 3
t send-keys -t smp:slash -l 'claude-bridge/claude-fable-5-2'; sleep 2; t send-keys -t smp:slash Enter; sleep 3
say "slash after /model: $(footer slash)"
typein plain 'Reply with the single word OK.'
typein slash 'Reply with the single word OK.'
for w in plain slash ext; do idle $w; done
sleep 3
say "answered: plain $(answered 000000000001)| slash $(answered 000000000002)| ext $(answered 000000000003)"

for w in plain slash ext; do typein $w '/reload-runtime'; done
sleep 10
for w in plain slash ext; do say "$w after /reload-runtime: $(footer $w)"; done
typein plain 'Reply with the single word TWO.'
typein slash 'Reply with the single word TWO.'
typein ext 'Reply with the single word TWO.'
for w in plain slash ext; do idle $w; done
sleep 3
say "answered, in order: plain $(answered 000000000001)| slash $(answered 000000000002)| ext $(answered 000000000003)"
t capture-pane -p -J -t smp:ext -S -200 | grep 'seat-model probe' | sed 's/  */ /g'
say done
