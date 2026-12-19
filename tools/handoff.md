# Handoff template

`team.sh refresh` asks a seat for its handoff, giving this file's path (the operator, 18 Nov 2026, RF-Q7). The next session holding the seat reads the handoff first, whole. It knows only what the handoff says and what it points to. Write for that reader:

- current state, not history;
- pointers (paths, commits, question IDs), not pasted contents;
- no secrets.

The first line reads exactly as the request gives it:

```
# Handoff: seat <seat>, <d Mon YYYY> <hh:mm>
```

Then come these sections. Keep each one, and write "None." where it is empty:

- **What the seat owns**: name the component, repo, branch and worktree. Give the work item and its tier, with the operator's words.
- **Read first**: list the files the next session reads before acting, in order, each with why: rules.md, the work item, the perimeter, the README of the work.
- **State as it stands**: say what is merged, pushed, released and deployed, each with its commit. Say what was last run live, on which commit, with its result.
- **Work in progress**: say what is half done, where it is (files, branch, uncommitted changes), and what the next step is.
- **Open questions**: copy every question to the operator still unanswered, in full, in rule 6's form, under its ID, as `/open-questions` prints it. The next session then asks it again under the same ID. Assumptions awaiting the operator's confirmation count.
- **Waiting on the operator**: list the steps only the operator can take. Questions go in the section above.
- **Waiting on others**: list the messages to the lead or other seats that await an answer. List the gos given and not yet acted on, with their words and times.
- **Background work**: list the subagents, jobs or live runs this session started that may still finish, and where their output lands. A run that would report to this session is a reason to answer `REFRESH-UNADVISABLE` instead.
- **Cleanup owed**: list the worktrees, branches, sandboxes, keys or temporary files to remove, and on whose word.
- **How to work here**: note the commands, timings and pitfalls met that are not written elsewhere.
- **The lead only, when the seat is the lead**:
    - each seat's last known state and what it waits on;
    - messages and gos in flight;
    - tasks drafted and not yet spawned;
    - the wiki pages changed and not yet committed;
    - the operator's decisions not yet written as dated wiki entries (rules.md rule 11).
