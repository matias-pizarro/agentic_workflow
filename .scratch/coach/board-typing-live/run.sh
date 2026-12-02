#!/bin/sh
# Live check of the board's typed-text column (CS-Q150): a throwaway tmux server
# (-L boardtype) with the lead and seat "typer" as real pi panes, seat "noapp"
# a pane with no pi (no input box), and the real board.mjs drawing the seats
# table in a fourth window. Text is typed into typer's box, the board read, the
# text cleared, the board read again. Each read prints ok/FAIL; the board's
# screen is kept in board-*.txt beside this script.
# Usage, from the worktree: sh .scratch/coach/board-typing-live/run.sh [board.mjs]
set -u
board=${1:-$(pwd)/tools/board.mjs}
here=$(cd "$(dirname "$0")" && pwd)
T="tmux -L boardtype"
fails=0
ok() { echo "ok   $*"; }
bad() { echo "FAIL $*"; fails=$((fails + 1)); }
row() { grep -E "^ *$1 " "$here/board-$2.txt" | head -1; }
# The token after the seat's name: the new column when it shows a mark, else CTX.
mark() { row "$1" "$2" | awk '{ print $2 }'; }
$T kill-server 2> /dev/null
printf 'typer\t/tmp\t/tmp/task\tid-typer\nnoapp\t/tmp\t/tmp/task\tid-noapp\n' > "$here/agents"
: > "$here/ledger"
pi_real='pi --no-session --no-tools -na'
$T new-session -d -s b -n lead -x 200 -y 40 "$pi_real"
$T set -p -t b:lead @role lead
$T new-window -d -t b: -n typer "$pi_real"
$T new-window -d -t b: -n noapp "sleep 600"
sleep 10
$T send-keys -t b:typer -l -- "half a sentence the user is typing"
sleep 1
$T new-window -d -t b: -n board "env TEAM_TMUX=boardtype TEAM_AGENTS=$here/agents TEAM_LEDGER=$here/ledger node $board seats"
sleep 8
$T capture-pane -p -t b:board > "$here/board-typed.txt"
[ "$(mark typer typed)" = "✎" ] && ok "typer's row shows ✎ while its box holds text" || bad "typer: $(row typer typed)"
case $(mark lead typed) in "✎" | "?") bad "lead: $(row lead typed)" ;; *) ok "the lead's row shows nothing: its box is empty" ;; esac
# noapp's CTX reads ? too, so the row must have the new column: seven fields.
[ "$(row noapp typed | awk '{ print NF " " $2 }')" = "7 ?" ] && ok "noapp's row shows ?: no input box to read" || bad "noapp: $(row noapp typed)"
$T send-keys -t b:typer C-c
sleep 8
$T capture-pane -p -t b:board > "$here/board-cleared.txt"
[ "$(mark typer cleared)" != "✎" ] && ok "typer's mark goes once the text is cleared" || bad "typer still marked: $(row typer cleared)"
$T kill-server
[ "$fails" -eq 0 ] && echo "live run passed" || { echo "live run: $fails failed"; exit 1; }
