// team.sh waiting, in TypeScript on Node (task 402): the rows of the lead's
// "Waiting for you" table, byte for byte as the sh version printed them.
// team.sh runs it, with the paths of tools/remote and tools/agents, as
//   TEAM_REMOTE=<tools/remote> TEAM_AGENTS=<tools/agents> node team-waiting.ts waiting
// and exits with its status. Node runs it as written: type stripping, the
// standard library alone.
//
// Local seats: from the windows' options, which only each seat's last STATUS
// line sets (open-questions.ts): @status-open, @worst, @state and @ask; not
// @open, which the operator's typing clears (CO-Q4). The lead's window is left
// out. A failed read of tmux exits 1, never an empty table (CO-Q7).
// Remote seats (task 346): from their status files, read as team.sh's
// remote_rows reads them for status; a stale, missing or unreadable file
// always gets a row, since that seat may be gone (CO-Q270). Each file is read
// once, with no check before it: only ENOENT is taken as absent, and any other
// failure gets team.sh's row and a line on stderr naming the file and its code
// (CO-Q338 (a); the user, 20 Dec 2026).
//
// Text is held as byte strings (latin1, one character per byte), as sh holds
// it, so a byte that is not UTF-8 passes through unchanged; a status file and
// a local seat's ask alone are read as UTF-8.
import { spawnSync } from "node:child_process";
import { readFileSync, writeSync } from "node:fs";
import { dirname } from "node:path";

const unitSeparator = "\x1f";
const blanks = "[ \\t\\n\\v\\f\\r]"; // sh's [[:space:]]

type RemoteRow = { seat: string; mark: string; state: string; open: string; worst: string; ask: string };
const noFields = { state: "", open: "", worst: "", ask: "" };

type FailedRead = { status: "failed"; code: string };
type FileRead = { status: "read"; bytes: Buffer } | { status: "absent" } | FailedRead;

function bytesFromText(text: string): string {
  return Buffer.from(text, "utf8").toString("latin1");
}
function textFromBytes(bytes: string): string {
  return Buffer.from(bytes, "latin1").toString("utf8");
}
function pathFromBytes(bytes: string): Buffer {
  return Buffer.from(bytes, "latin1");
}

function die(message: string): never {
  writeSync(2, `${message}\n`);
  process.exit(1);
}

function errorCode(error: unknown): string {
  const code = (error as { code?: unknown } | null)?.code;
  return typeof code === "string" ? code : "unknown error";
}

// A file read once: absent only on ENOENT, any other failure kept with its code.
function readFileOnce(file: string): FileRead {
  try {
    return { status: "read", bytes: readFileSync(pathFromBytes(file)) };
  } catch (error) {
    const code = errorCode(error);
    return code === "ENOENT" ? { status: "absent" } : { status: "failed", code };
  }
}

function reportFailedRead(file: string, read: FailedRead): void {
  writeSync(2, Buffer.from(`waiting: cannot read ${file}: ${read.code}\n`, "latin1"));
}

// As sh's $(…) leaves a command's output: without its trailing newlines.
function withoutTrailingNewlines(bytes: string): string {
  return bytes.replace(/\n+$/, "");
}

// tmux on the server TEAM_TMUX names (tmux -L), as team.sh's tmux().
function runTmux(tmuxArguments: string[]): { status: number; output: string } {
  const server = process.env.TEAM_TMUX ? ["-L", process.env.TEAM_TMUX] : [];
  const result = spawnSync("tmux", [...server, ...tmuxArguments], { stdio: ["inherit", "pipe", "inherit"], maxBuffer: Infinity });
  return { status: result.status ?? 1, output: result.stdout ? result.stdout.toString("latin1") : "" };
}

// sh's IFS=<separator> read -r into that many fields: the last takes the rest
// of the line, less one trailing separator when the rest holds no other.
function readFields(line: string, separator: string, count: number): string[] {
  const fields: string[] = [];
  let rest = line;
  for (let i = 0; i < count - 1; i++) {
    const separatorAt = rest.indexOf(separator);
    if (separatorAt === -1) {
      fields.push(rest);
      rest = "";
    } else {
      fields.push(rest.slice(0, separatorAt));
      rest = rest.slice(separatorAt + 1);
    }
  }
  if (rest.endsWith(separator) && rest.indexOf(separator) === rest.length - 1) rest = rest.slice(0, -1);
  fields.push(rest);
  return fields;
}

// sh's [ "$value" -gt 0 ]: a decimal integer within 64 bits, blanks and a sign
// allowed around it, above 0.
function isShellIntegerAboveZero(value: string): boolean {
  const match = new RegExp(`^${blanks}*([+-]?[0-9]+)${blanks}*$`).exec(value);
  if (!match) return false;
  const number = BigInt(match[1]);
  return number > 0n && number <= 9223372036854775807n;
}

