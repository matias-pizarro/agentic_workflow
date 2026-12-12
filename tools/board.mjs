#!/usr/bin/env node
// The team board (.scratch/team-board/perimeter.md, TB-Q1 to TB-Q17): full-screen
// tables of the seats, their tasks and what the operator tracks, redrawn as
// they change. It reads only; its one write is through team.sh refresh or
// retire, after a typed y (TB-Q14, TB-Q37).
//
// USAGE
//   board.mjs          split this tmux pane into the board's 2x2 grid
//                      (CO-Q123): seats over worktrees on the left; tasks over
//                      runs, then PRs over closed tasks, on the right;
//                      Ctrl-C closes every pane
//   board.mjs <view>   one table only: seats, tasks, worktrees, runs, prs or closed
//   board.mjs <view> --once
//                      print that table once as Markdown, for the lead; exit 0,
//                      or 1 when a read failed (printed), or 2 for a missing variable
//   board.mjs open     start the board in window 0 of the lead's tmux session, the
//                      other windows moving up one, unless a window named
//                      board exists; team.sh revive --all runs it (TB-Q20, TB-Q29);
//                      then moves the pane with @role=phone-bot below the
//                      board, 4 rows, full width, unless it is there (CS-Q117)
//
// Seats (TB-Q1 to TB-Q5, TB-Q16): every seat recorded in team.sh's registry
// (tools/agents) that has a tmux window, and the lead (the pane with
// @role=lead). Each seat's fields are the window options open-questions.ts
// publishes at each turn's end (@state, @for, @open, @worst, @ask, @ctx,
// @working, @todo, @wait); a window without @state is read from its pane's
// last STATUS line instead. Waiting-for is @for, else derived from the state
// (PM, lead, or the first seat named in ask=). A seat with @working set shows
// state working and no waiting-for, as its tab shows only ⚡: its @state and
// @for are the previous turn's (the user, 21 Nov 2026 16:51). "Created" is the seat's spawn
// line in the ledger, else its earliest line; "refreshed" the first start
// line of its current session. The column ✎ marks a seat whose input box
// holds typed text, so team.sh holds its messages until it's sent or cleared,
// and shows ? where the box can't be read (CS-Q150).
// Remote seats (task 256; CO-Q173, the user, 4 Dec 2026 16:09): when
// TEAM_STATUS_DIR names the shared volume's status folder, each seat
// tools/remote lists (TEAM_REMOTE, default beside team.sh) without a local
// window shows as <seat>@<where>, from the file its open-questions.ts writes
// there at each turn's end. A file older than 10 minutes shows as stale, an
// absent or unreadable one as ?. The board plays the signal for a remote seat
// newly waiting-for-PM, unless it is muted: the global option @beep-<seat>
// (on or off), else @beep-all, which /beep-from and /mute set (beep.ts).
// Tasks (TB-Q7 to TB-Q11): the undone tasks of a Vikunja project that have a
// live seat (a seat:<name> label, else a title ending in "(<name>)"), plus
// those outside the Backlog bucket; worst status first, then by #. Read by
// GET on Vikunja's REST API every 60 s; a failed read keeps the last table.
//
// Environment: TEAM_AGENTS and TEAM_LEDGER override the registry and the
// ledger (default: beside the team.sh named by the tmux option @team-sh, and
// the option @team-ledger). VIKUNJA_URL and VIKUNJA_PROJECT (its id) enable
// the tasks table; VIKUNJA_TOKEN_FILE names the token file, read at each
// fetch (default: the sandbox bot's, ~/.config/sandbox/vikunja-agents-jail.token,
// TB-Q11, TB-Q28). External text (titles, ask=) is drawn with its control
// characters removed (TB-Q21), and long rows are clipped at the pane's edge
// (TB-Q22). A variable not in the environment is read from board.conf beside
// the registry, one KEY=value per line, for a board reopened by revive, which
// has no operator's shell to inherit from. TEAM_TMUX names a separate tmux
// server (tmux -L), as for team.sh. Seats are polled every 2 s; the screen is redrawn when anything
// changed, and each minute for the times.
//
// THE VIEWS THE OPERATOR TRACKS (CO-Q123 to CO-Q127, 3 Dec 2026)
// Each a pane of its own; a failed read shows in red, never as an empty table.
//   worktrees  every worktree but the main checkouts of the repos BOARD_REPOS
//              names (paths, space-separated), against BOARD_BASE (default
//              origin/integration): commits ahead, last commit, state, and a
//              recommendation by a fixed rule (recommend()). A worktree is
//              superseded when its owner or the lead marks it, with
//              git config branch.<branch>.superseded "<why>", or when the
//              task its branch names (<kind>/<task id>-<slug>) is done while
//              the branch holds unmerged commits or uncommitted files.
//   runs       pi-subagents' async runs not yet ended, each named by the seat
//              whose session started it; a run whose process is gone in red.
//   prs        open PRs and those merged in 7 days (among the 100 closed ones
//              updated last) of the repos BOARD_GITHUB_REPOS names
//              (owner/name), read with the read-only token in
//              BOARD_GITHUB_TOKEN_FILE (default
//              ~/.config/sandbox/github-board-ro.token), sent to
//              api.github.com only.
//   closed     the project's tasks done in 7 days, newest first, with the
//              author of the comment nearest the closing, and whether it
//              @mentions someone (CO-Q122 (a)).
//
// Keys (TB-Q14, TB-Q15), in each table: ↑ ↓ select a row; < > move the sort
// column, s reverses it; / filters the rows by text (Enter keeps it, Esc
// clears it); Ctrl-C quits. In the seats table, r refreshes and R retires the
// selected seat, after a typed y, through team.sh refresh <seat> "board: r
// <seat>" "board pane hh:mm" and team.sh retire <seat>; R does nothing on the
// lead, and retire never passes --no-checkout.
//
// An error nothing caught, or a rejection nothing handled, is appended to
// board-crash.log in the team's spool (TEAM_SPOOL, else beside team.sh) with
// the time, the view and its stack, and printed; then the view exits, as
// before, without the cleanup a signal runs (task 319).
//
// In the worktrees table, D requests the selected worktree's deletion, after a
// typed y (task 244, CO-Q157 (c)). The board deletes nothing: it sends the
// lead, with team.sh send lead, a request for the owning seat to leave the
// directory and raise any objection; otherwise to check that the tip is in
// BOARD_BASE, asking the user if it isn't, then remove the worktree and its
// branch (CO-Q159).
import { spawn, spawnSync } from "node:child_process";
import { appendFileSync, readdirSync, readFileSync, statSync, writeSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const SEP = "\x1f";

function tmux(args) {
	const server = process.env.TEAM_TMUX ? ["-L", process.env.TEAM_TMUX] : [];
	const r = spawnSync("tmux", [...server, ...args], { encoding: "utf8" });
	return r.status === 0 ? r.stdout : undefined;
}

// --- data: the seats -------------------------------------------------------

const STATUS_LINE = /^[ \t]*`?STATUS seat=\S+ state=(\S+)(?: for=(\S+))? open=(\d+)(?: worst=(high|medium|low))?(?=[\s`]|$)/gmu;

// The last STATUS line in a pane's text, as the fields the options carry.
export function scrapeStatus(text) {
	const last = [...text.matchAll(STATUS_LINE)].at(-1);
	if (!last) return undefined;
	const line = text.slice(last.index).split("\n")[0];
	return { state: last[1], for: last[2] ?? "", open: last[3], worst: last[4] ?? "", ask: line.match(/ ask="([^"]*)"?/u)?.[1] ?? "" };
}

// Who a seat waits for: its for= field, else derived from its state (TB-Q2 (a), TB-Q3).
export function waitingFor(state, forField, ask, seatNames) {
	if (forField) return forField;
	if (state === "waiting-for-PM") return "PM";
	if (state === "ready-for-lead") return "lead";
	if (state === "waiting-for-seat") {
		const words = (ask ?? "").split(/[^A-Za-z0-9._-]+/).map((w) => w.replace(/\.+$/, ""));
		return words.find((w) => seatNames.includes(w)) ?? "seat?";
	}
	// A blocked seat waits on the operator; its ask says why, e.g. "turn failed: ..." (CO-Q3).
	if (state === "blocked") return ask ? `PM: ${ask}` : "PM";
	return "";
}

// The ledger's lines as [time ms, event, seat, session id].
export function parseLedger(text) {
	return text.split("\n").filter(Boolean).map((line) => {
		const [stamp, event, seat, id] = line.split("\t");
		const m = stamp?.match(/^(\d{4})-(\d\d)-(\d\d) (\d\d):(\d\d):(\d\d)/);
		const at = m ? new Date(+m[1], +m[2] - 1, +m[3], +m[4], +m[5], +m[6]).getTime() : NaN;
		return { at, event, seat, id };
	}).filter((l) => !Number.isNaN(l.at));
}

