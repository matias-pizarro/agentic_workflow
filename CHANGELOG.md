# Changelog

Every release of this repo, newest first, in the [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) format. Versions follow [Semantic Versioning](https://semver.org/spec/v2.0.0.html) as `README.md` defines it for this repo: a major release asks a project to act, and its entries say how.

## [2.53.0] - 2026-12-26

### Changed

- **A blocked seat's tab turns red,** whatever `open=` says (`tools/extensions/open-questions.ts`, `tabFor`). Until now a seat that wrote `state=blocked` with `open=0` showed green. `docs/rules.md` ("The tab") and `README.md` say so (task 441; CO-Q392, the operator, 26 Dec).
- **The test-merge runs the tests** (`docs/rules.md`, Team mechanics, "A seat delegates its work to subagents"): where the hooks skip a clean merge, the subagent runs the tests of the files the merge changes on the merged tree (task 440; CO-Q388, the operator, 26 Dec).
- **A project is called by its own name,** never "src": `docs/kickoff.md`'s layout says `src` names the folder only (task 436; CO-Q382, the operator, 25 Dec). The folder's own rename is part of the project's task 264.

### Added

- **`tests/open-questions/run.mjs`:** the first test of the tab colour, five cases of `tabFor` (CHK-CO-Q26, the operator, 26 Dec).

### Act

- **The lead:** install at the commit the operator names, then send each seat this line.
- **Each sandbox session:** install there.
- **Every seat and the lead:**
    - read the two changed passages in the installed `docs/rules.md`, Team mechanics: "The STATUS line" ("The tab") and "A seat delegates its work to subagents" ("The test-merge"). A reload doesn't reread `rules.md`;
    - reload (`reload_runtime`), so the changed extension colours your tab.

## [2.52.0] - 2026-12-22

### Changed

**`docs/rules.md`, Team mechanics:** "A seat delegates its work to subagents" is widened, experimental from 22 Dec 2026 until a retro on 5 Jan 2027.

- **The test:** a seat or the lead hands to a subagent any task it expects to keep it busy for more than 30 s of wall-clock time.
- **What it keeps:** questions, gos, production steps with no undo, the merge into `integration` after a subagent's test-merge, and the push after its own check.
- **Also:** nesting one level deep; rule 9's keeping-up done by the subagent.
- **Source:** task 427; CO-Q348 to CO-Q366 and CO-Q372, the operator, 22 Dec.

### Added

- **The red commit** (`docs/rules.md`, experimental): a subagent commits the failing test on its own, its subject ending `(red)` with the failure output in the message, then the fix. Where hooks refuse it, it keeps the failing run as a log and skips no hook (task 427; CO-Q348).
- **`install.mjs` writes the delegation paragraph** (`docs/delegation.md`) into `~/.pi/agent/AGENTS.md`, between its own markers, beside the writing block. It refuses duplicated or overlapping markers, and leaves the file unchanged (task 428; CO-Q362, CO-Q367 to CO-Q371).
- **"Subagent" is the one term,** in `GLOSSARY.md` (task 430) and across the docs.

### Act

- **The lead:** install at the commit the operator names, then send each seat this line.
- **Each sandbox session:** install there.
- **Every seat and the lead:**
    - read the changed section in the installed `docs/rules.md`, Team mechanics, "A seat delegates its work to subagents (experimental, from 22 Dec 2026)". A reload doesn't reread `rules.md`;
    - reload (`reload_runtime`), so `AGENTS.md`'s new block is in your system prompt.

### Walking it back

Reverting doesn't remove the block from hosts that installed it. Delete the lines from `<!-- agentic_workflow:delegation:start -->` to `<!-- agentic_workflow:delegation:end -->` in each host's `~/.pi/agent/AGENTS.md`, or install the release that removes it.

## [2.51.0] - 2026-12-20

### Added

- **`docs/rules.md`, Team mechanics:** a seat delegates its work to subagents. The seat keeps the brief, the checks, the review, the push and every outward step, and relays a subagent's questions to the operator. Each subagent writes in a worktree of its own, from a brief in `.scratch/<seat>/` (task 408; CO-Q334, CS-Q377, the operator, 20 Dec).

### Changed

- **`team.sh waiting` runs as TypeScript on Node,** `tools/team-waiting.ts`, the first step of the `team.sh` pilot (task 402; AR-Q113, CS-Q372, the operator, 20 Dec):
    - **the output** is the same table, byte for byte;
    - **a bad status file** marks only its seat;
    - **a failed read** is a row, and a line on stderr naming the file and the error;
    - **it needs Node 24.12 or later,** to run a `.ts` file with no build step.
- **Act:**
    - the lead: check `node --version` is 24.12 or later where seats run, install at the commit the operator named, then send each seat this line;
    - each sandbox session: install there;
    - every seat: read the new delegation rule in the installed `docs/rules.md`, Team mechanics. A reload doesn't reread `rules.md`; the next session start does. No extension or prompt template changed.

## [2.50.0] - 2026-12-19

### Added

- **`docs/rules.md`, Team mechanics:** a seat with nothing left to work on takes its next work item from its own Ready column, at all times, attended or in a window. `idle` now also means its Ready column is empty (task 386; CS-Q343, the operator, 16 Dec).
- **Diff pages colour the changed words,** red before and green after (task 394; CS-Q358, the operator, 19 Dec):
    - **`tools/diff-page`:** in each before and after pair, it matches the lines, then the words of each changed run. It marks the changed words, never inside Markdown syntax, a code span, a link's target, a fence or a table row;
    - **`tools/md-html`:** shows the marks as `<del>` (red) and `<ins>` (green). `~~struck~~` text renders as `<s>`; any other raw HTML is still shown as text.

### Changed

- Coach's pages are rewritten for `docs/writing.md` item 11 and rule 17: `README.md`, `docs/index.md`, `docs/kickoff.md`, `docs/commands.md`, `docs/zulip-bridge.md`, `docs/unattended-windows.md`, the review-loop skill and its brief template, `tools/handoff.md` and `tools/checkout.md`. Only wording and layout change (task 387; the operator's read, 19 Dec).
- **Act:**
    - the lead: install, at the commit the operator named, then send each seat this line;
    - each sandbox session: install there;
    - every seat: read the new Ready-column rule in the installed `docs/rules.md`, Team mechanics. A reload doesn't reread `rules.md`; the next session start does. No extension or prompt template changed.

## [2.49.0] - 2026-12-19

### Added

- `docs/rules.md` rule 0: a seat running the `wizard` skill reads only the key names in `.env` and `.env.*`, never a value, with the command the bullet gives (task 392; CO-Q320 to CO-Q322, the operator, 19 Dec):
    - **the command:** a quote-aware `awk` that skips the lines of a quoted value, then a filter keeping names of capitals, digits and `_`;
    - **why:** `cut -d= -f1` and a single `grep` print part of a PEM key; this command printed only names for 80 of 80 test keys, and heimdall read it.
- **Act:**
    - the lead: install, at the commit the operator named, then send each seat this line;
    - each sandbox session: install there;
    - every seat: read rule 0's new `wizard` bullet in the installed `docs/rules.md`. A reload doesn't reread `rules.md`; the next session start does.

## [2.48.0] - 2026-12-19

### Changed

- The lead's skill is named `ea`, upstream's new name for `chief-of-staff` (`mattpocock/skills@4cf254e`, 15 Dec), which a fresh host can no longer install (task 391; CO-Q316, the operator, 19 Dec):
    - **the kickoff:** step 3 installs `--skill ea`, and step 9 types `/skill:ea`;
    - **the lead's refresh prompt** (`team.sh refresh lead`) says "Load the ea skill.";
    - **unchanged:** "chief of staff" as the lead's role, and the skill's procedures, which upstream left as they were.
- **Act:**
    - the lead: install `ea` on each host where a lead runs, before installing this release (`npx -y skills@latest add mattpocock/skills -g -a pi -y --skill ea`), then install, at the commit the operator named. The next lead refresh loads `ea`; remove `chief-of-staff` once the lead runs on `ea`;
    - each sandbox session: install there. No seat reloads: no extension or prompt template changed.

## [2.47.0] - 2026-12-17

### Added

- `team.sh refresh` reaches the seats on another host, through their own bridge (task 373; CS-Q332, the operator, 16 Dec):
    - **which seats:** `all` also takes each seat `tools/remote` lists, but the lead and a seat with a window here. A remote seat named outright is taken the same way, where it was refused;
    - **the ask:** `refresh <seat>` is queued for topic `bridge@<where>`, from the lead. That host's bridge runs it with its lifecycle verb, and the seat's report reaches the lead from there. It needs `lifecycle=yes` there, and a bridge running on each side;
    - **`--min`:** a remote seat's context comes from `ctx` in its status file. A stale, missing or unreadable file is skipped, with its reason;
    - **a failed queue** says "not asked", logs nothing and exits 1. Remote seats are asked only once every local lock is held.
- **Act:**
    - the lead: install, at the commit the operator named; `/refresh all` now takes the remote seats too;
    - each sandbox session: install there. No seat reloads: no extension or prompt changed.

## [2.46.0] - 2026-12-17

### Changed

- `tools/diff-page` shows a Markdown file by section, so a page rewritten throughout reads right (task 388; CO-Q302, the operator, 17 Dec):
    - **a section** runs from one heading, or one glossary term (`**Term**:`), to the next. It is paired with the section of the same title and occurrence on the other side;
    - **a changed section** is quoted whole, before and after, with its indentation, and is marked when only trailing spaces changed;
    - **one side only:** a section is said to be new, or to have no match; unchanged sections are counted;
    - **any other file**, or a Markdown file renamed to another type, keeps the changed-lines view. A side that can't be read stops the page.
