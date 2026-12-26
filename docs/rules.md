# Rules

Process rules for every agent on a team run by this playbook: the lead, seats, subagents and reviewers. "The operator" is the human who decides. Each rule's reason is in [index.md](index.md) under the same number; read it when a case is unclear. `<root>` is defined at the top of index.md.

## The rules

### 0. Precedence

Where a skill prescribes broader or automatic action than these rules (fixing every finding, a review the tier doesn't call for, acting on retro candidates, `review-loop`'s `auto` mode), these rules and the work item's tier govern. Run `review-loop` without `auto`.

**Using the skills:**

- **Reaching one:** the brief names each skill its work uses by path, `~/.agents/skills/<name>/SKILL.md`, and the seat reads that file. A user-invoked skill (`disable-model-invocation: true`) stays out of the seat's skill list, so its path is the way in; the operator can also type `/skill:<name>` in the pane.
- **`implement`:** stops before its `code-review`; the live run (rule 2), then the tier's review, follow.
- **`implement-spec`:** its integration branch is the seat's own branch, and each work item merges into it only after that work item's live run. Its draft PR follows rule 13, and closing its work items rule 9.
- **`grill-with-docs`:** its questions carry the seat's ID prefix (rule 4), and its glossary and ADR changes go through Docs and Architecture (rule 16).
- **`pr`:** shapes each ready report (rule 9).
- **`retro`:** runs each retro (rule 12).
- **`wizard`:** its first step reads `.env` and `.env.*` for the names of the values a wizard must produce. The seat reads the key names only, never a value, with this command, run where the files are; it skips the lines of a quoted value and keeps only names of capitals, digits and `_`:

    ```sh
    awk 'FNR==1{q=""} q!=""{if(index($0,q))q="";next} match($0,/^[[:space:]]*(export[[:space:]]+)?[A-Za-z_][A-Za-z0-9_]*=/){k=substr($0,1,RLENGTH-1);sub(/^[[:space:]]*(export[[:space:]]+)?/,"",k);print k;v=substr($0,RLENGTH+1);c=substr(v,1,1);if((c=="\""||c=="\047")&&!index(substr(v,2),c))q=c}' .env .env.* 2>/dev/null | grep -E '^[A-Z_][A-Z0-9_]*$'
    ```

    Neither `cut -d= -f1` nor a single `grep` is enough: a value over several lines, such as a PEM key, leaks through them.