// A seat's own text made safe for the terminal, as team.sh's printable() (task
// 365): read as UTF-8, its control characters (C0, DEL, C1) made spaces, cut
// to at most that many characters.
function printableText(bytes: string, characters: number): string {
  const text = textFromBytes(bytes).replace(/[\u0000-\u001f\u007f-\u009f]/g, " ");
  return bytesFromText([...text].slice(0, characters).join(""));
}

// A bar in a cell would end it: escaped as the table's Markdown needs.
function escapeTableBars(text: string): string {
  return text.replaceAll("|", "\\|");
}

// The pane carrying @role=lead, as team.sh's lead_pane(): the first whose
// second blank-separated field is "lead".
function findLeadPane(): string {
  for (const line of runTmux(["list-panes", "-a", "-F", "#{pane_id} #{@role}"]).output.split("\n")) {
    const fields = line.split(/[ \t]+/).filter((field) => field !== "");
    if (fields[1] === "lead") return fields[0];
  }
  return "";
}

// The status folder, as team.sh's status_folder(): TEAM_STATUS_DIR when set,
// even empty, else the first TEAM_STATUS_DIR= line of board.conf, trimmed;
// "" when there is none, and the failed read when board.conf can't be read.
function statusFolder(boardConf: string): string | FailedRead {
  const fromEnvironment = process.env.TEAM_STATUS_DIR;
  if (fromEnvironment !== undefined) return withoutTrailingNewlines(bytesFromText(fromEnvironment));
  const read = readFileOnce(boardConf);
  if (read.status === "absent") return "";
  if (read.status === "failed") return read;
  const settingLine = new RegExp(`^${blanks}*TEAM_STATUS_DIR=`);
  for (const line of read.bytes.toString("latin1").split("\n")) {
    const match = settingLine.exec(line);
    if (match) return line.slice(match[0].length).replace(new RegExp(`^${blanks}+|${blanks}+$`, "g"), "");
  }
  return "";
}

// One status file, as team.sh's read_status_file() (CO-Q272 (a)): unreadable
// unless it is one JSON object with a string state and a time Date.parse
// reads; stale when that time is over 10 minutes old. Any failure in reading
// or converting it, such as String() of {"toString":null}, marks this seat
// alone unreadable (CO-Q337 (a)).
function readStatusFile(file: string): Omit<RemoteRow, "seat"> {
  const unreadable = { mark: "status file unreadable", ...noFields };
  try {
    const read = readFileOnce(file);
    if (read.status === "absent") return { mark: "no status file", ...noFields };
    if (read.status === "failed") {
      reportFailedRead(file, read);
      return unreadable;
    }
    const parsed: unknown = JSON.parse(read.bytes.toString("utf8"));
    if (parsed === null || typeof parsed !== "object") return unreadable;
    const record = parsed as Record<string, unknown>;
    if (typeof record.state !== "string") return unreadable;
    const at = Date.parse(typeof record.at === "string" ? record.at : "");
    if (Number.isNaN(at)) return unreadable;
    const field = (value: unknown) => bytesFromText(String(value ?? "").replace(/[\x00-\x1f\x7f]/g, " "));
    const ageSeconds = Math.round((Date.now() - at) / 1000);
    return {
      mark: ageSeconds > 600 ? `stale ${Math.trunc(ageSeconds / 60)}m` : "current",
      state: field(record.state),
      open: field(record.open),
      worst: field(record.worst),
      ask: field(record.ask),
    };
  } catch {
    return unreadable;
  }
}

function cannotReadRow(file: string, read: FailedRead): RemoteRow {
  reportFailedRead(file, read);
  return { seat: "REMOTE", mark: `cannot read ${file}`, ...noFields };
}

