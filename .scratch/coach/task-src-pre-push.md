Ceremony: script (the operator, "CS-Q101: Yes", 27 Nov 2026 21:34)

# Task: src's pre-push guard pushes integration and work branches only

Seat: coach. Branch: `feat/src-pre-push` in agentic_workflow (`/agents/sessions/freebsd/sandbox/skills`), from `integration` 6a6f796. Relayed by the lead, 27 Nov 21:35 (CS-Q101 (b)). Source: RT4-Q7 in `/agents/sessions/freebsd/sandbox/wiki/sources/2026-11-27-retro.md`, widened by CS-Q101 (b).

**Start:** after the retro-27nov ticket (`feat/retro-27nov`) is under review.

## What it changes

1. The guard: src's push guard allows `refs/heads/integration` and `refs/heads/feat/*`, `docs/*`, `fix/*`, `chore/*`, and refuses any other ref (tags, `main`, other names); a deletion still passes. It keeps today's capture checks. Today it is the untracked `/agents/sessions/freebsd/sandbox/src/.git/hooks/pre-push.legacy`, which pre-commit's `pre-push` hook runs, beside the `gitleaks-push` secret scan that already runs on every push (src `.pre-commit-config.yaml`). Reading to confirm: the guard's text moves into agentic_workflow as `tools/src-pre-push`, next to `tools/src-pre-commit`, and `pre-push.legacy` becomes a link to it, as `pre-commit` is.
2. Rule 13's standing-go list records the widened go: today PU-Q1 in `/agents/sessions/freebsd/sandbox/wiki/user-preferences.md`, the lead's to write.
3. The merge step deletes the remote branch after the merge (`git push origin --delete <branch>`, which the guard passes). Where it is written is to confirm: rule 9 in `docs/rules.md` (every project) or src's agent docs (this project).

## Checks

- Live first (rule 2): real pushes to a throwaway bare remote, through the real hook chain: integration, feat/x, docs/x, fix/x, chore/x pass; main, a tag, other/x refuse; a deletion passes; a commit with a planted test secret refuses.
- **If it fails:** the old guard stays; pushes other than integration keep waiting for the operator's go, by habit only.
- Review: one `code-review` pass.
- Installing the link in src's clone, and the release, on the operator's word.
