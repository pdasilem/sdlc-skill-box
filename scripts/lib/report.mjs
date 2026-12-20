export function formatReport({ version, sources, changes, unshipped, assembled }) {
  const out = ["# Build report", "", "Pack version: " + version, ""];
  out.push("## Sources", "");
  for (const s of sources) out.push("- " + s.key + ": " + s.sha + " (previous build: " + (s.previousSha ?? "none") + ")");
  out.push("", "## (a) Upstream changes in files used by the pack", "");
  for (const c of changes) {
    out.push("### " + c.key, "");
    if (c.state === "unchanged") out.push("No changes since the previous build.");
    else if (c.state === "no-previous") out.push("No previous build recorded in src/manifest.lock.json.");
    else if (c.state === "unavailable") out.push("The previous commit is not available in the source, diff skipped.");
    else if (c.stat === "") out.push("The commits differ but none of the used files changed.");
    else out.push("```", c.stat, "```");
    out.push("");
  }
  out.push("## (b) References to skills the pack does not ship", "");
  if (unshipped.size === 0) out.push("None.");
  for (const [name, where] of [...unshipped].sort(([a], [b]) => a.localeCompare(b))) {
    out.push("- `" + name + "`: " + where.join(", "));
  }
  out.push("", "## (c) Assembled skills whose sources changed", "");
  if (assembled.length === 0) out.push("None.");
  for (const a of assembled) {
    out.push("### " + a.name, "");
    out.push("```", a.stat, "```", "");
  }
  return out.join("\n") + "\n";
}
