// Probe (throwaway): on every session_start, set this pane's seat's model from
// the map named by the tmux server option @team-models. Seat: the tmux window name.
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";

function tmux(args: string[]): string | undefined {
	if (!process.env.TMUX) return undefined;
	const r = spawnSync("tmux", args, { encoding: "utf8" });
	return r.status === 0 ? r.stdout.trim() : undefined;
}

export default function (pi: ExtensionAPI) {
	pi.on("session_start", async (event, ctx) => {
		const pane = process.env.TMUX_PANE;
		const path = tmux(["show", "-gv", "@team-models"]);
		if (!pane || !path) return;
		const seat = tmux(["display", "-p", "-t", pane, "#{window_name}"]);
		let want: string | undefined;
		for (const raw of readFileSync(path, "utf8").split("\n")) {
			const f = raw.replace(/#.*/, "").trim().split(/\s+/);
			if (f[0] === seat && f[1]) { want = f[1]; break; }
		}
		if (!want) return;
		const [spec, level] = want.split(":");
		const slash = spec.indexOf("/");
		const model = ctx.modelRegistry.find(spec.slice(0, slash), spec.slice(slash + 1));
		const ok = model ? await pi.setModel(model) : false;
		if (ok && level) pi.setThinkingLevel(level as any);
		ctx.ui.notify(`seat-model probe (${event.reason}): ${seat} -> ${want}: ${ok ? "set" : "NOT set"}`, ok ? "info" : "error");
	});
}
