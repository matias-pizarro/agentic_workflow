// /open-questions, the pane side (tools/prompts/open-questions.md prints the
// questions). Installed by install.mjs, for the main session only.
// - A reply line starting with 🔴, 🟠 or 🟡 shows the rest of its text in red,
//   orange or yellow; its backticks are dropped, since pi's code styling would
//   end the colour. Display only: the session and the model's context keep the
//   reply as written (pi docs, extensions.md, registerMarkdownTransformer).
// - The line "Open questions for the operator: none" shows green, with NONE in
//   capitals, and so does a line "No questions of mine are open." (the user,
//   16 Nov).
// - /o is a shortcut for /open-questions: the input is rewritten before pi
//   expands templates (the user, 16 Nov). It is not listed in completion.
// - After a turn started by /open-questions, the input box is filled with one
//   row per question, in the reply's order: "<marker> <criticality> · <ID>:
//   Yes", so the operator edits only the answers that are not "yes". Only an
//   empty box is filled. While it holds that text, team.sh delivers nothing
//   to this pane: it waits for an empty input box. The rows' text is not
//   coloured: the coloured marker is enough (the user, 16 Nov).
// - The seat's tmux window tab is coloured from the last STATUS line of each
//   turn (rules.md, Team mechanics; PA-Q52, the user, 16 Nov): state=blocked
//   red, whatever open= says (CO-Q392, the user, 26 Dec 2026); else open=0
//   green; open above 0 red, orange or yellow by worst= (yellow without it); a turn
//   without a STATUS line, or without open=, leaves it as it is. The tab also
//   turns green once the operator types in the pane (not a "Lead:" message,
//   not a /command), until the seat's next STATUS line says otherwise.
// - While open= is above 0, the window carries @open=<n>, which the tab format
//   in tmux.conf shows as " [n]" after the name (the user, 17 Nov).
// - While the last STATUS line says state=waiting-for-PM, the window carries
//   @todo, which the tab format in tmux.conf shows as " ✋" after the name: the
//   seat waits on the operator (AW-Q99, the user, 19 Nov 14:42). Cleared like the green tab: by the seat's next STATUS line
//   saying another state, or once the operator types in the pane.
// - A turn whose last STATUS line says state=waiting-for-PM with open=0 gets a
//   warning in the pane: every step the seat waits on the operator for is an
//   open question (rules.md rule 4; AW-Q140, the user, 20 Nov 10:35).
// - While the last STATUS line says state=ready-for-lead or waiting-for-seat,
//   the window carries @wait, which the tab format in tmux.conf shows as " ⏳"
//   after the name: the seat waits on the team, not on the operator (AW-Q118,
//   the user, 19 Nov 22:07). Cleared by the seat's next STATUS line saying
//   another state.
// - At the end of each turn with a STATUS line, the window carries:
//   - for the team board (TB-Q1, the user, 20 Nov 11:43): @state, @for (the
//     waited-for party, after state=: TB-Q2, TB-Q3), @worst and @ask, the
//     last three unset when the line has none;
//   - for team.sh status: @status-line, the whole line (CS-Q164).
// - At the end of every turn, the window carries @ctx, the context window's
//   percentage in use, when pi knows it.
// - When TEAM_STATUS_DIR names a folder (/shared/<project>/team/status), the
//   end of each turn with a STATUS line also writes <folder>/<seat>, one JSON
//   object of that line's fields, @ctx and the time, for the board on the
//   operator's host (task 256; CO-Q173, the user, 4 Dec 2026 16:09). A
//   failed write is noticed in the pane. While pi runs, a heartbeat rewrites
//   the file every 5 minutes with the seat's last fields and the time, taken
//   from the file there when this session has none, so a current file shows
//   pi wrote it recently, idle or not; its first failure and its recovery are
//   noticed in the pane (task 320; CO-Q239, CO-Q246 to CO-Q250, the user).
// - While the agent works, its window carries the tmux option @working, which
//   the tab format in tmux.conf shows as ⚡ after the name (the user, 16 Nov).
// - At the end of each turn, each new "❓ <ID>" of the reply (an -Q ID, as
//   team.sh report registers) is registered to this seat, its tmux window's
//   name, in the question-ID registry whose path team.sh puts in the tmux
//   server option @team-qids, under team.sh's lock; an ID another seat holds is
//   noticed in the pane (RT3-Q9), and so is a turn whose IDs it cannot register.
// - A reply asking a ❓ question gets a notice in the pane naming each path in
//   it not given from / (rules.md, Team mechanics, "Pointers and pages"):
//   relativePaths, the rule team.sh report warns with (task 335; CS-Q297).
// - Every full path to an existing Markdown file in a reply gets its md-html
//   page (AW-Q135, the user, 20 Nov 00:00): the pane lists the pages before the
//   reply's STATUS line, display only, and the end of the turn runs md-html,
//   the one beside team.sh, on those files; a failure is noticed in the pane.
// - A reload_runtime tool, so a seat reloads its own extensions when the lead
//   or the operator says so (RT3-Q5): it ends the turn, then runs
//   /reload-runtime once the agent has settled (pi docs, extensions.md).
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, realpathSync, renameSync, rmSync, statSync, writeFileSync, appendFileSync } from "node:fs";
import { dirname, isAbsolute, join, resolve } from "node:path";
import type { ExtensionAPI, ExtensionContext } from "@earendil-works/pi-coding-agent";