// When a seat was created and when its current session started (TB-Q5).
export function seatTimes(ledger, seat, sessionId) {
	const mine = ledger.filter((l) => l.seat === seat);
	const created = (mine.find((l) => l.event === "spawn") ?? mine[0])?.at;
	const refreshed = sessionId ? mine.find((l) => l.event === "start" && l.id === sessionId)?.at : undefined;
	return { created, refreshed };
}

// "2d 3h 15m", the days only when above 0 (TB-Q5); "?" when unknown.
export function since(at, now) {
	if (at === undefined || Number.isNaN(at)) return "?";
	const m = Math.max(0, Math.floor((now - at) / 60000));
	const d = Math.floor(m / 1440);
	const h = Math.floor((m % 1440) / 60);
	return `${d > 0 ? `${d}d ` : ""}${h}h ${m % 60}m`;
}

function teamPaths() {
	const teamSh = tmux(["show", "-gv", "@team-sh"])?.trim();
	const agents = process.env.TEAM_AGENTS ?? (teamSh ? join(dirname(teamSh), "agents") : undefined);
	const ledger = process.env.TEAM_LEDGER ?? tmux(["show", "-gv", "@team-ledger"])?.trim();
	const remote = process.env.TEAM_REMOTE ?? (teamSh ? join(dirname(teamSh), "remote") : undefined);
	return { agents, ledger, remote };
}

// --- data: the remote seats (task 256) -------------------------------------

const STALE_AFTER = 10 * 60000;

// tools/remote's lines, "<seat><TAB><where>", as [seat, where].
export function remoteSeats(text) {
	return text.split("\n").map((line) => line.split("\t")).filter(([seat, where]) => seat && where && !seat.startsWith("#"));
}

// Each remote seat's status file: its text, or undefined when it can't be read.
function readRemoteRaw(remotePath) {
	const folder = process.env.TEAM_STATUS_DIR;
	if (!folder || !remotePath) return [];
	return remoteSeats(readOr(remotePath, "")).map(([seat, where]) => ({ seat, where, text: readOr(join(folder, seat), undefined) }));
}

// The rows of the remote seats, skipping a seat with a local window.
export function buildRemoteSeats(entries, localSeats, now, seatNames) {
	const rows = [];
	for (const { seat, where, text } of entries) {
		if (localSeats.includes(seat)) continue;
		let record;
		try {
			record = text === undefined ? undefined : JSON.parse(text);
		} catch {
			record = undefined;
		}
		const at = Date.parse(record?.at ?? "");
		const known = record && typeof record.state === "string" && !Number.isNaN(at);
		const stale = known && now - at > STALE_AFTER;
		const state = !known ? "?" : stale ? `stale ${since(at, now)}` : record.state;
		const current = known && !stale;
		rows.push({
			seat: `${seat}@${where}`,
			remote: seat,
			// The state the seat reported, when its file is current: what the signal compares.
			reported: current ? record.state : undefined,
			icon: !current ? "" : state === "waiting-for-PM" ? "✋" : state === "ready-for-lead" || state === "waiting-for-seat" ? "⏳" : "",
			typed: "",
			ctx: known && record.ctx ? `${Math.round(Number(record.ctx))}%` : "?",
			state,
			open: known ? String(record.open ?? "?") : "?",
			worst: known ? (record.worst ?? "") : "",
			for: current ? waitingFor(state, record.for ?? "", record.ask ?? "", seatNames) : "",
			created: "?",
			refreshed: "?",
			ask: known ? (record.ask ?? "") : text === undefined ? "no status file" : "status file unreadable",
		});
	}
	return rows;
}

// The remote seats newly waiting-for-PM: the state each reported was another
// at its previous current read; stale and unreadable reads are skipped, so
// they never make a seat still waiting look new. Updates previous: a seat
// first seen is recorded silently, and one no longer a remote row forgotten.
export function newlyWaiting(previous, rows) {
	const remoteRows = rows.filter((row) => row.remote);
	for (const seat of [...previous.keys()]) if (!remoteRows.some((row) => row.remote === seat)) previous.delete(seat);
	const waiting = [];
	for (const row of remoteRows) {
		if (row.reported === undefined) continue;
		if (row.reported === "waiting-for-PM" && previous.has(row.remote) && previous.get(row.remote) !== "waiting-for-PM") waiting.push(row.remote);
		previous.set(row.remote, row.reported);
	}
	return waiting;
}

const SIGNAL = "for i in 1 2 3; do timeout 5 beep; sleep 0.3; done";

// Whether the signal is on for a remote seat: @beep-<seat>, else @beep-all.
function remoteSwitchedOn(seat) {
	const own = tmux(["show", "-gv", `@beep-${seat}`])?.trim();
	if (own === "on" || own === "off") return own === "on";
	return tmux(["show", "-gv", "@beep-all"])?.trim() === "on";
}

function readOr(path, fallback) {
	try {
		return readFileSync(path, "utf8");
	} catch {
		return fallback;
	}
}
function stamp(path) {
	try {
		const s = statSync(path);
		return `${s.mtimeMs}:${s.size}`;
	} catch {
		return "absent";
	}
}

const WINDOW_FORMAT = ["window_index", "window_name", "@state", "@for", "@open", "@worst", "@ask", "@ctx", "@working", "@todo", "@wait"]
	.map((f) => `#{${f}}`).join(SEP);

const capture = (target) => tmux(["capture-pane", "-p", "-J", "-S", "-2000", "-t", target]) ?? "";

// A pi pane's input box, read as team.sh's input_box reads it: the lines
// between the last line made only of pi's rule (and spaces) and the nearest
// rule above it, which may carry a label. "typed" when they hold any
// non-space character, "empty" when not, "unreadable" when the screen can't
// be read or holds no box: a failed read is never taken as empty (CS-Q150).
const RULE = "─";
export function inputBox(screen) {
	if (screen === undefined) return "unreadable";
	const lines = screen.split("\n");
	const isRule = (s) => s.startsWith(RULE);
	// Only ASCII spaces, tabs and line ends count as blank, as in team.sh (review B1).
	const pure = (s) => isRule(s) && s.replaceAll(RULE, "").replace(/ /g, "") === "";
	let b = lines.length - 1;
	while (b >= 0 && !pure(lines[b])) b--;
	let t = b - 1;
	while (t >= 0 && !isRule(lines[t])) t--;
	if (b < 0 || t < 0) return "unreadable";
	return lines.slice(t + 1, b).join("").replace(/[ \t\n]/g, "") ? "typed" : "empty";
}

// The raw reads one poll makes; their text is also the poll's change
// signature, with the panes scraped because they publish nothing yet (TB-Q26).
function readSeatsRaw() {
	const { agents, ledger, remote: remotePath } = teamPaths();
	const remote = readRemoteRaw(remotePath);
	const remoteSignature = remote.map((entry) => `${entry.seat}@${entry.where}:${entry.text ?? "absent"}`).join(",");
	const windows = tmux(["list-windows", "-F", WINDOW_FORMAT]);
	const panes = tmux(["list-panes", "-s", "-F", ["#{window_index}", "#{@role}", "#{@session-id}", "#{pane_id}"].join(SEP)]);
	const scraped = new Map();
	const lead = (panes ?? "").split("\n").map((l) => l.split(SEP)).find((p) => p[1] === "lead");
	for (const line of (windows ?? "").split("\n").filter(Boolean)) {
		const [idx, , state, , , , , ctx] = line.split(SEP);
		if (state && ctx) continue;
		scraped.set(idx, capture(lead && lead[0] === idx ? lead[3] : idx));
	}
	const scrapedSig = [...scraped].map(([i, t]) => `${i}:${[...t.matchAll(STATUS_LINE)].at(-1)?.[0] ?? ""}`).join(",");
	// Each window's input box: the lead's pane in its window, else the window's active pane.
	const boxes = new Map();
	for (const line of (windows ?? "").split("\n").filter(Boolean)) {
		const idx = line.split(SEP)[0];
		boxes.set(idx, inputBox(tmux(["capture-pane", "-p", "-t", lead && lead[0] === idx ? lead[3] : idx])));
	}
	const boxSig = [...boxes].map(([i, b]) => `${i}:${b}`).join(",");
	return { agents, ledger, windows, panes, scraped, boxes, remote, sig: `${windows}|${panes}|${stamp(agents)}|${stamp(ledger)}|${scrapedSig}|${boxSig}|${remoteSignature}` };
}

