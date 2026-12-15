#!/bin/sh
# Task 347's live run of team.sh status's HOST line: this host's real swap and
# memory, read as warden's probe will read them (swapinfo, without its Total
# line; the free page count), written to a throwaway hosts folder in the
# probe's form; then status with the limit at 75, at the reading itself, and
# with the file 15 minutes old. Run on sandbox-host-1, from the worktree:
# OUTPUT_DIR=<folder> sh .scratch/coach/347-live/run.sh
set -u
repo=$(pwd)
output=${OUTPUT_DIR:?OUTPUT_DIR names the folder that keeps the outputs}
mkdir -p "$output"
run=$(mktemp -d "${TMPDIR:-/tmp}/coach-347.XXXXXX")
trap 'rm -rf "$run"' EXIT
mkdir -p "$run/team/status" "$run/team/hosts" "$run/spool"
failure_count=0
ok() { echo "ok   $*"; }
bad() { echo "FAIL $*"; failure_count=$((failure_count + 1)); }
host_lines() { TEAM_STATUS_DIR=$run/team/status TEAM_SPOOL=$run/spool sh "$repo/tools/team.sh" status 2>&1 | grep '^HOST ' || true; }
write_reading() { # time
  swapinfo -k > "$run/swapinfo"
  swap_used=$(awk 'NR > 1 && $1 != "Total" { used += $3 } END { print used }' "$run/swapinfo")
  swap_total=$(awk 'NR > 1 && $1 != "Total" { total += $2 } END { print total }' "$run/swapinfo")
  swap_percent=$((swap_used * 100 / swap_total))
  memory_free=$(($(sysctl -n vm.stats.vm.v_free_count) * $(sysctl -n hw.pagesize) / 1048576))
  printf '{"swap_percent":%s,"swap_total_mb":%s,"mem_free_mb":%s,"at":"%s"}\n' "$swap_percent" "$((swap_total / 1024))" "$memory_free" "$1" > "$run/team/hosts/.sandbox-host-1.$$"
  mv "$run/team/hosts/.sandbox-host-1.$$" "$run/team/hosts/sandbox-host-1"
}

write_reading "$(date -u +%Y-%m-%dT%H:%M:%SZ)"
echo "     $(date -u +%T) swapinfo:"; sed 's/^/       /' "$run/swapinfo"
echo "     the file: $(cat "$run/team/hosts/sandbox-host-1")"
if [ "$swap_percent" -lt 75 ]; then
  [ -z "$(host_lines)" ] && ok "at ${swap_percent}%, under 75: no HOST line" || bad "a HOST line under 75: $(host_lines)"
else
  host_lines | grep -q "swap ${swap_percent}% of" && ok "at ${swap_percent}%: $(host_lines)" || bad "no HOST line at ${swap_percent}%: $(host_lines)"
fi
limit=$swap_percent
[ "$limit" -gt 0 ] || limit=1
lines=$(export TEAM_SWAP_WARN=$limit; host_lines)
if [ "$swap_percent" -ge "$limit" ]; then
  printf '%s\n' "$lines" | grep -q "^HOST sandbox-host-1: swap ${swap_percent}% of $((swap_total / 1024)) MB used, $memory_free MB of memory free" && ok "TEAM_SWAP_WARN=$limit, the reading itself: $lines" || bad "TEAM_SWAP_WARN=$limit: $lines"
else
  echo "     swap at 0%: the limit can't be met; this step skipped"
fi
old=$(date -u -r $(($(date +%s) - 900)) +%Y-%m-%dT%H:%M:%SZ)
write_reading "$old"
host_lines | grep -q '^HOST sandbox-host-1: no memory reading for 15m' && ok "the file 15 minutes old: $(host_lines)" || bad "the file 15 minutes old: $(host_lines)"
TEAM_STATUS_DIR=$run/team/status TEAM_SPOOL=$run/spool sh "$repo/tools/team.sh" status > "$output/status.txt" 2>&1

[ "$failure_count" -eq 0 ] && echo "live run passed" || { echo "live run: $failure_count failed"; exit 1; }
