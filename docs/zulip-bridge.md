# The Zulip bridge: team.sh between hosts

With seats on more than one host, `team.sh send`, `go` and `report` keep working as they do on one host. A message for a seat on another host goes through one Zulip channel instead of being typed into a pane. One `tools/zulip-bridge` runs on each host and carries those messages both ways.

## How a message travels

1. **`team.sh` hands it off.** The target is listed in `tools/remote` as `name<TAB>where` (`where`: the session it runs in; `lead` may be listed too). `team.sh` writes the message to `spool/<target>/out/`, its first line `from=<sender>`, and starts no deliverer.
2. **The sender's bridge posts it** to the channel. The topic is the target's name, posted by the sending seat's own bot. A message that can't be posted fails:
    - **When:** after `TEAM_WAIT` seconds, or at once when the host has no bot for the sender. It moves to `spool/<target>/failed/`, its reason first.
    - **The sender is told:** the bridge sends it a notice, in its own pane, through the local `team.sh send`, when it is a seat of that host. A notice that can't be sent is written to the bridge's log.
    - **`team.sh status`** lists it as `FAILED`.
3. **The target's bridge types it,** through its own `team.sh send` (or `report`, for the lead), as `<seat>@<where>, via Zulip, hh:mm: <text>`.

`team.sh status` lists each message waiting in an outbox as `VIA BRIDGE`, and says `NO BRIDGE` when none runs.

## What the bridge refuses

These are heimdall's conditions (D1, D2 and PM-Q25's five).

- **Senders:** a message is typed only when its Zulip sender's user id is a team bot in the conf, or the user's own id (typed as `the user, via Zulip, hh:mm: …`). Every other sender is ignored and logged.
- **Its own host's bots:** a message from the bot of a seat on its own host is never taken in. Those bots post only what this bridge sends away, so no reply can loop.
- **Commands and keys:**
  - the typed line always starts with the sender, never `/` or `!`;
  - line ends become spaces;
  - C0, DEL and C1 characters are removed, ESC with them;
  - text past 4000 characters is cut, with a marker.
- **Gos:** `team.sh send` refuses a text that claims the user's go, so a bot's message never carries one. A go reaches a seat only as the user's own message.
- **Channels:** only the conf's channel, and never `seats` in any case, the user's phone channel. Zulip lets a bot post there unsubscribed (postmaster, 1 Dec 2026 22:25), so the bridge refuses it itself.
- **Lifecycle verbs:** topic `bridge@<where>` takes `spawn <name> <cwd> <task file>`, `refresh <seat>` and `retire <seat>`, run through the local `team.sh`, only where:
  - the conf says `lifecycle=yes` (a sandbox's bridge; never the user's host);
  - the sender is the user or the lead's bot, by user id;
  - a new seat's name is lowercase letters only;
  - paths resolve under the conf's `root` and never under `/shared`: a new seat's, and a recorded seat's for `refresh` and `retire`.

  Nothing else runs. A verb's message is marked handled before it runs, so it never runs twice; a message for a pane is marked once `team.sh` has queued it, so a crash in between types it twice rather than losing it.

## Running it

1. **The conf:** copy `tools/zulip-bridge.conf.example` and fill in:
   - the site and the channel;
   - this host's `where`;
   - the user's Zulip user id;
   - `lead_bot` and `reader` (a seat of this host, whose bot reads the channel and posts the bridge's replies);
   - one `bot=` line per seat with a bot, on either host. A seat of this host names its key file (mode 0600, the key letters and digits only); a seat on another host carries `-`, so each host holds only its own seats' keys. The bridge refuses to start otherwise.
2. **The seats elsewhere:** list them in `tools/remote`.
3. **Start it** in a tmux window of its own:
   ```
   tools/zulip-bridge <conf>
   ```
   One bridge runs per spool: its pid is in `spool/bridge.lock`. A bridge that exits removes the lock. After a crash, the next start refuses and names the gone pid; remove the lock by hand, then start again.

## Not covered

- **Bots and the channel:** postmaster makes them, with the user.
- **Seat state on the shared volume:** that comes later (`.scratch/coach/one-lead-cross-host.md`). Until then, the board shows only the seats of its own host.
