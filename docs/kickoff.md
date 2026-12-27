# Kickoff: the first hour

This page is a checklist. `<root>` is defined at the top of [index.md](index.md), and the why behind each step is there too.

A team runs on your own host or in a sandbox session, and each setup step shows both, side by side. A mark on each step says who does it:

- **⌨️ You type:** commands you run, or text you write, yourself.
- **💬 You answer:** you read what the lead shows and reply.
- **⚙️ Automated:** a script or an agent does it; you only watch, or check the result.

The sandbox column uses the sandbox project's tooling (`sandbox`, in its `docs/install-sandbox.md`), with a sandbox host already set up. Another project's sandbox tooling may differ.

## Before the lead starts

Steps 0 to 7 are drawn in [kickoff-setup.svg](kickoff-setup.svg), each step with your own host on the left and a sandbox session on the right, and every command in a box of its own.

- **To copy a command,** open the SVG itself in a browser: its text can be selected there, though not in the picture below.
- **Its source** is [kickoff-setup.reladraw](kickoff-setup.reladraw); render it again with `reladraw render docs/kickoff-setup.reladraw` after a change.

![Kickoff steps 0 to 7, on your own host and in a sandbox session](kickoff-setup.svg)

**The layout (step 4).** Every project gets the same layout and tools, filled with its own content. It has its own wiki and its own docs tooling, never shared with another project.

- **Three repositories:** `<project>`, `wiki` and `agentic_workflow` are three separate git repositories.
- **`<project>/`** is the project's repo, in a folder named for the project, such as `<root>/freebsd-sandbox`. A seat calls the project by that name, such as "the freebsd-sandbox project".
- **`worktrees/`** holds linked worktrees of the project's repo, one per branch. Seats make them with `git worktree add`.
- **A session laid out before 2.54.0** has its project repo at `<root>/src`. It keeps working there until it is moved, as "Moving a project's folder from `<root>/src`" below says.

```
<root>/
  <project>/         the project repo, its folder named for the project
  wiki/              the lead's memory: private, never inside the project repo
  agentic_workflow/  a clone of this repo, at a release tag
  worktrees/         linked worktrees of the project repo
  html/              the pages named to the operator (rules.md, Team mechanics), outside every repo
```

The team script runs from `<root>/agentic_workflow/tools/team.sh`. It keeps its queue and agent list beside it, git-ignored.

In a sandbox session, `<root>/agentic_workflow` and the start's install come at the sandbox tooling's release (`lib/agentic_workflow.sh` in the sandbox project). That release moves when Methodology names a release for it and the host's setup reruns.

**The skills (step 3):**

- **`show-me`** explains the current topic with diagrams, code-shape sketches and focused HTML pages; it runs only when you type `/skill:show-me`. Where it would `open` an HTML file, the agent names its full path instead (rules.md, Team mechanics).
- **`grilling`** stays installed: `grill-with-docs` and `review-loop` load it.
- **`pr`** shapes each seat's ready report (rules.md rule 9).
- **User-invoked skills** (`grill-with-docs`, `to-spec`, `to-tickets`, `implement`, `implement-spec`, `retro`, `review-loop`) reach a seat through its brief, which names each by path (rules.md rule 0).
- **`review-loop`** before v1.0.0 lacks the impact ratings, backlog, drift question and delete option.

**The agent docs (step 5),** each short:

- **`AGENTS.md`** holds this line, with `<root>` written out as the real path: `Process rules: <root>/agentic_workflow/docs/rules.md, beside this repo's main checkout. Read them before any work item, review or question.`
- **`docs/agents/issue-tracker.md`** says where the project keeps its work items, and how, each shaped as [rules.md](rules.md) rule 1 says. That is a tracker's board (Vikunja, for example), or files such as `.scratch/<feature>/issues/NN-<slug>.md`.
- **`.scratch/backlog.md`** starts as an empty backlog.
- **`CODING_STANDARDS.md`** holds the judgement rules a reviewer enforces. Anything mechanical goes in a hook instead.
- **Two ADRs:** one for the threat model, in which every agent is assumed compromised, and one for simplicity: no option, layer or generality without a concrete second case.

**The guards (step 6):**

