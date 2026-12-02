Ceremony: script (the user, "CS-Q161 yes, script and switch already", 2 Dec 2026 14:19)

# Task: a model per seat, read by team.sh

`team.sh` reads a per-seat model map and starts each seat's pi with `--model` from it on spawn, refresh and revive. Architect, coach and heimdall are set to Fable 5.2.

**Seat:** coach.

**Branch:** `feat/seat-models` in agentic_workflow, worktree `/agents/sessions/freebsd/sandbox/worktrees/aw/feat/seat-models`, off `integration` ee19ee1.

**Relayed by:** the lead, 2 Dec 14:19.

## What it changes

- **The map:** `tools/models` beside `tools/agents` (git-ignored like it; `TEAM_MODELS` overrides). One line per seat, `<seat> <model>`, the model as pi's `--model` takes it (`provider/id[:thinking]`); `#` starts a comment. A seat with no line starts on pi's default, as today. `lead` names the lead, for its refresh.
- **`tools/team.sh`:** `pi_line`, the one place every spawn, refresh and revive builds pi's command line, adds `--model <model>` from the map. The header documents the file.
- **Set now:** `architect`, `coach` and `heimdall` to `claude-bridge/claude-fable-5-2`, in `/agents/sessions/freebsd/sandbox/wiki/tools/models`. claude-bridge offers `claude-fable-5-2` (`pi --list-models fable`, 2 Dec 14:2x). It takes effect once a release carrying this is installed, on each seat's next spawn, refresh or revive.

## Checks

- **Live:** a throwaway tmux server (`tmux -L`) running real pi: spawn a seat with a map line, refresh it, revive it; each pane's pi shows the mapped model. A seat without a line starts on the default.
- **Selftest:** `team.sh selftest` passes unchanged.
- **If it fails:** a seat starts on pi's default model instead of its mapped one, or fails to start, showing pi's error in its pane.
- **Review:** one `code-review` pass.
