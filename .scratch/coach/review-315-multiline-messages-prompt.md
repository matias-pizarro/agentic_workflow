# Review: messages between seats keep their line breaks (one code-review pass, tier `script`)

**Repo:** `/agents/projects/agentic-workflow/sessions/mpizarro/sandbox-host-1-1/work/worktrees/aw/feat/315-multiline-messages` (read only).

**The diff:** `git -C <repo> diff 171fa26 4cadfcd`:
- `tools/team.sh`: `deliver_one` and a new selftest check with its helper;
- `tools/zulip-bridge`: `clean()` and the header comment;
- `tools/extensions/draft.ts`: `/draft` keeps its lines;
- `docs/writing.md`: the "Messages" paragraph;
- two live-run scripts under `.scratch/coach/`.

**The brief (Vikunja task 315, `script`):**
- `team.sh` delivers each message as one bracketed paste, so pi keeps its line breaks as text and a line starting with `/` is no command.
- The bridge keeps line breaks, and strips every other control character.
- The guideline drops its "one line" rule for messages (the user, 7 Dec 21:04 UTC).

**Context:**
- **pi 1.8.0 and tmux 3.8:**
    - a bracketed paste keeps line breaks;
    - an unbracketed paste runs a `/reload` line;
    - today's `send-keys -l` drops line feeds, gluing the lines.
    - Outputs: `/shared/agentic-workflow/files/coach/paste-test/`
- **Live outputs,** `/shared/agentic-workflow/files/coach/315-live/`:
    - the selftest on the old delivery: the new check failed;
    - the selftest on the new delivery: passed;
    - `bridge-installed/` and `bridge-branch/`: a throwaway bridge on the real channel, the installed code gluing the lines, the branch keeping them, `/reload` text on both.
- `team.sh`'s `tmux` is a function adding `-L "$TEAM_TMUX"`.

**Weigh as findings, beside gaps:**
- **Spec:** each brief item met, and nothing built beyond it.
- **Over-build:** code or checks a simpler design makes unnecessary. Name what to delete.
- **Correctness:**
    - `set-buffer -- "$text"` with an empty or very long text, or one starting with `-`;
    - the `';'` chaining, and whether a user keystroke can land between paste and Enter;
    - a pane whose program has not enabled bracketed paste;
    - the buffer name across deliverers;
    - `tr -d` on UTF-8 text;
    - the input-box checks (`input_box`, `holds_text`, `status`) with a box of several lines;
    - the lifecycle verbs' word split with line ends kept;
    - what else in `team.sh`, the bridge or the extensions assumes a message is one line.
- **Security:** any way a message's text can now reach the pane as keys, or run a command.
- **Impact:** rate each finding high, medium or low, by what goes wrong for the operator.
- **Layout and names:** comments show their point; names are whole words (`docs/writing.md`, "Names in code").

**Report:** each finding with the file and line, what goes wrong, its impact, and a fix or a deletion. Under 350 words. Write nothing to disk.
