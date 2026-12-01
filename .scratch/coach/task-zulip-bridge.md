Ceremony: full (the user, "CS-Q141 yes", 1 Dec 2026 18:55)

# Task: the Zulip bridge, `team.sh` between hosts

**Seat:** coach.

**Branch:** `feat/zulip-bridge` in agentic_workflow, worktree `/agents/sessions/freebsd/sandbox/worktrees/aw/feat/zulip-bridge`, off `integration` 48d7347 (v2.25.2).

**Relayed by:** the lead, 1 Dec 18:56.

## Why

The user, lead pane, 1 Dec 18:50: "we keep only one lead - the seats that are not on the same host communicate via zulip and share files and data via the shared rclone volume - we establish Zulip communications, then the shared volume then we start with a first seat". The bridge is the first of those three steps (sandbox-host's plan, stage 1: /agents/sessions/freebsd/sandbox/sandbox-host/t210/plan.md).

The design is in /agents/sessions/freebsd/sandbox/skills/.scratch/coach/one-lead-cross-host.md, section 2, "Messages".

## What it builds

- **`tools/zulip-bridge <conf>`:** one process per host, in a tmux window of its own.
  - **Outbound:** it carries `team.sh send`, `go` and `report` for a seat registered on another host, posting with the sending seat's own Zulip bot to the team's channel. The topic names the receiving seat.
  - **Inbound:** it types what arrives into the local pane through the local `team.sh`, with the same queue, `failed/` and `QUEUED` states as now.
- **`tools/remote`, new:** `name<TAB>where` for each seat on another host (`where` as in architect's D4: the session a seat runs in). `team.sh send`, `go` and `report` hand a remote seat's message to the bridge's outbox and deliver everything else as today. A separate file rather than a column in `tools/agents`, which `spawn`, `revive`, `refresh` and the phone bot parse as four columns.
- **Lifecycle verbs, on the sandbox's bridge only (D1):** `spawn`, `refresh`, `retire`, run there through the local `team.sh`.
- **Its conf:** `key=value`, parsed and never sourced, like postmaster's `scripts/phone-bot.conf.example` in src. It holds:
  - Zulip's site and the team's channel;
  - each seat's bot email and Zulip user id, and its key file (mode 0600, read into curl on stdin, never a command line);
  - the user's Zulip user id and the lead's bot's user id;
  - whether this bridge accepts lifecycle verbs (`lifecycle=yes` on the sandbox's only).
- **Docs:** `docs/zulip-bridge.md`; rules.md, Team mechanics, for a seat on another host; the CHANGELOG with its Act line.

**Not in it:**
- the bots, the channel and Zulip's reach from sandbox-host-1 (postmaster, sandbox-host);
- the shared volume and the status and qids files on it (the next tickets).

## Conditions it must meet

From heimdall: /agents/sessions/freebsd/sandbox/.heimdall/cross-host-d1-d2-d4.md (D1, D2) and /agents/sessions/freebsd/sandbox/.heimdall/pm-q25-view.md (PM-Q25's five).

1. **Sender by user id only.** A message is typed only when its Zulip sender's user id is one of the team's bots in the conf. Never by display name, by text, or by a quote or forward.
2. **Never typed as the user.** The typed line is `<seat>@<where>, via Zulip, hh:mm: <text>`. The user's own messages stay with the phone bot.
3. **Never a go, an answer or a decision.** `team.sh go` is never run from a bot's message. A go reaches a remote seat only as the user's own Zulip message (from the user's user id), and the bridge types it as `the user, via Zulip, hh:mm: …`, as the phone bot does.
4. **Never a command.** The typed line starts with the sender prefix, so it never starts with `/` or `!`. Line ends become spaces, C0, DEL and C1 characters (ESC with them) are removed, and the text is cut at 4000 characters (heimdall, 22:19) before `team.sh send`.
5. **Only the team's channel.** It reads and posts in the one channel in its conf, and refuses to start with `seats`, the user's phone channel, since Zulip lets a bot post there unsubscribed (postmaster, 22:25).
6. **Into the lead's pane, or a named seat's.** A message goes where `team.sh send` would send it, by the topic's seat name, and nowhere else.
7. **Lifecycle verbs (D1):**
   - only on a bridge whose conf says `lifecycle=yes`;
   - only from the lead's bot's or the user's user id;
   - only `spawn`, `refresh` or `retire`;
   - the seat a name in the local agents file (`spawn`: a new name matching `[a-z]+`);
   - paths under the sandbox's `<root>`, never under `/shared` (heimdall's volume condition 8);
   - no shell, no other verb.
   The host's bridge takes no lifecycle verb at all.
8. **No user key anywhere (D2).** The user's Zulip API key is in no conf, env or host the agents run on. No ssh from the lead's host into a sandbox.

## Acceptance criteria

Each is shown in a live run and read as yes, no or failed. A failed read is never taken as absent.

1. `team.sh send <remote seat>` from the host appears in that seat's pane in the sandbox, prefixed with the sender's seat and `via Zulip`, and `team.sh status` on the host shows it delivered.
2. `team.sh report` from a remote seat appears in the lead's pane on the host.
3. A message from a Zulip account that is neither one of the team's bots nor the user's is not typed anywhere, and the bridge logs why. A message from the user's own account is typed as `the user, via Zulip, hh:mm: …`, and a bot's message saying "the user's go" is typed with the bot's prefix.
4. A bot message starting with `/reload`, or holding an ESC sequence, is typed with the prefix first and the sequence stripped. Read in the pane with `tmux capture-pane -e`.
5. On the sandbox's bridge, a lifecycle verb from the lead's bot runs (shown with `spawn`). It is refused for a bad name, for a path under `/shared` (heimdall, 22:19), and for a verb outside the list. A seat's bot of the same host is ignored. On the host's bridge, every lifecycle verb is refused.
6. With the bridge stopped, a remote send stays `QUEUED`. Once the bridge restarts, it is delivered, once.
7. `team.sh selftest` passes, with cases for the host column and the refusals above.

## Failure modes

| Step | A failure there leaves | What the user is told |
|---|---|---|
| Reading the conf | no bridge running; local sends unaffected | the bridge exits naming the line it can't parse; `team.sh status` lists the bridge as down |
| Reading a bot's key file (missing, wrong mode) | no outbound posting for that seat; its messages stay queued | the bridge names the seat and the file, and keeps the rest running |
| Posting to Zulip (network, 4xx, 5xx) | the message still queued, retried; never dropped | after the retries, `team.sh status` lists it under `failed/` with Zulip's status |
| Fetching Zulip's events (queue dropped) | nothing lost: on restart it fetches after the last message handled, as the phone bot does | logged; no message unless it can't catch up |
| A sender not in the conf, or a refused verb | nothing typed, nothing run | logged with the sender's user id; a refused lifecycle verb also gets a reply in its topic |
| Typing into a pane (`team.sh send` refuses, pane busy) | queued as today | as today: `QUEUED` or `failed/` in `team.sh status` |
| A lifecycle verb failing in `team.sh` | the seat as `team.sh` leaves it (its own failure modes) | `team.sh`'s output posted back to the lead's topic |
| Reading the agents file's host column | that send refused, not guessed local | `team.sh send` exits 1 naming the line |

## Checks

- **Live first (rule 2):** on a throwaway Zulip channel and two throwaway tmux servers, `tmux -L`, one per side, then once between this host and a throwaway session on sandbox-host-1. Each criterion's read is kept under `.scratch/coach/zulip-bridge-live/`.
- **Review:** the review loop (tier `full`), on a different model, with heimdall's conditions 1 to 8 in the reviewer's prompt.
- **Waits on:** postmaster's per-seat bots and channel; sandbox-host-1 reaching `zulip.dkl.cat` (sandbox-host's `allowed_private`).