// The remote seats, as team.sh's remote_rows(): each seat tools/remote lists,
// but the lead and a seat with a window here (localNames, from the main
// loop's one read of tmux, CO-Q339 (a)); a REMOTE row for each of
// tools/remote and board.conf that can't be read; none without a status
// folder or tools/remote.
function remoteRows(remote: string, agents: string, localNames: Set<string>): RemoteRow[] {
  const boardConf = `${dirname(agents)}/board.conf`;
  const folder = statusFolder(boardConf);
  if (folder === "") return [];
  const remoteRead = readFileOnce(remote);
  if (remoteRead.status === "absent") return [];
  const failedRows: RemoteRow[] = [];
  if (typeof folder !== "string") failedRows.push(cannotReadRow(boardConf, folder));
  if (remoteRead.status === "failed") failedRows.push(cannotReadRow(remote, remoteRead));
  if (typeof folder !== "string" || remoteRead.status === "failed") return failedRows;
  const lines = remoteRead.bytes.toString("latin1").split("\n");
  if (lines.at(-1) === "") lines.pop();
  const rows: RemoteRow[] = [];
  for (const line of lines) {
    // sh's IFS=<tab> read -r seat where: a tab is blank to read, so runs of
    // tabs split once, and leading and trailing tabs go.
    const withoutLeadingTabs = line.replace(/^\t+/, "");
    const tabAt = withoutLeadingTabs.indexOf("\t");
    const seat = tabAt === -1 ? withoutLeadingTabs : withoutLeadingTabs.slice(0, tabAt);
    let where = tabAt === -1 ? "" : withoutLeadingTabs.slice(tabAt).replace(/^\t+|\t+$/g, "");
    if (where.endsWith("\r")) where = where.slice(0, -1);
    if (seat === "" || seat.startsWith("#") || where === "") continue;
    if (seat === "lead" || localNames.has(seat)) continue;
    rows.push({ seat: `${seat}@${where}`, ...readStatusFile(`${folder}/${seat}`) });
  }
  return rows;
}

const remote = process.env.TEAM_REMOTE;
const agents = process.env.TEAM_AGENTS;
if (remote === undefined || agents === undefined) die("team-waiting.ts: run it as team.sh waiting, which sets TEAM_REMOTE and TEAM_AGENTS");

const leadPane = findLeadPane();
let leadWindow = "";
if (leadPane !== "") {
  const display = runTmux(["display", "-p", "-t", leadPane, "#{window_id}"]);
  if (display.status !== 0) process.exit(display.status);
  leadWindow = withoutTrailingNewlines(display.output);
}

// A seat whose extension predates @status-open (not reloaded since 2.20.0), or
// with no STATUS line since, has none: its count is @open if set, else
// unknown; only an explicit @status-open of 0 makes a "no ID" row.
const windowFormat = ["#{window_id}", "#{window_name}", "#{@status-open}", "#{@open}", "#{@worst}", "#{@state}", "#{@ask}"].join(unitSeparator);
const windows = runTmux(["list-windows", "-a", "-F", windowFormat]);
if (windows.status !== 0) die("waiting: cannot read the tmux server's windows");

let table = "";
const localNames = new Set<string>(); // every window's, the lead's included, as remote_rows took them
for (const row of withoutTrailingNewlines(windows.output).split("\n")) {
  const [windowId, name, statusOpen, tabOpen, worst, state, seatAsk] = readFields(row, unitSeparator, 7);
  localNames.add(name);
  if (windowId === leadWindow) continue;
  const ask = seatAsk === "" ? "" : escapeTableBars(printableText(seatAsk, 1000));
  const count = statusOpen !== "" ? statusOpen : tabOpen; // the STATUS line's count, else the tab's (CO-Q16)
  if (isShellIntegerAboveZero(count)) table += `| ${name} | ${count} open${worst ? `, worst ${worst}` : ""}${ask ? `: ${ask}` : ""} |\n`;
  else if (state !== "waiting-for-PM") continue;
  else if (statusOpen === "0") table += `| ${name} | no ID: ${ask || "(no ask)"} |\n`;
  else table += `| ${name} | open unknown: ${ask || "(no ask)"} |\n`;
}

for (const row of remoteRows(bytesFromText(remote), bytesFromText(agents), localNames)) {
  const ask = escapeTableBars(row.ask);
  if (row.mark === "current") {
    if (isShellIntegerAboveZero(row.open)) table += `| ${row.seat} | ${row.open} open${row.worst ? `, worst ${row.worst}` : ""}${ask ? `: ${ask}` : ""} |\n`;
    else if (row.state === "waiting-for-PM") table += `| ${row.seat} | no ID: ${ask || "(no ask)"} |\n`;
  } else if (row.mark.startsWith("stale ")) {
    table += `| ${row.seat} | STALE ${row.mark.slice("stale ".length)}: no heartbeat, its pi is likely gone (last: ${row.state}, ${row.open || "?"} open) |\n`;
  } else {
    table += `| ${row.seat} | ${row.mark} |\n`;
  }
}

// Written whole; a reader that closed early (team.sh waiting | head -1) ends
// it quietly with sh's status for SIGPIPE, 141 (CO-Q340 (a)).
const tableBytes = Buffer.from(table, "latin1");
try {
  for (let written = 0; written < tableBytes.length; ) written += writeSync(1, tableBytes, written);
} catch (error) {
  if (errorCode(error) === "EPIPE") process.exit(141);
  throw error;
}
