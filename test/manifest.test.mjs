import assert from "node:assert/strict";
import test from "node:test";
import { resolveEntries, usedSourcePaths, validateManifest } from "../scripts/lib/manifest.mjs";

const base = () => ({
  version: "0.1.0",
  sources: { pocock: { repo: "r", ref: "atlas", sha: "", env: "E" } },
  skills: [],
  agents: [],
  rewrites: {},
  dropped: [],
});

test("rejects an entry with an unknown source and one with both shapes", () => {
  const manifest = base();
  manifest.skills.push({ name: "a", from: { source: "nope", path: "x" } });
  manifest.skills.push({ name: "b", overlay: true, from: { source: "pocock", path: "x" } });
  const errors = validateManifest(manifest);
  assert.ok(errors.some((e) => e.includes("unknown source")));
  assert.ok(errors.some((e) => e.includes("exactly one of from and overlay")));
});

test("an overlay entry wins over a source entry of the same name", () => {
  const entries = resolveEntries([
    { name: "tdd", from: { source: "pocock", path: "skills/tdd" } },
    { name: "tdd", overlay: true },
    { name: "alpha", from: { source: "pocock", path: "skills/alpha" } },
  ]);
  assert.deepEqual(entries.map((e) => [e.name, Boolean(e.overlay)]), [["alpha", false], ["tdd", true]]);
});

test("used paths include assembled sources and skip overlay-replaced ones", () => {
  const entries = resolveEntries([
    { name: "tdd", from: { source: "pocock", path: "skills/tdd" } },
    { name: "tdd", overlay: true, assembledFrom: [{ source: "pocock", path: "skills/tdd/SKILL.md" }, { source: "osmani", path: "skills/t" }] },
  ]);
  assert.deepEqual(usedSourcePaths(entries, "pocock"), ["skills/tdd/SKILL.md"]);
  assert.deepEqual(usedSourcePaths(entries, "osmani"), ["skills/t"]);
});
