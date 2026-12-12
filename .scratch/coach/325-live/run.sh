#!/bin/sh
# Task 325's live run: this worktree's install.mjs under throwaway homes, and
# pi-subagents' own config code (probe.mjs) on the files it writes.
#   PI_SUBAGENTS_090=<a pi-subagents 0.90.0 install, its node_modules beside>
#   PI_SUBAGENTS_088=<a pi-subagents 0.88.0 install>
#   OUTPUT_DIR=<folder> sh .scratch/coach/325-live/run.sh
set -u
repo=$(pwd)
output=${OUTPUT_DIR:?OUTPUT_DIR names the folder that keeps the outputs}
mkdir -p "$output"
run=$(mktemp -d "${TMPDIR:-/tmp}/coach-325-run.XXXXXX")
trap 'rm -rf "$run"' EXIT
failure_count=0
ok() { echo "ok   $*"; }
bad() { echo "FAIL $*"; failure_count=$((failure_count + 1)); }
make_home() { # name pi-subagents-install-or-none
  mkdir -p "$run/$1/.pi/agent/npm/node_modules"
  echo '{}' > "$run/$1/.pi/agent/settings.json"
  [ "$2" = none ] || ln -s "$2" "$run/$1/.pi/agent/npm/node_modules/pi-subagents"
}
install() { HOME=$run/$1 node "$repo/tools/extensions/install.mjs" > "$run/$1.out" 2>&1; }
probe() { # home pi-subagents-install
  PI_CODING_AGENT_DIR=$run/$1/.pi/agent PI_SUBAGENTS_DIR=$2 node "$repo/.scratch/coach/325-live/probe.mjs" 2>&1 | tail -1
}
config() { echo "$run/$1/.pi/agent/extensions/subagent/config.json"; }

echo "== control: 0.90.0, no setting"
make_home control "$PI_SUBAGENTS_090"
answer=$(probe control "$PI_SUBAGENTS_090")
[ "$answer" = allowed ] && ok "a share request is allowed: $answer" || bad "control: $answer"

echo "== 0.90.0, a config with other keys, install.mjs twice"
make_home new "$PI_SUBAGENTS_090"
mkdir -p "$(dirname "$(config new)")"
echo '{"toolActivation":"dynamic","disabledFeatures":["watchdog"]}' > "$(config new)"
chmod 640 "$(config new)"
install new && ok "install exited 0" || bad "install exited non-zero: $(grep -i subagent "$run/new.out")"
grep "pi-subagents" "$run/new.out" | sed 's/^/     /'
install new
cp "$(config new)" "$output/config-after.json"
jq -e '.toolActivation == "dynamic" and .disabledFeatures == ["watchdog", "session-sharing"]' "$(config new)" > /dev/null &&
  ok "other keys and features kept, session-sharing once after two runs: $(jq -c . "$(config new)")" || bad "config: $(cat "$(config new)")"
[ "$(stat -f %Lp "$(config new)")" = 640 ] && ok "the file's mode kept, 640" || bad "mode $(stat -f %Lp "$(config new)")"
answer=$(probe new "$PI_SUBAGENTS_090")
case $answer in refused:*session-sharing*) ok "pi-subagents 0.90.0 refuses a share request: $answer" ;; *) bad "0.90.0: $answer" ;; esac

echo "== 0.90.0, no config file yet"
make_home bare "$PI_SUBAGENTS_090"
install bare && [ "$(jq -c .disabledFeatures "$(config bare)")" = '["session-sharing"]' ] &&
  ok "the file made: $(jq -c . "$(config bare)"), mode $(stat -f %Lp "$(config bare)")" || bad "no config made: $(cat "$run/bare.out")"

echo "== 0.88.0: nothing written, said"
make_home old "$PI_SUBAGENTS_088"
install old && [ ! -e "$(config old)" ] && grep -q 'refuses "session-sharing"' "$run/old.out" &&
  ok "nothing written: $(grep 'session-sharing' "$run/old.out")" || bad "0.88.0: $(cat "$run/old.out") $(cat "$(config old)" 2> /dev/null)"
mkdir -p "$(dirname "$(config old)")"
echo '{"disabledFeatures":["session-sharing"]}' > "$(config old)"
answer=$(probe old "$PI_SUBAGENTS_088")
case $answer in "config failed:"*) ok "why: 0.88.0 fails on the name: $answer" ;; *) bad "0.88.0 with the name: $answer" ;; esac

echo "== no pi-subagents: nothing written, said"
make_home none none
install none && [ ! -e "$(config none)" ] && grep -q "no pi-subagents" "$run/none.out" &&
  ok "$(grep 'pi-subagents' "$run/none.out")" || bad "none: $(cat "$run/none.out")"

echo "== a config of the wrong shape: refused, untouched"
make_home shape "$PI_SUBAGENTS_090"
mkdir -p "$(dirname "$(config shape)")"
echo '{"disabledFeatures":"watchdog"}' > "$(config shape)"
if install shape; then bad "install exited 0"; else ok "install exited non-zero: $(grep 'disabledFeatures' "$run/shape.out")"; fi
[ "$(cat "$(config shape)")" = '{"disabledFeatures":"watchdog"}' ] && ok "... and left it as it was" || bad "changed: $(cat "$(config shape)")"

[ "$failure_count" -eq 0 ] && echo "live run passed" || { echo "live run: $failure_count failed"; exit 1; }
