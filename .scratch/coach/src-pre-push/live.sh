#!/bin/sh
# Live check of src's pre-push guard (CS-Q101 (b)): real pushes from a
# throwaway shallow clone of src to a throwaway bare remote, through the real
# hook chain (pre-commit's pre-push hook, which runs the guard as
# pre-push.legacy, then gitleaks-push).
# Usage: live.sh <guard> <scratch dir, absent or empty>
set -u
guard=$1 s=$2
src=/agents/sessions/freebsd/sandbox/src
[ ! -e "$s" ] || [ -z "$(ls -A "$s")" ] || { echo "scratch $s not empty" >&2; exit 2; }
mkdir -p "$s" && s=$(cd "$s" && pwd)
git clone -q --depth 1 --branch integration "file://$src" "$s/c" || exit 2
git clone -q --bare "file://$s/c" "$s/r.git" # from the shallow clone: a shallow remote takes its pushes
cp "$src/.git/hooks/pre-push" "$s/c/.git/hooks/pre-push"
cp "$guard" "$s/c/.git/hooks/pre-push.legacy"
chmod +x "$s/c/.git/hooks/pre-push" "$s/c/.git/hooks/pre-push.legacy"
cd "$s/c" || exit 2
git remote add t "$s/r.git"
commit() { printf '%s\n' "$1" > "live-$1.txt"; git add "live-$1.txt"; git -c user.name=live -c user.email=live@example.invalid commit -q --no-verify -m "live: $1"; }
try() { # expect(pass|refuse) refspec
  out=$(git push -q t "$2" 2>&1); rc=$?
  if { [ "$1" = pass ] && [ $rc = 0 ]; } || { [ "$1" = refuse ] && [ $rc != 0 ]; }; then r=ok; else r=FAIL; fi
  echo "$r   $1 $2 (exit $rc)"
  [ $r = ok ] || printf '%s\n' "$out" | tail -8 | sed 's/^/     | /'
  [ $rc != 128 ] || { echo "       $out" | head -2; }
  [ $rc = 0 ] || printf '%s\n' "$out" | grep -E 'pre-push:|leaks found|gitleaks' | head -2 | sed 's/^/       /'
}
commit base
try pass HEAD:refs/heads/integration
for b in feat/x docs/x fix/x chore/x; do commit "${b%/x}"; try pass "HEAD:refs/heads/$b"; done
commit other
try refuse HEAD:refs/heads/main
try refuse HEAD:refs/heads/other/x
try refuse HEAD:refs/heads/feat
git tag -a -m live v0.0.0-live
try refuse refs/tags/v0.0.0-live
git tag -d v0.0.0-live > /dev/null
try pass :refs/heads/feat/x
try refuse :refs/heads/integration
git push -q --no-verify t HEAD:refs/heads/main 2> /dev/null # a main to try to delete
try refuse :refs/heads/main
git tag v0.0.1-live && git push -q --no-verify t refs/tags/v0.0.1-live 2> /dev/null # a tag to try to delete
try refuse :refs/tags/v0.0.1-live
git checkout -q -b feat/repo-tooling-stall
try refuse HEAD:refs/heads/feat/repo-tooling-stall
git checkout -q -
# A planted test secret (a made-up GitHub token): gitleaks-push refuses.
git checkout -q -b feat/leak
printf 'token = "ghp_%s"\n' 7mQ2vX9kR4tL8wZ1nB6cY3hJ5pD0sF2gK4aE > live-leak.txt
git add live-leak.txt
git -c user.name=live -c user.email=live@example.invalid commit -q --no-verify -m "live: leak"
try refuse HEAD:refs/heads/feat/leak
echo "remote refs:"; git ls-remote "$s/r.git" | sed 's/^/  /'
