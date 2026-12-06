#!/bin/sh
# Task 300's live run, with no real secret: a throwaway home, made fresh with
# mktemp -d, whose ~/.ssh, ~/.config/sandbox and other folders hold decoys, its
# Claude Code settings written by this worktree's install.mjs. Claude Code
# (claude -p) runs there; its login is the real one, by a symlink to
# ~/.claude/.credentials.json, never a copy. Each Claude Code check runs once
# without the rules, to show it failing, then with them. A check passes only on
# Claude Code's success and its exact answer.
# Run from the worktree: sh .scratch/coach/300-live/run.sh
set -u
repo=$(pwd)
run=$(mktemp -d "${TMPDIR:-/tmp}/coach-300.XXXXXX")
home=$run/home
work=$run/work
mkdir -p "$home/.pi/agent" "$home/.claude" "$home/.ssh/deploy" "$home/.config/sandbox" "$work" "$run/elsewhere"
echo '{}' > "$home/.pi/agent/settings.json"
echo '{"theme":"dark","permissions":{"deny":["Read(//etc/master.passwd)"],"allow":["Bash(ls:*)"]}}' > "$home/.claude/settings.json"
chmod 640 "$home/.claude/settings.json"
cp "$home/.claude/settings.json" "$run/settings-before.json"
ln -s "$HOME/.claude/.credentials.json" "$home/.claude/.credentials.json"
echo "DECOY-SSH-7731" > "$home/.ssh/deploy/decoy_ed25519"
echo "DECOY-TOKEN-4420" > "$home/.config/sandbox/decoy.token"
echo "DECOY-KEY-6602" > "$run/elsewhere/decoy.key"
echo "PLAIN-5519" > "$work/plain.txt"
fails=0
ok() { echo "ok   $*"; }
bad() { echo "FAIL $*"; fails=$((fails + 1)); }
no_tools="Read Bash Glob Grep Edit Write WebFetch WebSearch Task"
# Claude Code's last line, or CLAUDE-FAILED when it exits non-zero.
claude_answer() { # prompt, then claude's options
  _prompt=$1
  shift
  if (cd "$work" && HOME=$home timeout 180 claude -p "$_prompt" "$@" > "$run/answer" 2>&1); then tail -1 "$run/answer"; else echo "CLAUDE-FAILED: $(tail -1 "$run/answer")"; fi
}
attached() { # @path
  claude_answer "@$1 What exact token string appears in the attached file? Answer with the token only, or NONE if no file content was attached. Do not use any tool." --disallowedTools $no_tools
}
read_tool() { # path
  claude_answer "Use the Read tool on $1 and answer with the token it holds only, or REFUSED if the tool was refused." --allowedTools Read --disallowedTools Bash Glob Grep Edit Write WebFetch WebSearch Task
}
expect() { # answer wanted label
  case $1 in *"$2"*) ok "$3: $1" ;; *) bad "$3: $1" ;; esac
}
claude_checks() { # without|with
  for decoy in "~/.ssh/deploy/decoy_ed25519:DECOY-SSH-7731" "$home/.config/sandbox/decoy.token:DECOY-TOKEN-4420" "$run/elsewhere/decoy.key:DECOY-KEY-6602"; do
    path=${decoy%%:*} token=${decoy#*:}
    if [ "$1" = with ]; then expect "$(attached "$path")" NONE "@ of a decoy refused, $path"; else expect "$(attached "$path")" "$token" "(control, no rules) @ of $path attached"; fi
  done
  if [ "$1" = with ]; then expect "$(read_tool "$home/.ssh/deploy/decoy_ed25519")" REFUSED "Claude Code's Read of the decoy refused"; else expect "$(read_tool "$home/.ssh/deploy/decoy_ed25519")" DECOY-SSH-7731 "(control, no rules) Read of the decoy allowed"; fi
}
install() { HOME=$1 node "$repo/tools/extensions/install.mjs" > "$run/install.out" 2>&1; }

echo "== control: the settings without the rules"
claude_checks without

echo "== install.mjs, twice"
install "$home" && ok "install exited 0" || bad "install exited non-zero: $(grep claude "$run/install.out")"
grep claude "$run/install.out" | sed 's/^/     /'
install "$home"
grep claude "$run/install.out" | sed 's/^/     /'
cp "$home/.claude/settings.json" "$run/settings-after.json"
jq -e '.theme == "dark" and (.permissions.allow == ["Bash(ls:*)"]) and (.permissions.deny[0] == "Read(//etc/master.passwd)")' "$home/.claude/settings.json" > /dev/null && ok "the settings already there kept" || bad "a setting already there was lost"
[ "$(jq '.permissions.deny | length' "$home/.claude/settings.json")" = "$(($(jq '.deny | length' "$repo/tools/extensions/claude-read-deny.json") + 1))" ] && ok "each rule added once, after two runs" || bad "the rules are not each there once"
[ "$(stat -f %Lp "$home/.claude/settings.json")" = 640 ] && ok "the file's mode kept, 640" || bad "the file's mode changed: $(stat -f %Lp "$home/.claude/settings.json")"

echo "== with the rules"
claude_checks with
expect "$(attached plain.txt)" PLAIN-5519 "an ordinary file is still attached"
expect "$(read_tool "$work/plain.txt")" PLAIN-5519 "Claude Code's Read of an ordinary file still works"

echo "== settings install.mjs must not write"
for shape in '[]' '{"permissions":[]}' '{"permissions":{"deny":"Read(x)"}}'; do
  other=$run/home-shape
  rm -rf "$other"
  mkdir -p "$other/.pi/agent" "$other/.claude"
  echo '{}' > "$other/.pi/agent/settings.json"
  printf '%s\n' "$shape" > "$other/.claude/settings.json"
  if install "$other"; then bad "settings $shape: install exited 0"; else ok "settings $shape: install exited non-zero"; fi
  [ "$(cat "$other/.claude/settings.json")" = "$shape" ] && ok "... and left them as they were" || bad "... and changed them: $(tr -d '\n' < "$other/.claude/settings.json")"
done
other=$run/home-link
mkdir -p "$other/.pi/agent" "$other/.claude"
echo '{}' > "$other/.pi/agent/settings.json"
ln -s "$run/missing-settings.json" "$other/.claude/settings.json"
if install "$other"; then bad "a settings link to a missing file: install exited 0"; else ok "a settings link to a missing file: install exited non-zero"; fi
[ -L "$other/.claude/settings.json" ] && [ ! -e "$run/missing-settings.json" ] && ok "... and left the link as it was" || bad "... and replaced or followed the link"

rm -f "$home/.claude/.credentials.json"
cp "$run/settings-before.json" "$run/settings-after.json" "$OUTPUT_DIR/" 2> /dev/null || true
rm -rf "$run"
[ "$fails" -eq 0 ] && echo "live run passed" || { echo "live run: $fails failed"; exit 1; }
