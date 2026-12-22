# Glossary

**Seat**: a named, long-lived role on the team (e.g. `architect`), held by one agent session at a time in one tmux window of that name.

**Coordinator**: a seat that keeps one dimension consistent across the team, and holds that dimension's single source of truth. A coordinator is always deployed. There are five (the operator, AW-Q173, 22 Nov 2026 21:52):

- the Lead, whose seat is `lead`;
- Architecture, whose seat is `architect`;
- Methodology, whose seat is `coach`;
- Docs, whose seat is `librarian`;
- Security, whose seat is `heimdall`.

**Seat name**: one lowercase word that expresses what the seat does. It is used everywhere the seat is named:

- its tmux window;
- the registry;
- its Vikunja bot, `bot-<name>`;
- the label `seat:<name>`;
- the STATUS line's `for=<name>`.

In prose, the name stands alone: "the coach", "heimdall".

**Builder**: a seat that designs, builds and maintains one area of components, named by the project. A builder is always deployed if the project says so. Otherwise, it rolls on and off on demand. In the project this playbook comes from (AW-Q173), the builders are:

- `postmaster` (comms: the board, the messenger, the comms bot), always on;
- `ops` (systems: monitoring, storage, backups, SRE, identity and access);
- `warden` (sandboxes);
- `beekeeper` (clusters: Sylve);
- `forgemaster` (forges: Forgejo with its CI/CD, Poudriere, artifact stores);
- `locksmith` (vaults: OpenBao, the team's secrets and their grants);
- `tinguely` (data pipelines);
- `engineer` (applications).

**Roll on, roll off**: how a builder seat starts and stops.

- **Rolling on:** the seat starts when its area has work, from a brief that names its last check-out and its components' READMEs.
- **Rolling off:** the seat retires when its area has no work, with its check-out written and those READMEs current.
- **While it is off,** the Lead triages incidents on its components.

**Session**: one pi conversation, identified by its session id and, optionally, its session name. A seat is held by a succession of sessions.

**Registry**: the record of each seat's current session: its working directory, brief and session id. It is overwritten as a seat changes session.

**Ledger**: the history of every session start and stop and every refresh event, each with its seat, session id and session name. It is only ever appended to.

**Refresh**: handing a seat from its current session to a new one in the same tmux pane, through a handoff, at the operator's request.

**Handoff**: the document an outgoing session writes so that the next session holding the seat can take over its work.

**Work item**: the unit the project's tracker holds (`docs/agents/issue-tracker.md`): a task on a board such as Vikunja's, or a ticket file. Not "ticket" for the general case.

**Brief**: the lead's written instructions to a seat for one piece of work. Its first line is the Ceremony line. Not "task file".

**Subagent**: a child agent that a seat or the lead launches to do one task, of any agent type.

**Worker**: only the name of one Pi agent type (pi-subagents' `worker`), not a role.

**Decider**: who a Ceremony line or a recorded choice quotes: the operator, or, for a fully agentic work item, the seat, by its name (rules.md rules 1 and 5).