const COLOURS: Record<string, string> = {
	"🔴": "\x1b[38;5;196m", // high
	"🟠": "\x1b[38;5;208m", // medium
	"🟡": "\x1b[38;5;220m", // low
};
const FG_RESET = "\x1b[39m";
const GREEN = "\x1b[38;5;40m";
const NONE_LINE = /^(\s*)`?(Open questions for the operator: )none`?\s*$/gimu;
const NO_QUESTIONS_LINE = /^(\s*)(No questions of mine are open\.)\s*$/gmu;
const MARKED_LINE = /^(\s*)(🔴|🟠|🟡)(.*)$/gmu;
const CRITICALITY = /^\s*(🔴|🟠|🟡)\s*(high|medium|low)\b/iu;
// A question ID: a prefix, then -Q<n> for a question or -A<n> for an assumption
// awaiting confirmation (VW-A3), e.g. AW-Q3, NET-Q6b, CHK-net-Q1.
const QUESTION = /❓\s*\**\s*([A-Z][A-Za-z0-9-]*-[QA][0-9]+[a-z]?)/u;
// What team.sh report registers: -Q IDs only.
const REGISTERED = /❓ *\** *([A-Z][A-Za-z0-9-]*-Q[0-9]+[a-z]?)/gu;
// A message team.sh types ("Lead: ...") or a /command, after guards.ts's time stamp if any.
const NOT_TYPED_BY_OPERATOR = /^\s*(?:\[\d{1,2} [A-Z][a-z]{2} \d{2}:\d{2}\]\s*)?(Lead:|\/)/;
const TABS: Record<string, string> = {
	high: "bg=colour88,fg=colour254",
	medium: "bg=colour208,fg=black",
	low: "bg=colour220,fg=black",
	green: "bg=colour34,fg=black",
};
// A whole STATUS line, its fields in their fixed order from the line's start
// (SOCR-Q1): a quoted example or an ask="... open=1 ..." text does not count.
// for= sits between state= and open= (TB-Q3).
// [ \t]*, not \s*: the match must start on the STATUS line itself, so statusOf
// reads its ask= (TB-Q18).
const STATUS_LINE = /^[ \t]*`?STATUS seat=\S+ state=(\S+)(?: for=(\S+))? open=(\d+)(?: worst=(high|medium|low))?(?=[\s`]|$)/gmu;

