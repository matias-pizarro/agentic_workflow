# Check-out template

Before `team.sh retire <seat>`, the seat writes its check-out, following this file (the operator, 18 Nov 2026, LD-Q13, AW-Q85).

## Where it goes, and what it is for

- **Where:** the seat writes it to `<root>/wiki/sources/checkouts/<yyyy-mm-dd>-<seat>.md`, and commits only that file in the wiki. The lead then retires the seat.
- **What it is for:** a check-out closes a seat for good. It is for whoever later takes up the area, and for retros.
- **Not for a refresh:** a seat that goes on in a new session is refreshed instead (`team.sh refresh`, with its handoff template `tools/handoff.md`). It is not checked out.

## How to write it

Write it short:

- a few lines per section;
- pointers (paths, commits, question IDs), not pasted contents;
- no secrets.

## Its shape

The first line reads exactly:

```
# Check-out: <seat> (<d Mon YYYY>)
```

The next line says when and by whom the check-out was written, and on whose word the seat retires.

Then come these sections. Keep each one, and write "None." where it is empty:

- **Brief**: give the brief's path, with the operator's words and time, and say what the brief asked in a sentence or two.
- **Delivered (with commits)**: list what was merged, released, deployed or written, each with its commit, tag or path.
- **Challenges**: say what made the work harder than planned, and what was done about it.
- **Key events (dated)**: list the decisions, answers and turns of the work, each with its date and time.
- **Learnings**: say what the next seat in this area, or the playbook, should take from the work.
- **Follow-ups for a successor (pointers)**: list what is left, each with where it is: open questions, backlog items, and branches or worktrees still around.