export function buildSeats(raw, now, scrape = (idx) => raw.scraped?.get(idx) ?? "") {
	const registry = readOr(raw.agents, "").split("\n").filter(Boolean).map((l) => l.split("\t"));
	const ledger = parseLedger(readOr(raw.ledger, ""));
	const leadPane = (raw.panes ?? "").split("\n").map((l) => l.split(SEP)).find((p) => p[1] === "lead");
	const names = [...registry.map((r) => r[0]), "lead"];
	const rows = [];
	for (const line of (raw.windows ?? "").split("\n").filter(Boolean)) {
		const [idx, name, state, forField, open, worst, ask, ctx, working, todo, wait] = line.split(SEP);
		const isLead = leadPane && leadPane[0] === idx;
		const rec = registry.find((r) => r[0] === name);
		if (!isLead && !rec) continue;
		const seat = isLead ? "lead" : name;
		let f = { state, for: forField, open: open || (state ? "0" : ""), worst, ask };
		let percent = ctx;
		if (!state || !ctx) {
			// Not published yet (no turn ended since the extension loaded): the pane's last STATUS line and pi's footer.
			const text = scrape(idx);
			if (!state) f = scrapeStatus(text) ?? { state: "", for: "", open: "", worst: "", ask: "" };
			if (!ctx) percent = [...text.matchAll(/(\d+(?:\.\d+)?)%\/\d/g)].at(-1)?.[1] ?? "";
		}
		if (working) f = { ...f, state: "working", for: "" };
		const { created, refreshed } = seatTimes(ledger, seat, isLead ? leadPane[2] : rec[3]);
		rows.push({
			seat,
			icon: working ? "⚡" : todo ? "✋" : wait ? "⏳" : "",
			typed: { typed: "✎", unreadable: "?" }[raw.boxes?.get(idx)] ?? "",
			ctx: percent ? `${Math.round(Number(percent))}%` : "?",
			state: f.state || "?",
			open: f.open === "" ? "?" : f.open,
			worst: f.worst,
			for: waitingFor(f.state, f.for, f.ask, names),
			created: since(created, now),
			refreshed: since(refreshed, now),
			createdAt: created,
			refreshedAt: refreshed,
			ask: f.ask,
		});
	}
	const remoteNames = (raw.remote ?? []).map((entry) => entry.seat);
	rows.push(...buildRemoteSeats(raw.remote ?? [], rows.map((row) => row.seat), now, [...names, ...remoteNames]));
	return rows;
}

// --- data: the tasks -------------------------------------------------------

// A seat state's task status and its rank, worst highest (TB-Q8, TB-Q9).
const TASK_STATUS = {
	idle: "idle", done: "idle", working: "working",
	"waiting-for-seat": "waiting for seat", "ready-for-lead": "waiting for seat",
	blocked: "blocked", "waiting-for-PM": "waiting for PM",
};
// "?": a seat whose state cannot be read yet, ranked with idle.
const RANK = { "pending seat": 0, "?": 1, idle: 1, working: 2, "waiting for seat": 3, blocked: 4, "waiting for PM": 5 };

// The seats a task involves: its seat:<name> labels, else the name its title ends with in brackets (TB-Q7).
export function taskSeats(task) {
	const labelled = (task.labels ?? []).map((l) => l.title).filter((t) => t.startsWith("seat:")).map((t) => t.slice(5));
	if (labelled.length) return labelled;
	const m = task.title.match(/\(([A-Za-z0-9._-]+)\)\s*$/);
	return m ? [m[1]] : [];
}

export function buildTasks(tasks, outsideBacklog, seats, baseUrl) {
	// A remote seat is named by its seat name alone, as its labels name it.
	const live = new Map(seats.map((s) => [s.remote ?? s.seat, s]));
	const rows = [];
	for (const t of tasks) {
		const names = taskSeats(t);
		const mine = names.filter((n) => live.has(n)).map((n) => live.get(n));
		if (!mine.length && !outsideBacklog.has(t.id)) continue;
		const status = mine.length
			? mine.map((s) => TASK_STATUS[s.state] ?? "?").reduce((a, b) => (RANK[b] > RANK[a] ? b : a))
			: "pending seat";
		rows.push({
			index: t.index,
			id: t.id,
			name: t.title,
			tier: (t.labels ?? []).map((l) => l.title).find((x) => x.startsWith("tier:"))?.slice(5) ?? "",
			link: `${baseUrl}/tasks/${t.id}`,
			seats: names.join(","),
			status,
			open: mine.reduce((n, s) => n + (Number(s.open) || 0), 0),
			blockedBy: (t.related_tasks?.blocked ?? []).map((b) => `#${b.index}`).join(","),
		});
	}
	return rows;
}

const tokenFile = () => process.env.VIKUNJA_TOKEN_FILE || join(homedir(), ".config/sandbox/vikunja-agents-jail.token");

async function vikunja(path) {
	const token = readFileSync(tokenFile(), "utf8").trim();
	const r = await fetch(`${process.env.VIKUNJA_URL}/api/v1${path}`, { headers: { Authorization: `Bearer ${token}` }, signal: AbortSignal.timeout(20000) });
	if (!r.ok) throw new Error(`GET ${path}: HTTP ${r.status}`);
	return { body: await r.json(), pages: Number(r.headers.get("x-pagination-total-pages") ?? 1) };
}

// Every page of a list, 50 a page.
async function vikunjaAll(path) {
	const items = [];
	for (let page = 1, pages = 1; page <= pages; page++) {
		const r = await vikunja(`${path}${path.includes("?") ? "&" : "?"}per_page=50&page=${page}`);
		items.push(...r.body);
		pages = r.pages;
	}
	return items;
}

// The project's undone tasks and the ids of those outside Backlog.
async function fetchTasks() {
	const p = process.env.VIKUNJA_PROJECT;
	const { body: views } = await vikunja(`/projects/${p}/views`);
	const list = views.find((v) => v.view_kind === "list");
	const kanban = views.find((v) => v.view_kind === "kanban");
	if (!list || !kanban) throw new Error("the project has no list or no kanban view");
	const tasks = await vikunjaAll(`/projects/${p}/views/${list.id}/tasks?filter=done%3Dfalse`);
	const { body: buckets } = await vikunja(`/projects/${p}/views/${kanban.id}/tasks?filter=done%3Dfalse`);
	const outside = new Set(buckets.filter((b) => b.title !== "Backlog").flatMap((b) => (b.tasks ?? []).map((t) => t.id)));
	return { tasks, outside };
}

// --- data: the worktrees (CO-Q127) ------------------------------------------

const DAY = 86400000;

function git(dir, args) {
	const r = spawnSync("git", ["-C", dir, ...args], { encoding: "utf8", timeout: 20000 });
	return { ok: r.status === 0, status: r.status, out: r.stdout ?? "" };
}