// The fields of a reply's last STATUS line, or undefined without one.
// line: the whole line as written, without the spaces and backticks around it.
export function statusOf(reply: string): { state: string; for?: string; open: number; worst?: string; ask?: string; line: string } | undefined {
	const last = [...reply.matchAll(STATUS_LINE)].at(-1);
	if (!last) return undefined;
	const line = reply.slice(last.index).split("\n")[0];
	const ask = line.match(/ ask="([^"]*)"/u)?.[1];
	const bare = line.trim();
	const whole = /^`[^`]*`$/u.test(bare) ? bare.slice(1, -1).trim() : bare;
	return { state: last[1], for: last[2], open: Number(last[3]), worst: last[4], ask, line: whole };
}

// The board's window options (TB-Q1): set each field, unset an absent one.
function publish(status: NonNullable<ReturnType<typeof statusOf>>) {
	// @status-open: the line's open=, changed only by a STATUS line (team.sh waiting, CO-Q4).
	// @status-line: the whole line, which team.sh status prints: a pane scrolled back
	// shows an older one (CS-Q164).
	const fields: [string, string | undefined][] = [["@state", status.state], ["@for", status.for], ["@worst", status.worst], ["@ask", status.ask], ["@status-open", String(status.open)], ["@status-line", status.line]];
	for (const [option, value] of fields) {
		if (value === undefined) setWindowOption(["-u"], option);
		// A line tmux refuses leaves no older one behind: status then reads the screen.
		else if (!setWindowOption([], option, value) && option === "@status-line") setWindowOption(["-u"], option);
	}
}

// The status file's fields (task 256): the STATUS line's, and the context
// percentage ("" when unknown).
export type StatusFields = { state: string; for: string; open: number; worst: string; ask: string; ctx: string };
export function statusFields(status: NonNullable<ReturnType<typeof statusOf>>, contextPercent: number | undefined): StatusFields {
	return {
		state: status.state,
		for: status.for ?? "",
		open: status.open,
		worst: status.worst ?? "",
		ask: status.ask ?? "",
		ctx: typeof contextPercent === "number" ? contextPercent.toFixed(1) : "",
	};
}

// The fields of a status file's text, or undefined when it holds none (task 320).
export function fieldsOfRecord(text: string): StatusFields | undefined {
	try {
		const record = JSON.parse(text);
		if (record === null || typeof record !== "object" || typeof record.state !== "string") return undefined;
		const word = (value: unknown) => (typeof value === "string" ? value : "");
		return { state: record.state, for: word(record.for), open: Number(record.open) || 0, worst: word(record.worst), ask: word(record.ask), ctx: word(record.ctx) };
	} catch {
		return undefined;
	}
}

// The status file's content: its fields and the time.
export function statusRecord(fields: StatusFields, at: Date): string {
	return `${JSON.stringify({ ...fields, at: at.toISOString() })}\n`;
}

// The seat's status file, or why there is none: undefined without the variable.
function statusFilePath(): { seat: string; target: string; partial: string } | string | undefined {
	const folder = process.env.TEAM_STATUS_DIR;
	if (!folder) return undefined;
	const pane = process.env.TMUX_PANE;
	const seat = pane ? tmuxOut(["display", "-p", "-t", pane, "#{window_name}"]) : undefined;
	if (!seat || seat.includes("/")) return `status file not written: this pane's tmux window name cannot be read or holds a /`;
	return { seat, target: join(folder, seat), partial: join(folder, `.${seat}.${process.pid}`) };
}

// The last fields written, and the seat they are for, which the heartbeat
// writes again only while the window keeps that name (task 320).
let lastStatus: { seat: string; fields: StatusFields } | undefined;

// Write <TEAM_STATUS_DIR>/<seat> through a file beside it, so a reader never
// sees half of it. A sentence for the pane when it fails; nothing without the
// variable.
function writeStatusFile(fields: StatusFields): string | undefined {
	const path = statusFilePath();
	if (path === undefined || typeof path === "string") return path;
	const { seat, target, partial } = path;
	lastStatus = { seat, fields };
	try {
		writeFileSync(partial, statusRecord(fields, new Date()));
		renameSync(partial, target);
		return undefined;
	} catch (error) {
		// Best effort: a mount refusing the removal too must not hide the first error.
		try {
			rmSync(partial, { force: true });
		} catch {}
		return `status file not written: ${target}: ${(error as Error).message}`;
	}
}

