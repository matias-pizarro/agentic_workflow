#!/bin/sh
# Live check of CS-Q164: a real pi on a throwaway tmux server (-L sll) loads
# the branch's open-questions.ts (and claude-bridge, nothing else); it ends two
# turns with STATUS lines, its pane is scrolled back to the first one, and
# team.sh status must print the second.
# Usage: run.sh <team.sh to test> [open-questions.ts to load]
set -u
TS=${1:?team.sh path}
here=$(cd "$(dirname "$0")" && pwd)
OQ=${2:-$(cd "$here/../../.." && pwd)/tools/extensions/open-questions.ts}
CB=/home/mpizarro/.pi/agent/npm/node_modules/pi-claude-bridge/src/index.ts
W=$here/work
rm -rf "$W"; mkdir -p "$W/spool"
export TEAM_TMUX=sll TEAM_SPOOL=$W/spool TEAM_AGENTS=$W/agents TEAM_QIDS=$W/qids TEAM_LEDGER=$W/ledger
t() { command tmux -L sll "$@"; }
say() { printf '%s %s\n' "$(date '+%T')" "$*"; }
fails=0
ok() { say "ok   $*"; }
bad() { say "FAIL $*"; fails=$((fails + 1)); }
waitfor() { # seconds command...
	_s=$1; shift; _i=0
	while [ "$_i" -lt "$_s" ]; do "$@" && return 0; sleep 1; _i=$((_i + 1)); done
	return 1
}
idle() { ! t capture-pane -p -J -t sll:seat1 | tail -8 | grep -q Working; }
opt() { t show -wv -t sll:seat1 @status-line 2> /dev/null; }
row() { sh "$TS" status 2> /dev/null | grep '^seat1 ' | sed 's/[[:space:]]*$//'; }
screen_has() { t capture-pane -p -J -t sll:seat1 | grep -qF -- "$1"; }
typein() { t send-keys -t sll:seat1 -l -- "$1"; sleep 1; t send-keys -t sll:seat1 Enter; }

first='STATUS seat=seat1 state=waiting-for-PM for=PM open=1 worst=low ask="first line"'
# The second ends in ";", which tmux reads as a separator unless escaped (review F2).
second='STATUS seat=seat1 state=idle open=0 pointer=second-line;'

t kill-server 2> /dev/null && sleep 1
t new-session -d -s sll -n lead -x 160 -y 40 'sleep 3600'
t set -p -t sll:lead @role lead
t new-window -d -t sll: -n seat1 "pi --no-session -ne -nt -e $CB -e $OQ"
sleep 8
# The prompts never hold a whole STATUS line, so only pi's replies put one on
# the screen: "STATUS" and the rest are given apart.
typein "Reply with exactly one line and nothing else: the word STATUS, a space, then: ${first#STATUS }"
waitfor 120 screen_has "$first" && sleep 3 && waitfor 120 idle || true
waitfor 10 sh -c "[ \"\$(tmux -L sll show -wv -t sll:seat1 @status-line 2> /dev/null)\" = '$first' ]" &&
	ok "@status-line holds the first turn's line" || bad "@status-line after turn 1: '$(opt)'"
typein "Reply with the numbers 1 to 80, one per line, then a last line: the word STATUS, a space, then: ${second#STATUS }"
waitfor 180 screen_has "$second" && sleep 3 && waitfor 120 idle || true
[ "$(opt)" = "$second" ] && ok "@status-line holds the second turn's line" || bad "@status-line after turn 2: '$(opt)'"

# Scroll pi back until the first line shows and the second doesn't.
i=0
until screen_has "$first" && ! screen_has "$second" || [ $i -ge 20 ]; do
	t send-keys -t sll:seat1 PageUp; sleep 1; i=$((i + 1))
done
if screen_has "$first" && ! screen_has "$second"; then
	ok "(setup) the pane is scrolled back: its screen shows the first line, not the second"
	screen_has 'Jump to latest' && say "     the pane shows pi's 'Jump to latest message'"
else
	bad "(setup) could not scroll the pane back to the first line"
fi
r=$(row)
say "     status row: $r"
case $r in
*"$second") ok "status prints the second, latest, line" ;;
*) bad "status does not print the latest line" ;;
esac
t capture-pane -p -J -t sll:seat1 > "$W/screen-scrolled.txt"
t kill-server
[ "$fails" -eq 0 ] && say "live run passed" || say "live run FAILED ($fails)"
exit "$fails"
