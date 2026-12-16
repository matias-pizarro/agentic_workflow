# The Zulip bridge: team.sh between hosts

With seats on more than one host, `team.sh send`, `go` and `report` keep working as they do on one host. A message for a seat on another host goes through one Zulip channel instead of being typed into a pane. One `tools/zulip-bridge` runs on each host and carries those messages both ways.

## How a message travels

1. **`team.sh` hands it off.** The target is listed in `tools/remote` as `name<TAB>where`, where `where` is the session it runs in. `lead` may be listed too. `team.sh` writes the message to `spool/<target>/out/`, with `from=<sender>` as its first line, and starts no deliverer.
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

    - The typed line always starts with the sender, never `/` or `!`.
    - Line ends become spaces.
    - C0, DEL and C1 characters are removed, and ESC with them.
    - Text past 4000 characters is cut, with a marker.
- **Gos:** `team.sh send` refuses a text that claims the user's go, so a bot's message never carries one. A go reaches a seat only as the user's own message.
- **Channels:** only the conf's channel, and never `seats` in any case, the user's phone channel. Zulip lets a bot post there unsubscribed (postmaster, 1 Dec 2026 22:25), so the bridge refuses it itself.
- **Lifecycle verbs:** topic `bridge@<where>` takes `spawn <name> <cwd> <task file>`, `refresh <seat>` and `retire <seat>`. The bridge runs them through the local `team.sh`, and only when all of these hold:

    - The conf says `lifecycle=yes`. That is a sandbox's bridge, never the user's host's.
    - The sender is the user or the lead's bot, by user id.
    - A new seat's name is lowercase letters only.
    - The paths resolve under the conf's `root`, and never under `/shared`. That holds for a new seat's paths, and for a recorded seat's paths for `refresh` and `retire`.

    Nothing else runs.

    - **A verb's message** is marked handled before it runs, so it never runs twice.
    - **A message for a pane** is marked once `team.sh` has queued it. So a crash in between types it twice, rather than losing it.

## Running it

1. **The conf:** copy `tools/zulip-bridge.conf.example` and fill in:

    - the site and the channel;
    - this host's `where`;
    - the user's Zulip user id;
    - `lead_bot` and `reader`: `reader` is a seat of this host, whose bot reads the channel and posts the bridge's replies;
    - one `bot=` line per seat with a bot, on either host. A seat of this host names its key file, which has mode 0600 and a key of letters and digits only. A seat on another host carries `-`, so each host holds only its own seats' keys.

    The bridge refuses to start otherwise.

2. **The seats elsewhere:** list them in `tools/remote`.
3. **Start it** in a tmux window of its own:

    ```
    tools/zulip-bridge <conf>
    ```

    - **One bridge runs per spool.** Its pid is in `spool/bridge.lock`, and a bridge that exits removes the lock.
    - **After a crash,** the next start refuses and names the gone pid. Remove the lock by hand, then start again.

## Not covered

- **Bots and the channel:** postmaster makes them, with the user.
