#!/bin/sh
# Live check of doctor's mounted kind (CS-Q201) on this host: the real rclone
# mount, a path not mounted, a wrong type, a missing type. Usage:
#   run.sh <team.sh to test> <out dir>
set -u
team=${1:?team.sh} out=${2:?out dir}
mkdir -p "$out"
for case in real notmounted wrongtype notype slash; do
  case $case in
  real) line='mounted /shared/agentic-workflow fusefs.rclone | mount the shared volume (rclone) in the jail' ;;
  notmounted) line='mounted /agents/sessions/freebsd/sandbox/skills fusefs.rclone | x' ;;
  wrongtype) line='mounted /shared/agentic-workflow nullfs | x' ;;
  notype) line='mounted /shared/agentic-workflow | x' ;;
  slash) line='mounted /shared/agentic-workflow/ fusefs.rclone | x' ;;
  esac
  printf '%s\n' "$line" > "$out/expect-$case"
  rc=0
  TEAM_EXPECT=$out/expect-$case sh "$team" doctor > "$out/$case.txt" 2>&1 || rc=$?
  echo "== $case (exit $rc)"
  cat "$out/$case.txt"
done