// The words of a text that look like paths not given in full (task 335): a
// word holding a / and ending in a file extension or a /, not starting with /
// or http(s)://. Dropped first: a Markdown link's text ([x](/y.md)), quotes,
// brackets and backticks, a leading name= (pointer=/x), closing punctuation
// and a :line suffix. An extension holds a letter (.md, .7z; not .0, so
// chore/329-v2.39.0 doesn't match), and a final / needs two characters before
// it (infra/net/, not w/). Branch and ref names don't match. The same rule as
// team.sh's relative_paths. Each once, in order.
export function relativePaths(text: string): string[] {
	const found: string[] = [];
	for (const raw of text.split(/[ \t\n]+/)) {
		const word = raw
			.replace(/^[^]*\]\(/, "")
			.replace(/^[`"'([]+/, "")
			.replace(/^[A-Za-z_][A-Za-z0-9_-]*=/, "")
			.replace(/^[`"'([]+/, "")
			.replace(/[\]`"),;:.!?]+$/, "")
			.replace(/'s$/, "")
			.replace(/[\]`"'),;:.!?]+$/, "")
			.replace(/(:[0-9]+)+$/, "");
		if (!word.includes("/") || /^(\/|https?:\/\/)/.test(word)) continue;
		if (!/(\.[0-9]{0,7}[A-Za-z][A-Za-z0-9]{0,7}|[^/]{2}\/)$/.test(word)) continue;
		if (!found.includes(word)) found.push(word);
	}
	return found;
}

// The tab's colour a reply's last STATUS line asks for: "high" (red) at
// state=blocked whatever open= says, else "green" at open=0, its worst= ("low"
// without one) above 0, or undefined to leave the tab as is.
export function tabFor(reply: string): string | undefined {
	const last = [...reply.matchAll(STATUS_LINE)].at(-1);
	if (!last) return undefined;
	if (last[1] === "blocked") return "high";
	if (Number(last[3]) === 0) return "green";
	return last[4] ?? "low";
}

// The open= count of a reply's last STATUS line, or undefined without one.
export function openFor(reply: string): number | undefined {
	const last = [...reply.matchAll(STATUS_LINE)].at(-1);
	return last ? Number(last[3]) : undefined;
}

// Whether a reply's last STATUS line says the seat waits on the operator, or
// undefined without one.
export function todoFor(reply: string): boolean | undefined {
	const last = [...reply.matchAll(STATUS_LINE)].at(-1);
	return last ? last[1] === "waiting-for-PM" : undefined;
}

// Whether a reply's last STATUS line says the seat waits on the team (the lead
// or another seat), or undefined without one.
export function waitFor(reply: string): boolean | undefined {
	const last = [...reply.matchAll(STATUS_LINE)].at(-1);
	return last ? last[1] === "ready-for-lead" || last[1] === "waiting-for-seat" : undefined;
}

// The tab's ⏳ after the name: the window option @wait (AW-Q118).
function showWait(on: boolean) {
	if (on) setWindowOption([], "@wait", "1");
	else setWindowOption(["-u"], "@wait");
}

// The tab's ✋ after the name: the window option @todo, shown by the tab
// format in tmux.conf (AW-Q99).
function showTodo(on: boolean) {
	if (on) setWindowOption([], "@todo", "1");
	else setWindowOption(["-u"], "@todo");
}

// The tab's [n] after the name: the window option @open, shown by the tab
// format in tmux.conf; unset at 0 (the user, 17 Nov).
function showOpen(n: number) {
	if (n > 0) setWindowOption([], "@open", String(n));
	else setWindowOption(["-u"], "@open");
}

// A value as tmux set must get it: tmux reads a final ";" as a command
// separator, so it is escaped (review F2, CS-Q164).
export function tmuxValue(value: string): string {
	return value.endsWith(";") ? `${value.slice(0, -1)}\\;` : value;
}

// Run `tmux set -w <flags> -t <this pane> <option> [value]`; outside tmux, or
// if tmux fails, nothing. Whether tmux set it.
function setWindowOption(flags: string[], option: string, value?: string): boolean {
	const pane = process.env.TMUX_PANE;
	if (!pane || !process.env.TMUX) return false;
	const args = ["set", "-w", ...flags, "-t", pane, option];
	if (value !== undefined) args.push(tmuxValue(value));
	return spawnSync("tmux", args, { stdio: "ignore" }).status === 0;
}
function colourTab(tab: string) {
	setWindowOption([], "window-status-style", TABS[tab]);
}
function markWorking(on: boolean) {
	if (on) setWindowOption([], "@working", "1");
	else setWindowOption(["-u"], "@working");
}

// The rows to prefill from the reply's text: each ❓ ID, with the criticality
// line that came before it, if any.
export function answerRows(reply: string): string[] {
	const rows: string[] = [];
	let criticality = "";
	for (const line of reply.split("\n")) {
		const c = line.match(CRITICALITY);
		if (c) criticality = `${c[1]} ${c[2].toLowerCase()} · `;
		const q = line.match(QUESTION);
		if (q) {
			rows.push(`${criticality}${q[1]}: Yes`);
			criticality = "";
		}
	}
	return rows;
}

// The registry's lines for the reply's new IDs, and the IDs other seats hold:
// registry lines are "ID<TAB>seat<TAB>date".
export function claimIds(reply: string, seat: string, registry: string, date: string) {
	const owners = new Map(registry.split("\n").filter(Boolean).map((line) => {
		const [id, owner, when] = line.split("\t");
		return [id, { owner, when }] as const;
	}));
	const lines: string[] = [];
	const taken: string[] = [];
	for (const id of new Set([...reply.matchAll(REGISTERED)].map((m) => m[1]))) {
		const held = owners.get(id);
		if (!held) lines.push(`${id}\t${seat}\t${date}`);
		else if (held.owner !== seat) taken.push(`❓ ${id} is ${held.owner}'s (${held.when})`);
	}
	return { lines, taken };
}

function tmuxOut(args: string[]): string | undefined {
	if (!process.env.TMUX) return undefined;
	const r = spawnSync("tmux", args, { encoding: "utf8" });
	return r.status === 0 && r.stdout.trim() ? r.stdout.trim() : undefined;
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const pause = (ms: number) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);

// team.sh's lock: a directory holding the owner's pid; one whose owner is gone is removed.
function withLock(dir: string, body: () => void): boolean {
	for (let i = 0; i < 50; i++) {
		try {
			mkdirSync(dir);
		} catch {
			let owner = NaN;
			try {
				owner = Number(readFileSync(`${dir}/pid`, "utf8"));
				process.kill(owner, 0);
			} catch {
				if (!Number.isNaN(owner)) rmSync(dir, { recursive: true, force: true });
			}
			pause(100);
			continue;
		}
		try {
			writeFileSync(`${dir}/pid`, `${process.pid}\n`);
			body();
		} finally {
			rmSync(dir, { recursive: true, force: true });
		}
		return true;
	}
	return false;
}

// Register the reply's new IDs; a sentence for the pane when something went wrong or is taken.
function registerIds(reply: string): string | undefined {
	if (!reply.includes("❓")) return undefined;
	const path = tmuxOut(["show", "-gv", "@team-qids"]);
	const pane = process.env.TMUX_PANE;
	const seat = pane ? tmuxOut(["display", "-p", "-t", pane, "#{window_name}"]) : undefined;
	if (!path) return "question IDs not registered: no registry path (tmux option @team-qids); it is set at the next team.sh send, report, spawn or revive";
	if (!seat) return "question IDs not registered: this pane's tmux window name cannot be read";
	const now = new Date();
	const date = `${now.getDate()} ${MONTHS[now.getMonth()]} ${now.getFullYear()}`;
	let taken: string[] = [];
	let failure: string | undefined;
	const locked = withLock(`${path}.lock`, () => {
		let registry = "";
		try {
			registry = readFileSync(path, "utf8");
		} catch (e) {
			if ((e as NodeJS.ErrnoException).code !== "ENOENT") {
				failure = `cannot read ${path}`;
				return;
			}
		}
		const claim = claimIds(reply, seat, registry, date);
		if (claim.lines.length) appendFileSync(path, `${claim.lines.join("\n")}\n`);
		taken = claim.taken;
	});
	if (!locked) return `question IDs not registered: cannot lock ${path}.lock`;
	if (failure) return `question IDs not registered: ${failure}`;
	if (taken.length) return `${taken.join("; ")}: renumber yours (rules.md rule 4)`;
	return undefined;
}

// Whether the session's last message is an assistant message that ended in
// error or aborted, beep.ts's test (CO-Q2).
function turnFailed(ctx: ExtensionContext): boolean {
	const last = ctx.sessionManager
		.getBranch()
		.filter((e) => e.type === "message" && (e.message.role === "user" || e.message.role === "assistant"))
		.at(-1);
	return last?.type === "message" && last.message.role === "assistant" && ["error", "aborted"].includes((last.message as { stopReason?: string }).stopReason ?? "");
}

function lastAssistantText(ctx: ExtensionContext): string | undefined {
	const branch = ctx.sessionManager.getBranch();
	for (let i = branch.length - 1; i >= 0; i--) {
		const entry = branch[i];
		if (entry.type !== "message" || entry.message.role !== "assistant") continue;
		const text = entry.message.content
			.filter((c): c is { type: "text"; text: string } => c.type === "text")
			.map((c) => c.text)
			.join("\n");
		if (text) return text;
	}
	return undefined;
}

// Pages for the Markdown a reply names (AW-Q135, the user, 20 Nov 00:00): every
// full path to an existing .md or .markdown file gets its md-html page, made at
// the end of the turn, and the pane lists the pages under the reply. md-html is
// the one beside team.sh (the tmux option @team-sh); its pages go under
// <root>/html/, or the folder MD_HTML_PAGES names (CS-Q171), mirroring the
// Markdown's full path, as md-html writes them.
const MD_PATH = /(?<![\w./-])\/[^\s`'"<>()[\]{}|*]+\.(?:md|markdown)(?![\w-]|\.\w)/gu;

// The full paths to existing Markdown files a text names, each once, in order.
const isFile = (p: string) => {
	try {
		return statSync(p).isFile();
	} catch {
		return false;
	}
};
export function mdPaths(text: string, exists: (p: string) => boolean = isFile): string[] {
	return [...new Set(text.match(MD_PATH) ?? [])].filter((p) => exists(p));
}

// The page md-html writes for a Markdown file, given md-html's own path and
// MD_HTML_PAGES, which md-html inherits from this process; undefined when
// md-html refuses that folder as relative, so the pane lists no page (review F2).
export function pageFor(md: string, mdHtml: string, pagesDir: string | undefined = process.env.MD_HTML_PAGES): string | undefined {
	if (pagesDir && !isAbsolute(pagesDir)) return undefined;
	const dir = resolve(pagesDir || join(resolve(dirname(mdHtml), "..", ".."), "html"));
	return join(dir, `${md.replace(/\.(md|markdown)$/i, "")}.html`);
}

// The reply as the pane shows it, with a "Pages" list before its STATUS line
// (or at its end): one page per Markdown path, each on its own line.
export function withPages(markdown: string, pages: string[]): string {
	if (pages.length === 0) return markdown;
	const block = `Pages to open in a browser:\n${pages.map((p) => `- ${p}`).join("\n")}\n`;
	const lines = markdown.split("\n");
	const status = /^\s*`?STATUS seat=\S+ state=\S+ (?:for=\S+ )?open=\d+/;
	for (let at = lines.length - 1; at >= 0; at--) {
		if (status.test(lines[at])) {
			lines.splice(at, 0, block);
			return lines.join("\n");
		}
	}
	return `${markdown.replace(/\s*$/, "")}\n\n${block}`;
}

let mdHtmlPath: string | undefined;
let mdHtmlTried = 0;
// md-html beside team.sh, or null outside the team's tmux server. Found once,
// then kept; until found, looked up again at most every 30 s, since team.sh
// sets @team-sh at its next send, report, spawn or revive.
function mdHtml(): string | null {
	if (mdHtmlPath) return mdHtmlPath;
	if (Date.now() - mdHtmlTried < 30_000) return null;
	mdHtmlTried = Date.now();
	const teamSh = tmuxOut(["show", "-gv", "@team-sh"]);
	if (!teamSh) return null;
	try {
		const p = join(dirname(realpathSync(teamSh)), "md-html");
		if (existsSync(p)) mdHtmlPath = p;
	} catch {
		// team.sh unreadable: no pages this time
	}
	return mdHtmlPath ?? null;
}

// Make the pages of the Markdown a reply names; a sentence for the pane on failure.
function makePages(reply: string): string | undefined {
	const files = mdPaths(reply);
	const tool = mdHtml();
	if (files.length === 0 || !tool) return undefined;
	const r = spawnSync(tool, files, { encoding: "utf8", timeout: 60_000 });
	if (r.status === 0) return undefined;
	const why = (r.stderr || r.error?.message || `exit ${r.status}`).trim().split("\n").slice(-1)[0];
	return `md-html pages not made: ${why}`;
}

export default function openQuestions(pi: ExtensionAPI) {
	// Nothing in a subagent (CS-Q121): pi-subagents runs a background subagent
	// as a child process with PI_SUBAGENT_CHILD=1, which inherits the seat's
	// TMUX_PANE and would write the seat's ledger lines and pane options as its
	// own. A foreground subagent runs in the seat's process without that marker,
	// but loads only settings.json's subagents.defaultSubagentOnlyExtensions,
	// which install.mjs keeps to guards.ts, so this file never runs there.
	if (process.env.PI_SUBAGENT_CHILD === "1") return;
	// The status file's heartbeat (task 320): the seat's last fields written
	// again at session start and every 5 minutes. Each tick looks the file up
	// anew; fields cached for another window name are not written, and a seat
	// with none takes them from its file. One timer while the extension runs,
	// cleared at shutdown so a /reload leaves one, not two.
	let heartbeat: ReturnType<typeof setInterval> | undefined;
	let heartbeatFailing = false;
	let notify: ((text: string, level: "info" | "warning") => void) | undefined;
	const beat = () => {
		const path = statusFilePath();
		if (path === undefined || typeof path === "string") return;
		if (lastStatus?.seat !== path.seat) {
			let fields: StatusFields | undefined;
			try {
				fields = fieldsOfRecord(readFileSync(path.target, "utf8"));
			} catch {}
			lastStatus = fields ? { seat: path.seat, fields } : undefined;
		}
		if (!lastStatus) return;
		const failure = writeStatusFile(lastStatus.fields);
		if (failure && !heartbeatFailing) notify?.(`heartbeat: ${failure}; the board shows this seat stale until it is written`, "warning");
		if (!failure && heartbeatFailing) notify?.("heartbeat: the status file is written again", "info");
		heartbeatFailing = Boolean(failure);
	};
	pi.on("session_start", async (_event, ctx) => {
		notify = ctx.hasUI ? (text, level) => ctx.ui.notify(text, level) : undefined;
		beat();
		if (heartbeat) return;
		heartbeat = setInterval(beat, 5 * 60000);
		heartbeat.unref();
	});
	pi.on("session_shutdown", async () => {
		clearInterval(heartbeat);
		heartbeat = undefined;
	});
	pi.registerMarkdownTransformer(
		(markdown: string) => {
			const tool = mdHtml();
			const pages = tool ? mdPaths(markdown).flatMap((md) => pageFor(md, tool) ?? []) : [];
			return withPages(markdown, pages)
				.replace(MARKED_LINE, (_m: string, indent: string, dot: string, rest: string) =>
					`${indent}${dot}${COLOURS[dot]}${rest.replaceAll("`", "")}${FG_RESET}`,
				)
				.replace(NONE_LINE, (_m: string, indent: string, lead: string) => `${indent}${GREEN}${lead}NONE${FG_RESET}`)
				.replace(NO_QUESTIONS_LINE, (_m: string, indent: string, text: string) => `${indent}${GREEN}${text}${FG_RESET}`);
		},
		{ messageTypes: ["assistant"] },
	);

	let asked = false;
	pi.on("input", async (event) => {
		if (event.source === "interactive" && !NOT_TYPED_BY_OPERATOR.test(event.text)) {
			colourTab("green");
			showOpen(0);
			showTodo(false);
		}
		if (/^\s*\/o\s*$/.test(event.text)) {
			asked = true;
			return { action: "transform", text: "/open-questions" };
		}
		if (/^\s*\/open-questions\b/.test(event.text)) asked = true;
		return { action: "continue" };
	});

	pi.on("agent_start", async () => markWorking(true));

	pi.registerCommand("reload-runtime", {
		description: "Reload extensions, skills, prompts, themes, and context files",
		handler: async (_args, ctx) => {
			await ctx.reload();
			return;
		},
	});
	let reloadRequested = false;
	pi.registerTool({
		name: "reload_runtime",
		label: "Reload Runtime",
		description:
			"Reload this pi session's extensions, skills, prompts, themes and context files, after this turn. " +
			"Use it only when the lead or the operator asks you to reload.",
		parameters: { type: "object", properties: {} } as never,
		async execute() {
			reloadRequested = true;
			return { content: [{ type: "text", text: "Reload requested. Pi reloads after this response." }], details: {}, terminate: true };
		},
	});
	pi.on("agent_settled", async () => {
		if (!reloadRequested) return;
		reloadRequested = false;
		pi.sendUserMessage("/reload-runtime", { expandPromptTemplates: true });
	});

	pi.on("agent_settled", async (event, ctx) => {
		markWorking(false);
		// A failed turn (error or aborted) has no reply of its own: the last assistant text is an
		// earlier turn's, and its STATUS line would cover beep.ts's mark (RT4-Q3).
		if (!event.aborted && !turnFailed(ctx)) {
			const reply = lastAssistantText(ctx) ?? "";
			const fields = statusOf(reply);
			if (fields) publish(fields);
			const ctxPercent = ctx.getContextUsage()?.percent;
			if (typeof ctxPercent === "number") setWindowOption([], "@ctx", ctxPercent.toFixed(1));
			const statusNotice = fields ? writeStatusFile(statusFields(fields, ctxPercent ?? undefined)) : undefined;
			if (statusNotice && ctx.hasUI) ctx.ui.notify(statusNotice, "warning");
			const tab = tabFor(reply);
			if (tab) colourTab(tab);
			const open = openFor(reply);
			if (open !== undefined) showOpen(open);
			const todo = todoFor(reply);
			if (todo !== undefined) showTodo(todo);
			const wait = waitFor(reply);
			if (wait !== undefined) showWait(wait);
			if (todo === true && open === 0 && ctx.hasUI)
				ctx.ui.notify("STATUS says waiting-for-PM with open=0: ask what you wait on the operator for as a question, counted in open (rules.md rule 4)", "warning");
			const notice = registerIds(reply);
			if (notice && ctx.hasUI) ctx.ui.notify(notice, "warning");
			const pageNotice = makePages(reply);
			if (pageNotice && ctx.hasUI) ctx.ui.notify(pageNotice, "warning");
			const notFull = reply.includes("❓") ? relativePaths(reply) : [];
			if (notFull.length && ctx.hasUI)
				ctx.ui.notify(`not from /: ${notFull.join(" ")}; give each path in full (rules.md, Team mechanics, Pointers and pages)`, "warning");
		}
		if (!asked) return;
		asked = false;
		if (event.aborted || !ctx.hasUI || ctx.ui.getEditorText().trim() !== "") return;
		const rows = answerRows(lastAssistantText(ctx) ?? "");
		if (rows.length > 0) ctx.ui.setEditorText(rows.join("\n"));
	});
}
