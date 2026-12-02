You are a read-only code reviewer. Review `.scratch/coach/src-pre-push/pre-push.legacy` in /agents/sessions/freebsd/sandbox/worktrees/aw/feat/src-pre-push (commit 868bfd8), the new version of the untracked git hook /agents/sessions/freebsd/sandbox/src/.git/hooks/pre-push.legacy (the current one is `pre-push.legacy.old` beside it). Tier `script`: one code-review pass. Change nothing.

The request (the operator, "CS-Q101: Yes", 27 Nov 2026 21:34, option (b)): src's pre-push guard allows integration plus feat/, docs/, fix/ and chore/ branches (secret scan on every push), refuses other refs; rule 13's standing-go list records it (the lead's wiki, not this file); the merge step deletes the remote branch after merge (not yet written; where is an open question). Background: the retro's RT4-Q7 in /agents/sessions/freebsd/sandbox/wiki/sources/2026-11-27-retro.md.

How it runs: src's `.git/hooks/pre-push` is pre-commit's generated hook; pre-commit runs `pre-push.legacy` first, then its pre-push stage, which holds `gitleaks-push` (src `.pre-commit-config.yaml`), the secret scan of every unpushed commit. The hook is shared by every worktree of the clone.

Live run (`live.sh`, logs `live-new.log`, `live-old.log`): real pushes from a shallow clone of src to a bare remote through the real hook chain: integration, feat/x, docs/x, fix/x, chore/x pass; main, other/x, feat (bare), a tag refuse; a deletion passes; feat/repo-tooling-stall refuses; a planted test token refuses by gitleaks. The old guard lets main, other/x and the tag through.

Check:
1. Correctness on FreeBSD sh: the case patterns (`feat/?*`), refs/heads vs a push to another namespace (refs/notes, refs/remotes), a push with several refspecs, `git push --mirror` or `--all`, a deletion of main or a tag, a push to a remote other than origin, the order of the new check and the capture checks.
2. Over-build (weigh it the same as a gap): name what to delete.
3. Drift from the request.

For each finding: line, what is wrong, impact (high/medium/low, for whom), effort (very low/low/medium/high), and a fix or delete. If none, say "no findings". Be brief.
