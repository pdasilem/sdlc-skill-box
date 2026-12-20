import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { getField } from "./lib/frontmatter.mjs";
import { GENERATED_FILES } from "./lib/generate.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const errors = [];

function readJson(rel) {
  const full = path.join(ROOT, rel);
  if (!fs.existsSync(full)) {
    errors.push(rel + ": missing");
    return null;
  }
  try {
    return JSON.parse(fs.readFileSync(full, "utf8"));
  } catch (error) {
    errors.push(rel + ": invalid JSON (" + error.message + ")");
    return null;
  }
}

const source = readJson("src/manifest.json");
const version = source?.version;
const tag = process.env.GITHUB_REF_TYPE === "tag" ? process.env.GITHUB_REF_NAME : undefined;
if (tag && version && tag !== version) {
  errors.push("tag " + tag + " does not match version " + version);
}

for (const rel of GENERATED_FILES) {
  const json = readJson(rel);
  if (!json) continue;
  const versions = rel.endsWith("marketplace.json")
    ? (json.plugins ?? []).map((plugin) => plugin.version).filter((v) => v !== undefined)
    : [json.version];
  for (const found of versions) {
    if (found !== version) errors.push(rel + ": version " + found + " differs from " + version);
  }
  if (!rel.endsWith("marketplace.json") && versions.length === 0) errors.push(rel + ": no version");
}

const skillsDir = path.join(ROOT, "skills");
if (fs.existsSync(skillsDir)) {
  for (const entry of fs.readdirSync(skillsDir, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const file = path.join(skillsDir, entry.name, "SKILL.md");
    if (!fs.existsSync(file)) {
      errors.push("skills/" + entry.name + ": SKILL.md missing");
      continue;
    }
    const text = fs.readFileSync(file, "utf8");
    if (getField(text, "name") !== entry.name) errors.push("skills/" + entry.name + ": frontmatter name differs from the directory");
    if (!getField(text, "description")) errors.push("skills/" + entry.name + ": description missing");
  }
}

if (errors.length) {
  for (const message of errors) console.error(message);
  process.exit(1);
}
console.log("manifests ok, version " + version);
