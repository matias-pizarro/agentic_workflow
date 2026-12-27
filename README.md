# agentic_workflow

A way to run software work with a team of [Pi](https://github.com/earendil-works/pi) agents (one lead and several seats, with you deciding everything that matters), and the scripts and skills it runs on.

- **`docs/`**: the playbook:
    - [docs/index.md](docs/index.md), where to start: what the process is and why each rule exists;
    - [docs/kickoff.md](docs/kickoff.md): a checklist for the first hour;
    - [docs/rules.md](docs/rules.md): the rules worded for agents.
- **`tools/`**:
    - `team.sh`: the team script;
    - `project-pre-commit`: the lead's commit guard;
    - `extensions/guards.ts`: a pi extension refusing tool calls known to go wrong (below).
- **`skills/`**: agent skills, one directory each.
- **`CHANGELOG.md`**: what each release changed, and what a project must do to take it.

## Use it in a project

Clone it beside the project, at a release tag, and point your agents at it by path ([docs/kickoff.md](docs/kickoff.md) has every step):

```sh
git clone --branch v2.53.0 https://github.com/matias-pizarro/agentic_workflow.git <root>/agentic_workflow
```

Install a skill globally with the [skills CLI](https://github.com/vercel-labs/skills), which asks which agents to install it for:

```sh
npx skills@latest add matias-pizarro/agentic_workflow -g --skill <name>
```

- **review-loop**: commits pending work, has Codex review one topic under `.scratch/`, grills you through each finding and records the response, turn after turn until a review has no findings.
    - **Needs:** `codex` (logged in) or `pi` with `OPENAI_API_KEY`.
    - **Also needs** the `grilling` and `domain-modeling` skills, which the CLI does not install with it:

```sh
npx skills@latest add mattpocock/skills -g --skill grilling domain-modeling
```

## What the install puts in pi

`node tools/extensions/install.mjs` (below) does three things in `~/.pi/agent/`:

- installs the team's extensions and prompt templates;
- writes the layout guideline ([docs/writing.md](docs/writing.md)) and the delegation paragraph ([docs/delegation.md](docs/delegation.md)) into `~/.pi/agent/AGENTS.md`;
- sets `subagents.defaultInheritGlobalContext` in `settings.json`, so subagents get it too.

It also adds the `Read` deny rules of `tools/extensions/claude-read-deny.json` to `permissions.deny` in Claude Code's `~/.claude/settings.json`, keeping everything already there.

- **What they stop:** a secret's path named with `@` in a claude-bridge seat's turn no longer attaches the file, and Claude Code's own `Read` of it is refused.
- **What they don't:** a seat's own reads go through Pi's tools (`read`, `bash`), which these rules don't cover.
- **A rule dropped from the list** stays in the settings until removed by hand.

It turns pi-subagents' session sharing off: `"session-sharing"` added to `disabledFeatures` in `~/.pi/agent/extensions/subagent/config.json` (or under `PI_CODING_AGENT_DIR`), the file's other keys kept. That disables pi-subagents' `share` option, its one path to a GitHub Gist.

- **Older pi-subagents:** 0.88.0 refuses that name. So with a version before 0.90.0, or a pre-release, the install writes nothing and says so. Run it again after the upgrade.
- **Not covered:** a pi-subagents installed inside a project.

[docs/commands.md](docs/commands.md) lists each, with where each command is typed and which file provides it. The commands:

| Command | What it does |
|---|---|
| `/open-questions`, `/o` | prints the seat's unanswered questions and prefills the answer rows |
| `/draft <description>` | asks the lead to task an agent, with the grilling first |
| `/unattended-window <intent>` | opens an unattended window's grill, in the lead's pane |
| `/abort-unattended-window` | drops that grill before the start |
| `/start-unattended-window` | starts the window |
| `/end-unattended-window` | ends the window |
| `/refresh <seat>…`, `all`, `lead`, then optionally `--min <percent>` | hands seats to new sessions in their panes, through a handoff, from the lead's pane; `--min` is in [`/refresh`](#refresh) below |
| `/beep-from all\|<seat>`, `/mute all\|<seat>` | turns the audible signal on or off, for the whole team or one seat; muted by default |
| `/reload-runtime` | the same as pi's `/reload`; there for the `reload_runtime` tool |

## Guards

`tools/extensions/guards.ts` is one pi extension with one handler per guard:

- **sibling-guard** refuses a `bash` call issued in the same assistant message as a `write` or `edit`.
    - pi runs one message's tool calls at the same time, so the command could read the file half-written. The guard tells it to run in the next message.
    - It also refuses a `bash` call beside another `bash` call when either runs a git step that changes state (commit, merge, push, checkout, add, ...) or `merge-ready`.
- **time-stamp** starts each message typed in the pane, other than a `/command`, with its local time, `[17 Nov 12:59] `, so a quoted time is the stamp, never an estimate. Messages `team.sh` types are stamped with their delivery time.
- **heredoc-guard** refuses a `bash` call holding a heredoc whose delimiter is not a plain name, or whose delimiter line appears more than once, since bash would end the heredoc early and run the rest of its body as shell.

### Installing it

Install it for your user, after backing up pi's settings. Both steps are safe to rerun. On a rerun, `cp -n` keeps the first backup and exits 1:

```sh
cp -n ~/.pi/agent/settings.json ~/.pi/agent/settings.json.bak-guards
```

```sh
node tools/extensions/install.mjs
```

- **Where it goes:** it copies the extension into `~/.pi/agent/extensions/`, which every pi session loads at its start, and lists it in `settings.json`'s `subagents.defaultSubagentOnlyExtensions`, which foreground subagents load.
- **Running sessions** pick it up at their next start or `/reload`. The install ends by listing the tmux panes running pi that need it.
- **The old guard:** it removes `heredoc-guard.ts` and its entry, installed separately before it became a handler here.
- **Tests:** `node tests/guards/run.mjs` and `tests/guards/heredoc/run_tests`.

**If it fails:** fix the cause and rerun it.

### The prompt templates

The same step copies the prompt templates in `tools/prompts/` into `~/.pi/agent/prompts/`: `/open-questions`, and one template each for `/draft`, `/refresh` and the four unattended-window commands.

- **Why:** so that pi's autocomplete lists them.
- **Who handles them:** their extensions, before any template expands. A template's own text only tells you to `/reload` when its extension is not loaded.

### `/open-questions` and the tab

`/open-questions`, or `/o` for short: typed in a seat's pane, it makes the seat print, in that pane, every question it has put to the operator that is still unanswered, each in full in rule 6's form, or `none`.

Its pane side, `tools/extensions/open-questions.ts` (installed by the same step):

- **Colours** each question's criticality line (🔴 high, 🟠 medium, 🟡 low).
- **Answer rows:** then fills the empty input box with one row per question, `<marker> <criticality> · <ID>: Yes`, to edit and send. Messages from `team.sh` wait while the box holds those rows.
- **The tab:** it colours the seat's tmux window tab from the STATUS line that ends each turn (`docs/rules.md`, Team mechanics).
    - The tab is green at `open=0`. When questions are open, it is red, orange or yellow by `worst=`. It is red at `state=blocked`, whatever `open` says.
    - A turn without that line leaves the colour as it is.
    - The tab turns green once you type in the pane, until the seat's next STATUS line. A `Lead:` message or a `/command` doesn't count as typing.
- **Question IDs:** at the end of each turn, it registers each new `❓ <ID>` of the reply to the seat in the question-ID registry `team.sh` names (the tmux option `@team-qids`), and warns in the pane of an ID another seat holds.
- **A wait without a question:** a turn whose STATUS line says `state=waiting-for-PM` with `open=0` gets a warning in the pane: whatever a seat waits on you for is an open question (rule 4).
- **A path not from `/`:** a reply asking a `❓` question gets a notice in the pane naming each path in it not given in full (rules.md, Team mechanics, "Full paths"). `team.sh report` warns the same way on stderr, and still sends the report.
- **Reloading:** it gives the seat a `reload_runtime` tool, so a seat reloads itself when the lead or the operator says so.

### The tab's marks

- **`@working`:** while a seat works, its window carries this tmux option.
- **`@todo`:** while its last STATUS line says `state=waiting-for-PM`, until its next STATUS line says otherwise or you type in its pane.
- **`@wait`:** while it says `ready-for-lead` or `waiting-for-seat`, until its next STATUS line says otherwise.

To show them as ⚡, ✋ and ⏳ after the tab's name, with only ⚡ while the seat works, since there is nothing to do in its pane until it stops (the `[n]` stays, AW-Q133), put this in your tmux config:

```
set-window-option -g window-status-format '#I:#W#{?@open, [#{@open}],}#{?@working, ⚡,#{?@todo, ✋,}#{?@wait, ⏳,}}#{?window_flags,#{window_flags}, }'
set-window-option -g window-status-current-format '#I:#W#{?@open, [#{@open}],}#{?@working, ⚡,#{?@todo, ✋,}#{?@wait, ⏳,}}#{?window_flags,#{window_flags}, }'
```

### `/draft`

The same step installs `tools/extensions/draft.ts`, the `/draft <description>` command, for the main session only.

- **In the lead's pane** (the pane whose tmux option `@role` is `lead`), it becomes "Task an agent with <description>.", stamped with the time, then the request:
    - to settle the task's perimeter with you using `grill-with-docs` and to propose how to follow;
    - to choose the seat, its working directory, branch and worktree.
- **In any other pane,** it is relayed to the lead with `team.sh report`, and that seat carries on. If the relay fails, the pane says why and your line goes back into the input box.
- **Tests:** `node tests/draft/run.mjs`.

### The unattended-window commands

It also installs `tools/extensions/unattended.ts`, the four unattended-window commands (`docs/unattended-windows.md`, rule 15), for the main session only:

- `/unattended-window <intent>` opens the lead's grill;
- `/abort-unattended-window` drops it before the start;
- `/start-unattended-window` starts the window;
- `/end-unattended-window` ends it.

How they act:

- **Where and when:** each acts only when typed in the lead's pane, in that order, and reaches the lead stamped with its time.
- **State:** the window's state is that pane's tmux option `@unattended` (`grill` or `open`).
- **Refused:** typed anywhere else, or out of order, it is refused in the pane, no turn starts, and your line goes back into the input box. An unknown value in `@unattended` refuses every command.
- **Reset by hand** (a turn that failed after the command, or a corrupt value): `tmux set -pu -t <the lead's pane> @unattended`.
- **Tests:** `node tests/unattended/run.mjs`.

### The signal

It also installs, for the main session only, `tools/extensions/beep.ts`: an audible signal (`beep` three times, from `/usr/bin/beep`) at the end of a seat's turn that asks you a new `❓` question or newly enters `waiting-for-PM`.

- **Switching it:** typed in any pane, `/beep-from all|<seat>` turns it on for the whole team or one seat (a tmux window's name), and `/mute all|<seat>` turns it off. Neither starts a turn.
- **Where the switch lives:** in tmux options, the global option `@beep-all`, and `@beep` on a seat's window, which overrides it.
    - Everything starts muted, and a tmux server restart mutes everything again.
    - `all` clears every seat's own setting.
- **Seats on another host:** a seat that `tools/remote` lists, without a window here, is switched by the global option `@beep-<seat>`. The board plays its signal (below).
- **A failed turn:** a turn that ends aborted or in error marks the seat blocked, until its next STATUS line (RT4-Q3).
    - Its window's `@state` becomes `blocked`.
    - Its `@ask` says "turn failed: <error>; re-send your message".
    - Its tab and its board row turn red, and the signal plays unless the seat is muted.

### Seats on another host, on the board

When `TEAM_STATUS_DIR` names the shared volume's status folder, `/shared/<project>/team/status`:

- **In each seat's session:** `open-questions.ts` writes `<folder>/<seat>` at the end of each turn with a STATUS line: one JSON object of the line's fields, `@ctx` and the time.
    - **A heartbeat:** while pi runs, it writes the seat's last fields again every 5 minutes, taking them from the file already there when the session has none. A current file shows pi wrote it in the last 10 minutes, idle or not; a failed write is noticed in the seat's pane.
- **On the board's host:** `board.mjs` (the variable in its environment or `board.conf`) shows each seat `tools/remote` lists as `<seat>@<where>`, from its file.
    - A file older than 10 minutes shows as stale. An absent or unreadable one shows as `?`.
    - A remote seat newly `waiting-for-PM` plays the signal, unless it is muted.
- **In `team.sh status` and `team.sh waiting`,** on the lead's turn, from the same files (the variable, else `board.conf`):
    - `status` shows each remote seat's state, and marks a file over 10 minutes old `STALE` with its age: its pi has written no heartbeat, so it is likely gone. It also marks a missing or unreadable file.
    - `waiting` lists a remote seat waiting on the operator, and always a stale or unreadable one.

### The session ledger

It also installs, for the main session only, `tools/extensions/ledger.ts` and `tools/extensions/refresh.ts`.

`ledger.ts` appends a line to the session ledger, `tools/ledger` beside `team.sh` (git-ignored), each time a pi session starts or stops in a pane of the team's tmux server (not on `/reload`). The line, tab-separated, the seat being the tmux window's name:

```
<YYYY-MM-DD hh:mm:ss TZ> <event> <seat> <session id> <session name> <detail>
```

### `/refresh`

`/refresh <seat> [<seat>…]`, `/refresh all` or `/refresh lead`, typed in the lead's pane, hands each seat to a new session in its own pane through a handoff (`team.sh refresh`).

- **`--min <percent>`,** optional, skips, and lists, each seat whose context window (the `@ctx` open-questions.ts publishes) is below the percent or unknown. For example, `/refresh all --min 35` refreshes only the seats at 35% or above.
- **A seat on another host** (in `tools/remote`, with no window here) is refreshed by its own host's bridge. `all` takes it too. `team.sh` queues `refresh <seat>` for topic `bridge@<where>`, which the lead's bridge posts as the lead's bot. The seat's report comes only once that host's bridge runs the verb: it needs `lifecycle=yes` there, and a bridge running on each side. With `--min`, its context comes from its status file, and a stale or missing file skips it.
- **Its steps,** for each seat:
    1. it waits while the seat is busy, its input box holds text or a message is queued for it;
    2. it asks the seat for a handoff following `tools/handoff.md`, or for `REFRESH-UNADVISABLE: <reason>`;
    3. then it stops its pi and starts a new one in the same pane, named `<seat> <YYYY-MM-DD hh:mm>`, on a brief pointing at the handoff.
- **Reports:** the lead's pane is free at once. Each seat's refresh reports to the lead when it ends, and logs its steps in the ledger.
- **Files:** the handoff and the brief go to the wiki's `sources/cos-archive/`, uncommitted.
- **Elsewhere:** typed in any other pane, `/refresh` is refused there.
- **Its template:** `tools/prompts/refresh.md` makes pi's autocomplete list it. refresh.ts handles the line before the template expands.
- **Tests:** `node tests/refresh/run.mjs` and `team.sh selftest`.

## Versions

One version covers the whole repo, as `vX.Y.Z` tags on `main`:

- **major**: a project or a running team must act:
    - a documented path moves;
    - a `team.sh` command, its arguments or its spool format changes incompatibly;
    - a skill is removed or renamed;
    - or a rule is removed or reversed;
- **minor**: something is added that nobody must act on: a rule, a skill, a `team.sh` command;
- **patch**: nothing anyone does changes: wording, a fix behind the same interface.

## Working on this repo

- **Hooks:** turn on the repo's hooks once per clone. They refuse a commit that empties a file by accident (`ALLOW_EMPTY=<path>` to mean it):

```sh
git config core.hooksPath .githooks
```

- **Their test,** `tests/check_empty_files`, makes real commits in a scratch repository. Run it after changing `.githooks/` or `tools/check_empty_files`.
- **Branches:** work starts on a feature branch from `integration` and returns to it with `git merge --no-ff` once its live checks pass. `main` moves only at a release.

To cut a release:

1. Read `git log <last tag>..integration`.
2. On `integration`, add a section to `CHANGELOG.md` ([Keep a Changelog](https://keepachangelog.com/en/1.1.0/)):
    - naming under each Changed or Removed entry that forces a major what a project must do;
    - pick the version by the rules above;
    - commit it.
3. Merge `integration` into `main` and tag the merge:

    ```sh
    git switch main && git merge --no-ff integration -m vX.Y.Z && git tag -a vX.Y.Z -m vX.Y.Z
    ```

4. Push `main`, `integration` and the tag once the owner says go.

The repo is MIT licensed: see `LICENSE`.