- **The lead's commit guard** refuses any commit made with `TEAM_ROLE=lead`, then runs the hooks the `pre-commit` tool installed, kept as `pre-commit.generated`.
- **The agents' guards:**
    - a Pi extension refusing tool calls known to go wrong (the README's "Guards" lists them);
    - `/open-questions`, which makes a seat reprint in its pane every question of yours it still awaits.

## Start the lead

The same on a host and in a sandbox session, in a tmux window in `<root>/wiki`.

8. ⌨️ Start it:
   ```sh
   cd <root>/wiki && TEAM_ROLE=lead pi
   ```
   then, in that pane's shell, or after `!` in Pi:
   ```sh
   tmux set -p @role lead
   ```

9. ⌨️ Type, with `<root>` and `<project>` written out:
   ```
   /skill:ea
   Goal: <one paragraph, in your words>.
   Follow <root>/agentic_workflow/docs/rules.md. The wiki is <root>/wiki; the project is <root>/<project>; the team script is <root>/agentic_workflow/tools/team.sh. Every brief names the rules by that absolute path.
   Start the wiki (index.md, goal.md), then ask me the sizing question for the first piece of work.
   ```

## The first exchange

The same on a host and in a sandbox session, but for what rules.md's Team mechanics says of pages and the signal in a sandbox.

10. ⚙️ **Check the wiki start.** The lead writes it, and you read it. `goal.md` holds your goal with a date, and `index.md` lists it.

11. 💬 **Answer the first sizing question.** It quotes your words, says what each tier would build and recommends the lowest. An option labelled `widens:` adds something you did not ask for. Pick consciously.

12. 💬 **Name the seats.** Tell the lead:

    - the project's builder areas;
    - a name for each, one lowercase, expressive word (GLOSSARY.md, "Seat name");
    - which of them stay always on (rules.md rule 16).

    ⚙️ The lead spawns the coordinators first, `architect`, `coach`, `librarian` and `heimdall`, with the always-on builders. The other builders roll on when their area gets work.

13. ⚙️ **Watch the first seat spawn.** Its brief's first line is `Ceremony: <tier> (the operator, "<your words>", <date> hh:mm)`. This shows its `STATUS` line:
    ```sh
    <root>/agentic_workflow/tools/team.sh status
    ```

14. 💬 **Answer in the format.** `yes`, `no`, your own words, `ok` (trust without full understanding) or `why?`, by ID. A go typed in a seat's pane counts.

## Signs it is working

- The first work item ran live on the expendable host before any review.
- Every summary opens with its running-cost line.
- Questions arrive one ID each, with a `➡️` you can accept with `yes`.

## Signs to stop and ask `why?`

- A recommendation bigger than what you asked for, with no `widens:` label.
- A request of yours to make something reusable turned into a framework, with no question about who else uses it.
- Round after round of findings in code the previous round wrote, with no `❓ DRIFT` question.
- A test or check standing in for a live run, with no question asking your approval.

## Moving a project's folder from `<root>/src`

A session laid out before 2.54.0 moves its project repo to `<root>/<project>` at a session restart, with the lead and every seat stopped. Until then it keeps working at `<root>/src`: `tools/src-pre-commit`, the guard's old name, still links to the guard.

The lead's commit guard needs nothing: its hook keeps working after the move, whether linked by `src-pre-commit`, which links to `project-pre-commit`, or copied.

1. ⌨️ Move the folder:
   ```sh
   mv <root>/src <root>/<project>
   ```
2. ⌨️ Reconnect the worktrees, which still point at `<root>/src`. The list shows each worktree, none of them `prunable`:
   ```sh
   git -C <root>/<project> worktree repair
   ```
   ```sh
   git -C <root>/<project> worktree list
   ```
3. ⌨️ List the files where a tool wrote the old path, then change `<root>/src` to `<root>/<project>` in each:
   ```sh
   grep -rlF <root>/src <root>/<project>/.git/hooks <agents file>
   ```
    - **The hooks** the `pre-commit` tool wrote name its Python by full path.
    - **`<agents file>`** names the folder each seat starts in at `team.sh revive` and `refresh`. It is the file `TEAM_AGENTS` names, when not empty; else `agents` beside the `team.sh` the session runs, such as `<root>/wiki/tools/agents` when the lead runs `<root>/wiki/tools/team.sh`.
4. ⌨️ Make a Python virtual environment in the folder (`.venv`) again, since it names its old path: remove it, then run its tool, such as `uv sync`.
5. ⌨️ Start the lead as step 8 says. Then tell it, with `<root>` and `<project>` written out:
   ```
   The project's repo moved from <root>/src to <root>/<project>. Resume with the existing wiki, <root>/wiki, and use the new path from now on.
   ```
