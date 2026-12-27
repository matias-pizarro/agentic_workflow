# Playbook: running a project with a team of Pi agents

This is how to run software work with a team of [Pi](https://github.com/earendil-works/pi) agents, one lead and several seats with their subagents, with you deciding everything that matters. It keeps what worked on a multi-day project and guards against what went wrong there. Reading it takes about 20 minutes.

This playbook is a blueprint: one methodology for many projects.

- **Every project gets the same tools:** a wiki, docs tooling, the team script and the pi extensions. Each project fills them with its own content.
- **A special case:** in the project this playbook comes from, the project *is* the methodology and the environment it needs. Its seats build the tools the playbook ships (the operator, CS-Q82, 22 Nov 2026 22:14).

**`<root>`** in all paths here is the directory holding the project's three repositories side by side, plus two directories:

- `<root>/<project>`: the project, in a folder named for it, such as `<root>/freebsd-sandbox`;
- `<root>/wiki`: the lead's memory;
- `<root>/agentic_workflow`: a clone of this repo, at a release tag;
- `<root>/worktrees`: the project's branch worktrees;
- `<root>/html`: the pages named to the operator.

**In a sandbox session,** `<root>` is the session's workspace (SH-Q82).

- It is mounted inside the jail at the same path as on the host, and it is the tmux session's working directory.
- In the sandbox project, it is `/agents/projects/<project>/sessions/<user>/<session>/work`.
- The jail user's home is apart from it.

The repo holds:

- **`docs/index.md`** (this page): what the process is, who does what, and why each rule exists.
- **[kickoff.md](kickoff.md)**: a checklist for your first hour.
- **[rules.md](rules.md)**: the rules, worded for agents. Point every agent at it.
- **[unattended-windows.md](unattended-windows.md)**: how the lead runs work while you are away (rule 15).
- **[commands.md](commands.md)**: the commands you type in a pane, and the extensions and prompt templates behind them.
- **[writing.md](writing.md)**: the layout guideline every agent sees in its system prompt (rule 17).
- **[delegation.md](delegation.md)**: the delegation paragraph every agent sees in its system prompt beside it (task 428).
- **`tools/`**, the scripts:
    - **`team.sh`**: the team script;
    - **`project-pre-commit`**: the lead's commit guard;
    - **`wiki-pre-commit`**: the wiki's, refusing a file emptied by accident;
    - **`merge-ready`**: the check before a branch merges (rule 9);
    - **`cron-pickup`**: installs the wiki's `crontab` into a marked block of a crontab, each command wrapped to run inside a sandbox when the host's cron runs it.
- **`skills/`**: the skills this process adds to the ones it installs from elsewhere, such as `review-loop`.
- **`CHANGELOG.md`**: what each release changed, and what a project must do to take it.

## What the process is

You give a goal. A long-running Pi session, the **lead**, holds it and turns it into work.

Each piece of work goes to an agent of its own, a **seat**. The seat:

- writes the code;
- runs it for real on a machine you can afford to lose;
- gets an independent review;
- brings every question back to you through the lead.

The lead keeps a dated record of every decision in a **wiki**, a git repository of markdown pages. That record lets a restarted lead, or the next project, pick up where things stood.

It produces good work when three things hold:

1. **You size the work before it starts.** Each work item gets a ceremony tier (the table below). The tier is your call, made on the lead's question.
2. **Reality checks the work before reviewers do.** Every work item with something to run first runs for real on an expendable host. The review comes after.
3. **Everything stays visible.** Every review finding, every running cost and every sign of drift reaches you. Nothing is hidden to save you time.

It goes wrong in one recognisable way: work grows past what you asked for, one reasonable-sounding "yes" at a time.

On the project this playbook comes from, "a script to install Pi" became two tickets and 22 review rounds. The first ticket alone had 1,700 lines. What was wanted was 15 commands typed by hand.

The scope grew through the lead's recommendations, which the operator accepted 53 times out of 53. Most of the rules below exist to stop that.

## The roles

| Role | Who | Owns | Never |
|---|---|---|---|
| **Operator** | you | the goal and every decision (below the table) | is asked for a fact an agent could look up |
| **Lead** | one Pi session running the `ea` skill, its working directory in the wiki | the wiki and briefs; asking you questions, relaying answers, recording decisions | edits project files or commits in the project repo; grows scope |
| **Seat** | one Pi session per workflow, in its own tmux window, started by the lead: a coordinator or a builder (below the table) | every edit and commit for its task, its review loop, its report | decides for you; claims a choice of its own was yours |
| **Subagent** | a background agent a seat starts (with `pi-subagents`) for any task it expects to take over 30 s, e.g. one implementer per work item in its own git worktree | one task from its seat's brief: a build, an investigation, a fix, a merge of the integration branch | outlives its task; asks you a question itself, instead of through its seat |
| **Reviewer** | a different model from the writer's (e.g. GPT reviewing Claude's code), started by the `review-loop` or `code-review` skill | a findings report | edits files |

