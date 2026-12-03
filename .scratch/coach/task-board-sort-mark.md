Ceremony: script (the user, "yta" to CO-Q156, coach pane, 3 Dec 2026 22:12)

# Task 245: a sorted column shows its whole title and its ▲/▼

Vikunja task 245, project 113. This file copies its body for the review.

## What

In `tools/board.mjs`, `table()` makes each fixed column at least its title's width plus 1, so the sort mark always fits (CO-Q155 (a)). Eight columns lose their title's last letter and the mark when sorted on today:

- **Worktrees:** State, Commits ahead, Last commit, Recommendation;
- **Seats:** OPEN;
- **Tasks:** OPEN, BLOCKED BY;
- **Closed:** @OWNER, CLOSING COMMENT BY.

## Why

The user: "0 board worktrees pane columns are truncated and the sort symbol is not visible", coach pane, 3 Dec 2026 21:57. The Worktrees pane read `Stat…` sorted on State (`tmux capture-pane`, 21:57, 135 columns).

**If it fails:** a sorted column's title is cut again; the board still reads and sorts.

## Checks

- **Live check:** a throwaway tmux board, each of the 8 columns sorted on, its header read.
- **Review:** one `code-review` pass.
- **Branch:** `fix/245-board-sort-mark`.
