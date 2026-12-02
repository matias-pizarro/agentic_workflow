Ceremony: script (the user, "CS-Q150: Yes", 1 Dec 2026 21:20)

# Task: the board shows which seats have typed text in their input box

Add a column to the board's seat table: an icon on each seat whose pi input box holds text that hasn't been sent. A message `team.sh` holds for that seat waits behind that text.

**Seat:** coach.

**Branch:** `feat/board-typing` in agentic_workflow, worktree `/agents/sessions/freebsd/sandbox/worktrees/aw/feat/board-typing`, off `integration` 48d7347 (v2.25.2).

**Relayed by:** the lead, 1 Dec 21:20.

## What it changes

- **`tools/board.mjs`:** a narrow column in `SEAT_COLS`, showing an icon when the seat's input box holds text. It reads this the way `team.sh status` already does for its `[input box holds text]` flag: the lines between pi's input-box rules (`team.sh`, `input_lines`).
  - An unreadable box shows its own mark, never blank, since a failed read is not taken as empty.
  - A busy pane is read as it is today.
- **Docs:** one sentence in `board.mjs`'s header, where the board's columns are described. The README has no board section.

## Checks

- **Live:** a throwaway tmux server (`tmux -L`) with two pi panes, one with text typed in its input box, and the board opened on it. The icon shows on that seat only, and goes once the text is cleared.
- **The render** (a capture of the board) is shown to the user before anything is committed (rule 9; the user's words in CS-Q150).
- **If it fails:** a seat's typed text goes unnoticed, and the messages queued behind it wait.
- **Review:** one `code-review` pass.
