import path from "node:path";
import { fileURLToPath } from "node:url";
import { loadManifest, saveManifest } from "./lib/manifest.mjs";
import { resolveSourceSha } from "./lib/source.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const at = args.indexOf("--manifest");
const manifestPath = path.resolve(at === -1 ? path.join(ROOT, "src", "manifest.json") : args[at + 1]);

const manifest = loadManifest(manifestPath);
for (const [key, def] of Object.entries(manifest.sources)) {
  const sha = resolveSourceSha(def, process.env);
  console.log(key + " " + def.ref + " " + (def.sha || "unpinned") + " -> " + sha);
  def.sha = sha;
}
saveManifest(manifestPath, manifest);
