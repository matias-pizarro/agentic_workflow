// Task 325's probe: pi-subagents' own code, from the install named by
// PI_SUBAGENTS_DIR, reads the config of the agent folder PI_CODING_AGENT_DIR
// names and says whether a session-sharing request is refused. It launches
// nothing and uploads nothing: it only builds the surface and checks the request.
// Prints one line: "refused: <error>", "allowed", or "config failed: <error>".
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

const bundle = join(process.env.PI_SUBAGENTS_DIR, "bundle");
const findExportingChunk = (name) =>
	readdirSync(bundle).filter((file) => file.startsWith("chunk-")).find((file) => {
		const text = readFileSync(join(bundle, file), "utf8");
		return new RegExp(`^export \\{[^}]*\\b${name}\\b`, "m").test(text);
	});
const configModule = await import(pathToFileURL(join(bundle, findExportingChunk("loadConfig"))).href);
let config;
try {
	config = configModule.loadConfig();
} catch (error) {
	console.log(`config failed: ${error.message.split("\n")[0]}`);
	process.exit(0);
}
const surface = configModule.resolveDisabledFeatureSurface(config);
const refusal = configModule.disabledFeatureUseError({ share: true, agent: "delegate", task: "probe" }, surface);
console.log(refusal ? `refused: ${refusal}` : "allowed");
