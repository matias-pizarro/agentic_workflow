#!/bin/sh
# Task 355's live run: two team.sh selftests back to back, the second started
# the moment the first exits, with no pause, from the team.sh given. On
# v2.43.0 the second may die at its start on the first one's exiting server
# ("server exited unexpectedly", 14 Dec 20:07 UTC); with task 355 both pass.
# Run: OUTPUT_DIR=<folder> sh .scratch/coach/355-live/run.sh <team.sh> <label>
set -u
team=${1:?the team.sh to run}
label=${2:?a label for the logs}
output=${OUTPUT_DIR:?OUTPUT_DIR names the folder that keeps the outputs}
mkdir -p "$output"
run_once() { # number
  echo "== $label, run $1, from $(date -u +%T)"
  env -u TEAM_TMUX -u TMUX -u TMUX_PANE -u TEAM_STATUS_DIR sh "$team" selftest > "$output/$label-run$1.log" 2>&1
  status=$?
  echo "     exit $status at $(date -u +%T): $(tail -1 "$output/$label-run$1.log")"
  return $status
}
failure_count=0
run_once 1 || failure_count=$((failure_count + 1))
run_once 2 || failure_count=$((failure_count + 1))
[ "$failure_count" -eq 0 ] && echo "$label: both runs passed" || { echo "$label: $failure_count run(s) failed"; exit 1; }
