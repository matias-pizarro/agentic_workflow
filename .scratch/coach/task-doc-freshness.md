Ceremony: research (the operator, "yes to all", 27 Nov 2026 21:38)

# Task: how librarian keeps the documentation fresh while other seats change the ground truth

Seat: coach. Branch: `research/doc-freshness` in agentic_workflow, worktree `/agents/sessions/freebsd/sandbox/worktrees/aw/research/doc-freshness`, from `integration` 6a6f796. Relayed by the lead, 27 Nov 21:38 (CS-Q104 (a)).

## The question

How does librarian (Docs, rules.md rule 16) honour its core contract: "accountable for the freshness of documentation as other seats change the ground truth; it does not write for them but keeps them honest and up to date" (the operator's words, librarian pane 27 Nov 21:29; `/agents/sessions/freebsd/sandbox/prod-playbook/.scratch/prod-playbook/perimeter.md`)?

Answer first: the mechanism (for example a trigger on merges to integration, the doc check as a gate, a recurring freshness sweep), and the changes to rule 16 and to the doc check it needs.

## Scope

- Read librarian's view (its perimeter and pane record) and architect's view (Architecture's dimension: what a doc states about interfaces, names, addresses).
- Read what exists: rules.md (rules 9, 11, 16), the wiki's lint and `cron-pickup`, src's `lib/check_docs` and docs hooks, `team.sh` (report, status), the components' READMEs (rule 16's roll-off).
- Primary sources only: the repos at named commits, the panes' and the operator's words with times.
- Out of scope: writing any change; the operator chooses after reading.

## Findings

`/agents/sessions/freebsd/sandbox/worktrees/aw/research/doc-freshness/.scratch/coach/doc-freshness.md` and its HTML version, committed on this branch. Review: the operator reads the findings.
