import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { isUserInvoked, setName } from "./lib/frontmatter.mjs";
import { GENERATED_FILES, generateManifests } from "./lib/generate.mjs";
import { loadManifest, resolveEntries, usedSourcePaths, validateManifest } from "./lib/manifest.mjs";
import { ensureOpenaiYaml } from "./lib/openai.mjs";
import { applyRewrites, fillVersion, scanUnshipped } from "./lib/refs.mjs";
import { formatReport } from "./lib/report.mjs";
import { diffStat, makeTmpBase, materializeSource } from "./lib/source.mjs";
import { compareFiles, copyResolved, findSkillDirNames, listFiles, removePaths } from "./lib/tree.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OWNED = ["skills", "agents", ...GENERATED_FILES];
const TEXT_FILE = /\.(md|ya?ml)$/;

function readJson(file) {
  return fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, "utf8")) : {};
}

function sourcePath(sources, from) {
  const source = sources[from.source];
  const full = path.join(source.tree, from.path);
  if (!fs.existsSync(full)) throw new Error("path " + from.path + " is missing in source " + from.source);
  return full;
}

function copySkills(entries, sources, overlayRoot, outRoot) {
  for (const entry of entries) {
    const dest = path.join(outRoot, "skills", entry.name);
    const from = entry.overlay
      ? path.join(overlayRoot, "skills", entry.name)
      : sourcePath(sources, entry.from);
    if (!fs.existsSync(from)) throw new Error("skill " + entry.name + ": " + from + " does not exist");
    copyResolved(from, dest);
    const skillFile = path.join(dest, "SKILL.md");
    if (!fs.existsSync(skillFile)) throw new Error("skill " + entry.name + " has no SKILL.md");
    fs.writeFileSync(skillFile, setName(fs.readFileSync(skillFile, "utf8"), entry.name));
  }
}

function copyAgents(entries, sources, overlayRoot, outRoot) {
  for (const entry of entries) {
    const dest = path.join(outRoot, "agents", entry.name + ".md");
    const from = entry.overlay
      ? path.join(overlayRoot, "agents", entry.name + ".md")
      : sourcePath(sources, entry.from);
    if (!fs.existsSync(from)) throw new Error("agent " + entry.name + ": " + from + " does not exist");
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.writeFileSync(dest, setName(fs.readFileSync(from, "utf8"), entry.name));
  }
}

function rewriteShipped(outRoot, rewrites, commandRewrites, version) {
  const files = [];
  for (const dir of ["skills", "agents"]) {
    for (const rel of listFiles(path.join(outRoot, dir))) {
      if (!TEXT_FILE.test(rel)) continue;
      const full = path.join(outRoot, dir, rel);
      const next = fillVersion(applyRewrites(fs.readFileSync(full, "utf8"), rewrites, commandRewrites), version);
      fs.writeFileSync(full, next);
      files.push({ path: dir + "/" + rel, text: next });
    }
  }
  return files;
}

function ensureOpenaiFiles(outRoot, skillNames) {
  const written = [];
  for (const name of skillNames) {
    const skillFile = path.join(outRoot, "skills", name, "SKILL.md");
    if (!isUserInvoked(fs.readFileSync(skillFile, "utf8"))) continue;
    const yamlFile = path.join(outRoot, "skills", name, "agents", "openai.yaml");
    const existing = fs.existsSync(yamlFile) ? fs.readFileSync(yamlFile, "utf8") : null;
    fs.mkdirSync(path.dirname(yamlFile), { recursive: true });
    fs.writeFileSync(yamlFile, ensureOpenaiYaml(existing));
    written.push(name);
  }
  return written;
}

function collectChanges(manifest, entries, sources) {
  const changes = [];
  const assembled = [];
  for (const [key, source] of Object.entries(sources)) {
    const paths = usedSourcePaths(entries, key);
    if (!source.previousSha) {
      changes.push({ key, state: "no-previous", stat: "" });
    } else if (source.previousSha === source.sha) {
      changes.push({ key, state: "unchanged", stat: "" });
    } else if (!source.hasPrevious) {
      changes.push({ key, state: "unavailable", stat: "" });
    } else {
      changes.push({ key, state: "changed", stat: diffStat(source.gitDir, source.previousSha, source.sha, paths) });
    }
  }
  for (const entry of entries) {
    if (!entry.overlay) continue;
    const stats = [];
    for (const part of entry.assembledFrom ?? []) {
      const source = sources[part.source];
      if (!source.previousSha || source.previousSha === source.sha || !source.hasPrevious) continue;
      const stat = diffStat(source.gitDir, source.previousSha, source.sha, [part.path]);
      if (stat) stats.push(stat);
    }
    if (stats.length) assembled.push({ name: entry.name, stat: stats.join("\n") });
  }
  return { changes, assembled };
}