- `docs/writing.md` item 11 gains "Rewrite only what crowds: a clear sentence that already has its verb stays as it is, passive included." (task 389; CO-Q309, the operator, 17 Dec).
- `GLOSSARY.md`'s crowded entries are written as lists (task 384, librarian).
- **Act:**
    - the lead: install, at the commit the operator named, which rewrites the block in `~/.pi/agent/AGENTS.md`;
    - each sandbox session: install there;
    - every seat: reload, so its system prompt carries item 11's new sentence.

## [2.45.0] - 2026-12-16

### Changed

- `docs/writing.md`, the block every seat's system prompt carries, gains item 11 in the operator's words (task 372; CS-Q328, the operator, 16 Dec):
    - **item 11:** "Clarity and readability over conciseness: whole sentences with verbs, several where one would crowd. Express structure, use lists."
    - **messages:** the line no longer says a message "stays short"; one longer than a screen is still written as a page.
- **Act:**
    - the lead: install, at the commit the operator named, which rewrites the block in `~/.pi/agent/AGENTS.md`;
    - each sandbox session: install there;
    - every seat: reload, so its system prompt carries item 11.

## [2.44.0] - 2026-12-16

### Fixed

- `team.sh status`, `waiting` and `queue` print no control character from text a seat or another host wrote (task 365; heimdall's point on task 347, 15 Dec):
    - **a host's name:** printed only when it is lowercase letters, digits and `-`, read byte by byte; any other file in the hosts folder gives one line without its name;
    - **text:** a queued or failed message's line, a seat's own STATUS line and ask have C0, DEL and C1 made spaces, read as UTF-8 and cut by character, as the board's `clean()` does.
- `team.sh selftest` runs on a tmux server of its own per run, `teamtest-<pid>`, so a run started as the last one's server exits no longer dies at its start (task 355).

### Changed

- `README.md` names the pane's notice and `team.sh report`'s warning for a path not from `/`, and `docs/index.md` names `doctor`'s `fresh` and `grown` checks (task 358).
- **Act:**
    - the lead: install, at the commit the operator named;
    - each sandbox session: install there. No seat reloads: no extension changed.

## [2.43.0] - 2026-12-15

### Added

- `team.sh status` prints a `HOST` line per remote host, from the memory file a probe on that host writes to `<the status folder's parent>/hosts/<host>` (task 347; CS-Q310, the operator, 14 Dec):
    - **the file:** one flat JSON object, `swap_percent`, `swap_total_mb`, `mem_free_mb` and `at`, written through a temporary `.<host>.<pid>` that `status` skips;
    - **swap high:** swap use at `TEAM_SWAP_WARN` percent (75; a decimal taken) or more, with its numbers;
    - **an old or unreadable file:** over 10 minutes old, or not readable as that object;
    - **otherwise:** nothing, nor without the folder.
- **Act:**
    - the lead: install, at the commit the operator named;
    - each sandbox session: install there. No seat reloads: no extension changed.

## [2.42.0] - 2026-12-15

### Added

- `team.sh status` and `team.sh waiting` read each remote seat's status file, as the board does, so a seat whose pi is gone shows on the lead's next turn (task 346; CS-Q309, the operator, 14 Dec):
    - **`status`:** a file over 10 minutes old is marked `STALE` with its age; a missing or unreadable file, and an unreadable `tools/remote`, are marked too;
    - **`waiting`:** a remote seat waiting on the operator gets its row; a stale, missing or unreadable file always gets one;
    - **the folder:** `TEAM_STATUS_DIR`, else `board.conf`'s line, as the board reads it;
    - **the reader:** a status file is read with node's JSON parser.
- **Act:**
    - the lead: install, at the commit the operator named;
    - each sandbox session: install there. No seat reloads: no extension changed.

## [2.41.0] - 2026-12-15

### Added

- `team.sh doctor`'s `grown` kind, `grown <lint glob> <lines> <log glob>...`: it fails once the log files have grown that many lines, together, since the git commit that added the newest dated lint file. A log file absent from that commit counts from 0, and a read that fails is a failure (task 345; CS-Q306, the operator, 14 Dec). The `fresh` kind's search for the newest dated file is now shared with it.
- **Act:**
    - the lead: install, at the commit the operator named;
    - the lead: add to the wiki's `tools/expect`: `grown <wiki>/sources/lint-*.md 150 <wiki>/decision-team-shape.md <wiki>/log-*.md | <fix>`, the by-hand lint trigger of CS-Q284;
    - each sandbox session: install there. No seat reloads: no extension changed.

## [2.40.0] - 2026-12-12

### Added

- A path handed to the operator that doesn't start from `/` is flagged (rules.md, Team mechanics, "Pointers and pages", "Full paths"; task 335; CS-Q297, the operator, 12 Dec):
    - `team.sh report` warns on stderr, naming each such path; the report is still sent;
    - `open-questions.ts` shows a notice in the pane when a reply asking a ❓ question holds one.
- **Act:**
    - the lead: install, at the commit the operator named;
    - each sandbox session: install there;
    - every seat: reload (a changed extension).

## [2.39.0] - 2026-12-12

### Added

- `install.mjs` turns pi-subagents' `share` option off, its one path to a GitHub Gist: `"session-sharing"` added to `disabledFeatures` in `<agent folder>/extensions/subagent/config.json`, every other key kept (task 325; HM-Q102, CS-Q294, the operator, 12 Dec). Only for a plain release of pi-subagents 0.90.0 or later, since 0.88.0 fails to load that name; with an older one the install writes nothing and says so.
- `board.mjs`: a view that dies on an uncaught error or rejection appends the error, its view and its stack to `board-crash.log` in the team's spool, and prints it (task 319; CO-Q240, the operator, 10 Dec).

### Fixed

- An idle remote seat showed as stale on the board: each seat's status file now gets a heartbeat every 5 minutes while pi runs, its last fields kept, so a current file shows pi wrote it in the last 10 minutes; a failed write is noticed in the seat's pane (task 320; CO-Q239, the operator, 10 Dec).
- **Act:**
    - the lead: install, at the commit the operator named; on a host with pi-subagents 0.90.0, the install turns sharing off at once;
    - each sandbox session: install there; sharing goes off once its pi-subagents pin moves to 0.90.0 and the install runs again;
    - every seat: reload (changed extensions).

## [2.38.0] - 2026-12-07

### Added

- `team.sh doctor`: a `fresh <glob> <days>` kind, held when the newest `YYYY-MM-DD` in the names of the matching files is under that many days old; names, not modification times, which git rewrites (task 310; CS-Q284, CO-Q221 (a), the operator, 7 Dec).

### Changed

- Messages between seats keep their line breaks (task 315; CO-Q229, the operator, 7 Dec 21:14 UTC):
    - `team.sh` pastes each message as one bracketed block, only into a pane whose program takes one, so a line starting with `/` is text; a message to any other pane waits, then fails;
    - the Zulip bridge keeps line ends, and still strips every other control character;
    - `/draft` keeps its lines.
- `docs/writing.md`, the block in every agent's `AGENTS.md` (tasks 314, 315; CO-Q227 (a)): it applies to Vikunja task bodies and comments too, and messages (and so Zulip) follow its layout, short, anything longer than a screen as a page. Rule 17's list matches.
- rules.md rule 9, "Moving the work item": a seat moves its work item through In progress, Pending review (an agent's review or the lead's decision), In review and Waiting for the operator as its work moves (task 316; CO-Q230 (a), CO-Q232, the operator, 7 Dec).
- **Act:**
    - the lead: install, at the commit the operator named; restart the host's bridge on the new code; add `fresh <root>/wiki/sources/lint-*.md 8 | <fix>` to `tools/expect`;
    - each sandbox session: install there, its pin at v2.38.0, its bridge restarted on the new code;
    - every seat: reload, and read rule 9's "Moving the work item" and `docs/writing.md`'s "Applies to" and "Messages" again.

## [2.37.0] - 2026-12-06

### Added

- `tools/diff-page <repo> <base> <head> <title> <out.md> [<path>...]`: the before-and-after page of `docs/writing.md`'s item 10, code in fenced blocks with its indentation kept, prose quoted, each rename shown; item 10 now points to it (task 278; CO-Q190 (a), the operator, 5 Dec 09:34).
- Claude Code `Read` deny rules for the secrets' paths, `tools/extensions/claude-read-deny.json`, which `install.mjs` adds to `~/.claude/settings.json`, keeping everything else there (task 300; CS-Q265, HM-Q87 (c); the list read by heimdall). They keep an `@`-named secret out of a claude-bridge seat's turn and refuse Claude Code's own `Read`; a seat's reads through Pi's tools stay open (CO-Q205 (a)).
- Remote seats on the board (task 256; CO-Q173): with `TEAM_STATUS_DIR` set, each seat's `open-questions.ts` writes its status to `<folder>/<seat>`; the board shows each seat `tools/remote` lists as `<seat>@<where>`, stale after 10 minutes, and plays the signal for one newly waiting on the operator. `/beep-from` and `/mute` take a remote seat.

### Fixed

- The Zulip bridge stopped after every `refresh` or `retire` verb, cutting all traffic between hosts until restarted by hand; and a refresh run over Zulip never reported to a lead on another host (task 298; CO-Q206, CO-Q207 (a)).
- `/refresh lead` failed in a jail that hides a process's directory from tmux (`security.bsd.unprivileged_proc_debug=0`): it falls back to the pane's start path (task 288; CO-Q195 (a)).
- `md-html` and `mermaid.html` load Mermaid 12.3.0's single-file build with an integrity hash taken from npm's tarball: a changed file draws nothing (task 257; CO-Q172, HM-Q74 (c)).
- **Act:**
    - the lead: install, at the commit the operator named; restart the host's bridge (window `bridge`) on the new code;
    - each sandbox session: install there; its bridge restarted on the new code;
    - every seat: reload (changed extensions and `AGENTS.md`), and read `docs/writing.md`'s item 10 again: make before-and-after pages with `tools/diff-page`;
    - to switch the board's remote seats on: `TEAM_STATUS_DIR=/shared/<project>/team/status` in each sandbox session's environment, and in the board's `board.conf`.

## [2.36.0] - 2026-12-05

### Changed

- `docs/writing.md`, the block `install.mjs` copies into every agent's `AGENTS.md`:
    - **Names in code** (task 275; CS-Q251, CS-Q252, the operator, 5 Dec): variables, parameters, functions, files and environment variables are named in whole words; abbreviations every reader knows count as whole words; single letters only for a numeric loop counter;
    - **item 10, changes as before and after** (task 277; CO-Q189, the operator, 5 Dec 09:34): a change shown to the operator is a page of each changed passage as it read before and as it reads after, never patch text.
- rules.md, rule 0: every change to an agent prompt, rule, skill or guideline is written with the `writing-for-agents` skill (task 275); index.md gives its reason.
- **Act:**
    - the lead: install, at the commit the operator named;
    - every seat: reload (a changed `AGENTS.md`), and read rule 0 and `docs/writing.md`'s "Names in code" and item 10 again.

## [2.35.0] - 2026-12-04

### Added

- `tools/extensions/clipboard-check.ts`, installed for the main session: at pi's start, on FreeBSD with an X display, it warns when the code pi runs lacks the FreeBSD clipboard patch's sites, naming the file and the fix. Its five sites mirror src's `scripts/freebsd-clipboard-patch.sh` (task 267; CS-Q237, CS-Q238, the operator, 4 Dec 18:55).

### Changed

- rules.md, rule 10 and Team mechanics, "Reports and sends" (task 255; PM-Q60 (a), the operator, 4 Dec 11:46):
    - seats send findings, reviews and pointers to each other directly, and report to the lead only changes of state, risks, blockers and decisions;
    - the lead is the gate for merges, scope, gos, security escalation, the wiki and the ledger, not the pipe;
    - a host seat without its own Zulip bot writes to a remote seat through the lead.

### Fixed

- The Zulip bridge: a message it can't post was failed silently. The sender, when a seat of that host, now gets a notice in its pane naming the target, the reason and the failed file (task 254; PM-Q60 (a)).
- **Act:**
    - the lead: install, then restart the host's bridge (window `bridge`) on the new code;
    - every seat: reload (a new extension), and read rule 10 and Team mechanics, "Reports and sends", again: send content to seats directly.

## [2.34.0] - 2026-12-03

### Changed

- rules.md, the lead's routine: "Skills and reladraw, once a day". Beside `npx skills check -g`, the lead reads `reladraw --version` against `npm view reladraw version`, and asks the operator before updating either; the sentence saying reladraw is not checked is gone (task 248; CS-Q205 (a), the operator, 3 Dec 23:16; CO-Q165, 23:20). The wiki's crontab already asks for both reads.

## [2.33.0] - 2026-12-03

### Added

- The board's Worktrees pane: `D` requests the selected worktree's deletion, after a typed `y` (task 244; CO-Q157 (c), CO-Q158, the operator, 3 Dec 22:07). The board deletes nothing: it sends the lead, with `team.sh send lead`, a request for the owning seat to:
    - leave the directory, and raise any objection in its pane, for the operator;
    - otherwise check that the tip is in `BOARD_BASE` (`git merge-base --is-ancestor`), asking the operator before removing anything if it isn't;
    - then run `git worktree remove` without `--force`, and `git branch -d`, or `-D` if git refuses; each operand shell-quoted after `--` (CO-Q159, CO-Q160, 22:12).

### Fixed

- The board: a sorted column shows its whole title and its ▲ or ▼. Each fixed column is at least its title's width plus 1, so nine titles (State, OPEN, BLOCKED BY, @OWNER among them) are no longer cut when sorted on (task 245; CO-Q155 (a), 22:12).
- **Act:**
    - the lead: after installing, close the board's window and run `team.sh revive --all`; relay each deletion request from the board to the seat owning that worktree;
    - every seat: on such a request, follow its steps, and object in your pane if the worktree is still needed.

## [2.32.0] - 2026-12-03

### Added

- `team.sh doctor`'s check kind `mounted <path> <fstype>`: the path, as written, is a mount point of that type in `mount -p` (FreeBSD), the last mount on it counting. It checks a mount `nonempty` can't see, as rclone's directories report size 0; a failed `mount -p` or parse is a failure. The comment lists one kind per line (CS-Q201; CO-Q150 to CO-Q153, the operator, 3 Dec 21:05).
- **Act:** the lead: add `mounted /shared/<project> fusefs.rclone | <the host-side fix>` to `tools/expect` for a team whose jail mounts the shared volume, then run `team.sh doctor`.

## [2.31.0] - 2026-12-03

### Added

- The board shows what the operator tracks, in a 2×2 grid in window 0: seats over worktrees on the left; tasks over runs, then PRs over closed tasks, on the right (CS-Q196; CO-Q123 to CO-Q127, the operator, 3 Dec 19:50):
    - **worktrees:** every worktree but the main checkouts of the repos `BOARD_REPOS` names, with the columns Repo, Branch, Commits ahead, Last commit, State, Recommendation, Rationale. The recommendation follows a fixed rule, and a worktree is superseded when marked (`git config branch.<branch>.superseded "<why>"`) or when the task its branch names is done while it holds work (CO-Q146);
    - **runs:** pi-subagents' runs not yet ended, by seat, with a run whose process is gone in red;
    - **PRs:** open and merged in 7 days, on the repos `BOARD_GITHUB_REPOS` names, read with a read-only token (`BOARD_GITHUB_TOKEN_FILE`, default `~/.config/sandbox/github-board-ro.token`);
    - **closed tasks:** done in 7 days, with the closing comment's author and whether it @mentions the owner.
- `board.mjs <view> --once` prints a view as a Markdown table, for the lead's tables.
- rules.md rule 9, "Branch names": a work item's branch is `<kind>/<id>-<slug>`, the board reading the id; a branch without one is `<kind>/<slug>` (CS-Q200; CO-Q146 to CO-Q148, 20:41 and 20:51).
- **Act:**
    - the lead: add `BOARD_REPOS=<the project's repo paths>` and `BOARD_GITHUB_REPOS=<owner/name ...>` to `board.conf` beside the registry, then close the board's window and run `team.sh revive --all`;
    - every seat: read rule 9's "Branch names", and name new branches by it.

## [2.30.0] - 2026-12-03

### Added

- rules.md rule 0, "Using the skills": a brief names each skill by path (`~/.agents/skills/<name>/SKILL.md`), since a user-invoked one stays out of a seat's skill list; `implement` stops before its `code-review`, and the live run, then the tier's review, follow; `implement-spec`'s integration branch is the seat's own, each work item merging in after its live run; `grill-with-docs` asks under the seat's ID prefix and sends glossary and ADR changes through Docs and Architecture (CO-Q115, CO-Q116, CO-Q120, the operator, 3 Dec 19:07).
- Rule 9: the ready report follows the `pr` skill's template, read by the operator as an HTML page (CO-Q118); the seat closes a merged work item at once, its closing comment @mentioning the owner, and the lead lists the day's closed work items to the operator (the operator, 19:07; CO-Q122 (a) and (c), 19:10).
- Rule 12: retros run with the `retro` skill (CO-Q119).
- The kickoff installs `pr`; its diagram's clone command reads `<tag>`, the release `README.md` names (CO-Q129, CO-Q130 (b), CO-Q133, 20:01 and 20:04).

### Changed

- Rule 13: a seat opens a draft PR from its own branch without a go, once the push-time secret scan passes; marking it ready, merging, and pushing `main`, the integration branch or a tag keep their go (the operator, 19:07; CO-Q121, 19:10).
- **Act:**
    - every seat: read rules 0, 9, 12 and 13 again;
    - the lead: send the operator the closed work items once a day (Team mechanics, "The lead's routine");
    - a project whose tracker doc asks for the owner's approval before a work item closes: its owner changes that line to rule 9's;
    - a host missing `pr`: `npx skills@latest add mattpocock/skills -g --skill pr`.

## [2.29.0] - 2026-12-02

### Changed

- The playbook's wording is tracker-neutral: "work item" for "ticket", "brief" for "task file", Vikunja named only as an example; the kickoff points at the project's own `docs/agents/issue-tracker.md` (task 123; CO-Q102 (a), the operator, "yta", 2 Dec 22:36; CO-Q109, "yes", 23:43).
- rules.md rule 1: the Ceremony line names its decider, `Ceremony: <tier> (<decider>, "<words>", <date> hh:mm)`, the operator or, for a fully agentic work item, the seat; a work item an agent creates gets its tier from that agent, recorded as its own choice for review; rule 5 quotes the same form. The operator's form stays valid (CO-Q103, "yta", 22:36; VW-Q35, VW-Q38).
- Layout only, no claim changed: `README.md`, `docs/index.md`, `docs/kickoff.md`, `docs/rules.md` (each rule now a `### N. Title` section, numbers kept), `docs/unattended-windows.md`, `tools/checkout.md` and `tools/handoff.md` laid out to `docs/writing.md` (CS-Q174 (b), CS-Q175; CO-Q107, CO-Q111, "yes to the rest", 23:39; librarian's audit and doc check).
- The layout guideline's "Applies to" and `/open-questions`' ordering line say "briefs" and "work item". **Act:** every seat: reload (`reload_runtime`) after the install, and read rules 1 and 5 again.

## [2.28.0] - 2026-12-02

### Added

- A sandbox seat's pages reach the operator through the shared volume: `md-html` writes under the folder `MD_HTML_PAGES` names (absolute; normalised before its outside-a-repo check), else `<root>/html` as before, and `open-questions.ts` lists the same paths. In a sandbox on another host it is `/shared/<project>/html`, which the operator's host mounts at the same path: a page appears there within about 10 s, only while the operator's WireGuard peer laptop and rclone mount are up (the operator, 2 Dec 20:14; "yta" to CS-Q171, 20:19; CO-Q95 to CO-Q98, CHK-CO-Q8, 20:32; shown working, CO-Q99, 20:28). **Act:** warden: set `MD_HTML_PAGES=/shared/<project>/html` in each remote sandbox's team environment. Every seat and the lead: reload in the turn that receives this (open-questions.ts changed).

### Changed

- rules.md, Team mechanics, "Pointers and pages" and "Where a team runs": pages of a sandbox on another host go under `/shared/<project>/html/`; until the signal through the attached terminal is built (backlogged), every remote sandbox runs without the signal, its pages through the volume, with no question per sandbox session, as a standing decision (the operator, 20:15; CO-Q94, 20:16; CS-Q173, 20:29; CO-Q100, 20:33; release CO-Q101, "yes", 20:35). **Act:** every seat: read "Where a team runs"; the lead: no per-session question for a remote sandbox's signal or pages.

## [2.27.2] - 2026-12-02

### Fixed

- `team.sh status` printed a seat's older STATUS line when its pi was scrolled back ("Jump to latest message"), since it read the pane's screen: `open-questions.ts` now publishes each turn's whole STATUS line as the window option `@status-line`, and `status` prints that, reading the screen only for a window without it; a final `;` is escaped for tmux, and a line tmux refuses is unset (the lead's finding, 18:43; the operator, "CS-Q164 yes", 18:58; CHK-CO-Q6, CO-Q88 to CO-Q92, CHK-CO-Q7, 19:08 to 19:34; release CO-Q93, "yes", 19:35). **Act:** every seat and the lead: reload in the turn that receives this (open-questions.ts changed); until a seat has reloaded and ended a turn with a STATUS line, `status` reads its screen as before.

## [2.27.1] - 2026-12-02

### Added

- `board.mjs`: a narrow column in the seats table marks a seat whose pi input box holds typed text (`✎`), behind which `team.sh` holds its messages, or whose box can't be read (`?`); blank means empty, counted as `team.sh` counts it (the operator, "CS-Q150: Yes", 1 Dec 21:20; CO-Q71 to CO-Q73, 2 Dec 17:26; release CO-Q86, "yes", 18:42). **Act:** the lead: reopen the board in window 0 to see the column. Seats: nothing.

## [2.27.0] - 2026-12-02

### Added

- A model per seat: `team.sh` reads `tools/models` (git-ignored; `TEAM_MODELS` overrides), one line `<seat> <model>` with the model as pi's `--model` takes it (`provider/id[:thinking]`), and starts that seat's pi with `--model` on spawn, refresh and revive; `lead` names the lead; a seat with no line, or an unreadable map, gets pi's default (the operator, "CS-Q161 yes, script and switch already", 2 Dec 14:19; CO-Q75 to CO-Q78, CHK-CO-Q5, CO-Q80, 17:26). **Act:** the lead: keep `wiki/tools/models`; each mapped seat starts on its model at its next spawn, refresh or revive. Seats: nothing.

### Changed

- `docs/rules.md` and `docs/index.md` laid out to rule 17: labelled bullets, and Team mechanics in sections; no rule's meaning changed (the operator, "CS-Q146: Yes", 1 Dec 20:41; CO-Q74 and CO-Q84, 2 Dec 17:26 and 18:26; librarian's check, 18:32). **Act:** nothing; each seat reads the new layout at its next start.

