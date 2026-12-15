#!/bin/sh
# Task 365's live run: a throwaway hosts folder holding a real-form memory file
# for sandbox-host-1 and one named with a screen-clearing escape code, and a
# throwaway spool holding a queued and a failed message with one; the given
# team.sh's status and queue, their bytes counted for ESC (octal 033).
# Run: OUTPUT_DIR=<folder> sh .scratch/coach/365-live/run.sh <team.sh> <label>
set -u
team=${1:?the team.sh to run}
label=${2:?a label for the outputs}
output=${OUTPUT_DIR:?OUTPUT_DIR names the folder that keeps the outputs}
mkdir -p "$output"
run=$(mktemp -d "${TMPDIR:-/tmp}/coach-365.XXXXXX")
trap 'rm -rf "$run"' EXIT
mkdir -p "$run/team/status" "$run/team/hosts" "$run/spool/nobody/q" "$run/spool/nobody/failed"
now=$(date -u +%Y-%m-%dT%H:%M:%SZ)
printf '{"swap_percent":90,"swap_total_mb":5120,"mem_free_mb":200,"at":"%s"}\n' "$now" > "$run/team/hosts/sandbox-host-1"
printf '{"swap_percent":90,"swap_total_mb":5120,"mem_free_mb":200,"at":"%s"}\n' "$now" > "$run/team/hosts/$(printf 'planted\033[2J')"
printf 'a message \033[2Jqueued\n' > "$run/spool/nobody/q/000000001"
printf 'a message \033[2Jfailed\n' > "$run/spool/nobody/failed/000000001"
escape=$(printf '\033')
failure_count=0
ok() { echo "ok   $*"; }
bad() { echo "FAIL $*"; failure_count=$((failure_count + 1)); }
for command in status queue; do
  TEAM_STATUS_DIR=$run/team/status TEAM_SPOOL=$run/spool sh "$team" "$command" > "$output/$label-$command.txt" 2>&1
  count=$(grep -c "$escape" "$output/$label-$command.txt")
  [ "$count" -eq 0 ] && ok "$label $command: no line holds an escape byte" || bad "$label $command: $count line(s) hold an escape byte"
done
grep -F 'HOST' "$output/$label-status.txt" | od -c | head -8
[ "$failure_count" -eq 0 ] && echo "$label: passed" || { echo "$label: $failure_count failed"; exit 1; }