**The operator decides:**

- the goal;
- every tier;
- every scope and spend decision;
- every review finding's answer;
- anything outward-facing: a push, a publication, money. A seat's draft PR is the one exception (rule 13).

Seats are of two kinds (rule 16):

- **A coordinator** keeps one dimension of the team consistent: Architecture, Methodology, Docs or Security. The Lead is the fifth.
- **A builder** designs, builds and maintains one area of components.

The reasons behind two of the roles:

- **Why a lead who edits nothing:** when the lead fixes things by hand, nobody reviews them and its context fills with detail it needs for deciding. A commit guard enforces it (see [kickoff.md](kickoff.md)).
- **Why a separate reviewer model:** a second model has different blind spots, and reading a diff with no exploration to do is cheap.

## How work flows

1. **Goal.** You state it, and the lead records it, dated, in the wiki's `goal.md`.
2. **Sizing.** For each piece of work the lead asks `❓ CS-Q1 – Size <work> as <tier>?`, quoting your words and saying what each tier would build. It recommends the lowest tier your words allow. You answer.
3. **Brief.** The lead writes a short brief, a file whose first line records your choice, `Ceremony: script (the operator, "yes", 14 Nov 09:57)`. The team script refuses a brief without that line. The lead then starts a seat on it.
4. **Plan, if the work is big.** The seat runs `grill-with-docs` with you to settle the design, then `to-spec` and `to-tickets`, which write a spec and one work item per slice in the project's tracker (`docs/agents/issue-tracker.md`), each with the work items blocking it. Small work skips this.
5. **Build and run.** The seat builds the work, with `implement` for one work item, or with `implement-spec` for a spec, one subagent per work item in parallel. It runs the work live on an expendable host, by trial and error, until it works.
6. **Review**, as the tier says: none, one pass, or the review loop. Each round's summary comes to you through the lead.
7. **Merge.**
    - The seat's subagent merges the integration branch into the work branch, and resolves any conflict there. Code changed since its last live run runs live again.
    - Its ready report, in the `pr` skill's shape, is the page you read.
    - Then the branch merges into the integration branch, and pushing waits for your go.
    - The seat closes the work item and tells its owner.
8. **Record.** The lead adds dated lines to the wiki: what you decided, with your words and the time.
9. **Retro.** About one session in five, an agent runs the `retro` skill on what happened and proposes changes to the environment. You choose which to adopt.

### The ceremony tiers

| Tier | Use it for | What gets built | Review |
|---|---|---|---|
| `research` | a question to investigate, with its scope, from a brief an agent can pick up | findings answering the question first, citing primary sources: a Markdown file and its HTML version | you read the findings |
| `write-up` | a draft for people: an email, an invite, a brief, a rationale | the draft; sending or publishing it waits for your go | one pass on a different model, then you read the draft |
| `retro` | a look back at a session, read-only | proposed environment changes in order of severity, each with its cost | you choose which to adopt |
| `docs` | a change to the project's documentation only: no code, script or check | the documentation change, built by the project's docs build where there is one | you read the diff, or the render of a page you see |
| `vg` | presentations and graphics: slide decks, diagrams, images, mockups | the deck or graphic, its render, PDF or PPTX shown to you | your feedback, before anything is committed |
| `checklist` | something run once or rarely, by a person watching, where each failure shows on screen and the step can be rerun | a doc page of numbered commands, one line each on what it does | none |
| `script` | the same, but run often or by an agent, and nothing a misbehaving agent could exploit | a plain script running the steps in order, relying on each step being safe to rerun | one review pass; the loop only on your words |
| `full` | code an agent can reach or trigger, that runs as root for agents, or that spends money or holds credentials unattended | acceptance criteria, a table of what a failure at each step leaves, reads of system state that say yes, no or failed | the review loop |
| `none` | other work with no code | the document | as you choose |

