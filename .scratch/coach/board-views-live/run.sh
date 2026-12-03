#!/bin/sh
# Live check of the board's four views (CS-Q196): the board on a throwaway tmux
# server (tmux -L bvl), 272x65 like window 0, against the real repos, Vikunja
# project 113 and GitHub; every pane captured after the reads. Usage: run.sh <out dir>
set -u
out=${1:?out dir}
mkdir -p "$out"
here=$(cd "$(dirname "$0")/../../.." && pwd)
board=$here/tools/board.mjs
wiki=/agents/sessions/freebsd/sandbox/wiki/tools
tmux -L bvl kill-server 2>/dev/null
tmux -L bvl new-session -d -s bvl -x 272 -y 65 \
  -e TEAM_TMUX=bvl -e TEAM_AGENTS=$wiki/agents -e TEAM_LEDGER=$wiki/ledger \
  -e VIKUNJA_URL=https://vikunja.dkl.cat -e VIKUNJA_PROJECT=113 \
  -e "BOARD_REPOS=/agents/sessions/freebsd/sandbox/src /agents/sessions/freebsd/sandbox/skills" \
  -e "BOARD_GITHUB_REPOS=matias-pizarro/freebsd_sandbox matias-pizarro/agentic_workflow earendil-works/pi" \
  "node $board"
sleep 15
tmux -L bvl list-panes -t bvl -F '#{pane_index} #{pane_width}x#{pane_height} at #{pane_left},#{pane_top} #{pane_start_command}' > "$out/panes.txt"
for p in $(tmux -L bvl list-panes -t bvl -F '#{pane_index}'); do
  tmux -L bvl capture-pane -p -t bvl.$p > "$out/pane-$p.txt"
done
# Ctrl-C in the seats pane closes the whole grid.
tmux -L bvl send-keys -t bvl.0 C-c
sleep 2
tmux -L bvl list-panes -t bvl -F '#{pane_index} #{pane_current_command}' > "$out/after-ctrl-c.txt" 2>&1 || echo "server gone" > "$out/after-ctrl-c.txt"
tmux -L bvl kill-server 2>/dev/null
echo done
