# Review: Claude Code Read deny rules for the secrets' paths (one code-review pass, tier `script`)

**Repo:** `/agents/projects/agentic-workflow/sessions/mpizarro/sandbox-host-1-1/work/worktrees/aw/feat/300-claude-read-deny` (read only).

**The diff:** `git -C <repo> diff 8ef7d30 b432d82`: `tools/extensions/claude-read-deny.json` (the list), `tools/extensions/install.mjs` (adding it to `~/.claude/settings.json`), README and `docs/commands.md`, and the live run's script `.scratch/coach/300-live/run.sh`.

**The brief (Vikunja task 300, `script`; `/shared/agentic-workflow/files/task-coach-read-deny-2026-12-05.md`):**
- Read deny rules in Claude Code's `~/.claude/settings.json`, so an `@<path>` in a seat's turn, and Claude Code's own Read, refuse a secret.
- Shipped by `install.mjs`, merged into the existing settings without dropping what is there.
- **Scope (the user, CO-Q205 (a)):** a claude-bridge seat's own reads go through Pi's tools, which these rules don't cover; the docs say so.
- **The list:** read by heimdall against the secrets inventory: `/shared/agentic-workflow/files/heimdall/t300-read-deny-view.md`. Claude Code's pattern rules: `//path` absolute, `~/path` under home, a bare path relative to the working directory.

**Context:**
- **The live run's output:** `/shared/agentic-workflow/files/coach/300-live/run.txt`: each check failing without the rules, then passing with them; the settings before and after beside it.
- It ran `claude -p`, Claude Code 2.1.332, not the pi-claude-bridge path the 22:25 incident went through; the bridge runs Claude Code with `settingSources: ["user"]`, which loads this file.

**Weigh as findings, beside gaps:**
- **Spec:** each brief item met, and nothing built beyond it.
- **Over-build:** code, options or checks a simpler design makes unnecessary. Name what to delete.
- **Correctness:** a missing, empty, unreadable or non-JSON `~/.claude/settings.json`; `permissions.deny` not an array; a symlinked settings file; the file's mode; a partial write; a rule that never matches; a needed file the rules would refuse.
- **Security:** a secret path the list misses, or a pattern that matches less than it seems.
- **Impact:** rate each finding high, medium or low, by what goes wrong for the operator.
- **Layout and names:** comments and docs show their point; names are whole words (`docs/writing.md`, "Names in code").

**Report:** each finding with the file and line, what goes wrong, its impact, and a fix or a deletion. Under 300 words. Write nothing to disk.
