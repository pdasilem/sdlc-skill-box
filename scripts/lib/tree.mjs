import fs from "node:fs";
import path from "node:path";

export function listFiles(root) {
  if (!fs.existsSync(root)) return [];
  const out = [];
  const walk = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else out.push(path.relative(root, full).split(path.sep).join("/"));
    }
  };
  walk(root);
  return out.sort();
}

export function compareFiles(rootA, rootB, relPaths) {
  const result = { onlyA: [], onlyB: [], differ: [] };
  for (const rel of relPaths) {
    const a = path.join(rootA, rel);
    const b = path.join(rootB, rel);
    const hasA = fs.existsSync(a);
    const hasB = fs.existsSync(b);
    if (hasA && !hasB) result.onlyA.push(rel);
    else if (!hasA && hasB) result.onlyB.push(rel);
    else if (hasA && hasB && !fs.readFileSync(a).equals(fs.readFileSync(b))) result.differ.push(rel);
  }
  return result;
}

export function removePaths(root, relPaths) {
  for (const rel of relPaths) fs.rmSync(path.join(root, rel), { recursive: true, force: true });
}

export function copyResolved(from, to) {
  fs.mkdirSync(path.dirname(to), { recursive: true });
  fs.cpSync(from, to, { recursive: true, dereference: true });
}

export function findSkillDirNames(root) {
  const names = new Set();
  const walk = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (entry.name === "node_modules" || entry.name === ".git") continue;
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        if (fs.existsSync(path.join(full, "SKILL.md"))) names.add(entry.name);
        walk(full);
      }
    }
  };
  walk(root);
  return names;
}
