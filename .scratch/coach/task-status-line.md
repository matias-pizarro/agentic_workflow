Ceremony: script (the user, "CS-Q164 yes", 2 Dec 2026 18:58)

# Task: `team.sh status` prints each seat's latest STATUS line, even when its pane is scrolled back

`open-questions.ts` publishes each turn's whole STATUS line as the window option `@status-line`, and `team.sh status` prints that option; it reads the screen only for a window without it.

- **Seat:** coach.
- **Branch:** `fix/status-line` in agentic_workflow, worktree `/agents/sessions/freebsd/sandbox/worktrees/aw/fix/status-line`, off `integration` e9d81ac.
- **Relayed by:** the lead, 2 Dec 18:58 (the user's go, "CS-Q164 yes", lead pane 18:58).

## Why

`team.sh status` takes each seat's line from the last `STATUS seat=` on its pane's screen. When pi is scrolled back ("Jump to latest message"), the screen holds an older line: at 18:41 to 18:46 it showed postmaster's 16:48 line (`waiting-for-PM open=1`, PM-Q38) while its window options said `idle`, `open=0` (the lead, 18:43; coach's read, 18:46).

## What it changes

- **`tools/extensions/open-questions.ts`:** `publish` also sets `@status-line`, the reply's last STATUS line as written (no surrounding backticks or spaces).
- **`tools/team.sh`, `status`:** prints a window's `@status-line` when set; otherwise the last STATUS line on its screen, as today, for a seat whose extension has not reloaded yet.
- **The header:** says where the line comes from.

## Checks

- **Selftest:** a new case, a window whose screen shows an old STATUS line and whose `@status-line` holds a newer one: `status` prints the newer. Shown failing on today's code first (rule 14), and accepted as CHK-CO-Q6 (the user, "yes", 2 Dec 19:08).
- **Live:** a throwaway tmux server with a real pi running the branch's extension; it answers with a STATUS line twice, the pane is scrolled back past the second, and `status` prints the second. The same on today's code prints the first.
- **If it fails:** `status` shows a seat's older STATUS line, and the lead may relay a question already answered.
- **Review:** one `code-review` pass.