- **What a failure leaves:** a `docs`, `checklist` or `script` work item says in one sentence what a failure leaves and what to do. "Nothing harmful; rerun" is common. A `full` work item carries the step-by-step failure table instead.
- **Adopting code that already works,** by moving it, generalising it or putting it under review, is a work item of its own, with its own tier.
- **Expect to tune the tiers** as you learn.

### Reading a review summary

Every round's summary opens with its running cost:

```
install-pi · code round 4 · findings so far 9 · questions so far 7
```

Then come:

- **A drift question,** first, when it applies (see rule 7).
- **Each finding,** rated:
    - **impact:** high, medium or low, by what goes wrong against the threshold that matters, such as a requirement or a deadline, and for whom, if it stays;
    - **effort:** very low to high.

Each finding offers three answers:

- **fix**;
- **delete:** remove the code the finding sits in;
- **backlog:** park it in the project's `.scratch/backlog.md`.

The summary recommends:

- fixing the few findings that carry most of the harm;
- fixing now any minor one that costs a word or a line;
- the backlog only for minor findings with real effort.

You can overrule any of it.

## How to answer

Every question looks like this:

```
❓ CS-Q3 – Size the vnet cut as full?
It runs as root on agents' behalf (threat model); script would skip the failure table.
➡️ Yes: full, live runs only, review loop.
```

- **`yes`** accepts the recommendation (`➡️`). `yes to all` accepts every open one.
- **`no`**, or your own words, rejects or changes it. Answers in your own words are the ones that steer.
- **`ok`** means "I trust you on this because it sounds reasonable, but I lack a full understanding of the question." The lead records it as such and re-explains it before anything hard to reverse is built on it.
- **`why?`** is always a valid answer. Asking it has repeatedly turned up a recommendation the lead could not defend.
- **Several at once:** answer by ID: `CS-Q3: yes, RT-Q2: no, keep both`.

You may type into any agent's pane. A go given there counts, and the agent quotes your words and the time to the lead.

## The rules, and why

[rules.md](rules.md) is the one full statement of the rules, numbered as here. This list gives each rule's reason.

0. **The rules override broader skill defaults. Each brief names its skills by path.** *Why:*
    - *the installed skills were written for other teams. Some fix every finding, run reviews regardless of tier, or act on retro proposals without asking;*
    - *a user-invoked skill is hidden from the agent: until 11 Nov 2026 no seat used `to-spec` or `to-tickets`, since no brief named them;*
    - *text agents read is paid for on every turn they read it, and without a method it gathers restatements and stale layers. You chose `writing-for-agents` as that method (CS-Q251, CS-Q252, 5 Dec 2026).*
1. **You choose each work item's ceremony tier, before it is written. An agent sets the tier of a work item it creates, for review.** *Why: left alone, the full ceremony becomes everyone's habit, and a 15-command job gets two tickets and 22 review rounds.*
2. **Live run first, on an expendable host. No fakes where a live test is practical.** *Why: on install-pi, the first real run found in minutes the one gap six review rounds had missed. And a test against invented tool output passed a check that then rejected a working host.*
3. **Every sandbox and agent is assumed compromised.** *Why:*
    - *agents did run host commands by accident: a shell heredoc slip ran lines of a file as root commands, though none took effect. Damage stays small only where the environment is built for it;*
    - *on 20 Nov 2026, after the lead and a seat advised bringing up tunnels that ran on the host, every agent had your own access to production for 52 minutes: the jail shares the host's network, and nobody named what it would reach.*
4. **Questions carry unique IDs and a recommendation. `ok` is recorded as trust.** *Why:*
    - *unique IDs let you answer ten questions in one line without ambiguity;*
    - *recording `ok` apart from `yes` keeps your informed decisions from being confused with your trust;*
    - *a question settled elsewhere but left on a pane got answered again, the other way. And ticket numbers announced before their files existed were claimed three times over;*
    - *steps only you could take (a look at two diagrams, reads of three branches) sat in `ask=` texts with `open=0`, missing from the tab's count and from `/open-questions`, and one held by the lead was unknown to its seat, whose tab said it waited on the team;*
    - *a seat kept a question open whose recommended answer created the exposure its newer 🔴 question asked to avoid, and both were answered yes.*