### Fixed

- `team.sh` and `tools/zulip-bridge` compare seat names as text: awk compared digit-only names as numbers, so seat `1` matched a line for `01` (CO-Q76, 17:26; CO-Q83, 18:26). **Act:** a running bridge: restart it.

## [2.26.0] - 2026-12-02

### Added

- The layout guideline: `docs/writing.md` and rule 17, text written for people shows its structure by its headings, lists and bold labels; `install.mjs` writes its rules into Pi's global context file, `~/.pi/agent/AGENTS.md`, and sets `subagents.defaultInheritGlobalContext`, so every session, worker and subagent gets them; rule 6's reviews and rule 16's weekly Docs read check layout (the operator, "CS-Q145: Yes", 1 Dec 20:41; CO-Q50, CO-Q51, CO-Q53, CO-Q54, CO-Q59, CHK-CO-Q2). **Act:** the lead: run `install.mjs`, then ask every seat to reload; seats read rule 17 and `docs/writing.md`. The lead: add to librarian's weekly line in `wiki/crontab` "and each page failing rule 17's test" (review F8), then `cron-pickup`.
- The Zulip bridge, `tools/zulip-bridge` (`docs/zulip-bridge.md`): `team.sh` hands a message for a seat listed in `tools/remote` to its outbox, and the bridge carries it over one Zulip channel to the other host's `team.sh`, typed `<seat>@<where>, via Zulip`; a go counts only as the user's own Zulip message. rules.md, Team mechanics: a bullet for a seat on another host (the operator, "CS-Q141 yes", 1 Dec 18:55; scope CS-Q148; CO-Q60 to CO-Q70, CO-Q81, CHK-CO-Q3, CHK-CO-Q4, DRIFT-CO-Q1, 2 Dec 17:26; the rules.md bullet, CO-Q82, "yes", 18:04). **Act:** every seat and the lead: reload (`team.sh` changed). Only a host whose team has seats on another host: a conf from `tools/zulip-bridge.conf.example`, the remote seats in `tools/remote`, then start the bridge.