export function build({ manifestPath, outRoot, env, writeLock }) {
  const manifest = loadManifest(manifestPath);
  const errors = validateManifest(manifest);
  if (errors.length) throw new Error("invalid manifest:\n" + errors.join("\n"));
  const lockFile = path.join(ROOT, "src", "manifest.lock.json");
  const lock = readJson(lockFile);
  const overlayRoot = path.join(ROOT, "src", "overlay");
  const tmpBase = makeTmpBase();
  try {
    const sources = {};
    for (const [key, def] of Object.entries(manifest.sources)) {
      if (!def.sha && usedSourcePaths([...manifest.skills, ...manifest.agents], key).length === 0) continue;
      sources[key] = materializeSource(key, def, env, tmpBase, lock[key]);
    }
    const skills = resolveEntries(manifest.skills);
    const agents = resolveEntries(manifest.agents);
    removePaths(outRoot, OWNED);
    fs.mkdirSync(outRoot, { recursive: true });
    copySkills(skills, sources, overlayRoot, outRoot);
    copyAgents(agents, sources, overlayRoot, outRoot);
    const files = rewriteShipped(outRoot, manifest.rewrites, manifest.commandRewrites ?? {}, manifest.version);
    const userInvoked = ensureOpenaiFiles(outRoot, skills.map((s) => s.name));
    for (const [rel, text] of Object.entries(generateManifests(manifest.version))) {
      const full = path.join(outRoot, rel);
      fs.mkdirSync(path.dirname(full), { recursive: true });
      fs.writeFileSync(full, text);
    }
    const allNames = new Set();
    for (const source of Object.values(sources)) for (const name of findSkillDirNames(source.tree)) allNames.add(name);
    const shipped = new Set(skills.map((s) => s.name));
    const { changes, assembled } = collectChanges(manifest, [...skills, ...agents], sources);
    const report = formatReport({
      version: manifest.version,
      sources: Object.values(sources),
      changes,
      unshipped: scanUnshipped(files.filter((f) => f.path.startsWith("skills/")), allNames, shipped),
      assembled,
    });
    fs.writeFileSync(path.join(outRoot, "build-report.md"), report);
    const pins = Object.fromEntries(Object.entries(manifest.sources).filter(([, def]) => def.sha).map(([key, def]) => [key, def.sha]));
    if (writeLock) fs.writeFileSync(lockFile, JSON.stringify(pins, null, 2) + "\n");
    return { skills: skills.length, agents: agents.length, userInvoked: userInvoked.length };
  } finally {
    fs.rmSync(tmpBase, { recursive: true, force: true });
  }
}

function summarize(result) {
  const lines = [];
  for (const [label, list] of [["only in rebuilt", result.onlyA], ["missing from rebuilt", result.onlyB], ["differ", result.differ]]) {
    for (const rel of list.slice(0, 40)) lines.push(label + ": " + rel);
    if (list.length > 40) lines.push(label + ": and " + (list.length - 40) + " more");
  }
  return lines;
}

function check(manifestPath, env) {
  const tmp = fs.mkdtempSync(path.join(makeTmpBase(), "check-"));
  try {
    build({ manifestPath, outRoot: tmp, env, writeLock: false });
    const rels = new Set([...GENERATED_FILES]);
    for (const dir of ["skills", "agents"]) {
      for (const rel of [...listFiles(path.join(tmp, dir)), ...listFiles(path.join(ROOT, dir))]) rels.add(dir + "/" + rel);
    }
    const result = compareFiles(tmp, ROOT, [...rels].sort());
    const lines = summarize(result);
    if (lines.length) {
      console.error("build --check: committed output differs from a fresh build");
      for (const line of lines) console.error("  " + line);
      return 1;
    }
    console.log("build --check: ok");
    return 0;
  } finally {
    fs.rmSync(path.dirname(tmp), { recursive: true, force: true });
  }
}

function option(args, name) {
  const at = args.indexOf(name);
  return at === -1 ? null : args[at + 1];
}

function main() {
  const args = process.argv.slice(2);
  const manifestPath = path.resolve(option(args, "--manifest") ?? path.join(ROOT, "src", "manifest.json"));
  if (args.includes("--check")) process.exit(check(manifestPath, process.env));
  const out = option(args, "--out");
  const outRoot = out ? path.resolve(out) : ROOT;
  const result = build({ manifestPath, outRoot, env: process.env, writeLock: !out });
  console.log("built " + result.skills + " skills, " + result.agents + " agents, " + result.userInvoked + " user-invoked");
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