// `git worktree list --porcelain` as { path, branch, prunable }, the main checkout first.
export function parseWorktrees(text) {
	return text.split(/\n\n+/).filter((b) => b.startsWith("worktree ")).map((b) => {
		const lines = b.split("\n");
		const field = (k) => lines.find((l) => l === k || l.startsWith(`${k} `))?.slice(k.length + 1);
		return { path: field("worktree"), branch: field("branch")?.replace(/^refs\/heads\//, ""), prunable: field("prunable") !== undefined };
	});
}

// The recommendation and its rationale, by a fixed rule (CO-Q127): an unread
// field asks, a superseded mark deletes, uncommitted files keep, 0 ahead
// deletes, commits ahead keep, unless the last commit is over 7 days old.
export function recommend(w, now) {
	if (w.unread) return { rec: "ask", why: `unreadable: ${w.unread}` };
	if (w.superseded) return { rec: "delete", why: `superseded: ${w.superseded}${w.dirty ? "; uncommitted files" : ""}` };
	// The branch's task closed with work left on the branch (CO-Q146); merged and clean stays "merged".
	if (w.taskClosed && (w.dirty || w.ahead > 0)) return { rec: "delete", why: `superseded: task ${w.taskId} closed${w.dirty ? "; uncommitted files" : ""}` };
	if (w.dirty) return { rec: "keep", why: "uncommitted files" };
	if (w.ahead === 0) return { rec: "delete", why: "merged" };
	const unmerged = `${w.ahead} unmerged commit${w.ahead === 1 ? "" : "s"}`;
	if (now - w.lastAt > 7 * DAY) return { rec: "ask", why: `stale: ${unmerged}, last commit ${Math.floor((now - w.lastAt) / DAY)}d ago` };
	return { rec: "keep", why: unmerged };
}

// A work item's branch is named <kind>/<task id>-<slug>, e.g. feat/240-board-views (CO-Q146).
export const taskOf = (branch) => branch?.match(/^[a-z]+\/(\d+)-/)?.[1];

// Each numbered branch's task read from Vikunja: a task done marks the row
// (recommend()); a task that can't be read is an error, its row unchanged.
async function linkTasks(result, now) {
	const numbered = result.rows.filter((r) => r.taskId);
	if (!numbered.length) return result;
	if (!process.env.VIKUNJA_URL) return { ...result, note: "VIKUNJA_URL not set, so branches' tasks are unread" };
	for (const r of numbered) {
		try {
			r.taskClosed = Boolean((await vikunja(`/tasks/${r.taskId}`)).body.done);
			Object.assign(r, recommend(r, now));
		} catch (e) {
			result.errors.push(`${r.repo} ${r.branch}: task ${r.taskId} read failed ${e.message}`);
		}
	}
	return result;
}

// Every worktree but the main checkout of each repo, against the base ref.
// A repo that can't be listed, and each field that can't be read, is an error.
export function readWorktrees(repos, base, now) {
	const rows = [];
	const errors = [];
	for (const repo of repos) {
		const name = repo.replace(/\/+$/, "").split("/").at(-1);
		const list = git(repo, ["worktree", "list", "--porcelain"]);
		if (!list.ok) {
			errors.push(`${name}: git worktree list failed`);
			continue;
		}
		for (const wt of parseWorktrees(list.out).slice(1)) {
			const w = { repo: name, repoDir: repo, branch: wt.branch ?? `(detached) ${wt.path.split("/").at(-1)}`, named: wt.branch !== undefined, path: wt.path, taskId: taskOf(wt.branch) };
			const ahead = git(wt.path, ["rev-list", "--count", `${base}..HEAD`]);
			const last = git(wt.path, ["log", "-1", "--format=%ct"]);
			const status = git(wt.path, ["status", "--porcelain"]);
			// git config exits 1 for a key that isn't set: absent, not a failed read.
			const mark = wt.branch ? git(repo, ["config", "--get", `branch.${wt.branch}.superseded`]) : { ok: false, status: 1, out: "" };
			const unread = [wt.prunable && "its directory is gone", !ahead.ok && "commits ahead", !last.ok && "last commit", !status.ok && "state", !mark.ok && mark.status !== 1 && "superseded mark"].filter(Boolean);
			w.ahead = ahead.ok ? Number(ahead.out.trim()) : undefined;
			w.lastAt = last.ok ? Number(last.out.trim()) * 1000 : undefined;
			w.dirty = status.ok ? status.out.trim() !== "" : undefined;
			w.superseded = mark.ok ? mark.out.trim() : "";
			w.unread = unread.join(", ");
			if (w.unread) errors.push(`${name} ${w.branch}: unreadable: ${w.unread}`);
			const { rec, why } = recommend(w, now);
			rows.push({
				...w,
				aheadText: w.ahead === undefined ? "?" : String(w.ahead),
				last: since(w.lastAt, now),
				state: w.dirty === undefined ? "?" : w.dirty ? "dirty" : "clean",
				rec,
				why,
			});
		}
	}
	return { rows, errors };
}

// --- data: the subagent runs in flight (CO-Q125) ------------------------------

const ENDED = new Set(["complete", "failed", "stopped"]);

// pi-subagents keeps each async run (single, chain, parallel, workflow) under
// <tmp>/pi-subagents-uid-<uid>/async-subagent-runs/<id>/status.json.
function runsDir() {
	const root = process.env.PI_SUBAGENTS_TEMP_ROOT?.trim() || join(tmpdir(), `pi-subagents-uid-${process.getuid()}`);
	return join(root, "async-subagent-runs");
}

function alive(pid) {
	if (!pid) return undefined;
	try {
		process.kill(pid, 0);
		return true;
	} catch (e) {
		return e.code === "EPERM";
	}
}

// The runs not yet ended, each named by the seat whose session started it
// (its pane's @session-id). A status.json that can't be parsed is an error; a
// run folder without one is a run that never started, left out. No runs
// folder at all is said in grey: no run has started, or it is elsewhere.
export function readRuns(dir, seatOf, now) {
	let ids;
	try {
		ids = readdirSync(dir);
	} catch (e) {
		if (e.code === "ENOENT") return { rows: [], errors: [], note: `no runs folder yet: ${dir}` };
		return { rows: [], errors: [`runs: ${dir} unreadable: ${e.code}`] };
	}
	const rows = [];
	const bad = [];
	// Dot entries (.active-runs, .terminal-runs) are pi-subagents' indexes, not runs.
	for (const id of ids.filter((i) => !i.startsWith("."))) {
		const file = join(dir, id, "status.json");
		let s;
		try {
			s = JSON.parse(readFileSync(file, "utf8"));
		} catch (e) {
			if (e.code !== "ENOENT") bad.push(id.slice(0, 8));
			continue;
		}
		if (ENDED.has(s.state)) continue;
		const uuid = String(s.sessionId ?? "").match(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}(?=\.jsonl$)/)?.[0];
		const up = alive(s.pid);
		rows.push({
			id: id.slice(0, 8),
			seat: (uuid && seatOf.get(uuid)) ?? "?",
			mode: s.mode ?? "?",
			agents: [...new Set((s.steps ?? []).map((st) => st.agent).filter(Boolean))].join(","),
			state: up === false ? `${s.state ?? "?"} (pid gone)` : s.state ?? "?",
			started: since(s.startedAt, now),
			startedAt: s.startedAt,
			cwd: s.cwd ?? "",
		});
	}
	return { rows, errors: bad.length ? [`runs: ${bad.length} status.json unreadable (${bad.slice(0, 3).join(", ")}${bad.length > 3 ? ", …" : ""})`] : [] };
}

// Each seat's session id, from its pane's @session-id; undefined when tmux can't be read.
function seatSessions() {
	const panes = tmux(["list-panes", "-s", "-F", ["#{window_name}", "#{@role}", "#{@session-id}"].join(SEP)]);
	if (panes === undefined) return undefined;
	const map = new Map();
	for (const [win, role, id] of panes.split("\n").map((l) => l.split(SEP))) if (id) map.set(id, role === "lead" ? "lead" : win);
	return map;
}

// The runs, their seats an error when tmux can't be read.
function readRunsWithSeats(now) {
	const seats = seatSessions();
	const r = readRuns(runsDir(), seats ?? new Map(), now);
	if (!seats) r.errors.push("runs: tmux unreadable, so the seats are unknown");
	return r;
}

// --- data: the PRs (CO-Q124) -------------------------------------------------

const githubTokenFile = () => process.env.BOARD_GITHUB_TOKEN_FILE || join(homedir(), ".config/sandbox/github-board-ro.token");

// The token goes to api.github.com only, in the header (heimdall's spec).
async function github(path) {
	const token = readFileSync(githubTokenFile(), "utf8").trim();
	const r = await fetch(`https://api.github.com${path}`, {
		headers: { Authorization: `Bearer ${token}`, Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28", "User-Agent": "agentic-workflow-board" },
		signal: AbortSignal.timeout(20000),
	});
	if (!r.ok) throw new Error(`HTTP ${r.status}`);
	return r.json();
}

export function prRow(repo, pr, now) {
	const merged = Boolean(pr.merged_at);
	const at = Date.parse(merged ? pr.merged_at : pr.created_at);
	return {
		key: `${repo}#${pr.number}`,
		repo: repo.split("/").at(-1),
		number: pr.number,
		title: pr.title,
		state: merged ? "merged" : pr.draft ? "draft" : "open",
		branch: pr.head?.ref ?? "",
		author: pr.user?.login ?? "",
		at,
		when: since(at, now),
	};
}

// Open PRs and those merged in the last 7 days; a repo whose read fails is an error line.
export async function readPrs(repos, now) {
	const rows = [];
	const errors = [];
	for (const repo of repos) {
		try {
			const open = await github(`/repos/${repo}/pulls?state=open&per_page=100`);
			const closed = await github(`/repos/${repo}/pulls?state=closed&sort=updated&direction=desc&per_page=100`);
			rows.push(...open.map((p) => prRow(repo, p, now)));
			rows.push(...closed.filter((p) => p.merged_at && now - Date.parse(p.merged_at) <= 7 * DAY).map((p) => prRow(repo, p, now)));
		} catch (e) {
			errors.push(`PRs: ${repo}: read failed ${e.message}`);
		}
	}
	return { rows, errors };
}

// --- data: the tasks closed (CO-Q126) ------------------------------------------

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
// "3 Dec 19:17", local time.
export function dayTime(at) {
	if (Number.isNaN(at)) return "?";
	const d = new Date(at);
	return `${d.getDate()} ${MONTHS[d.getMonth()]} ${hhmm(d)}`;
}

// The closing comment: the one nearest in time to done_at, undefined when
// the task has none; it tells the owner when it @mentions someone (CO-Q122 (a)).
export function closingComment(comments, doneAt) {
	const gap = (c) => Math.abs(Date.parse(c.created) - doneAt);
	return comments.reduce((best, c) => (best === undefined || gap(c) < gap(best) ? c : best), undefined);
}
// Vikunja's editor stores a mention as <mention-user data-id="name">; a plain
// "@name" after a space or a tag counts too, an address like git@host does not.
const MENTION = /<mention-user\b|(?:^|[\s>(])@[A-Za-z0-9._-]+/;

// The project's tasks done in the last 7 days, newest first, each with its closing comment.
async function readClosed(now) {
	const p = process.env.VIKUNJA_PROJECT;
	const { body: views } = await vikunja(`/projects/${p}/views`);
	// The table view: the list view's own filter keeps done tasks out.
	const tableView = views.find((v) => v.view_kind === "table");
	if (!tableView) throw new Error("the project has no table view");
	const tasks = await vikunjaAll(`/projects/${p}/views/${tableView.id}/tasks?filter=${encodeURIComponent("done = true && done_at > now-7d")}`);
	const rows = [];
	for (const t of tasks) {
		const doneAt = Date.parse(t.done_at);
		if (!t.done || now - doneAt > 7 * DAY) continue;
		const c = closingComment((await vikunja(`/tasks/${t.id}/comments`)).body ?? [], doneAt);
		rows.push({
			index: t.index,
			id: t.id,
			name: t.title,
			doneAt,
			closed: dayTime(doneAt),
			by: c ? c.author?.username ?? "?" : "no comment",
			told: c ? (MENTION.test(c.comment ?? "") ? "yes" : "no") : "no",
		});
	}
	return rows;
}

// --- drawing ---------------------------------------------------------------

// Terminal columns of a string: emoji presentation counts 2, combining marks 0.
export function width(s) {
	let w = 0;
	for (const ch of s) {
		if (/\p{Mn}|️|‍/u.test(ch)) continue;
		w += /\p{Emoji_Presentation}/u.test(ch) ? 2 : 1;
	}
	return w;
}
// External text without control characters (C0, DEL, C1): no escape sequence
// or line break of a title or an ask= reaches the terminal (TB-Q21).
export const clean = (s) => String(s ?? "").replace(/[\u0000-\u001f\u007f-\u009f]/g, " ");
export function fit(s, n) {
	s = clean(s);
	if (width(s) <= n) return s + " ".repeat(n - width(s));
	let out = "";
	for (const ch of s) {
		if (width(out + ch) > n - 1) break;
		out += ch;
	}
	return out + "…" + " ".repeat(Math.max(0, n - 1 - width(out)));
}

const COLOUR = { high: "\x1b[38;5;196m", medium: "\x1b[38;5;208m", low: "\x1b[38;5;220m", green: "\x1b[38;5;40m", grey: "\x1b[38;5;244m", fg: "\x1b[39m", bold: "\x1b[1m", reverse: "\x1b[7m", reset: "\x1b[0m" };

// Lay out a table: fixed columns, and one flexible column taking what is
// left; the sort column's title marked ▲ or ▼, the selected row reversed.
// A fixed column is at least its title's width plus 1, so the mark fits (CO-Q155).
export function table(cols, rows, totalWidth, view = {}) {
	const fixedW = (c) => Math.max(c.w, width(c.title) + 1);
	const fixed = cols.filter((c) => !c.flex).reduce((n, c) => n + fixedW(c) + 1, 0);
	const flexW = Math.max(8, totalWidth - fixed);
	const w = (c) => (c.flex ? flexW : fixedW(c));
	const title = (c, i) => (i === view.sort ? `${c.title}${view.desc ? "▼" : "▲"}` : c.title);
	const head = COLOUR.bold + cols.map((c, i) => fit(title(c, i), w(c))).join(" ") + COLOUR.reset;
	const body = rows.map((r, n) => {
		const line = cols.map((c) => {
			const cell = fit(r[c.key], w(c));
			const colour = c.colour?.(r);
			return colour ? colour + cell + COLOUR.fg : cell;
		}).join(" ");
		return n === view.selected ? COLOUR.reverse + line + COLOUR.reset : line;
	});
	return [head, ...body];
}

// The rows as shown (TB-Q15): those holding the filter's text in any column
// (case ignored), sorted by the sort column, ties by the first column.
export function arrange(rows, cols, view) {
	const col = cols[view.sort];
	const value = (r) => (col.sortValue ? col.sortValue(r) : r[col.key]);
	const compare = (x, y) => (typeof x === "number" && typeof y === "number" ? x - y : String(x ?? "").localeCompare(String(y ?? ""), undefined, { numeric: true }));
	const first = cols[0].key;
	const text = view.filter.toLowerCase();
	return rows
		.filter((r) => !text || cols.some((c) => clean(r[c.key]).toLowerCase().includes(text)))
		.sort((a, b) => (view.desc ? -1 : 1) * compare(value(a), value(b)) || compare(a[first], b[first]));
}

const SEAT_COLS = [
	{ key: "seat", title: "SEAT", w: 17 },
	{ key: "icon", title: "", w: 2 },
	// ✎: the input box holds typed text, so team.sh holds messages for it; ?: the box can't be read (CS-Q150).
	{ key: "typed", title: "✎", w: 2 },
	{ key: "ctx", title: "CTX", w: 4, sortValue: (r) => parseFloat(r.ctx) || -1 },
	{ key: "state", title: "STATE", w: 16, colour: (r) => (r.state === "blocked" ? COLOUR.high : undefined) },
	{ key: "open", title: "OPEN", w: 4, sortValue: (r) => Number(r.open) || 0, colour: (r) => (r.open === "0" ? COLOUR.green : COLOUR[r.worst || "low"]) },
	{ key: "for", title: "WAITING FOR", w: 16, flex: true },
	// By the elapsed time shown, shortest first ascending; unknown last (TB-Q34).
	{ key: "created", title: "CREATED", w: 11, sortValue: (r) => (r.createdAt === undefined ? Infinity : -r.createdAt) },
	{ key: "refreshed", title: "REFRESHED", w: 11, sortValue: (r) => (r.refreshedAt === undefined ? Infinity : -r.refreshedAt) },
];
const TASK_COLS = [
	{ key: "index", title: "#", w: 3 },
	{ key: "id", title: "ID", w: 4 },
	{ key: "name", title: "NAME", w: 20, flex: true },
	{ key: "tier", title: "TIER", w: 9 },
	{ key: "link", title: "LINK", w: 34 },
	{ key: "seats", title: "SEATS", w: 16 },
	{ key: "status", title: "STATUS", w: 16, sortValue: (r) => RANK[r.status], colour: (r) => ({ "waiting for PM": COLOUR.high, blocked: COLOUR.high, "waiting for seat": COLOUR.low, "pending seat": COLOUR.grey })[r.status] },
	{ key: "open", title: "OPEN", w: 4 },
	{ key: "blockedBy", title: "BLOCKED BY", w: 10 },
];

// The operator's columns (2 Dec 19:37, CO-Q127).
const WORKTREE_COLS = [
	{ key: "repo", title: "Repo", w: 10 },
	{ key: "branch", title: "Branch", w: 30 },
	{ key: "aheadText", title: "Commits ahead", w: 13, sortValue: (r) => r.ahead ?? -1 },
	{ key: "last", title: "Last commit", w: 11, sortValue: (r) => (r.lastAt === undefined ? Infinity : -r.lastAt) },
	{ key: "state", title: "State", w: 5, colour: (r) => (r.state === "dirty" ? COLOUR.low : undefined) },
	{ key: "rec", title: "Recommendation", w: 14, colour: (r) => ({ delete: COLOUR.medium, ask: COLOUR.low, keep: COLOUR.green })[r.rec] },
	{ key: "why", title: "Rationale", w: 20, flex: true },
];
const RUN_COLS = [
	{ key: "seat", title: "SEAT", w: 12 },
	{ key: "id", title: "RUN", w: 8 },
	{ key: "mode", title: "MODE", w: 8 },
	{ key: "agents", title: "AGENTS", w: 16 },
	{ key: "state", title: "STATE", w: 18, colour: (r) => (/pid gone/.test(r.state) ? COLOUR.high : undefined) },
	{ key: "started", title: "STARTED", w: 11, sortValue: (r) => (r.startedAt === undefined ? Infinity : -r.startedAt) },
	{ key: "cwd", title: "CWD", w: 20, flex: true },
];
const PR_COLS = [
	{ key: "repo", title: "REPO", w: 16 },
	{ key: "number", title: "#", w: 5 },
	{ key: "title", title: "TITLE", w: 20, flex: true },
	{ key: "state", title: "STATE", w: 6, colour: (r) => (r.state === "merged" ? COLOUR.grey : undefined) },
	{ key: "branch", title: "BRANCH", w: 24 },
	{ key: "author", title: "AUTHOR", w: 14 },
	// Opened, or merged: by the elapsed time shown, shortest first ascending.
	{ key: "when", title: "OPENED/MERGED", w: 14, sortValue: (r) => -r.at },
];
const CLOSED_COLS = [
	{ key: "index", title: "#", w: 3 },
	{ key: "id", title: "ID", w: 4 },
	{ key: "name", title: "NAME", w: 20, flex: true },
	{ key: "closed", title: "CLOSED", w: 12, sortValue: (r) => r.doneAt },
	{ key: "by", title: "CLOSING COMMENT BY", w: 18 },
	{ key: "told", title: "@OWNER", w: 6, colour: (r) => (r.told === "yes" ? COLOUR.green : COLOUR.low) },
];

// A table as Markdown, for --once: the lead's tables come from the board's reads.
export function markdown(cols, rows) {
	const cell = (v) => clean(v).replace(/\|/g, "\\|").trim() || " ";
	return [
		`| ${cols.map((c) => c.title || " ").join(" | ")} |`,
		`|${cols.map(() => "---").join("|")}|`,
		...rows.map((r) => `| ${cols.map((c) => cell(r[c.key])).join(" | ")} |`),
	].join("\n");
}

function hhmm(d) {
	return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}

function draw(lines) {
	const rows = process.stdout.rows || 24;
	const out = lines.slice(0, rows).map((l) => `${l}\x1b[K`).join("\r\n");
	process.stdout.write(`\x1b[H${out}\x1b[J`);
}

// Whether this view drew in the alternate screen, which a crash leaves first (task 319).
let inAlternateScreen = false;

function screen(onExit) {
	// Alternate screen, cursor hidden, autowrap off: a row wider than the pane is clipped (TB-Q22).
	process.stdout.write("\x1b[?1049h\x1b[?25l\x1b[?7l");
	inAlternateScreen = true;
	const restore = () => {
		if (process.stdin.isTTY) process.stdin.setRawMode(false);
		process.stdout.write("\x1b[?7h\x1b[?25h\x1b[?1049l");
	};
	const quit = () => {
		restore();
		onExit?.();
		process.exit(0);
	};
	process.on("SIGINT", quit);
	process.on("SIGTERM", quit);
	process.on("SIGHUP", quit);
	process.on("SIGQUIT", quit);
}

// --- keys (TB-Q14, TB-Q15) ---------------------------------------------------

const HELP = "↑↓ select  < > sort  s reverse  / filter";

// A table's interactive state; the keys change it, then redraw.
function makeView(sort, desc) {
	return { sort, desc, filter: "", editing: false, selectedKey: undefined, prompt: undefined, message: "" };
}

// The selected row's index in the shown rows, keeping the selection on the same row's key.
function selectedIndex(view, shown, keyOf) {
	const i = shown.findIndex((r) => keyOf(r) === view.selectedKey);
	if (i >= 0) return i;
	view.selectedKey = shown.length ? keyOf(shown[0]) : undefined;
	return shown.length ? 0 : undefined;
}

// The line under the title: the filter being typed, a confirmation, the last action's outcome, or the keys.
function statusLine(view, help) {
	if (view.editing) return `filter: ${clean(view.filter)}_  (Enter keeps it, Esc clears it)`;
	if (view.prompt) return `${COLOUR.reverse}${clean(view.prompt.text)}${COLOUR.reset}`;
	const filter = view.filter ? `filter "${clean(view.filter)}" · ` : "";
	return `${filter}${view.message ? clean(view.message) : `${COLOUR.grey}${help}${COLOUR.fg}`}`;
}

// Read the keyboard in raw mode: Ctrl-C and Ctrl-\ quit, as the signals would.
function onKeys(view, cols, shownRows, keyOf, actions, redraw) {
	if (!process.stdin.isTTY) return;
	process.stdin.setRawMode(true);
	process.stdin.setEncoding("utf8");
	// One read may hold several keys (fast typing, a paste): an arrow's escape sequence, or one character each.
	process.stdin.on("data", (chunk) => {
		for (const [k] of chunk.matchAll(/\x1b\[[0-9;]*[A-Za-z~]|[\s\S]/gu)) key(k);
		redraw();
	});
	const key = (k) => {
		if (k === "\x03") return process.emit("SIGINT");
		if (k === "\x1c") return process.emit("SIGQUIT");
		if (view.editing) {
			if (k === "\r") view.editing = false;
			else if (k === "\x1b") Object.assign(view, { editing: false, filter: "" });
			else if (k === "\x7f" || k === "\b") view.filter = view.filter.slice(0, -1);
			else if (!/[\x00-\x1f]/.test(k)) view.filter += k;
		} else if (view.prompt) {
			const p = view.prompt;
			view.prompt = undefined;
			view.message = k === "y" ? p.run() : `${p.what}: not done`;
		} else {
			const shown = shownRows();
			const i = selectedIndex(view, shown, keyOf);
			// The last outcome stays until a key does something (TB-Q32).
			const kept = view.message;
			view.message = "";
			if (k === "\x1b[A" && i > 0) view.selectedKey = keyOf(shown[i - 1]);
			else if (k === "\x1b[B" && i !== undefined && i < shown.length - 1) view.selectedKey = keyOf(shown[i + 1]);
			else if (k === "<") view.sort = (view.sort + cols.length - 1) % cols.length;
			else if (k === ">") view.sort = (view.sort + 1) % cols.length;
			else if (k === "s") view.desc = !view.desc;
			else if (k === "/") view.editing = true;
			else if (actions[k] && i !== undefined) actions[k](shown[i]);
			else view.message = kept;
		}
	};
}

// The rows that fit below `above` lines and the table's header, scrolled so
// the selected row stays on screen (TB-Q33).
function visible(view, rows, selected, above) {
	const room = Math.max(1, (process.stdout.rows || 24) - above - 1);
	view.offset = Math.min(view.offset ?? 0, Math.max(0, rows.length - room));
	if (selected !== undefined && selected < view.offset) view.offset = selected;
	if (selected !== undefined && selected >= view.offset + room) view.offset = selected - room + 1;
	return { rows: rows.slice(view.offset, view.offset + room), selected: selected === undefined ? undefined : selected - view.offset };
}

// Run team.sh (the one the tmux option @team-sh names, so its tools/ is the
// team's) and say how it went, in one line.
function runTeam(args) {
	const teamSh = tmux(["show", "-gv", "@team-sh"])?.trim();
	if (!teamSh) return `${args[0]}: not run: the tmux option @team-sh is not set`;
	const r = spawnSync("sh", [teamSh, ...args], { encoding: "utf8", timeout: 60000 });
	const out = `${r.stdout ?? ""}\n${r.stderr ?? ""}`.split("\n").map((l) => l.trim()).filter(Boolean).at(-1) ?? "";
	return `${args[0]} ${args[1]}: ${r.status === 0 ? "done" : `failed (${r.error?.message ?? `exit ${r.status}`})`}${out ? `: ${out}` : ""}`;
}

// The seats table's actions (TB-Q14, TB-Q16): r refreshes, R retires the
// selected seat after a typed y; the key is the operator's go, given in the
// board's pane; retire never passes --no-checkout, and not for the lead.
function seatActions(view) {
	return {
		r: (row) => {
			view.prompt = {
				what: `refresh ${row.seat}`,
				text: `refresh ${row.seat}? type y to confirm, any other key to cancel`,
				run: () => runTeam(["refresh", row.seat, `board: r ${row.seat}`, `board pane ${hhmm(new Date())}`]),
			};
		},
		R: (row) => {
			if (row.seat === "lead") {
				view.message = "retire: not for the lead";
				return;
			}
			view.prompt = {
				what: `retire ${row.seat}`,
				text: `retire ${row.seat}? type y to confirm, any other key to cancel`,
				run: () => runTeam(["retire", row.seat]),
			};
		},
	};
}

// The request D sends; each operand shell-quoted, after -- (CO-Q160).
function deletionRequest(row, base, at) {
	const q = (s) => `'${clean(s).replace(/'/g, "'\\''")}'`;
	const git = `git -C ${q(row.repoDir)}`;
	const branch = row.named
		? `, then ${git} branch -d -- ${q(row.branch)}, or -D if git refuses, since its commits are in ${clean(base)}`
		: " (its HEAD is detached: no branch to delete)";
	return [
		`board: the user requests deleting the worktree ${clean(row.path)}${row.named ? ` and its branch ${clean(row.branch)}` : ""}`,
		`(repo ${clean(row.repo)}, ${row.state}, ${row.aheadText} ahead of ${clean(base)}, the board's recommendation: ${row.rec}, ${clean(row.why)});`,
		`confirmed with y in the board's Worktrees pane at ${at}.`,
		"Lead: ask the seat that owns it to leave the directory and to raise any objection in its pane, for the user.",
		`Otherwise the seat checks that the tip is in ${clean(base)}: git -C ${q(row.path)} merge-base --is-ancestor HEAD ${q(base)}; if it isn't, it asks the user before removing anything.`,
		`If it is, it runs ${git} worktree remove -- ${q(row.path)}, without --force${branch}, and reports each step.`,
	].join(" ");
}

function worktreeActions(view) {
	return {
		D: (row) => {
			view.prompt = {
				what: `request deletion of ${row.repo} ${row.branch}`,
				text: `request deletion of worktree ${row.repo} ${row.branch} (${row.state}, ${row.aheadText} ahead)? type y to confirm, any other key to cancel`,
				run: () => runTeam(["send", "lead", deletionRequest(row, process.env.BOARD_BASE || "origin/integration", hhmm(new Date()))]),
			};
		},
	};
}

// --- the loops -------------------------------------------------------------

function runSeats() {
	const view = makeView(0, false);
	const keyOf = (r) => r.seat;
	let rows = [];
	let head = "";
	let last = "";
	// Each remote seat's state at the previous read, for the signal (task 256).
	const remoteStates = new Map();
	const shown = () => arrange(rows, SEAT_COLS, view);
	const paint = () => {
		const s = shown();
		const v = visible(view, s, selectedIndex(view, s, keyOf), 2);
		draw([head, statusLine(view, `${HELP}  r refresh  R retire`), ...table(SEAT_COLS, v.rows, (process.stdout.columns || 80) - 1, { ...view, selected: v.selected })]);
	};
	const tick = (force) => {
		const now = new Date();
		const raw = readSeatsRaw();
		const sig = `${raw.sig}|${hhmm(now)}|${process.stdout.columns}x${process.stdout.rows}`;
		if (!force && sig === last) return;
		last = sig;
		rows = buildSeats(raw, now.getTime());
		for (const seat of newlyWaiting(remoteStates, rows))
			if (remoteSwitchedOn(seat)) spawn("sh", ["-c", SIGNAL], { stdio: "ignore", detached: true }).unref();
		head = `${COLOUR.bold}Seats${COLOUR.reset} ${rows.length} · ${hhmm(now)}${raw.windows === undefined ? ` · ${COLOUR.high}tmux unreadable${COLOUR.fg}` : ""}`;
		paint();
	};
	onKeys(view, SEAT_COLS, shown, keyOf, seatActions(view), paint);
	process.stdout.on("resize", () => tick(true));
	tick(true);
	setInterval(tick, 2000);
}

function runTasks() {
	const missing = ["VIKUNJA_URL", "VIKUNJA_PROJECT"].filter((v) => !process.env[v]);
	// Worst status first, ties by # (TB-Q10).
	const view = makeView(TASK_COLS.findIndex((c) => c.key === "status"), true);
	const keyOf = (r) => r.id;
	let fetched;
	let error = "";
	let last = "";
	let rows = [];
	let head = "";
	const shown = () => arrange(rows, TASK_COLS, view);
	const paint = () => {
		if (missing.length) return draw([head]);
		const s = shown();
		const failed = error ? [`${COLOUR.high}${clean(error)}${COLOUR.fg}`] : [];
		const v = visible(view, s, selectedIndex(view, s, keyOf), 2 + failed.length);
		draw([head, ...failed, statusLine(view, HELP), ...table(TASK_COLS, v.rows, (process.stdout.columns || 80) - 1, { ...view, selected: v.selected })]);
	};
	const tick = (force) => {
		const now = new Date();
		const raw = readSeatsRaw();
		const sig = `${raw.sig}|${hhmm(now)}|${fetched?.at}|${error}|${process.stdout.columns}x${process.stdout.rows}`;
		if (!force && sig === last) return;
		last = sig;
		head = `${COLOUR.bold}Tasks${COLOUR.reset}`;
		if (missing.length) {
			head += ` · ${missing.join(", ")} not set`;
		} else {
			rows = fetched ? buildTasks(fetched.tasks, fetched.outside, buildSeats(raw, now.getTime()), process.env.VIKUNJA_URL) : [];
			head += fetched ? ` ${rows.length} · read ${hhmm(new Date(fetched.at))}` : " · reading…";
		}
		paint();
	};
	onKeys(view, TASK_COLS, shown, keyOf, {}, paint);
	const read = async () => {
		try {
			fetched = { ...(await fetchTasks()), at: Date.now() };
			error = "";
		} catch (e) {
			error = `tasks: read failed ${hhmm(new Date())} ${e.message}`;
		}
		tick(true);
	};
	process.stdout.on("resize", () => tick(true));
	tick(true);
	if (!missing.length) {
		read();
		setInterval(read, 60000);
	}
	setInterval(tick, 2000);
}

// The read-only views: each source reads its rows ({ rows, errors }) every
// `every` ms; `needs` names the variables it can't run without.
const words = (v) => (process.env[v] ?? "").split(/\s+/).filter(Boolean);
const SOURCES = {
	worktrees: {
		title: "Worktrees", cols: WORKTREE_COLS, keyOf: (r) => r.path, sort: 0, desc: false, every: 60000, needs: ["BOARD_REPOS"],
		actions: worktreeActions, help: "D request deletion",
		read: async (now) => linkTasks(readWorktrees(words("BOARD_REPOS"), process.env.BOARD_BASE || "origin/integration", now), now),
	},
	runs: {
		title: "Runs in flight", cols: RUN_COLS, keyOf: (r) => r.id, sort: 5, desc: false, every: 10000, needs: [],
		read: async (now) => readRunsWithSeats(now),
	},
	prs: {
		title: "PRs, open and merged in 7 days", cols: PR_COLS, keyOf: (r) => r.key, sort: 6, desc: false, every: 300000, needs: ["BOARD_GITHUB_REPOS"],
		read: async (now) => readPrs(words("BOARD_GITHUB_REPOS"), now),
	},
	closed: {
		title: "Tasks closed in 7 days", cols: CLOSED_COLS, keyOf: (r) => r.id, sort: 3, desc: true, every: 300000, needs: ["VIKUNJA_URL", "VIKUNJA_PROJECT"],
		read: async (now) => ({ rows: await readClosed(now), errors: [] }),
	},
};

// One source's pane: its table, its failed reads in red above it, read every
// `every` ms and redrawn each minute for the times; a whole read that fails
// keeps the last rows and says so, and no table shows before a read has worked.
function runSource(src) {
	const missing = src.needs.filter((v) => !process.env[v]);
	const view = makeView(src.sort, src.desc);
	let rows = [];
	let errors = [];
	let note;
	let at;
	let failed = "";
	const shown = () => arrange(rows, src.cols, view);
	const paint = () => {
		const head = `${COLOUR.bold}${src.title}${COLOUR.reset}${missing.length ? ` · ${missing.join(", ")} not set` : at ? ` ${rows.length} · read ${hhmm(new Date(at))}` : " · reading…"}`;
		if (missing.length) return draw([head]);
		const red = [failed, ...errors].filter(Boolean).map((e) => `${COLOUR.high}${clean(e)}${COLOUR.fg}`);
		const grey = note ? [`${COLOUR.grey}${clean(note)}${COLOUR.fg}`] : [];
		// No table before a read has worked, nor when the read failed and left no rows.
		if (!at || (red.length && !rows.length)) return draw([head, ...red, ...grey]);
		const s = shown();
		const v = visible(view, s, selectedIndex(view, s, src.keyOf), 2 + red.length + grey.length);
		draw([head, ...red, ...grey, statusLine(view, src.help ? `${HELP}  ${src.help}` : HELP), ...table(src.cols, v.rows, (process.stdout.columns || 80) - 1, { ...view, selected: v.selected })]);
	};
	const read = async () => {
		try {
			const now = Date.now();
			({ rows, errors, note } = await src.read(now));
			at = now;
			failed = "";
		} catch (e) {
			failed = `${src.title}: read failed ${hhmm(new Date())} ${e.message}`;
		}
		paint();
	};
	onKeys(view, src.cols, shown, src.keyOf, src.actions?.(view) ?? {}, paint);
	process.stdout.on("resize", paint);
	paint();
	if (missing.length) return;
	read();
	setInterval(read, src.every);
	setInterval(paint, 60000);
}

// Print one table once, as Markdown, for the lead: 0 when every read worked,
// 1 when one failed (its error printed), 2 for an unknown view or a missing variable.
async function once(name) {
	const now = Date.now();
	let title;
	let cols;
	let rows;
	let errors = [];
	let note;
	try {
		if (name === "seats") {
			[title, cols, rows] = ["Seats", SEAT_COLS, buildSeats(readSeatsRaw(), now)];
		} else if (name === "tasks") {
			const missing = ["VIKUNJA_URL", "VIKUNJA_PROJECT"].filter((v) => !process.env[v]);
			if (missing.length) return (console.error(`board.mjs tasks --once: ${missing.join(", ")} not set`), 2);
			const f = await fetchTasks();
			[title, cols] = ["Tasks", TASK_COLS];
			rows = arrange(buildTasks(f.tasks, f.outside, buildSeats(readSeatsRaw(), now), process.env.VIKUNJA_URL), cols, makeView(cols.findIndex((c) => c.key === "status"), true));
		} else if (SOURCES[name]) {
			const src = SOURCES[name];
			const missing = src.needs.filter((v) => !process.env[v]);
			if (missing.length) return (console.error(`board.mjs ${name} --once: ${missing.join(", ")} not set`), 2);
			({ rows, errors, note } = await src.read(now));
			[title, cols] = [src.title, src.cols];
			rows = arrange(rows, cols, makeView(src.sort, src.desc));
		} else {
			console.error(`board.mjs: no view ${name}; one of seats, tasks, ${Object.keys(SOURCES).join(", ")}`);
			return 2;
		}
	} catch (e) {
		console.error(`board.mjs ${name} --once: read failed: ${e.message}`);
		return 1;
	}
	console.log(`**${title}** ${rows.length} · read ${hhmm(new Date(now))}\n`);
	for (const e of errors) console.log(`**Read failed:** ${clean(e)}\n`);
	if (note) console.log(`${clean(note)}\n`);
	if (rows.length || !errors.length) console.log(markdown(cols.filter((c) => c.title), rows));
	return errors.length ? 1 : 0;
}

const CONF_KEYS = ["VIKUNJA_URL", "VIKUNJA_PROJECT", "VIKUNJA_TOKEN_FILE", "TEAM_SPOOL", "TEAM_AGENTS", "TEAM_LEDGER", "TEAM_REMOTE", "TEAM_STATUS_DIR", "BOARD_REPOS", "BOARD_BASE", "BOARD_GITHUB_REPOS", "BOARD_GITHUB_TOKEN_FILE", "PI_SUBAGENTS_TEMP_ROOT"];

// Fill the variables the environment lacks from board.conf beside the registry.
function loadConf() {
	const { agents } = teamPaths();
	if (!agents) return;
	for (const line of readOr(join(dirname(agents), "board.conf"), "").split("\n")) {
		const m = line.match(/^\s*([A-Z_]+)=(.*)$/);
		if (m && CONF_KEYS.includes(m[1]) && process.env[m[1]] === undefined) process.env[m[1]] = m[2].trim();
	}
}

// The phone bot's pane below the board (CS-Q117): nothing when it is in the
// board's window already (its size is left as it is), or when no pane has
// the role. The board is the window at index 0 named board, by its id
// (CO-Q31). Returns the exit status: 1 when tmux fails.
function joinPhoneBot(session) {
	const panes = tmux(["list-panes", "-s", "-t", session, "-F", `#{@role}${SEP}#{pane_id}${SEP}#{window_id}${SEP}#{window_index}${SEP}#{window_name}`]);
	if (panes === undefined) {
		console.error("board.mjs open: cannot list the team session's panes, so the phone bot's pane was not moved");
		return 1;
	}
	const rows = panes.split("\n").map((l) => l.split(SEP));
	const bot = rows.find((p) => p[0] === "phone-bot");
	if (!bot) {
		console.log("board: no pane has @role=phone-bot; nothing to move");
		return 0;
	}
	const board = rows.find((p) => p[3] === "0" && p[4] === "board");
	if (board && bot[2] === board[2]) return 0;
	if (!board || tmux(["join-pane", "-d", "-v", "-f", "-l", "4", "-s", bot[1], "-t", board[1]]) === undefined) {
		console.error(`board.mjs open: ${board ? "tmux join-pane failed" : "no board at window 0"}; the phone bot's pane ${bot[1]} stays in window ${bot[4]}`);
		return 1;
	}
	console.log("board: the phone bot's pane joined window 0, below the board");
	return 0;
}

// Log what kills a view, then exit 1 (task 319).
// The spool as team.sh finds it: TEAM_SPOOL unless empty, else beside team.sh.
function spoolDir() {
	if (process.env.TEAM_SPOOL) return process.env.TEAM_SPOOL;
	const teamScript = tmux(["show", "-gv", "@team-sh"])?.trim();
	return teamScript ? join(dirname(teamScript), "spool") : undefined;
}

// Each step on its own, synchronous, so one failing never stops the next.
function logCrashes(view) {
	const crash = (error) => {
		let detail;
		try {
			detail = error?.stack ?? String(error);
		} catch {
			detail = "an error that cannot be shown";
		}
		const entry = `${new Date().toISOString()} board ${view}, pid ${process.pid}: ${detail}\n`;
		try {
			if (inAlternateScreen) writeSync(1, "\x1b[?7h\x1b[?25h\x1b[?1049l");
		} catch {}
		try {
			writeSync(2, entry);
		} catch {}
		try {
			const spool = spoolDir();
			if (!spool) throw new Error("no spool: TEAM_SPOOL unset and no @team-sh");
			appendFileSync(join(spool, "board-crash.log"), entry);
		} catch (logError) {
			try {
				writeSync(2, `board: the crash above was not logged: ${logError?.message ?? logError}\n`);
			} catch {}
		}
		process.exit(1);
	};
	process.on("uncaughtException", crash);
	process.on("unhandledRejection", crash);
}

const self = fileURLToPath(import.meta.url);
if (process.argv[1] === self) {
	const mode = process.argv[2] ?? "both";
	// The view started with no argument shows the seats.
	logCrashes(mode === "both" ? "seats" : mode);
	loadConf();
	if (process.argv[3] === "--once") {
		process.exitCode = await once(mode);
	} else if (mode === "open") {
		// The team's session: the one holding the lead's pane (TB-Q30).
		const roles = tmux(["list-panes", "-a", "-F", `#{@role}${SEP}#{session_id}`]);
		const session = (roles ?? "").split("\n").map((l) => l.split(SEP)).find((p) => p[0] === "lead")?.[1];
		if (!session) {
			console.error(roles === undefined ? "board.mjs open: cannot read tmux's panes" : "board.mjs open: no pane has @role=lead, so the team's session is unknown");
			process.exit(1);
		}
		const names = tmux(["list-windows", "-t", session, "-F", "#{window_name}"]);
		if (names === undefined) {
			console.error("board.mjs open: cannot list the team session's windows");
			process.exit(1);
		}
		if (names.split("\n").includes("board")) {
			console.log("board: already open");
		} else {
			const env = CONF_KEYS.concat("TEAM_TMUX").filter((v) => process.env[v] !== undefined).flatMap((v) => ["-e", `${v}=${process.env[v]}`]);
			if (tmux(["new-window", "-b", "-d", "-t", `${session}:0`, "-n", "board", ...env, process.execPath, self]) === undefined) {
				console.error("board.mjs open: tmux new-window failed");
				process.exit(1);
			}
			console.log("board: opened in window 0");
		}
		process.exit(joinPhoneBot(session));
	} else if (mode === "seats") {
		screen();
		runSeats();
	} else if (mode === "tasks") {
		screen();
		runTasks();
	} else if (SOURCES[mode]) {
		screen();
		runSource(SOURCES[mode]);
	} else if (mode === "both") {
		const pane = process.env.TMUX_PANE;
		if (!pane) {
			console.error("board.mjs: not in tmux; run 'board.mjs seats' or 'board.mjs tasks'");
			process.exit(2);
		}
		const env = CONF_KEYS.concat("TEAM_TMUX")
			.filter((v) => process.env[v] !== undefined).flatMap((v) => ["-e", `${v}=${process.env[v]}`]);
		// The 2×2 grid (CO-Q123): seats over worktrees on the left; in flight
		// (tasks over runs) over PRs and closed tasks on the right.
		const split = (target, how, size, view) =>
			tmux(["split-window", how, "-d", "-l", size, "-P", "-F", "#{pane_id}", "-t", target, ...env, process.execPath, self, view])?.trim();
		const right = split(pane, "-h", "50%", "tasks");
		const panes = [right, split(pane, "-v", "50%", "worktrees")];
		if (right) {
			const prs = split(right, "-v", "50%", "prs");
			panes.push(prs, split(right, "-v", "35%", "runs"), prs && split(prs, "-v", "65%", "closed"));
		}
		screen(() => panes.filter(Boolean).forEach((p) => tmux(["kill-pane", "-t", p])));
		runSeats();
	} else {
		console.error(`usage: board.mjs [seats|tasks|${Object.keys(SOURCES).join("|")}|open] [--once]`);
		process.exit(2);
	}
}