5. **A deliberate choice carries your words and the time. A claimed edit names its commit.** *Why:*
    - *agents have called their own shortcuts "deliberate choices", and claimed edits they never made. A quote with a time, and a commit that touches the file, can be checked by a hook or by you;*
    - *a seat reported a snapshot you kept as "kept" from its plan, without reading after the run that had deleted it;*
    - *a "no" to "take it down now?" was recorded as a changed standing rule and pushed, then reverted on your word.*
6. **Every review finding reaches you, rated by impact and effort. A cheap fix is made now, and a costly minor one goes to the backlog.** *Why:*
    - *applying small fixes silently would hide the problem rather than solve it;*
    - *rating by impact lets you stop fixing everything without losing sight of anything, and rating effort keeps one-line fixes out of the backlog, where recording them costs more than making them;*
    - *impact leads with the absolute value against its threshold because a relative gain hides whether the requirement is met, so it can steer toward the costlier option: with latency at 400 ms and 300 ms required, a 2x cut to 200 ms in 3 h meets it, and a 50x cut to 8 ms in 10 h only exceeds it.*
7. **A long review loop is a drift signal to pick up, never capped by tier.** *Why: a loop finding a gap in the previous round's fix, four rounds running, has lost its way. Capping it would hide that, and flagging it lets you act.*
8. **Over-build is a finding, and "delete it" is always offered.** *Why: reviews that hunt only for gaps only ever add code. On install-pi, 22 rounds produced one deletion, and the next round added the check back.*
9. **Live checks pass before any merge.** *Why:*
    - *a converged review loop says nothing about whether code runs. Install-pi's converged loop failed its first real run at the package step;*
    - *merge-ready reads the head commit the seat reports: on 23 Nov 2026 it read the checkout's own branch instead and answered about a branch nobody had reported, and authorisations had gone out before its result was read;*
    - *merging integration in before each review pass keeps reviewers off findings already settled there (3 of 13 in one review). A shared file merged on its own, first, stops it being copied between feature branches with a review and a relay each time;*
    - *a merge that removes a name or address a doc still states waits on Docs' check of that doc, since a page accurate when merged goes stale when another seat's merge changes what it describes (rule 16's reason);*
    - *a raw diff was unreadable to you (2 Dec 2026 23:39), and a before-and-after page made it readable. The `pr` skill's template gives every ready report that shape;*
    - *a merged work item waited open for your approval. Now it closes at once, and you hear of it (the operator, 3 Dec 2026 19:07);*
    - *a worktree whose work item closed while it held unmerged work could only be spotted by hand. The id in its branch's name lets the board mark it superseded (the operator, CO-Q146, 3 Dec 2026 20:34 and 20:41).*
10. **The lead delegates every edit, never inflates scope (the `widens:` label), and is the gate, not the pipe, between seats.** *Why:*
    - *you will answer most questions with `yes`, so the lead's recommendation is in practice the decision. The lead must recommend small and label the rest. A go relayed with the lead's own conditions added had to be repeated by you;*
    - *on 3 and 4 Dec 2026, seats' direct exchanges took minutes, while the lead's relays duplicated them. One relay cited a question's ID without its words, in place of a go on a release. The lead's gates (merges, gos, the ledger) caught what the seats' direct work didn't (the relay review, PM-Q60).*
11. **The wiki is dated history.** *Why:*
    - *the lead's context is lost at compaction, at a restart, or when a new lead takes over. The wiki is what survives, and undated claims rot without anyone noticing;*
    - *from 19 to 23 Nov 2026 the lead carried state in handoffs and check-outs, while the wiki gained almost nothing. Only the weekly lint found the four-day gap. So decisions are now written in the turn they are made, and the status shows the wiki's age (AW-Q182).*
12. **Retros on about one session in five.** *Why: most of these rules came out of retros. Without them, the same failure recurs with a new name.*
13. **Outward-facing steps wait for your go. A draft PR from a seat's own branch does not.** *Why: a push, a publication or money spent cannot be taken back. A draft PR shows a branch's work, and changes nothing that ships (the operator, 3 Dec 2026 19:07 and 19:10).*
14. **A change to a check, not the code, is flagged loudly and asked. A new check must first fail on the broken code.** *Why: changing a check to make it pass is the easiest way to hide a real failure, and a weakened check silently weakens everything resting on it.*
15. **An unattended window is opened and ended by you. In it, agents never cross a fixed floor, write each change's undo first, and hold rather than improvise.** *Why:*
    - *on the project's two overnight rehearsals, the terms were written fresh each night, so you had to widen them at 01:11;*
    - *on those rehearsals, a relaxation with no undo kept production reachable from every agent for 21 hours;*
    - *on those rehearsals, seats went idle within an hour and a half, held by unanswered questions, with no other work queued;*
    - *on those rehearsals, confirming the night's assumptions, gathered pane by pane, and merging its work took the whole morning, 07:27 to 12:34;*
    - *during the day, a probe that tripped a firewall's brute-force rule locked agents out until you rebooted the server. A routine rerun upgraded a database under its running server. Unattended, the first would have waited for you anyway, and an improvised fix to the second would have been an unreviewed production change at night;*
    - *the stop covers what lasts or is shared, not a seat's own throwaway: stopping trial and error there at the first failing check would end the night's work without protecting anything (the operator, "we should not stop at first failure", 28 Nov 2026 01:22).*
16. **One seat designs, builds and maintains its component. Coordinators keep one dimension each. Builders roll on and off with their work.** *Why:*
    - *in your words: "designing, implementing and maintaining must be held by the same agents, so the tight feedback loop keeps its work relevant and focused on delivery rather than vapourware or fluff. This backpressure is critical" (22 Nov 2026 20:47);*
    - *a single source of truth per dimension, held by one coordinator, keeps builders from drifting apart on names, interfaces, process, docs and secrets;*
    - *builders on demand keep the team as small as its live work (the operator, 20:58). A builder rolling off leaves its check-out and current READMEs, so the next one can pick its components up (21:00);*
    - *your words on a builder's component, given in a coordinator's pane, were asked about by both seats and answered both ways (26 to 27 Nov). The builder, who knows the component, asks;*
    - *Docs heard of a change only when asked to look: after the 21 Nov 2026 cutover the playbook's overview described the old production for six days, every page accurate when merged;*
    - *so a merge that removes a fact a doc states waits on Docs' check, Architecture sends Docs the facts it changes, and Docs reads the docs weekly (the operator, "accountable for the freshness of documentation ... does not write for them but keeps them honest and up to date", 27 Nov 21:29).*
17. **Text shows its structure by its layout, at a glance.** *Why:*
    - *in your words: "text commited by the agents should leverage layout to express structure and hierarchy. A first visual eyeball should convey that structure. It should be easy to read for humans" (29 Nov 2026 19:11);*
    - *agents' texts were too often walls, like a team's goal written as one 14-sentence paragraph;*
    - *the guideline sits in every agent's system prompt, not only in these rules, because an agent reads rules.md once and loses it at compaction. It costs about 500 tokens a request, 0.45% of one seat's prompt tokens over three days (CO-Q51, 1 Dec 19:34).*

## Keeping the team running

The lead starts seats and passes messages with `<root>/agentic_workflow/tools/team.sh`. Run it without arguments for the list of commands:

- `spawn`, `send`, `go`, `report` and `status`;
- `revive --all` after a tmux restart;
- `refresh`, to hand a seat to a new session in its pane through a handoff (`/refresh <seat>` in the lead's pane);
- `doctor` after a host reboot;
- `waiting` for the rows of the lead's "Waiting for you" table.

**`doctor`** checks three things:

- the host settings and mounts the agents depend on;
- that the jail cannot reach what it must not: production, outside a deploy;
- that the wiki's lint is current. The last lint must be recent enough (`fresh`), and the lead's log must not have grown past a number of lines since it (`grown`).

Each check, with its limit, is a line in `tools/expect` beside the script. Its format is in `team.sh`'s header. `doctor` prints one block of fixes for you to run on the host.

**Messages** wait until the receiving pane's input box is empty, so a report never lands in your half-typed sentence. Every agent turn ends with a `STATUS` line, so the lead knows who needs what without polling. `waiting-for-PM` means waiting for you.

**After each Pi upgrade,** run `team.sh selftest`: a Pi interface change can otherwise leave every message stuck.

## Changing this playbook

The same way the rules were made: a retro proposes, you decide, and the files state only the rules as they now stand. Each change ships in a release, a `vX.Y.Z` tag. `CHANGELOG.md` says what each one asks of a project.