## [2.25.2] - 2026-11-28

### Fixed

- `docs/kickoff-setup.svg`, sandbox side: the team's Claude token goes in `/agents/users/<user>/credentials/teams/<project>/<session>/env`, the only file `sandbox start` reads since the sandbox project's team credentials (src 38e54343), and is written in step 0, before `sandbox start`, which mounts the team directory only if it exists then; step 2 has nothing left to do for Claude (librarian's H2 and K1; the operator, CO-Q46 to CO-Q48, 28 Nov 17:21 to 17:30; release CO-Q49, "yes", 17:35). **Act:** nothing; a new sandbox team follows the new step 0.

## [2.25.1] - 2026-11-28

### Changed

- `docs/kickoff.md`: steps 0 to 7 drawn in `docs/kickoff-setup.svg` (source `docs/kickoff-setup.reladraw`), each step with your own host and a sandbox session side by side, every line an action or a note, every command in a box of its own; the page says again how a release reaches a sandbox team (the sandbox tooling's pin); step 6 says what to do when `ln` finds the pre-commit tool's hook. `docs/index.md`: `<root>/html` in `<root>`'s layout (CS-Q96 follow-up; the operator, CO-Q34 and CO-Q41 to CO-Q44, 28 Nov 14:38 to 15:02; release CO-Q45, "yes", 16:34). **Act:** nothing; new teams read the new kickoff.

## [2.25.0] - 2026-11-28

### Fixed

- ledger.ts, refresh.ts, beep.ts and open-questions.ts register nothing in a subagent (`PI_SUBAGENT_CHILD=1`): a subagent run from a seat's pane inherits that pane, and wrote the seat's ledger lines, session id and tab state, which misnamed postmaster's refresh at 13:04; `team.sh` clears `PI_SUBAGENT_CHILD` for a seat's own pi (the operator, "CS-Q121: Yes", 28 Nov 13:20; review CO-Q37 to CO-Q39; release CO-Q40, "CO-Q40 yes", 28 Nov 14:38). **Act:** every seat and the lead: reload in the turn that receives this (ledger.ts, refresh.ts, beep.ts and open-questions.ts changed).

## [2.24.0] - 2026-11-28

### Added

- `board.mjs open`, and so `team.sh revive --all`: after opening the board in window 0, or finding it open, it joins the pane with `@role=phone-bot` below the board, 4 rows, full width, unless it is in the board's window already; with no such pane it moves nothing (the operator, 28 Nov 09:45, 09:46; CS-Q117; CO-Q31 to CO-Q33). The bot's start sets the role (src `feat/phone-bot-role`, postmaster). **Act:** the lead: after a tmux restart, start the phone bot (postmaster's start line), then `team.sh revive --all`; the running board picks this up the next time it is opened. Seats: nothing.

## [2.23.0] - 2026-11-28

### Changed

- Rule 15 and `docs/unattended-windows.md`: in an unattended window, the stop at a failing check (the change's own undo, once, then stop and report 🔴) covers a change on anything the window did not create for that seat alone; on an expendable host the seat made for the window, it keeps trying fixes and reruns within the grill's time and spend caps, and destroys the host after (the operator, "we should not stop at first failure", 28 Nov 01:22; CS-Q116, CO-Q29). **Act:** every seat: from its next window; the lead: name each seat's throwaway in the grill's terms.

## [2.22.0] - 2026-11-28

### Changed

- A team in a sandbox session (CS-Q96; task 200's SH-Q81, SH-Q82, SH-Q84; the operator, CO-Q27, 28 Nov 00:55): index.md, `<root>` is the session's workspace, at the same path inside the jail as on the host; kickoff step 4 lays it out there, and step 6 is skipped where `sandbox start` installs the extensions itself, from the host's copy at the release the tooling names; rules.md Team mechanics: a team runs in a sandbox only where the operator can open its pages and hear its signal, or on the operator's answer to the lead's question naming what is missing there, for that session only, recorded like a standing go. **Act:** the lead: ask that question before starting a team in a sandbox; every seat: from its next turn.

## [2.21.0] - 2026-11-28

### Added

- Doc freshness (CS-Q108; the research on branch research/doc-freshness, CO-Q10; review CO-Q18 to CO-Q23): `tools/merge-ready` lists, without changing its exit status, the docs (`*.md` outside `.scratch/`, plus the directories of `MERGE_READY_DOCS`) that still state a name or IPv4 address the branch removed and no other file holds; rule 9: the authorisation then waits on Docs' check and names it; rule 16: Docs keeps docs current without writing them, Architecture sends Docs the facts it changes, Docs reads the docs weekly and sends stale lines to their owners. `tests/merge-ready`: a missing `MERGE_READY_DOCS` directory is named and skipped, no longer a refusal (CO-Q20, the check changed on the operator's answer). **Act:** the lead: run merge-ready for src branches with `MERGE_READY_DOCS=<root>/prod-playbook/docs`, and hold an authorisation on librarian's check when docs are listed; add to `wiki/crontab`, then `cron-pickup`: `0 9 * * 1 /usr/bin/env PATH=/usr/local/bin:/usr/bin:/bin sh <root>/wiki/tools/team.sh send librarian "Lead (cron, weekly): the drift read (rules.md rule 16): ..." >> <root>/wiki/tools/spool/cron.log 2>&1`. librarian: check the docs merge-ready lists; the weekly drift read; stale lines to their owners through the lead. architect: after each merged change to CONSTANTS, an ADR or COMPONENTS.md, send librarian the names, addresses and interfaces it changed.
- Team mechanics: the lead runs `npx skills check -g` once a day, prompted by the wiki's crontab, updates the global skills only on the operator's go, then asks every seat to reload (CS-Q112, CO-Q24, CO-Q25). **Act:** the lead: the daily line in `wiki/crontab` (`30 8 * * * ... team.sh send lead "Cron (daily): check the global skills: npx skills check -g; ..."`), then `cron-pickup`.

## [2.20.1] - 2026-11-28

### Fixed

- `team.sh waiting`: a seat whose extension has not published `@status-open` (not reloaded since 2.20.0, or no STATUS line since) was shown as "no ID"; it now takes the tab's `@open`, else says "open unknown"; "no ID" only when a STATUS line said `open=0` (the lead, 27 Nov 22:59; the operator, CO-Q15, CO-Q16, CO-Q17, 28 Nov 00:07). **Act:** the lead: nothing; every seat that has not reloaded since 2.20.0: reload.

## [2.20.0] - 2026-11-27

The 27 Nov retro's accepted changes (`wiki/sources/2026-11-27-retro.md`; the operator, CS-Q99, 21:22, and CS-Q103, 21:38; review findings CO-Q1 to CO-Q8, CHK-CO-Q1, 22:28 and 22:47).

### Added

- `team.sh doctor`: the kind `refused <ip> <port>`, held only when nc tried the connect and it failed within 5 s; a port nc rejects, a host name or no nc is a failure (RT4-Q1 (c), CO-Q1). **Act:** the lead: add the two production lines to `wiki/tools/expect` (`refused 10.130.1.11 443 | ...`, `refused 10.130.0.2 22 | ...`, the retro's RT4-Q1 (c)), then run `team.sh doctor`.
- `team.sh waiting`: the rows of the lead's "Waiting for you" table, from each seat's last STATUS line (the window option `@status-open`, new, with `@worst`, `@state`, `@ask`); a failed read of tmux exits 1 (RT4-Q5 (b), CO-Q4, CO-Q7). **Act:** the lead: build the table from it (the `/open-questions` template now says so).
- beep.ts: a turn that ends aborted or in error marks the seat `blocked`, red on its tab and on the board, its ask "turn failed: <error>; re-send your message", and plays the signal unless muted, until its next STATUS line; open-questions.ts leaves the mark (RT4-Q3 (a), CO-Q2, CO-Q3). **Act:** every seat and the lead: reload in the turn that receives this (beep.ts, open-questions.ts and the `/open-questions` template changed); the board: `team.sh revive --all` or restart it in window 0.

### Changed

- Rule 3: before advising the operator to start or open anything on the host, name what the agents' jail reaches through it; advice that widens that reach is a 🔴 question put through Security (RT4-Q1 (a)). Rule 4: a question contradicted by a newer one is withdrawn or re-asked in that turn (RT4-Q1 (b)). Rule 16: the operator's words about a builder's component, given in a coordinator's pane, go to the builder as given; the builder asks (RT4-Q4 (a)). **Act:** every seat, from its next turn.
- `tools/merge-ready <worktree> <head> <live-run commit> <code path>...`: it reads the head commit the ready report names, whatever the checkout; rule 9: the ready report names the head, and the lead reads the result before authorising and names both commits (RT4-Q6 (b), CHK-CO-Q1). **Act:** seats: name the head commit in each ready report; the lead: the new form.
- `team.sh send` refuses only a text claiming the operator's go ("the user's go (", "," or ":"), not one mentioning it (RT4-Q8 (a)). **Act:** none.

## [2.19.0] - 2026-11-26

### Added

- `/refresh <seat>…|all|lead --min <percent>` and `team.sh refresh … --min <percent>`: a seat whose context window (the window option `@ctx`, published by open-questions.ts) is below the percent, or unknown, is not refreshed and is listed as skipped, with its percentage when known; a seat at the threshold is refreshed; decimals accepted; without `--min`, as before (the operator, CS-Q90, 26 Nov 23:12; AW-Q187 to AW-Q190, CHK-AW-Q3). **Act:** the lead: reload in the turn that receives this (refresh.ts and its template changed); seats: nothing.

## [2.18.0] - 2026-11-26

### Added

- `tools/cron-pickup <crontab file> [<wrapper>…]`: installs a team's wiki crontab (`<root>/wiki/crontab`, the lead's content) into a marked block of the invoking user's crontab, replacing that block on each run and leaving other lines; with a wrapper (e.g. `jexec -U <user> <jail>`, for the host's cron of a jail sandbox) each command runs as `<wrapper> sh -c '<command>'`, inside the sandbox. It refuses variable lines, bad schedules, unescaped `%`, marker-like lines, a path with a backslash or newline, and wrapper words with spaces (the operator, CS-Q83; AW-Q176, AW-Q178 to AW-Q181). **Act:** the lead: write `<root>/wiki/crontab`, run `cron-pickup` on it, and remove the direct `cron-wiki-lint` line from the crontab so the lint runs once.
- Rule 11: the lead writes each of the operator's decisions as a dated wiki entry in the turn that records or relays it, and a lead's handoff lists every entry still owed (`tools/handoff.md`); `team.sh status` prints a `WIKI` line when the wiki's last commit outside `sources/` is a day old or more, or unreadable (AW-Q182 to AW-Q184). **Act:** the lead, from its next turn.

### Changed

- index.md and kickoff.md: the playbook is a blueprint, one methodology for many projects, each with its own wiki and docs tooling; the project it comes from is the special case where the project is the methodology and its environment (the operator, CS-Q82; AW-Q177, AW-Q185). **Act:** none.

## [2.17.1] - 2026-11-22

### Changed

- The seats' names (the operator, AW-Q173, AW-Q174, 22 Nov 21:52, 21:53): one lowercase, expressive word per seat, used for its tmux window, the registry, `bot-<name>`, `seat:<name>` and `for=<name>` (GLOSSARY.md, "Seat name"). The coordinators are `lead`, `architect`, `coach`, `librarian` and `heimdall` (rule 16); this project's builders are `postmaster` (always on), `ops`, `warden`, `beekeeper`, `forgemaster`, `tinguely` and `engineer` (GLOSSARY.md, "Builder"); kickoff step 12 asks for a name per builder area. **Act:** the lead: rename seats to these names on the operator's word (CS-Q79); every seat: refer to seats by these names once they are in use.

## [2.17.0] - 2026-11-22

### Added

- Rule 16, the team's shape (the operator, 22 Nov 20:47, 20:58, 21:00; AW-Q171, AW-Q172): one seat designs, builds and maintains its component. Coordinators (the Lead, Architecture, Methodology, Docs, Security) each keep one dimension consistent and hold its single source of truth; a change touching a coordinator's dimension goes through that coordinator. Builders each design, build and maintain one area of components, named by the project. Coordinators and the builders the project names are always on; other builders roll off with their check-out and their components' READMEs current, and roll on from a task file naming both; while one is off, the Lead triages incidents on its components. index.md's roles and reason, GLOSSARY.md (Coordinator, Builder, Roll on, roll off) and kickoff.md (step 12, name the seats) follow. **Act:** every seat, from its next turn: send a change touching a coordinator's dimension through that coordinator; the lead: reshape the team on the operator's word (CS-Q79), each rename a retire with check-out and a spawn on the handoff.

## [2.16.1] - 2026-11-21

### Fixed

- `tools/board.mjs`: a seat whose window has `@working` shows as working, with no waiting-for, as its tab shows only ⚡; it showed the previous turn's state (team-board, TB-Q38, TB-Q39). **Act:** none for seats; restart a running board to take it.

## [2.16.0] - 2026-11-21

### Added

- `tools/board.mjs`, iteration 2 (team-board, TB-Q32 to TB-Q37): an action's outcome stays shown, the view scrolls to the selected row, times sort by elapsed time; split escape sequences backlogged (TB-Q35). **Act:** none for seats; restart a running board to take it.

### Changed

- `.scratch/backlog.md`, the shared backlog, is now tracked in git, with every entry (AW-Q168 (a)). **Act:** every seat: append to it as before, and commit the line on your branch with the work it comes from.

## [2.15.0] - 2026-11-21

### Added

- `tools/board.mjs`, the team board (team-board, TB-Q1 to TB-Q31): a read-only, full-screen table of the seats (name, context %, state, open, waiting-for, since creation, since refresh) and one of their Vikunja tasks, redrawn as they change; `board.mjs open` starts it in window 0 of the lead's session unless a window named `board` exists, and `team.sh revive --all` runs that as its last step (TB-Q29). **Act:** none for seats; the operator gets the board back at the next `team.sh revive --all`, or runs `node <root>/agentic_workflow/tools/board.mjs open`.

## [2.14.0] - 2026-11-21

### Added

- Rules (Team mechanics): the STATUS field `for=<PM|lead|seat-name>`, after `state=`: who the seat waits for: `for=PM` with `waiting-for-PM`, `for=lead` with `ready-for-lead`, the first seat waited for with `waiting-for-seat`; left out in the other states (AW-Q156; TB-Q2, TB-Q3). `team.sh spawn`'s prompt carries it (TB-Q19).
- `open-questions.ts` reads `for=` and publishes each seat's STATUS fields and context % to tmux, for team-board's table; `team.sh spawn` writes a spawn line to the ledger (team-board, TB-Q1 to TB-Q5, TB-Q18). A 2.13.0 extension stops reading a STATUS line carrying `for=`. **Act:** every seat: reload in the turn that receives this, with `reload_runtime`; from the next STATUS line after that, add `for=PM`, `for=lead` or `for=<seat>` after `state=` when waiting.

## [2.13.0] - 2026-11-21

### Added

- `tools/extensions/beep.ts`, `/beep-from all|<seat>` and `/mute all|<seat>`, typed in any pane: an audible signal (`beep` three times) at the end of a seat's turn that asks a new ❓ question or newly enters `waiting-for-PM`, unless that seat is muted. Everything starts muted, and is muted again after a tmux server restart; the switch is the global option `@beep-all` and a seat's window option `@beep`. Rules (Team mechanics): agents play no signal themselves (AW-Q157 to AW-Q164). **Act:** every seat: stop playing the signal by hand (the lead's 11:25 relay), and reload in the turn that receives this, with `reload_runtime`. The operator types `/beep-from all` (or `/beep-from <seat>`) to hear it.

## [2.12.2] - 2026-11-20

### Fixed

- Rules (Team mechanics): the STATUS states defined: `ready-for-lead` only when a deliverable waits for the lead's review or merge authorisation; `idle` when nobody owes the seat anything, a report sent included; `done`, `working` and `blocked` (AW-Q149). A seat had shown `ready-for-lead` for 25 minutes after a progress report. **Act:** every seat, from its next STATUS line.
- Rules (Team mechanics): a request to reload (a release that changed an extension or a prompt template, a new token, a changed setting) is taken in the turn that receives it, with the `reload_runtime` tool, which takes effect when that turn ends; no longer "once idle" (AW-Q150). A seat had reloaded 1 h 24 min after a token change. **Act:** every seat, at the next request; the lead words its requests so.

## [2.12.1] - 2026-11-20

### Fixed

- Rules (Team mechanics) and the `/open-questions` template: the lead relays, and lists in its table, only questions the operator can answer now; a question a seat has yet to ask gets no row (AW-Q147). A table had listed "your go for the record, once it asks". **Act:** the lead, from its next summary.

## [2.12.0] - 2026-11-20

### Added

- Rules (rule 4 and Team mechanics): every step a seat waits on the operator for (an answer, a go, a release, a read of a diff, a look at a render, an approval) is an open question with an ID, counted in `open` and printed by `/open-questions`, so `state=waiting-for-PM` comes with `open` above 0; when the lead holds a seat's work on such a step, it tells the seat with `team.sh send`, and the seat asks it in its own pane (AW-Q140). The lead's `/open-questions` table names question IDs only, a seat's wait without one as `no ID: <its ask>` (AW-Q141, AW-Q145). **Act:** every seat, the lead included, from its next turn: ask each present wait on the operator as a question.
- `open-questions.ts` warns in the pane when a turn's last STATUS line says `state=waiting-for-PM` with `open=0` (AW-Q140). **Act:** each seat takes it at its next `/reload` or refresh.

## [2.11.0] - 2026-11-20

### Added

- `open-questions.ts` makes md-html pages mechanical: every full path to an existing Markdown file in a reply gets its page, listed in the pane under "Pages to open in a browser" before the STATUS line (display only; the reply stays as written), and made at the end of the turn by the md-html beside team.sh; a failure is noticed in the pane; outside the team's tmux nothing happens (AW-Q135, AW-A1, AW-A2). A path containing a space gets no page (backlog). **Act:** each seat takes it at its next `/reload` or refresh; the rule to name pages stays.

## [2.10.2] - 2026-11-20

### Fixed

- Rules (Team mechanics): `state=waiting-for-PM` only when the operator can act now; while the lead or another seat must act first (a grill, a consolidation, a merge authorisation, a review), the state is `waiting-for-seat`, even when the operator's step comes after theirs (AW-Q138). Two seats had raised ✋ while waiting on the lead's grill. **Act:** every seat, from its next STATUS line.

## [2.10.1] - 2026-11-19

### Fixed

- `md-html` wrote its page beside the Markdown, which left an untracked `.html` in a repo for every tracked file it was run on. It now writes under `<root>/html/`, mirroring the Markdown's full path, outside every repo; relative links and images point at the Markdown's own folder; it refuses when that folder would be inside a git work tree (AW-Q128, AW-Q130 to AW-Q132). **Act:** every seat names the page path md-html prints; the lead removes `src/infra/vikunja/README.html`, left by 2.10.0.
- The README's tab format shows only ⚡ while a seat works, hiding ✋ and ⏳ until the turn ends; `[n]` stays (AW-Q133). **Act:** the operator updates both tab formats in their tmux config, as `README.md` shows.

## [2.10.0] - 2026-11-19

### Added

- `tools/md-html <file.md>…` writes `<file>.html` beside each Markdown file and prints its path: rendered with marked from pi's install, raw HTML shown as text and only http, https, mailto and relative links kept, so a page runs no script an agent wrote; Mermaid blocks drawn by Mermaid 12.3.0 from jsDelivr. Rules (Team mechanics) and the `/open-questions` template: every Markdown file named to the operator also goes as that HTML page, remade after the Markdown's last change, and the reply names the page (AW-Q120). **Act:** every seat, from its next turn.
- Rules (Team mechanics): a seat reads rules.md only when its session starts, so after each release with an **Act** line for seats the lead sends that line to every running seat, with a `/reload` when an extension changed (AW-Q122). **Act:** the lead, after each release, starting with this one.

### Changed

- Rule 6: each solution is lettered (a), (b), (c)…, so the operator can answer with its letter, and the `➡️` names the recommended letter (the user, 19 Nov 22:37). **Act:** every seat, from its next question.

## [2.9.0] - 2026-11-19

### Added

- A seat's tmux tab shows ⏳ after its name while its last STATUS line says `state=ready-for-lead` or `state=waiting-for-seat`, the seat waiting on the team rather than the operator: `open-questions.ts` sets the window option `@wait`, cleared by the seat's next STATUS line saying another state (AW-Q118). **Act:** the operator adds `#{?@wait, ⏳,}` to both tab formats in their tmux config, as `README.md` shows; each seat takes it at its next `/reload` or refresh.

## [2.8.0] - 2026-11-19

### Added

- Rules (Team mechanics): when relaying that a seat waits on the operator, the lead names the question's ID and the pane it is in (AW-Q114, CS-Q43). **Act:** the lead, from its next relay.
- Rules (Team mechanics) and the `/open-questions` template: nothing follows a path but a space or the end of its line, no full stop, comma, colon or bracket, which a double-click would select with it (AW-Q116). **Act:** every seat, from its next turn.

## [2.7.0] - 2026-11-19

### Added

- Rules (Team mechanics): `state=waiting-for-PM` whenever a seat's next step waits on the operator (an answer, a go, a release or a step only they can run), with or without an open question; the `ask=` says what it waits for (AW-Q112). With 2.6.0, its tab then shows ✋. **Act:** every seat follows it from its next turn.
- `team.sh status` opens with `NO DELIVERER for <target>: <n> message(s) queued …` for each queue whose deliverer is not running, with the command that starts one.

### Fixed

- `team.sh send`, `report` and `go` piped into a reader that stops early (`… | head -1`) started no deliverer when the target was busy: the second line of output killed team.sh first, and the message stayed queued until the next send to that seat. The deliverer now starts before anything is printed, and output that nobody reads no longer stops `refresh` or `revive --all` part-way (CS-Q40). **Act:** none: team.sh runs from the team's checkout, which moves to 2.7.0.

## [2.6.0] - 2026-11-19

### Added

- A seat's tmux tab shows ✋ after its name while its last STATUS line says `state=waiting-for-PM`, with or without an open question: `open-questions.ts` sets the window option `@todo`, cleared by the seat's next STATUS line saying another state or once the operator types in its pane (AW-Q99). **Act:** the operator adds `#{?@todo, ✋,}` to both tab formats in their tmux config, as `README.md` shows; each seat takes it at its next `/reload` or refresh.

## [2.5.0] - 2026-11-18

### Added

- Unattended windows: a readiness round opens the grill (`docs/unattended-windows.md`, "Opening: the grill"; rule 15). The lead names the taking-part seats and their targets; each seat writes what it needs to reach them unattended (credentials, operator-only steps, questions, shared files, relaxations, its fallback queue); the architecture seat, or the lead, reviews the lists across seats; one consolidated list for the operator opens the grill. At the start, an unmet need is not granted and that seat drops to its fallback queue.
- Unattended windows: temporary credentials. The grill may let seats make WireGuard peers, ssh keys or tokens for the window, narrowly scoped; each is a ledger line with its undo; the seat retires its own once its work is done; an end-of-window sweep retires the rest before the morning report, and one it cannot retire is the report's first incident; at close, the lead asks the operator for long-term credentials made outside the agents' environment.

### Changed

- Rule 15's floor forbids revoking or deleting a credential the window did not create (before: any credential). **Act:** the lead runs the end-of-window sweep before the morning report.

## [2.4.0] - 2026-11-18

### Added

- `team.sh retire <seat>` refuses until the seat's check-out exists at `wiki/sources/checkouts/<yyyy-mm-dd>-<seat>.md` (2.3.0's rule), naming an unreadable or empty one as such; `retire <seat> --no-checkout "<reason>"` retires a seat that crashed or never started, and logs the reason. **Act:** the lead has each seat write its check-out before retiring it, as rules.md already says.
- Rules (Team mechanics): a path is given in full, from `/`, and reachable from outside the sandbox (never `/tmp`), so one click selects it; the `/open-questions` template says the same. A Mermaid diagram meant for the operator also goes in an HTML page made from `tools/mermaid.html` (Mermaid 12.3.0 from jsDelivr).
- `docs/kickoff.md` installs the `show-me` skill (humanlayer/skills), typed as `/skill:show-me`.

### Fixed

- A refresh's report and the new session's task file show `unnamed` for an old session that has no name (one spawned before 2.3.0), not a blank.

## [2.3.0] - 2026-11-18

### Added

- A check-out before a seat retires (rules.md, Team mechanics): the seat writes `<root>/wiki/sources/checkouts/<yyyy-mm-dd>-<seat>.md` following `tools/checkout.md` (Brief, Delivered with commits, Challenges, Key events, Learnings, Follow-ups for a successor) and commits it in the wiki; then the lead retires it. A seat going on in a new session is refreshed with a handoff instead.

- `/refresh <seat>…|all|lead`, typed in the lead's pane, and `team.sh refresh`: hand a seat, or the lead, to a new pi session in the same pane through a handoff (`tools/handoff.md`), deferred while the seat is busy, typing or has a message queued, refused when the seat answers it is unadvisable; the lead's pane is free at once and gets one report per seat.
- The session ledger, `tools/ledger`: `ledger.ts` logs every pi session's start and stop with its seat, session id and session name; `team.sh refresh` logs its steps. Add `tools/ledger` to the wiki's `.gitignore` beside `tools/agents`.
- `team.sh spawn` names each session `<seat> <YYYY-MM-DD hh:mm>`.

## [2.2.1] - 2026-11-18

### Fixed

- `/draft` and the four unattended-window commands are listed in pi's autocomplete: one prompt template each in `tools/prompts/`. Their extensions still handle the typed line first; a template's own text only asks for `/reload` when its extension is not loaded. After installing, `/reload` the panes `install.mjs` lists.

### Changed

- `docs/commands.md` lists the commands, extensions and prompt templates, with where each command is typed and the file that provides it; the README lists the commands one per row and links to it.

## [2.2.0] - 2026-11-18

### Added

- Rule 15, unattended windows, and `docs/unattended-windows.md`, the lead's procedure: only the operator opens, starts, aborts or ends a window, with four commands typed in the lead's pane. The window's grill sets its terms (end, where, production changes, spend, outward steps, merges on assumptions, the queue, recovery, relaxations); what it grants is the operator's go for that window only. Whatever is granted, agents never cross the rule's fixed floor, write each change's undo before making it, report each change for the window's ledger, proceed on their own recommendation recorded as an assumption, and hold rather than improvise when a check fails.
- `tools/extensions/unattended.ts`, installed by `install.mjs` for the main session: `/unattended-window <intent>`, `/abort-unattended-window`, `/start-unattended-window` and `/end-unattended-window`, each acting only in the lead's pane and in that order (state: the pane's tmux option `@unattended`), refused elsewhere with the line put back. After installing, `/reload` the panes `install.mjs` lists. Its tests: `node tests/unattended/run.mjs`.

## [2.1.1] - 2026-11-18

### Fixed

- `install.mjs` lists, among the panes needing `/reload`, a pane whose shell runs pi, as the lead's does; before, it listed only panes whose own process is pi.

## [2.1.0] - 2026-11-18

### Added

- `/draft <description>` (`tools/extensions/draft.ts`, installed by `install.mjs` for the main session). Typed in the lead's pane (tmux pane option `@role=lead`), it becomes, stamped with the time: "Task an agent with <description>.", the request to settle the task's perimeter with the operator using `grill-with-docs` and to propose how to follow (`implement`, `to-spec` + `to-tickets`, a new task on the board, or something else altogether), and to choose the seat, its working directory, branch and worktree. Typed in another pane, it is relayed to the lead with `team.sh report` and that seat carries on; a failed relay puts the line back in the input box. After installing, `/reload` the panes `install.mjs` lists.
- `team.sh` publishes its own path as the tmux option `@team-sh`; `team.sh report` with `TEAM_QIDS_SKIP=1` relays the text without registering its `❓` IDs.

## [2.0.0] - 2026-11-17

### Changed

- **Act:** `team.sh go` takes where and when the user gave the go: `team.sh go <name> "<words>" "<pane> <time>" "<instruction>"`, e.g. `"prod-net pane 22:57"`, the stamp on the user's message. It sends `Lead: the user's go ('<words>', <pane> <time>), relayed <now>: <instruction>`, and refuses a source without a time. The old three-argument form exits with its usage.
- **Act:** after installing (`node tools/extensions/install.mjs`), `/reload` each pane it lists, or tell its seat to call the `reload_runtime` tool.
- Rule 2 and the overview: live runs are for tiers with a live check (all but `research`, `write-up` and `retro`); the overview points to the tier table.
- Rule 6, `docs/index.md`, the `/open-questions` template and `review-loop`: every impact, rating, comparison and recommendation leads with the absolute value against the threshold that matters, and gives the relative change only after.

### Added

- Ceremony tiers `research` (findings as a Markdown file and its HTML version, citing primary sources; your read as the review), `write-up` (a draft: an email, an invite, a brief, a rationale; one pass on a different model, then your read; sending waits for your go), `retro` (rule 12's shape) and `vg` (slide decks, diagrams, images, mockups; the render, PDF or PPTX shown to you; your feedback before commit). `none` stays for other no-code work. `team.sh spawn` accepts them. A project whose ticket checker or board lists the tiers (src's `lib/check_ticket`, Vikunja's `tier:` labels) should add them.
- guards.ts stamps each message typed in a pane, other than a `/command`, with its local time, `[17 Nov 12:59] `.
- sibling-guard also refuses a `bash` call beside another `bash` call when either runs a git step that changes state or `merge-ready`.
- open-questions.ts registers each new `❓ <ID>` of a turn to the seat in the question-ID registry (`team.sh` puts its path in the tmux option `@team-qids`), and warns in the pane of an ID another seat holds, or of IDs it cannot register. It gives each seat a `reload_runtime` tool, to use on the lead's or the operator's word.
- `install.mjs` ends by listing the tmux panes running pi that need `/reload`.
- `team.sh status` prints a `CRON` line when the last run in `tools/spool/cron.log` exited non-zero; the selftest also expects delivery after the sender is killed.
- `tools/wiki-pre-commit` refuses an added line whose leading `<d> <Mon> hh:mm` is later than the commit's clock.
- `merge-ready` warns of each ticket the branch changed whose `**Status:**` is not `done`.
- Rule 4: a question settled by an answer given elsewhere is withdrawn in its own pane, naming that answer; a ticket's number is claimed by committing its file before it is announced.
- Rule 5: the time quoted is the stamp on the operator's message, or the time a seat's report quotes, never an estimate; a claim about state, by anyone, names the read it rests on, made after the last step that could change it (moved from rule 10, which bound only the lead); an answer about now is recorded as a choice for now, and a standing rule changes only on the operator's words naming it.
- Rule 9: the seat merges the integration branch into its branch before each review pass too; a change to a shared file merges into the integration branch on its own, from its owner's branch, first.
- Rule 10: a go is relayed as given; a condition the lead would add goes to the operator as a question.

## [1.10.0] - 2026-11-17

### Added

- A `docs` ceremony tier (rule 1, and the tier table in `docs/index.md`): a change to documentation only, with no code, script or check. It has an `**If it fails:**` line, the project's docs build as its live check, and the operator's read of the diff or render as its review. `team.sh spawn` accepts `Ceremony: docs`. A project whose ticket checker lists the tiers (such as src's `lib/check_ticket`) should add `docs` there.

## [1.9.0] - 2026-11-17

### Added

- `team.sh doctor` has an `http <url> <status> | <fix>` kind: the URL must answer with that status within 5 s, and no answer is a FAIL.
- `team.sh status` ends a QUEUED line with `(no deliverer: ...)` when no deliverer is running for that queue.
- `/open-questions` lists each assumption recorded for the operator to confirm ("assumption: <ID>, confirm") as an open question, with the assumed answer as the ➡️. The input box prefill also takes `-A<n>` IDs, e.g. `VW-A3`.

### Fixed

- `team.sh` starts its deliverer from the tmux server, outside the caller's process tree. A `team.sh` call run under `timeout(1)` (a process reaper on FreeBSD), or by a harness that kills its process group, no longer kills the deliverer and strands queued messages. Without a reachable tmux server, the message stays queued and `send` says so.

## [1.8.0] - 2026-11-17

### Added

- A seat's tab shows its open-question count after the name, e.g. `3:prod-net [5]`. The extension sets the tmux option `@open` from the STATUS line's `open=`, and clears it at `open=0` or when the operator types in the pane. Update the two tab-format lines in your tmux config from the README's "Guards" section, then `/reload` the seats.

## [1.7.1] - 2026-11-16

### Changed

- A `worst=high` tab is dark red (colour 88) with light grey text (colour 254), like the active tab's text. Orange and yellow are unchanged. Seats pick it up at `/reload`.

## [1.7.0] - 2026-11-16

### Changed

- The STATUS line every agent ends its turn with gains `open=<n>` and, whenever `n` is above 0, `worst=<high|medium|low>`: the agent's questions to the operator still unanswered, and the highest criticality among them (`docs/rules.md`, Team mechanics; `team.sh`'s help and spawn prompt). Running seats should start adding the fields. A line without them still works and leaves the tab's colour as it is.
- A seat's tmux tab takes its colour from that line: green at `open=0`; red, orange or yellow by `worst=`. Only a whole STATUS line, with its fields in order from the line's start, counts. Typing in the pane still turns the tab green until the next STATUS line. This replaces colouring from the criticality markers in a reply.

## [1.6.0] - 2026-11-16

### Added

- `/open-questions` in the lead's pane begins with a `Pane | Waiting for you` table: the lead's own row first, then one row per seat waiting for the operator. The lead may run `team.sh status` for it.
- One layout for every question, in the template and in rule 6: a `---` line before each, a bold `Issue:` title line instead of a Markdown heading, and blank lines around the ❓ line.
- `team.sh status` flags a seat whose input box holds text (`[input box holds text]`) or cannot be read (`[input box unreadable]`), and says so at the end of the seat's queued messages.
- A seat's tmux tab is coloured by what waits on the operator: red, orange or yellow after the most critical question in a reply that asks any; green once the seat says nothing is open, or once the operator types in its pane (not a `Lead:` message, not a `/command`). A tab keeps its colour until the seat's next activity.
- While a seat works, its window carries the tmux option `@working`. The tab format in the README shows it as ⚡ after the tab's name.

Seats pick up the extension at their next start or `/reload`. Rerun `install.mjs` after taking this release, and add the README's two tab-format lines to your tmux config for ⚡.

## [1.5.0] - 2026-11-16

### Added

- Rule 6: above each question, one plain-text line gives its criticality and what it blocks, starting with 🔴 high, 🟠 medium or 🟡 low. Several questions are ordered most critical first, then by what each blocks soonest, then with related ones together, as `/open-questions` prints them.
- `/o`, a shortcut for `/open-questions`, input box prefill included. It is not listed in command completion.

### Changed

- `/open-questions` with nothing open prints `Open questions for the operator: NONE`, and the pane shows the whole line green. A line that is exactly `No questions of mine are open.` shows green too.

## [1.4.0] - 2026-11-16

### Added

- `/open-questions`, a pi prompt template (`tools/prompts/open-questions.md`). Typed in a seat's pane, it makes the seat print there every question it has put to the operator that is still unanswered, in full in rule 6's form, or `none`. It orders them by criticality, then by what each blocks soonest, then keeps related ones together. Each question has a criticality line starting with 🔴 high, 🟠 medium or 🟡 low.
- `tools/extensions/open-questions.ts`, its pane side. It colours each criticality line to match its marker, display only. After a turn started by `/open-questions`, it fills the empty input box with one row per question, `<marker> <criticality> · <ID>: Yes`, to edit and send. `team.sh` messages wait while the box holds those rows.
- `install.mjs` installs both: the template into `~/.pi/agent/prompts/` and the extension beside `guards.ts`. Rerun it after taking this release, then `/reload` running sessions.

## [1.3.1] - 2026-11-15

### Changed

- Rule 6's issue form: "Solutions, each with its effort" becomes "Solutions, effort and tradeoffs": each solution names its effort and its tradeoffs.

## [1.3.0] - 2026-11-15

### Added

- Rule 6: every issue or finding put to the operator states, in plain words: Done, Expected, Instead, Impact, Root cause (hypothesised), and Solutions, each with its effort; then the ❓ question and the ➡️ answer.
- `.githooks/pre-commit`: a commit touching `tools/extensions/` or `tests/guards/` runs both guard tests and is refused if either fails.
- `tests/merge-ready`: tests `tools/merge-ready` with real commits in a scratch repository.

### Fixed

- `tools/merge-ready` counts only the branch's own changes since the live run. It compares HEAD with integration merged into the live-run commit, so what merging integration in brought no longer refuses the merge, and a conflict counts only when it is under the given code paths.

### Changed

- Every script starts with `#!/usr/bin/env sh` (`team.sh`, `src-pre-commit`, `wiki-pre-commit`, `merge-ready`, `.githooks/pre-commit`, `tests/merge-ready`).

## [1.2.0] - 2026-11-15

### Added

- `team.sh doctor`: checks the host dependencies listed in `tools/expect`, one per line (`sysctl`, `nonempty`, `sshcontrolpath`, and `jail <name>` for the fix block), and prints one block of fixes for the host. A failed read is a failure.
- `team.sh status` lists every queued message as `QUEUED <target> <age>m: <text>`. `send`, `go` and `report` say when the target pane is busy; pi then holds a typed message as steering until the agent's current step ends.
- `team.sh report` registers each `❓ <ID>` it carries in `tools/qids`, and refuses a report that reuses an ID registered to another seat, naming the owner.
- `tools/merge-ready <worktree> <live-run commit> <code paths>`: refuses when integration is not in HEAD, or when the code paths changed since the live run.
- `tools/wiki-pre-commit`, the wiki's commit guard against a file emptied by accident. Link it as `docs/kickoff.md` step 4 says.
- `tools/extensions/guards.ts`, one pi extension with two `tool_call` guards: sibling-guard refuses a `bash` call issued in the same message as a `write` or `edit`, and heredoc-guard refuses a heredoc whose delimiter is not a plain name or appears more than once. `tools/extensions/install.mjs` installs it and replaces a separately installed `heredoc-guard.ts`. Its tests are `tests/guards/`. To install it, follow the README's "Guards" section and `docs/kickoff.md`'s new step. (Added to this section after the release: the guards were merged into integration by another seat and shipped in 1.2.0 without an entry.)
- Rule 9: the lead runs `merge-ready` and names the live run's commit in the authorisation. Team mechanics: check `team.sh status` for `QUEUED` before saying a seat missed a message, and run `team.sh doctor` after a host reboot.

### Changed

- `TEAM_WAIT` defaults to 14400 s (4 h), up from 1800 s, before an undelivered message moves to `failed/`.
- The empty-file checker moves from `.githooks/check_empty_files` to `tools/check_empty_files`, shared by this repo's hook and the wiki's.

## [1.1.0] - 2026-11-15

### Added

- Rule 9: just before merging, a seat merges the integration branch into its branch and resolves conflicts there, flagging a diverged shared file to the lead; its ready report names the commit of its last live run, and code changed since then runs live again. The flow's step 7 in `docs/index.md` says the same.
- Rule 10: a claim the lead passes on about state names the whole read it rests on; any other read is passed on as unverified, and a brief carries such facts as checks to run.

## [1.0.0] - 2026-11-15

The `matias-pizarro/skills` repo becomes `matias-pizarro/agentic_workflow`, and takes in the playbook, which until now was its own repo, with its history.

### Added

- The playbook: `docs/index.md` (what the process is and why each rule exists), `docs/kickoff.md` (the first hour), `docs/rules.md` (the rules, for agents).
- `tools/team.sh`, the team script, and `tools/src-pre-commit`, the lead's commit guard.
- `.githooks/pre-commit`, for clones of this repo: refuses a commit that empties a file by accident; turn it on with `git config core.hooksPath .githooks`.
- `README.md`: the layout, how a project uses the repo, what each version number means, and how to cut a release.

### Changed

- The repo's name: install skills with `npx skills@latest add matias-pizarro/agentic_workflow ...`. GitHub redirects the old name; reinstall a skill from the new name to update its lock file entry.
- The playbook's paths. A project that cloned the playbook as `<root>/playbook` must:
  - clone this repo at `v1.0.0` as `<root>/agentic_workflow` (`docs/kickoff.md` step 4);
  - point the rules line in its `AGENTS.md`, and every task file, at `<root>/agentic_workflow/docs/rules.md` (was `<root>/playbook/RULES.md`);
  - repoint the team script and the commit guard, wherever they are linked or copied from, to `<root>/agentic_workflow/tools/` (was `<root>/playbook/tools/`), and run `team.sh selftest` through the new path.

### Fixed

- `skills/review-loop/SKILL.md`, emptied by a commit on main (8639493), is restored.

[1.10.0]: https://github.com/matias-pizarro/agentic_workflow/releases/tag/v1.10.0
[1.9.0]: https://github.com/matias-pizarro/agentic_workflow/releases/tag/v1.9.0
[1.8.0]: https://github.com/matias-pizarro/agentic_workflow/releases/tag/v1.8.0
[1.7.1]: https://github.com/matias-pizarro/agentic_workflow/releases/tag/v1.7.1
[1.7.0]: https://github.com/matias-pizarro/agentic_workflow/releases/tag/v1.7.0
[1.6.0]: https://github.com/matias-pizarro/agentic_workflow/releases/tag/v1.6.0
[1.5.0]: https://github.com/matias-pizarro/agentic_workflow/releases/tag/v1.5.0
[1.4.0]: https://github.com/matias-pizarro/agentic_workflow/releases/tag/v1.4.0
[1.3.1]: https://github.com/matias-pizarro/agentic_workflow/releases/tag/v1.3.1
[1.3.0]: https://github.com/matias-pizarro/agentic_workflow/releases/tag/v1.3.0
[1.2.0]: https://github.com/matias-pizarro/agentic_workflow/releases/tag/v1.2.0
[1.1.0]: https://github.com/matias-pizarro/agentic_workflow/releases/tag/v1.1.0
[1.0.0]: https://github.com/matias-pizarro/agentic_workflow/releases/tag/v1.0.0
