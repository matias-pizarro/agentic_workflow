#!/bin/sh
# Probe 2: a saved session restarted with --model, as team.sh revive and the
# lead's restart of a pane do. Real pi on a throwaway tmux server (-L smp).
#   rplain: saved on the default, restarted with --model fable-5-2
#   rext:   the same, restarted with the probe extension too (map: fable-5-2:high)
# Then /reload-runtime in each, the model after, and which model answers.
set -u
P=$(cd "$(dirname "$0")" && pwd)
W=$P/work2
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
answered() { grep -ho '"model":"[^"]*"' "$W"/sessions/*"$1".jsonl 2> /dev/null | uniq -c | tr '\n' ' '; }
a=22222222-0000-4000-8000-000000000001 b=22222222-0000-4000-8000-000000000002

t kill-server 2> /dev/null && sleep 2
printf 'rext claude-bridge/claude-fable-5-2:high\n' > "$W/models"
t new-session -d -s smp -n rplain -x 200 -y 50 "pi --session-id $a 'Reply with the single word ONE.'"
t set -g @team-models "$W/models"
t new-window -d -n rext "pi --session-id $b 'Reply with the single word ONE.'"
sleep 5
for w in rplain rext; do idle $w; done
sleep 3
say "saved on: rplain $(answered 000000000001)| rext $(answered 000000000002)"

t respawn-pane -k -t smp:rplain "pi --session-id $a --model claude-bridge/claude-fable-5-2"
t respawn-pane -k -t smp:rext "pi -e $P/seat-model.ts --session-id $b --model claude-bridge/claude-fable-5-2"
sleep 10
for w in rplain rext; do say "$w restarted: $(footer $w)"; done
for w in rplain rext; do typein $w '/reload-runtime'; done
sleep 10
for w in rplain rext; do say "$w after /reload-runtime: $(footer $w)"; done
for w in rplain rext; do typein $w 'Reply with the single word TWO.'; done
for w in rplain rext; do idle $w; done
sleep 3
say "answered, in order: rplain $(answered 000000000001)| rext $(answered 000000000002)"
t kill-server
say done
