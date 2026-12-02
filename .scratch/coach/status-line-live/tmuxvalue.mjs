// Live: values set through tmuxValue on a throwaway tmux server (-L stv) read
// back as written (review F2). Without an export tmuxValue (older code), each
// value is set as is. Run: node tmuxvalue.mjs <open-questions.ts>
import { spawnSync } from "node:child_process";
const mod = await import(process.argv[2]);
const tv = mod.tmuxValue ?? ((v) => v);
const t = (...a) => spawnSync("tmux", ["-L", "stv", ...a], { encoding: "utf8" });
t("kill-server");
t("new-session", "-d", "-s", "x", "sleep 60");
const values = [
	"STATUS seat=a state=idle open=0 pointer=ref;",
	"STATUS seat=a state=idle open=0 pointer=a;b",
	'STATUS seat=a state=waiting-for-PM for=PM open=1 worst=low ask="#{pane_id} ~ \'q\'"',
	"STATUS seat=a state=idle open=0",
];
let fails = 0;
for (const v of values) {
	const set = t("set", "-w", "-t", "x:0", "@status-line", tv(v));
	const got = t("show", "-wv", "-t", "x:0", "@status-line").stdout.replace(/\n$/, "");
	const ok = set.status === 0 && got === v;
	if (!ok) fails++;
	console.log(`${ok ? "ok  " : "FAIL"} ${JSON.stringify(v)} -> ${JSON.stringify(got)}`);
}
t("kill-server");
process.exit(fails ? 1 : 0);
