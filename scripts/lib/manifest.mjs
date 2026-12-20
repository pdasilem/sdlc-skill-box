import fs from "node:fs";

const NAME = /^[a-z0-9][a-z0-9-]*$/;
const SEMVER = /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/;

export function loadManifest(file) {
  return JSON.parse(fs.readFileSync(file, "utf8"));
}

export function saveManifest(file, manifest) {
  fs.writeFileSync(file, JSON.stringify(manifest, null, 2) + "\n");
}

function checkEntry(kind, entry, sources, errors) {
  const label = kind + " " + JSON.stringify(entry.name);
  if (typeof entry.name !== "string" || !NAME.test(entry.name)) errors.push(label + ": bad name");
  const hasFrom = entry.from !== undefined;
  if (hasFrom === Boolean(entry.overlay)) errors.push(label + ": exactly one of from and overlay is required");
  if (hasFrom) {
    if (!entry.from || !Object.hasOwn(sources, entry.from.source)) errors.push(label + ": unknown source");
    if (!entry.from || typeof entry.from.path !== "string" || entry.from.path === "") errors.push(label + ": from.path is required");
  }
  for (const part of entry.assembledFrom ?? []) {
    if (!Object.hasOwn(sources, part.source) || typeof part.path !== "string") errors.push(label + ": bad assembledFrom entry");
  }
  if (entry.assembledFrom && !entry.overlay) errors.push(label + ": assembledFrom needs overlay");
}

export function validateManifest(manifest) {
  const errors = [];
  if (!SEMVER.test(manifest.version ?? "")) errors.push("version is not semver");
  const sources = manifest.sources ?? {};
  for (const [key, def] of Object.entries(sources)) {
    for (const field of ["repo", "ref", "env"]) {
      if (typeof def[field] !== "string" || def[field] === "") errors.push("source " + key + ": " + field + " is required");
    }
    if (typeof def.sha !== "string") errors.push("source " + key + ": sha must be a string");
  }
  for (const kind of ["skills", "agents"]) {
    if (!Array.isArray(manifest[kind])) {
      errors.push(kind + " must be an array");
      continue;
    }
    const seen = new Set();
    for (const entry of manifest[kind]) {
      checkEntry(kind, entry, sources, errors);
      const id = entry.name + (entry.overlay ? ":overlay" : ":source");
      if (seen.has(id)) errors.push(kind + " " + entry.name + ": duplicate entry");
      seen.add(id);
    }
  }
  if (typeof manifest.rewrites !== "object" || manifest.rewrites === null) errors.push("rewrites must be an object");
  if (manifest.commandRewrites !== undefined && (typeof manifest.commandRewrites !== "object" || manifest.commandRewrites === null)) errors.push("commandRewrites must be an object");
  if (!Array.isArray(manifest.dropped)) errors.push("dropped must be an array");
  return errors;
}

export function resolveEntries(entries) {
  const byName = new Map();
  for (const entry of entries) {
    const current = byName.get(entry.name);
    if (!current || entry.overlay) byName.set(entry.name, entry);
  }
  return [...byName.values()].sort((a, b) => a.name.localeCompare(b.name));
}

export function usedSourcePaths(entries, sourceKey) {
  const paths = new Set();
  for (const entry of entries) {
    if (entry.from?.source === sourceKey) paths.add(entry.from.path);
    for (const part of entry.assembledFrom ?? []) if (part.source === sourceKey) paths.add(part.path);
  }
  return [...paths].sort();
}
