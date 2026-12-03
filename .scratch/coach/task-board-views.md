Ceremony: script (the operator, "CS-Q196: Yes", 2026-12-03 20:17)

# The board's four new views

**What to build:** four views added to `tools/board.mjs`, so that what the operator and the lead track can be seen on the board and printed for the lead (the user, coach pane, 3 Dec 19:14; CO-Q123 to CO-Q127, 19:50).

## Layout and printing

- **Layout (CO-Q123):** window 0 as a 2×2 grid:
    - top left: seats;
    - top right: in flight;
    - bottom left: worktrees;
    - bottom right: PRs and closed tasks;
    - the phone bot's pane below, full width, as before.
- **Print once:** each view also prints once as a Markdown table (`board.mjs <view> --once`), so the lead's tables come from the same reads as the board.

## The views

- **Worktrees (CO-Q127):** the columns Repo, Branch, Commits ahead, Last commit, State, Recommendation, Rationale, for every worktree but the main checkouts of the repos `BOARD_REPOS` names (CO-Q137). The recommendation follows a fixed rule:
    - delete: "merged" (0 ahead, clean), or "superseded: <why>" (the owner or the lead marked it, with `git config branch.<branch>.superseded "<why>"`), or "superseded: task <id> closed" (the task a `<kind>/<task id>-<slug>` branch names is done while the branch holds unmerged commits or uncommitted files; CO-Q146);
    - keep: "uncommitted files", or "N unmerged commits";
    - ask: "stale" (commits ahead, last commit over 7 days old).
- **In flight (CO-Q125):** the tasks table as now, and below it each seat's pi-subagents runs not yet ended (single runs, chains, parallel runs and workflows).
- **PRs (CO-Q124):** open PRs and those merged in the last 7 days, on the repos `BOARD_GITHUB_REPOS` names, read with heimdall's read-only token (`/agents/sessions/freebsd/sandbox/.heimdall/github-board-ro-token.md`).
- **Closed tasks (CO-Q126):** the project's tasks done in the last 7 days, newest first, with who wrote the comment nearest the closing and whether it @mentions someone (CO-Q122 (a), CO-Q138).

## Reads and checks

- **Reads:** every failed read shows in red, in its table's place, and never as an empty table.
- **Live check:** the board on a throwaway tmux server (`tmux -L`), with every view on the real repos, Vikunja project 113 and GitHub; each `--once`.
- **Review:** one `code-review` pass.
- **If it fails:** the board shows a failed read in red or stops drawing; it writes nothing, so closing its window and running `team.sh revive --all` (or `board.mjs open`) brings it back.
