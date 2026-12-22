#!/usr/bin/env node
// Install the guards for this user's pi: copy guards.ts into
// ~/.pi/agent/extensions/, which every pi session loads at its start, and list
// it in ~/.pi/agent/settings.json's subagents.defaultSubagentOnlyExtensions,
// which foreground subagents load. It removes heredoc-guard.ts and its entry,
// now a handler of guards.ts. It copies open-questions.ts there too, for the
// main session only (the pane side of /open-questions; subagents have no
// pane), and removes criticality-colours.ts, now part of it; and draft.ts, the
// /draft command, unattended.ts, the unattended-window commands, ledger.ts
// (the session ledger's start and stop lines), refresh.ts (the /refresh
// command), beep.ts (/beep-from and /mute) and clipboard-check.ts (a warning at
// start when pi lacks the FreeBSD clipboard patch), for the main session only
// too.
//
// It also copies the prompt templates in
// tools/prompts/ (e.g. /open-questions) into ~/.pi/agent/prompts/, and the
// layout guideline, docs/writing.md's section between its two markers, into
// ~/.pi/agent/AGENTS.md, Pi's global context file (rules.md rule 17), and the
// delegation paragraph, docs/delegation.md's section between its own two
// markers, after it (task 428): each block between the same markers there is
// replaced, or appended when absent, and any other text in that file is kept;
// blocks that overlap there are refused, and the file left as it was;
// it is written through a symlink,
// keeps the file's mode, and is left alone when nothing changes; it warns when
// another context file in ~/.pi/agent would hide it. settings.json's
// subagents.defaultInheritGlobalContext is set true, so subagents, which
// pi-subagents otherwise strips of global context, get it too (CO-Q53).
//
// It adds the Read deny rules of claude-read-deny.json, beside this file, to
// permissions.deny in ~/.claude/settings.json, keeping every other setting
// and rule there, so an @-named secret is kept out of a claude-bridge seat's
// turn (task 300; HM-Q87 (c)). A rule dropped from the list stays there until
// removed by hand.
//
// It turns pi-subagents' session sharing off: "session-sharing" added to
// disabledFeatures in <agent folder>/extensions/subagent/config.json, the
// file's other keys kept, which disables pi-subagents' share option, its one
// path to a GitHub Gist (task 325; HM-Q102, CS-Q294). The agent folder is
// PI_CODING_AGENT_DIR when set, else ~/.pi/agent. Only for a plain release of
// pi-subagents 0.90.0 or later: 0.88.0 refuses the name and fails to load its
// config, so an older one or a pre-release gets nothing, said.
// Safe to
// rerun: the copies overwrite, the path is added only once, and what is gone
// stays gone. pi sessions already running load them at their next start or
// /reload: it ends by listing the tmux panes running pi, each needing /reload
// (RT3-Q5).
//
// Run: node tools/extensions/install.mjs
import { spawnSync } from "node:child_process";
import { chmodSync, copyFileSync, existsSync, lstatSync, mkdirSync, readdirSync, readFileSync, realpathSync, renameSync, rmSync, statSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const agent = join(homedir(), ".pi", "agent");
const target = join(agent, "extensions", "guards.ts");
mkdirSync(dirname(target), { recursive: true });
copyFileSync(join(dirname(fileURLToPath(import.meta.url)), "guards.ts"), target);
const heredoc = join(agent, "extensions", "heredoc-guard.ts");
rmSync(heredoc, { force: true });
const colours = join(agent, "extensions", "open-questions.ts");
copyFileSync(join(dirname(fileURLToPath(import.meta.url)), "open-questions.ts"), colours);
rmSync(join(agent, "extensions", "criticality-colours.ts"), { force: true });
const draft = join(agent, "extensions", "draft.ts");
copyFileSync(join(dirname(fileURLToPath(import.meta.url)), "draft.ts"), draft);
const unattended = join(agent, "extensions", "unattended.ts");
copyFileSync(join(dirname(fileURLToPath(import.meta.url)), "unattended.ts"), unattended);
const mainOnly = ["ledger.ts", "refresh.ts", "beep.ts", "clipboard-check.ts"].map((name) => {
	const path = join(agent, "extensions", name);
	copyFileSync(join(dirname(fileURLToPath(import.meta.url)), name), path);
	return path;
});

const prompts = join(dirname(fileURLToPath(import.meta.url)), "..", "prompts");
mkdirSync(join(agent, "prompts"), { recursive: true });
const templates = readdirSync(prompts).filter((name) => name.endsWith(".md"));
for (const name of templates) copyFileSync(join(prompts, name), join(agent, "prompts", name));

// Each block AGENTS.md gets, in this order, from docs/<name>.md, between the markers of its name.
const contextBlockNames = ["writing", "delegation"];
const markersOf = (blockName) => [`<!-- agentic_workflow:${blockName}:start -->`, `<!-- agentic_workflow:${blockName}:end -->`];
const between = (text, where, blockName) => {
	const [start, end] = markersOf(blockName);
	const startOffset = text.indexOf(start);
	const endOffset = text.indexOf(end);
	if (startOffset < 0 || endOffset < startOffset || text.indexOf(start, startOffset + 1) >= 0 || text.indexOf(end, endOffset + 1) >= 0)
		throw new Error(`install: ${where} must hold each ${blockName} marker exactly once, start before end`);
	return [startOffset, endOffset + end.length];
};
const named = join(agent, "AGENTS.md");
// Through a symlink, the file it points to is rewritten, and the link kept.
const context = existsSync(named) ? realpathSync(named) : named;
const contextBlocksName = "the layout guideline and the delegation paragraph";
let contextReport = `${contextBlocksName} written to ${named}`;
// Pi takes one context file per directory, these before AGENTS.md (its docs/configuration.md).
const hiding = ["AGENTS.override.md", "AGENTS.MD", "CLAUDE.md", "CLAUDE.MD"].filter((name) => readdirSync(agent).includes(name));
if (hiding.length) console.error(`install: warning: ${hiding.join(", ")} in ${agent} may hide AGENTS.md from pi; move the guideline there or remove it`);
try {
	let current = "";
	try {
		current = readFileSync(context, "utf8");
	} catch (error) {
		if (error.code !== "ENOENT") throw error;
	}
	const hasBlock = (text, blockName) => markersOf(blockName).some((marker) => text.includes(marker));
	// A block inside or across another would be lost in the replacing, so overlaps are refused first.
	const currentRanges = contextBlockNames
		.filter((blockName) => hasBlock(current, blockName))
		.map((blockName) => {
			const [startOffset, endOffset] = between(current, context, blockName);
			return { blockName, startOffset, endOffset };
		})
		.sort((first, second) => first.startOffset - second.startOffset);
	for (let i = 1; i < currentRanges.length; i++)
		if (currentRanges[i].startOffset < currentRanges[i - 1].endOffset)
			throw new Error(`install: ${context} has its ${currentRanges[i - 1].blockName} and ${currentRanges[i].blockName} blocks overlapping; each block's markers must stand apart`);
	let next = current;
	for (const blockName of contextBlockNames) {
		const sourceText = readFileSync(join(dirname(fileURLToPath(import.meta.url)), "..", "..", "docs", `${blockName}.md`), "utf8");
		const [sourceStart, sourceEnd] = between(sourceText, `docs/${blockName}.md`, blockName);
		const block = sourceText.slice(sourceStart, sourceEnd);
		if (hasBlock(next, blockName)) {
			const [contextStart, contextEnd] = between(next, context, blockName);
			next = next.slice(0, contextStart) + block + next.slice(contextEnd);
		} else {
			// Only the missing part of a blank line before the block is added; trailing blank lines are kept.
			const separator = !next || next.endsWith("\n\n") ? "" : next.endsWith("\n") ? "\n" : "\n\n";
			next = `${next}${separator}${block}\n`;
		}
	}
	if (next === current) contextReport = `${contextBlocksName} already in ${named}`;
	else {
		writeFileSync(`${context}.new`, next);
		if (current) chmodSync(`${context}.new`, statSync(context).mode);
		renameSync(`${context}.new`, context);
	}
} catch (error) {
	// The rest still installs; the exit status says this part failed.
	console.error(error.message);
	process.exitCode = 1;
	contextReport = `${contextBlocksName} NOT written to ${context}`;
}

const file = join(agent, "settings.json");
const settings = JSON.parse(readFileSync(file, "utf8"));
settings.subagents ??= {};
const list = (settings.subagents.defaultSubagentOnlyExtensions ?? []).filter((path) => path !== heredoc);
if (!list.includes(target)) list.push(target);
settings.subagents.defaultSubagentOnlyExtensions = list;
settings.subagents.defaultInheritGlobalContext = true;
writeFileSync(`${file}.new`, `${JSON.stringify(settings, null, 2)}\n`);
chmodSync(`${file}.new`, statSync(file).mode);
renameSync(`${file}.new`, file);
console.log(`install: ${target}, ${colours}, ${draft}, ${unattended}, ${mainOnly.join(", ")} copied, ${heredoc} removed; ${file} lists only guards.ts in subagents.defaultSubagentOnlyExtensions and sets subagents.defaultInheritGlobalContext; prompts copied to ${join(agent, "prompts")}: ${templates.join(" ")}; ${contextReport}`);

// Claude Code's settings: the Read deny rules added, nothing else changed.
const claudeSettingsPath = join(homedir(), ".claude", "settings.json");
const isObject = (value) => value !== null && typeof value === "object" && !Array.isArray(value);
try {
	// Through a symlink, the file it points to is rewritten, and the link kept;
	// a link to nothing is reported, never replaced.
	let isLink = false;
	try {
		isLink = lstatSync(claudeSettingsPath).isSymbolicLink();
	} catch (error) {
		if (error.code !== "ENOENT") throw error;
	}
	if (isLink && !existsSync(claudeSettingsPath)) throw new Error(`install: ${claudeSettingsPath} is a symlink to a missing file, so no Read deny rule was added`);
	const resolvedClaudeSettingsPath = existsSync(claudeSettingsPath) ? realpathSync(claudeSettingsPath) : claudeSettingsPath;
	const { deny } = JSON.parse(readFileSync(join(dirname(fileURLToPath(import.meta.url)), "claude-read-deny.json"), "utf8"));
	let claudeSettings = {};
	try {
		claudeSettings = JSON.parse(readFileSync(resolvedClaudeSettingsPath, "utf8"));
	} catch (error) {
		if (error.code !== "ENOENT") throw new Error(`install: ${resolvedClaudeSettingsPath} cannot be read as JSON, so no Read deny rule was added: ${error.message}`);
	}
	// Only the shape Claude Code reads: anything else is reported, and nothing written.
	if (!isObject(claudeSettings)) throw new Error(`install: ${resolvedClaudeSettingsPath} is not a JSON object, so no Read deny rule was added`);
	claudeSettings.permissions ??= {};
	if (!isObject(claudeSettings.permissions)) throw new Error(`install: ${resolvedClaudeSettingsPath}'s permissions is not an object, so no Read deny rule was added`);
	const rules = claudeSettings.permissions.deny ?? [];
	if (!Array.isArray(rules)) throw new Error(`install: ${resolvedClaudeSettingsPath}'s permissions.deny is not a list, so no Read deny rule was added`);
	const added = deny.filter((rule) => !rules.includes(rule));
	if (added.length) {
		claudeSettings.permissions.deny = [...rules, ...added];
		mkdirSync(dirname(resolvedClaudeSettingsPath), { recursive: true });
		// The new file has its final mode from the start: the old file's, or 0600.
		const mode = existsSync(resolvedClaudeSettingsPath) ? statSync(resolvedClaudeSettingsPath).mode & 0o777 : 0o600;
		const partial = `${resolvedClaudeSettingsPath}.new`;
		rmSync(partial, { force: true });
		writeFileSync(partial, `${JSON.stringify(claudeSettings, null, 2)}\n`, { mode, flag: "wx" });
		chmodSync(partial, mode);
		renameSync(partial, resolvedClaudeSettingsPath);
	}
	console.log(`install: ${resolvedClaudeSettingsPath} denies Read of the ${deny.length} secret paths of claude-read-deny.json (${added.length} added)`);
} catch (error) {
	console.error(error.message);
	process.exitCode = 1;
}

// pi-subagents' session sharing off (task 325). The agent folder as pi and
// pi-subagents find it: PI_CODING_AGENT_DIR when set, else ~/.pi/agent; a
// project-local pi-subagents is not covered.
const configuredAgentDir = process.env.PI_CODING_AGENT_DIR;
const subagentAgentDir = !configuredAgentDir
	? agent
	: configuredAgentDir === "~"
		? homedir()
		: configuredAgentDir.startsWith("~/")
			? join(homedir(), configuredAgentDir.slice(2))
			: configuredAgentDir;
const subagentConfigPath = join(subagentAgentDir, "extensions", "subagent", "config.json");
try {
	const manifestPath = join(subagentAgentDir, "npm", "node_modules", "pi-subagents", "package.json");
	let manifest;
	try {
		manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
	} catch (error) {
		if (error.code !== "ENOENT") throw new Error(`install: ${manifestPath} cannot be read, so session sharing was not turned off: ${error.message}`);
	}
	if (manifest === undefined) console.log(`install: no pi-subagents in ${join(subagentAgentDir, "npm")}, so session sharing was not turned off`);
	else {
		const subagentVersion = manifest?.version;
		if (typeof subagentVersion !== "string" || subagentVersion === "") throw new Error(`install: ${manifestPath} names no version, so session sharing was not turned off`);
		// A plain release only: a pre-release may lack the feature.
		const release = subagentVersion.match(/^(\d+)\.(\d+)\.(\d+)$/);
		const [major, minor] = release ? [Number(release[1]), Number(release[2])] : [];
		if (!release) console.log(`install: pi-subagents ${subagentVersion} is not a plain release, so "session-sharing" was not written`);
		else if (!(major > 0 || minor >= 90))
			console.log(`install: pi-subagents ${subagentVersion} refuses "session-sharing" (0.90.0 has it), so it was not written; run the install again after the upgrade`);
		else writeSessionSharingOff(subagentVersion);
	}
} catch (error) {
	console.error(error.message);
	process.exitCode = 1;
}

// Add "session-sharing" to disabledFeatures, every other key kept; through a
// symlink, the file it points to is rewritten and the link kept.
function writeSessionSharingOff(subagentVersion) {
	let isLink = false;
	try {
		isLink = lstatSync(subagentConfigPath).isSymbolicLink();
	} catch (error) {
		if (error.code !== "ENOENT") throw error;
	}
	if (isLink && !existsSync(subagentConfigPath)) throw new Error(`install: ${subagentConfigPath} is a symlink to a missing file, so session sharing was not turned off`);
	const resolvedConfigPath = existsSync(subagentConfigPath) ? realpathSync(subagentConfigPath) : subagentConfigPath;
	let subagentConfig = {};
	try {
		subagentConfig = JSON.parse(readFileSync(resolvedConfigPath, "utf8"));
	} catch (error) {
		if (error.code !== "ENOENT") throw new Error(`install: ${resolvedConfigPath} cannot be read as JSON, so session sharing was not turned off: ${error.message}`);
	}
	if (!isObject(subagentConfig)) throw new Error(`install: ${resolvedConfigPath} is not a JSON object, so session sharing was not turned off`);
	const disabled = subagentConfig.disabledFeatures ?? [];
	if (!Array.isArray(disabled)) throw new Error(`install: ${resolvedConfigPath}'s disabledFeatures is not a list, so session sharing was not turned off`);
	// pi-subagents refuses a name listed twice, and would not load the file.
	const repeated = disabled.find((name, index) => disabled.indexOf(name) !== index);
	if (repeated !== undefined) throw new Error(`install: ${resolvedConfigPath}'s disabledFeatures lists ${JSON.stringify(repeated)} twice, which pi-subagents refuses; fix it, then run the install again`);
	if (!disabled.includes("session-sharing")) {
		subagentConfig.disabledFeatures = [...disabled, "session-sharing"];
		mkdirSync(dirname(resolvedConfigPath), { recursive: true });
		const mode = existsSync(resolvedConfigPath) ? statSync(resolvedConfigPath).mode & 0o777 : 0o600;
		const partial = `${resolvedConfigPath}.new.${process.pid}`;
		writeFileSync(partial, `${JSON.stringify(subagentConfig, null, 2)}\n`, { mode, flag: "wx" });
		chmodSync(partial, mode);
		renameSync(partial, resolvedConfigPath);
	}
	console.log(`install: ${resolvedConfigPath} turns pi-subagents ${subagentVersion}'s share option off`);
}

// The panes running pi: the pane's process is pi itself (`exec pi`, as team.sh
// starts seats), or a direct child of it (pi run from the pane's shell, as in
// the lead's pane: AW-Q78). pi's process is titled "node: pi" or "pi".
const panes = spawnSync("tmux", ["list-panes", "-a", "-F", "#{pane_pid} #{session_name}:#{window_index} #{window_name}"], { encoding: "utf8" });
// One -o per column: FreeBSD's ps takes all of "pid=,ppid=,args=" after the first = as pid's header.
const procs = spawnSync("ps", ["-ax", "-o", "pid=", "-o", "ppid=", "-o", "args="], { encoding: "utf8" });
if (panes.status !== 0) console.log("install: no tmux server read, so no list of panes to /reload");
else if (procs.status !== 0) console.log("install: no process list read (ps), so no list of panes to /reload");
else {
	const isPi = (args) => /^(node: pi|pi|node \S*\/pi)(\s|$)/.test(args);
	const table = procs.stdout.split("\n").filter(Boolean).map((line) => {
		const [, pid, ppid, args] = line.match(/^\s*(\d+)\s+(\d+)\s+(.*)$/) ?? [];
		return { pid, ppid, args: (args ?? "").trim() };
	});
	const pi = panes.stdout.split("\n").filter(Boolean).flatMap((line) => {
		const [pid, where, ...name] = line.split(" ");
		const runs = table.some((p) => (p.pid === pid || p.ppid === pid) && isPi(p.args));
		return runs ? [`${where} ${name.join(" ")}`] : [];
	});
	console.log(pi.length ? `install: each of these panes runs pi and needs /reload (or the reload_runtime tool, on your word):\n  ${pi.join("\n  ")}` : "install: no pane runs pi");
}
