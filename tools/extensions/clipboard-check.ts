// Warns at pi's start when pi's clipboard code lacks the FreeBSD patch, so a
// pi upgrade that drops it shows at once, not when Ctrl+V fails (task 267;
// CS-Q237, CS-Q238, the operator, 4 Dec 2026). Installed by install.mjs, for
// the main session only.
//
// - When: on session_start's "startup", and only on FreeBSD with an X display
//   (DISPLAY set): where the clipboard can work at all, the local agents' jail.
// - What it reads: the bundle chunk pi runs, the one under its dist/bundle/
//   chunks/ holding readClipboardText, found from the running pi's own path.
//   The patch is there when every one of SITES is in it: the replacement
//   texts of the freebsd-sandbox project's scripts/freebsd-clipboard-patch.sh for that
//   chunk (warden's, from task 246; its "already patched" test).
// - What it says: nothing when patched. Otherwise a warning naming the chunk,
//   how many sites it lacks, and the fix: run that script; if it reports FAIL,
//   the patch needs updating (warden). A read that fails is said as a failed
//   check, never taken as patched or unpatched.
import { readdirSync, readFileSync, realpathSync } from "node:fs";
import { dirname, join } from "node:path";
import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";

// The freebsd-sandbox project's scripts/freebsd-clipboard-patch.sh, lines 64 to 68 at ea7af766, as
// replaced. They change with that script, which names this file (CO-Q181).
const SITES = [
	'(platform2()==="linux"||platform2()==="freebsd")&&(process.env.WAYLAND_DISPLAY',
	'if(p!=="linux"&&p!=="freebsd")try{let clipboard=getNativeClipboard()',
	'let headless=(p==="linux"||p==="freebsd")&&!env.DISPLAY',
	'if(p==="linux"||p==="freebsd"){if(env.WAYLAND_DISPLAY)throw',
	'let image;if(platform3==="linux"||platform3==="freebsd")',
];

const FIX = "run sh scripts/freebsd-clipboard-patch.sh from the freebsd-sandbox project's repo; if it reports FAIL, the patch needs updating (warden)";

// The check's outcome: null when patched, else the warning's text.
function check(cli: string): string | null {
	let chunks: string;
	let names: string[];
	try {
		chunks = join(dirname(realpathSync(cli)), "chunks");
		names = readdirSync(chunks).filter((n) => n.endsWith(".js")).sort();
	} catch (e) {
		return `clipboard patch: not checked: pi's chunks can't be read from ${cli} (${(e as Error).message})`;
	}
	for (const name of names) {
		let text: string;
		try {
			text = readFileSync(join(chunks, name), "utf8");
		} catch (e) {
			return `clipboard patch: not checked: ${join(chunks, name)} can't be read (${(e as Error).message})`;
		}
		if (!text.includes("readClipboardText")) continue;
		const lacking = SITES.filter((s) => !text.includes(s)).length;
		if (lacking === 0) return null;
		return `clipboard patch missing: ${join(chunks, name)} lacks ${lacking} of ${SITES.length} FreeBSD sites, so image paste won't work: ${FIX}`;
	}
	return `clipboard patch: not checked: no chunk under ${chunks} holds readClipboardText (pi's code changed): ${FIX}`;
}

export default function (pi: ExtensionAPI) {
	pi.on("session_start", (event, ctx) => {
		if (event.reason !== "startup" || process.platform !== "freebsd" || !process.env.DISPLAY || !ctx.hasUI) return;
		const warning = check(process.argv[1] ?? "");
		if (warning) ctx.ui.notify(warning, "warning");
	});
}
