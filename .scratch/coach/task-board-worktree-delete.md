Ceremony: script (the user, "CO-Q158 yes", coach pane, 3 Dec 2026 22:07)

# Task 244: request a worktree's deletion from the board

Vikunja task 244, project 113. This file copies its body for the review.

## What

In the board's Worktrees pane (`tools/board.mjs`), `D` on the selected row asks `request deletion of worktree <repo> <branch> (<state>, <n> ahead)? type y to confirm, any other key to cancel`.

On `y`, the board sends the lead a request with `team.sh send lead`, and deletes nothing itself. The request quotes the keys and the time they were typed, and names the worktree's path, its branch, its state, its commits ahead and the board's recommendation. It asks the owning seat to:

- leave the worktree's directory;
- raise any objection in its pane, for the user;
- otherwise run `git worktree remove <path>`, without `--force`, and delete the branch with `git branch -d`. If git refuses because the branch is unmerged, the seat asks the user before `-D`;
- report each step to the lead.

The status line shows whether the send worked.

## Why

- The user: "we should be able to request the deletion of a worktree (after confirmation)", coach pane, 22:03.
- Then: "CO-Q157: c, so we give seats a chance to change dir and to raise any objection to the requestred deltion. We also want to ask them to delete the branch", 22:07.

CO-Q157 (c) read: "`D` then `y` deletes nothing: it sends the lead a request with `team.sh send`, and the lead has the owning seat delete it."

**If it fails:** the request doesn't reach the lead and the status line says so; nothing is deleted.

## Checks

- **Live check:** a throwaway tmux board. `D` then `y` queues the request for the lead, read in the spool. `D` then another key sends nothing. `D` with no row selected does nothing.
- **Review:** one `code-review` pass.
- **Branch:** `feat/244-board-worktree-delete`.
