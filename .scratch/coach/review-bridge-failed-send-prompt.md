# Review: the bridge reports a failed post to its sender (one code-review pass, tier `script`)

**Repo:** `/agents/sessions/freebsd/sandbox/worktrees/aw/fix/254-bridge-failed-send` (read only).

**The diff:** `git -C /agents/sessions/freebsd/sandbox/worktrees/aw/fix/254-bridge-failed-send diff 68dc09f 45d0a1e` (one commit: `tools/zulip-bridge`, `docs/zulip-bridge.md`).

**The spec (Vikunja task 254):**

- When `tools/zulip-bridge` can't post an outbox message (no bot for the sender, a refused key, Zulip's error), it also queues a local message to the sender with `team.sh send`, naming the target, the error and the failed file.
- `team.sh status` lists failed outbox messages (it already lists every `spool/*/failed/*` as `FAILED`).
- Why: 19 host seats' messages to a remote seat failed silently overnight, while `team.sh` printed "queued via the Zulip bridge".
- If it fails: a failed send stays silent to its sender, as today; the message is still in `failed/`.

**Context:**

- `tools/team.sh` (POSIX sh, FreeBSD) writes a remote target's message to `spool/<target>/out/`, its first line `from=<seat>`; the bridge's outbound loop posts it as that seat's bot, and moves it to `failed/` at once when this host has no bot for the sender, or after `TEAM_WAIT` seconds otherwise.
- `team.sh send <name> <text>` queues a message for a local seat's pane; it refuses text that claims "the user's go".
- The live run: `/agents/sessions/freebsd/sandbox/runs/coach-bridge-failed-send/` (`run.sh`, `before.txt` on the old bridge, `after.txt` on 45d0a1e). A fake Zulip on 127.0.0.1 (`fake-zulip.mjs`) lets the bridge start; the path under test never calls Zulip.

**Weigh as findings, beside gaps:**

- **Over-build:** code that the spec or a simpler design makes unnecessary. Name what to delete.
- **Impact:** rate each finding high, medium or low, by what goes wrong for the seat whose message failed.
- **Failed reads:** a failure of the notice itself must not be silent, and must not stop the bridge.
- **Layout:** the comments and the doc show their structure by their layout.

**Report:** each finding with the file and line, what goes wrong, its impact, and a fix or a deletion. Under 300 words. Write nothing to disk.