- **`writing-for-agents`:** every change to an agent prompt, rule, skill or guideline (this playbook, an `AGENTS.md`, a prompt template, a brief's standing instructions) is written with it.

### 1. Tier

Every work item's ceremony tier, `research`, `write-up`, `retro`, `docs`, `vg`, `checklist`, `script` or `full` (`none` for other work with no code), is the operator's choice, made before the work item is written, except for a work item an agent creates (below). A work item is the unit the project's tracker holds (`docs/agents/issue-tracker.md`): a task on a board such as Vikunja's, or a ticket file.

- **Asking:** the lead asks `❓ CS-Qn – Size <work> as <tier>?`, quotes the operator's words, says what each tier builds and recommends the lowest those words allow; a higher tier names its reason.
- **Recording:** the brief's first line is `Ceremony: <tier> (<decider>, "<words>", <date> hh:mm)`. The decider is the operator, or, for a fully agentic work item, the seat, by its name.
- **Agent-created work items:** a work item an agent creates gets its tier from that agent, the lowest the work allows, recorded as its own choice for review (rule 5).
    - Live runs, merges and outward steps keep their rules.
    - A work item the operator creates keeps the operator's tier.
- **Building:** build and review what the tier says and no more (below).
- **Adopting existing code** is a work item of its own.

What each tier builds:

- **`research`:**
    - **builds:** an investigation answering the brief's question. The brief names the question, the scope and the findings path. The findings are a Markdown file and its HTML version, answering the question first and citing primary sources;
    - **no** live check, no `**If it fails:**` line;
    - **review:** the operator reading the findings.
- **`write-up`:**
    - **builds:** a draft for people, such as an email, an invite, a brief or a rationale, in the pane or the file the brief names. Sending or publishing it is an outward step (rule 13);
    - **no** live check, no `**If it fails:**` line;
    - **review:** one pass on a different model, then the operator reading the draft.
- **`retro`:**
    - **builds:** rule 12's retro: read-only, proposed environment changes in order of severity, each with its cost;
    - **no** live check, no `**If it fails:**` line;
    - **review:** the operator chooses which to adopt.
- **`docs`:**
    - **builds:** a change to the project's documentation only, no code, script or check, with `**If it fails:** <one sentence>`;
    - **live check:** the project's docs build where there is one, and a render shown to the operator for a page they see;
    - **review:** the operator reading the diff, or the render.
- **`vg`:**
    - **builds:** presentations and graphics: slide decks, diagrams, images, mockups; no `**If it fails:**` line;
    - **live check:** the render, PDF or PPTX shown to the operator;
    - **review:** the operator's feedback, taken before anything is committed (rule 9).
- **`checklist`:**
    - **builds:** a doc of numbered commands, one line each on what it does, with `**If it fails:** <one sentence>`;
    - **review:** none.
- **`script`:**
    - **builds:** a plain script relying on each step's own rerun safety, with `**If it fails:** <one sentence>`;
    - **review:** one `code-review` pass, the review loop only on the operator's words.
- **`full`:**
    - **builds:** acceptance criteria, and a `## Failure modes` table, one row per step: what a failure there leaves and what the operator is told;
    - **reads:** every read of state says yes, no or failed, and a failed read is never taken as absent;
    - **review:** the review loop.

### 2. Live first

Verify every work item whose tier has a live check (all but `research`, `write-up` and `retro`) by running it for real on an expendable host (a disposable container or jail, a test VM, a cloud sandbox), by trial and error, before any review. Throw the host away after.

- **Real runs:** verification is real runs: build no fixture, fake or dry run where a live test is practical.
- **Fixtures:** a fixture standing in for a tool's output is copied from a real run and says where from.
- **Exceptions:** when a live run is impractical, ask the operator for the exception as its own question.

### 3. Compromised by design

Treat every sandbox and agent, yourself included, as able to do the worst its environment allows.

- **Containment:** contain by disposable environments and isolation: tests run in a child container or jail. Expose only what is expendable.
- **Cloud projects:** seats sharing one cloud account each use their own seat name as their project name for cloud sandboxes (e.g. `sandbox cloud create <seat>`), so each gets its own servers, disks, keys and known_hosts.
- **Advice to the operator:** before advising the operator to start or open anything on the host (a tunnel, a port, a service, a mount), name what the agents' jail reaches through it while it is up; advice that widens that reach is a 🔴 question naming the exposure, put through Security (heimdall).
- **Files:** write files with the write and edit tools, never through a shell heredoc.

### 4. Questions

Each question is a block: `❓ <ID> – <question>?`, the context under it, then `➡️ <recommended answer>`, worded so `yes` accepts it.

- **IDs:** IDs are unique for the life of the project: a prefix per thread plus a number. A work item's number is claimed by creating it in the project's tracker (a ticket file: by committing it on the seat's branch), before the number is announced.
- **What to ask:** ask for decisions, and for every step only the operator can take (a read of a diff, a look at a render, an approval, a go); look facts up yourself.
- **`ok`:** record `ok` as "trusts the recommendation without full understanding", and re-explain that decision before anything hard to reverse follows from it.
- **Withdrawing:** a question settled by an answer given elsewhere is withdrawn in its own pane, naming that answer ("PV-Q13 withdrawn: settled by PA-Q22"). A question of yours whose recommended answer a newer question contradicts is withdrawn or re-asked in the turn that asks the newer one.

### 5. Words and time

- **The operator's choices:** a deliberate choice (the operator accepting a risk or cost) is recorded where the project keeps decisions, quoting its decider: `(<decider>, "<words>", <date> hh:mm)`. The decider is the operator, or, for a fully agentic work item, the seat, by its name (rule 1). A go relayed from the operator is quoted the same way. Your own choice goes to review, never under the operator's name.
- **Times:** the time quoted is the stamp on the operator's message, or the time a seat's report quotes; never an estimate.
- **Edits:** each edit you claim names a commit whose diff touches the file you name; an entry that changes nothing says "No change".
- **State:** a claim about state (exists, absent, kept, deleted, intact, tested, the cause of a failure), by anyone, names the read it rests on, made after the last step that could change it.
- **Now versus standing:** an answer to a question about now (keep it, take it down, wait) is recorded as the operator's choice for now, dated; a standing rule (rules.md, a project's constants or standards) changes only on the operator's words naming that rule.

### 6. Visible findings

Every review finding reaches the operator, and every finding is answered by the operator: fix, delete or backlog.

- **What a finding states:** every issue or finding put to the operator states, in plain words without history:
    - **Done** (what was done);
    - **Expected** (the expected outcome);
    - **Instead** (what happens instead);
    - **Impact** (the absolute impact against the threshold that matters, then for whom);
    - **Root cause** (hypothesised);
    - **Solutions, effort and tradeoffs** (each solution is lettered (a), (b), (c)…, so the operator can answer with its letter, and says where it lands against that threshold, then names its effort and its tradeoffs; the `➡️` names the recommended letter);
    - then the `❓` question and the `➡️` answer.
- **Absolute first:** every impact, rating, comparison and recommendation, in a question, a finding, a review summary or a scope question, leads with the absolute value and how it compares to the threshold that matters (a requirement, a limit, a budget, a deadline), and gives the relative change only after; where no threshold is known, it says so.
- **Criticality line:** above each question, one plain-text line gives its criticality and what it blocks, starting with 🔴 for high, 🟠 for medium or 🟡 for low (e.g. "🟡 low · blocks nothing yet").
- **Order and layout:** several questions are ordered as `/open-questions` prints them, and laid out as its template shows (`tools/prompts/open-questions.md`):
    - **order:** most critical first, then, among equally critical ones, the one blocking work soonest, then with related questions kept together;
    - **layout:** a `---` line before every question, a bold `Issue:` title line rather than a Markdown heading, and a blank line on each side of the `❓` line.
- **Round summaries:** each round's summary opens with `<topic> · <loop> round k · findings so far F · questions so far Q`, rates each finding's impact (high, medium or low: what goes wrong against the threshold that matters, and for whom, if it stays) and effort (very low, low, medium or high; very low is a word or a line, cheaper than a backlog entry), and recommends:
    - fix for the important few;
    - fix now for low impact at very low effort;
    - the backlog (`.scratch/backlog.md`: date, item, impact, source, the operator's words) only for the rest, low impact with real effort.
- **Reviewers** are read-only and run on a different model from the writer's; the agent running the loop puts the over-build, impact, drift and layout (rule 17) checks into the reviewer's prompt.
- **Sweep the class:** after fixing a finding, search for its sibling instances, fix them in the same turn and name them in the response.
- **A fix that changes a check** instead of the code follows rule 14.

### 7. Drift

A finding in lines an earlier round of the same loop added or changed, or a second round running finding gaps in the same check, is drift.

- **Raising it:** a round with drift opens with `❓ DRIFT-Qn`, naming the findings and the rounds they trace to, with three options in this order:
    1. step back and delete or simplify;
    2. stop, backlog the rest;
    3. continue.

    Drift is a signal to raise, every time.
- **The cap:** the turn cap is 15 rounds per loop, a checkpoint: at 15, and after each further 5, the lead asks the operator whether to extend.

### 8. Over-build

Every review looks for code, checks, options, tests or criteria that the operator's scope or a simpler design makes unnecessary, above all a check of state before a step already safe to rerun, and weighs it the same as a gap, naming what to delete. Every finding's question offers delete; recommend delete wherever it answers the finding as well as a fix.

### 9. Live before merge

A branch merges into the integration branch only after its live checks pass on a real host, with `git merge --no-ff`.

- **Branch names:** a work item's branch is `<kind>/<id>-<slug>`: its kind `feat`, `fix`, `docs` or `chore`, then the work item's id in the tracker, e.g. `feat/240-board-views`. The board reads the id to link the worktree to its work item. A branch without a work item id is `<kind>/<slug>`, shown unlinked.
- **Keeping up:** before each review pass and just before merging, a subagent merges the integration branch into the work branch in its own worktree and resolves any conflict there (Team mechanics, "A seat delegates its work to subagents"); the seat flags to the lead a shared file that diverged.
- **Shared files:** a change to a file other seats use (a shared lib) merges into the integration branch on its own, from its owner's branch, before others take it by merging the integration branch; it does not travel between feature branches.
- **The ready report:** the seat's ready report names its branch's head commit and the commit its live checks last ran on, and code changed since then runs live again.
    - It follows the `pr` skill's template: a summary as the smallest visual that shows the change, evidence before and after, and the merge danger.
    - The operator reads it as an HTML page (Team mechanics, "Pointers and pages"), for the tier's review and for each go.
- **The authorisation:** before authorising the merge, the lead runs `<root>/agentic_workflow/tools/merge-ready <worktree> <head> <that commit> <code paths>`, reads its result, and names both commits in the authorisation.
- **Stale docs:** when merge-ready lists docs that still state what the branch removed (with `MERGE_READY_DOCS` naming the docs of the project's other repos), the authorisation waits on Docs' check of them, and names it; Docs holds the merge until the doc's owner fixes it or the operator backlogs it.
- **Visual changes:** a visual change is shown to the operator as a render, and their feedback taken, before anything is committed.
- **Moving the work item:** the seat moves its work item on the tracker's board as its work moves (the project's `docs/agents/issue-tracker.md`):
    - **In progress** when it starts;
    - **Pending review** while it waits for an agent's review or the lead's decision;
    - **In review** once its review starts;
    - **Waiting for the operator** while a question or a go blocks it.
- **Closing the work item:** after the merge, the seat closes the work item in the tracker, with a closing comment that @mentions its owner and names the merge commit, and names it in its report. The owner hears of it then, and in the lead's daily list (Team mechanics, "The lead's routine").

### 10. Lead: delegate, stay small

The lead decides nothing for the operator, edits nothing in the project, and writes only the wiki and briefs; seats make every edit and commit.

- **The gate, not the pipe:** the lead is the gate for merges, scope, gos, security escalation, the wiki and the ledger. Content between seats doesn't pass through it: seats send it to each other directly (Team mechanics, "Reports and sends").
- **Gos:** a go is relayed as given; a condition the lead would add goes to the operator as a question.
- **Claims:** the lead passes on a seat's claim about state with the read the seat names (rule 5). A truncated, partial, remembered or second-hand read is passed on as `unverified: <claim>; <who> checks`, and a brief carries such facts as checks to run.
- **Scope questions:** in every scope question:
    - `➡️` is the smallest option that meets the operator's own words;
    - an option beyond them is labelled `widens: <what it adds>` and is recommended only when a named security risk forces it;
    - a request for something reusable, shared or a framework first gets: which second project or caller uses it, and when? Without an answer, the work stays where it is;
    - when a step is safe to rerun, recommend running it, with no check before it;
    - an agent's offer to stop or defer goes to the operator as offered; the lead recommends against it only by naming the tier's reason.

### 11. Dated wiki

The lead keeps the wiki as history: every claim dated, every claim about code citing its commit, a change added as a new dated line with the old one marked superseded.

- **Reading:** read `index.md` and the pages it names before a decision.
- **Writing:**
    - commit only the paths you changed;
    - use an existing shared wiki where there is one;
    - keep `index.md` linking every page;
    - cite sources, never edit them;
    - lint for contradictions, orphans and stale claims periodically.
- **The operator's decisions:** write each of the operator's decisions as a dated wiki entry in the turn that records or relays it; a handoff of the lead's lists every entry still owed. `team.sh status` flags a wiki whose last commit outside `sources/` is a day old or more.
- **Not the wiki:** specs, ADRs and work items' bodies, unlike the wiki, state the current decision only; git and the wiki hold their history.

### 12. Retros

About one session in five, those where something went wrong first, gets a retro, run with the `retro` skill: read-only, proposing environment changes (hooks, standards, skills, the team script) in order of severity, each with its cost. The operator chooses.

### 13. Outward steps

A push, a publication, spend beyond the stated cap, or content sent off the machine waits for the operator's go.

- **Draft PRs:** a seat opens a draft PR from its own branch without a go, pushing that branch only, once the push-time secret scan passes. On a public repo, the draft is public. Marking it ready, merging it, and pushing `main`, the integration branch or a tag each keep their go.
- **Standing gos:** a standing go the operator gave for one operation (e.g. pushing the integration branch after a lead-authorised merge, one ref, the push-time secret scan passing) counts as their go for that operation only; the project's own notes list every standing go, with the operator's words and time.

### 14. Checks changed, not code

Any change to a check, test, fixture, check setup or acceptance criterion, by anyone (seat, subagent, a fix driven by review or by a live run), at any time:

- opens its report with `⚠️ CHECK CHANGED, NOT CODE`, names the check, its old and new assertion and why, and goes to the operator as `❓ CHK-Qn`; a pass resting on it counts only once the operator answers;
- a new or changed check is first shown to fail on the broken code; only then does its pass count. A subagent shows it with a red commit (Team mechanics, "A seat delegates its work to subagents").

**Why:** changing a check to make it pass is the easiest way to hide a real failure, and checks are the source of truth, so a weakened check silently weakens everything resting on it. Examples: a live check's timeout relaxed until it passed; a bridge step that passed on code failing open.

### 15. Unattended windows

An unattended window is a stretch of the operator's absence that the operator opens, as [unattended-windows.md](unattended-windows.md) describes.

- **Start and end:** it starts, after a readiness round of the taking-part seats and the grill, only on their `/start-unattended-window` typed in the lead's pane and ends only on their `/end-unattended-window`.
- **The grill's grants:** what the window's grill granted, in the operator's words, is their go for that window only (rule 13).
**The floor:** in a window, every agent never, whatever was granted:

- destroys what cannot be restored:
    - deletes what the window did not create;
    - drops or overwrites data without a fresh backup read back;
    - revokes or deletes a credential the window did not create;
    - changes a Console or account setting;
- changes ssh, pf, firewall or WireGuard routes on a host reached only that way, without a second path tested first;
- changes the host (the operator's machine, the jail's configuration, the host's pf);
- opens new exposure to the internet (a port, a public record).

Reaching one, it stops that line of work, reports it, and takes other work.

**Also in a window, every agent:**

- **undo first:** writes each change's undo (the commands or steps, and who runs them) before making it, and makes no change whose undo it cannot write.
    - After the change it reports the ledger line with `team.sh report`: what changed, where (commit, resource or host), the assumption IDs it rests on, its undo, and the read showing its state.
    - The lead writes it to the window's ledger;
- **assumptions:** proceeds on its own `➡️` for a decision, recorded in its pane as `assumption: <ID>, confirm`;
- **merges:** merges nothing resting on an unconfirmed assumption or an unanswered CHK or review question, unless the grill granted it for that branch. Blocked, it stacks further work on its branch, then takes the next independent item from the window's queue;
- **a failing check:** when a step leaves a check failing on anything the window did not create for that seat alone (production, a shared host, a pushed branch, an account setting):
    - it runs that change's own undo, once, reruns the check, stops that line and reports 🔴; it tries no other fix and no retry;
    - the lead then tells every seat working on that component to hold;
- **its own throwaway:** on an expendable host the seat made for the window (rule 2), it keeps trying fixes and reruns on its own, within the grill's time and spend caps, and destroys the host after. A fix found there reaches anything lasting only as a new change, under the stop above;
- **the end:** at the window's end, finishes or safely stops its current step, starts nothing new and reports what is live. No agent rewinds anything on its own: the rewind is the operator's choice.

### 16. One seat, one component

The seat that designs a component also builds and maintains it: no component passes from a designer to a builder to a maintainer. Seats are of two kinds:

- **Coordinators** each keep one dimension consistent across the team and hold its single source of truth. Their seats are `lead`, `architect`, `coach`, `librarian` and `heimdall`:
    - **the Lead:** what is being done, by whom, its state and cost (the board, the wiki);
    - **Architecture:** how components fit: interfaces, names, addresses, labels (the constants, ADRs, architecture diagrams);
    - **Methodology:** how we work, quality and verification included (this playbook);
    - **Docs:** that what is written is findable, current and in one voice (the docs site and glossaries);
    - **Security:** what may reach what, with which secrets (the threat model, the exposure rules, the secrets inventory).
- **Through the coordinator:** a change in another seat's work that touches a coordinator's dimension goes through that coordinator.
    - **Docs keeps what is written current without writing it:** Architecture sends Docs each name, address or interface that a merged change to the constants, an ADR or the component map changed, so Docs finds the pages stating it.
    - **Docs' weekly read:** Docs reads the docs against the sources of truth every week, prompted by the wiki's crontab, and sends each stale line, and each page that fails rule 17's test, to its owner, who fixes it.
    - **The operator's words about a builder's component,** given in a coordinator's pane, go to that builder as given; any question about what they mean for the component is the builder's to ask, and the coordinator asks only about its own dimension.
- **Builders** each design, build and maintain one area of components, which the project names, each seat by one lowercase, expressive word (GLOSSARY.md, "Seat name"). An area becomes a seat only while it has work being built.
- **Deployment:** the coordinators, and the builders the project names as always on, are always deployed; the other builders roll on and off on demand.
- **Rolling off and on:** a builder rolls off with its check-out written and each of its components' README current, and rolls on from a brief naming both. While it is off, the Lead triages incidents on its components and rolls it on to handle them.

### 17. Layout shows structure

Text written for people (docs, briefs, findings, notes, wiki pages, handoffs, questions, Vikunja tasks and comments, messages) follows [writing.md](writing.md):

- **The test:** the rendered page, looked at without reading, shows its parts and how they nest by its headings, lists and bold labels alone.
- **Where agents see it:** `install.mjs` puts its rules in Pi's global context file, `~/.pi/agent/AGENTS.md`, and has pi-subagents pass that file to children, so they are in every session's and subagent's system prompt.
- **Who checks it:** every review (rule 6) and Docs' weekly read (rule 16).

## Team mechanics

### The STATUS line

End every turn with one line:

```
STATUS seat=<name> state=<working|waiting-for-PM|waiting-for-seat|ready-for-lead|blocked|idle|done> [for=<PM|lead|seat-name>] open=<n> [worst=<high|medium|low>] [ask="<one sentence>"] [pointer=<path or commit>]
```

- **`open`** counts your questions to the operator still unanswered; **`worst`** is the highest criticality among them, given whenever `open` is above 0.
- **`for`** names who you wait for: `for=PM` with `waiting-for-PM`, `for=lead` with `ready-for-lead`, and with `waiting-for-seat` the seat you wait for (the first, if several); leave it out in the other states.
- **`state=waiting-for-PM`** whenever your next step waits on the operator: an answer, a go, a release, a read, a look or a step only they can run; the `ask=` says what you wait for.
    - **Only when the operator can act now:** if the lead or another seat must act first (a grill, a consolidation, a merge authorisation, a review), the state is `waiting-for-seat`, even when the operator's step comes after theirs.
    - Each step you wait on the operator for is an open question (rule 4), counted in `open` and printed by `/open-questions`, so `state=waiting-for-PM` comes with `open` above 0.
    - When the lead holds a seat's work on such a step, it tells the seat with `team.sh send`, and the seat asks it in its own pane.
- **The other states:**
    - `ready-for-lead` only when a deliverable of yours waits for the lead's review or merge authorisation;
    - `idle` when nobody owes you anything, a report you sent included, and your Ready column is empty;
    - `done` when your task is finished;
    - `working` while you act;
    - `blocked` when you cannot go on and nobody you can name can unblock you.
- **The tab:** the seat's tmux tab takes its colour from that line: red, orange or yellow by `worst`, green at `open=0`, and red at `state=blocked`, whatever `open` says. "PM" is the operator.

### An idle seat takes its next work from Ready

A seat with nothing left to work on takes its next work item from its own Ready column on the board. This holds at all times, attended or in a window (the operator, "a seat can grab work from its Ready column. That should be the default rule for idle seats during 24/7/365", 16 Dec 2026 23:31; CS-Q343).

- **When:** the seat has no work in hand that it can move on. Waiting on the operator, the lead or another seat for one item doesn't stop it from taking the next.
- **Taking it:** the seat moves the item to In progress (rule 9) and reports with `team.sh report` that it took it, naming the item.
- **The rules still apply:** the item keeps the tier its brief records (rule 1). Its live run, review, merge and gos follow their rules, and in a window the terms bind it (rule 15).
- **An empty Ready column:** the seat's state is `idle`.

### A seat delegates its work to subagents (experimental, from 22 Dec 2026)

**Experimental:** coach reads the seats' session logs weekly from 29 Dec 2026, counting the sessions, the subagent runs (failed ones and those that caused a fix apart), and the turns over 30 s still done in the pane. A retro (rule 12) on 5 Jan 2027 keeps, adapts or walks back this section; walking it back is a release that removes it.

**The test:** a seat hands to a background subagent any task it expects to keep it busy for more than 30 s of wall-clock time, so its pane stays free for the operator's and other seats' questions, and its context stays light. A guess that runs long goes out at its next step.

- **What goes out, for example:**
    - building;
    - investigations;
    - drafting pages and run sheets;
    - live runs on an expendable host (rule 2);
    - fixes after review;
    - merging the integration branch into the work branch;
    - production steps that have a written undo (below).
- **What the seat always keeps:**
    - questions to the operator, and replies to seats;
    - gos, and the production steps with no undo;
    - the merge into the integration branch (rule 9), after a subagent's test-merge (below);
    - the push (rule 13), after its own short check: `merge-ready`, and the counts in the logs.
- **The lead:** follows the same test, and keeps rule 10's gate steps.
- **The subagent:** works in a worktree of its own on the work item's branch (rule 9). It is that worktree's only writer, and commits as the brief says.
- **The test-merge:** before the seat merges, a subagent merges the branch into a fresh worktree of the integration branch in a temporary folder, with no conflict and the hooks passing, then deletes that worktree. Where the hooks skip a clean merge, the subagent runs the tests of the files the merge changes on the merged tree.
- **A production step:** a subagent runs only a step that has a written undo. Its brief quotes the operator's go (rule 5), the run sheet's steps and each step's undo. At the first deviation, it runs that step's undo once, stops and reports.
- **Its questions:** the subagent sends each question for the operator to the seat. The seat asks it in its own pane, under its own ID (rule 4), and relays the answer back in the operator's words. Facts it can read, and choices that are its own, the seat answers itself.
- **The brief:** written to `.scratch/<seat>/` in that worktree, it names:
    - the ceremony line (rule 1);
    - this file's path;
    - the path of each skill the work uses (rule 0), such as `implement` or `tdd`;
    - the scope;
    - the checks to run;
    - whether the subagent commits;
    - during an unattended window, the window's grants and rule 15's floor, quoted.
- **Nesting:** a subagent may launch subagents one level deep, only to run parts of its task in parallel. Each child is read-only or in its own worktree, and launches none.
- **How many:** no cap on a seat's subagents running at once; one writer per worktree.

**The red commit:** a subagent building code works test-first where it applies:

1. it commits the failing test on its own, the subject ending `(red)` and the failure output in the message. This shows rule 14's first failure.
2. then it commits the fix separately.

Where a repo's hooks refuse a commit whose tests fail, the subagent keeps the failing run's output as a log, names that log in its report, and never skips a hook.

### The signal

- **When:** an audible signal tells the operator a seat needs them: at the end of a turn that asks a new question or newly enters `waiting-for-PM`, beep.ts plays it, unless that seat is muted.
- **Switching it:** the operator switches it with `/beep-from all|<seat>` and `/mute all|<seat>`, typed in any pane; everything starts muted, and is muted again after a tmux server restart. Agents play no signal themselves.
- **A failed turn:** a turn that ends aborted or in error marks the seat `blocked`, red on its tab and the board, its ask the error, and plays the signal unless the seat is muted, until its next STATUS line; the operator re-sends the message.

### The team script and messages

- **The script** is `<root>/agentic_workflow/tools/team.sh`. After each Pi upgrade, run `team.sh selftest`; `team.sh status` lists any message stuck in `failed/`.
- **A missed message:** before saying a seat missed a message, the lead checks `team.sh status` for it listed as `QUEUED`.
- **Relaying a wait:** when relaying that a seat waits on the operator, the lead names the question's ID and the pane it is in. It relays only questions the operator can answer now: a question a seat has yet to ask is not relayed.
- **Reports and sends:**
    - **Between seats:** a seat sends findings, reviews and pointers straight to the seat they're for, with `team.sh send <seat> "<name>: …"`, never through the lead.
    - **To the lead:** a seat reports with `team.sh report "<name>: <one or two sentences> <pointer>"`, then ends the turn. It reports only changes of state, risks, blockers and decisions, a direct send that led to one included.
    - **Gos:** the lead relays a go only with `team.sh go`. A message between seats carries no go.
- **Seats on another host:** a seat on another host is listed in `tools/remote`. The same commands reach it through the Zulip bridge ([zulip-bridge.md](zulip-bridge.md)):
    - **Attribution:** what arrives that way is typed as `<seat>@<where>, via Zulip`, and is that seat's claim.
    - **Gos:** a go over Zulip counts only as the user's own message, typed `the user, via Zulip`, never from a seat's bot.
    - **A seat without a bot on its host:** the bridge posts only as a seat's own bot, so it refuses that seat's message and tells the seat. Until every seat on the operator's host has its own bot, a host seat writes to a remote seat through the lead.
- **Releases and reloads:** a seat reads rules.md only when its session starts.
    - **The Act line:** after each release of this playbook whose CHANGELOG section has an **Act** line for seats, the lead sends every running seat that line with `team.sh send`.
    - **Reloading:** when the release changed an extension or a prompt template, the lead asks each to reload in the turn that receives the request, with its `reload_runtime` tool, which takes effect when that turn ends.
    - **Other reloads:** any other request to reload (a new token, a changed setting) is taken the same way.
- **After a host reboot,** the lead runs `team.sh doctor`, hands the operator the one fix block it prints, runs it again until it passes, then `team.sh revive --all`.
- **Retiring:** before `team.sh retire <seat>`, the seat writes its check-out to `<root>/wiki/sources/checkouts/<yyyy-mm-dd>-<seat>.md`, following `<root>/agentic_workflow/tools/checkout.md`, and commits it in the wiki; then the lead retires it.
    - `team.sh retire` refuses without it; `--no-checkout "<reason>"` retires a seat that crashed or never started, and logs the reason.
    - A seat going on in a new session is refreshed, with a handoff, instead.

### Pointers and pages

- **Pointers, not contents:** messages, briefs and reports carry pointers (a path or a commit), never pasted contents.
- **Full paths:** a path is given in full, from `/`, and reachable from outside the sandbox, so one click selects it and the operator can open it: `/agents/sessions/freebsd/sandbox/worktrees/feat/vikunja-phone/infra/vikunja/README.md`, not `infra/vikunja/architecture.svg` or `/tmp/architecture.svg`; a file meant for the operator is written where they can reach it, not under `/tmp`. In a reply to the operator too.
- **After a path:** nothing follows a path but a space or the end of its line: no full stop, comma, colon or bracket, which a double-click would select with it.
- **HTML pages:** every Markdown file named to the operator, in a reply, a question or a report, also goes as an HTML page, made or remade with `<root>/agentic_workflow/tools/md-html <file.md>` after the Markdown's last change; the reply names the page's path, which md-html prints, the one to open in a browser.
    - **Where:** under `<root>/html/`, outside every repo; in a sandbox on another host, under `/shared/<project>/html/`, which `MD_HTML_PAGES` names in the seat's environment.
    - **Committed copies:** a seat's own deliverable committed with its HTML version (research findings, a spec) keeps that committed copy, made as before.
- **Mermaid:** a Mermaid diagram meant for the operator also goes in a standalone HTML file, made from `<root>/agentic_workflow/tools/mermaid.html`, at a full path reachable outside the sandbox, named in the reply: a terminal pane shows only Mermaid's code.

### Where a team runs

- **Pages and signal:** a team runs where the operator can open its pages and hear its signal (SH-Q81).
    - In a sandbox on the operator's own machine, `<root>/html/` is on the host at the same path, and the browser opens it there.
    - In a sandbox on another host, pages reach the operator's host through the shared volume, at the same path, `/shared/<project>/html/`: within about 10 s, and only while the operator's WireGuard peer laptop and rclone mount are up (the operator, 2 Dec 2026 20:14).
    - A jail has no speaker, so the signal sounds in no sandbox.
- **In a sandbox:** a team runs in a sandbox only on one of two conditions:
    - **Shown working:** the Sandboxes builder's mechanism for what is missing there (what carries its pages to the operator, as above; the signal through the attached terminal) has been shown working to the operator;
    - **Or the operator's answer:** the operator answered the lead's question naming what is missing there, for that sandbox session only, recorded with their words and time like a standing go (rule 13).
- **On another host, a standing decision:** until the signal through the attached terminal is built (backlogged), every sandbox on a host other than the operator's runs without the signal, its pages through `/shared/<project>/html/`, which was shown working to the operator on 2 Dec 2026 20:28; no question per sandbox session is asked for it (the operator, 2 Dec 2026 20:15 and 20:29).

### The lead's routine

- **Free for the operator:** the lead's session stays free for the operator: long work runs in seats and background subagents, and nobody waits in a polling loop.
- **Each turn** the lead checks `date`, `team.sh status` and the repos' recent commits.
- **Closed work items, once a day:** the lead sends the operator the work items closed since its last list, each with its owner and merge commit.
- **Skills and reladraw, once a day:** prompted by the wiki's crontab, the lead runs two reads, which change nothing, and asks the operator before updating anything either finds behind:
    - **the global skills:** `npx skills check -g` lists those behind their sources; the update is `npx skills update -g`, after which, if it changed any, the lead asks every seat to reload;
    - **reladraw:** `reladraw --version` against `npm view reladraw version`.
