import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export function extractSection(text, version) {
  const lines = text.split("\n");
  const escaped = version.replace(/[.]/g, "\\.");
  const heading = new RegExp("^##\\s+\\[?v?" + escaped + "\\]?(\\s|$)");
  const start = lines.findIndex((line) => heading.test(line));
  if (start === -1) return "";
  let end = lines.length;
  for (let i = start + 1; i < lines.length; i += 1) {
    if (/^##\s/.test(lines[i])) {
      end = i;
      break;
    }
  }
  return lines.slice(start + 1, end).join("\n").trim();
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
  const section = extractSection(fs.readFileSync(path.join(root, "CHANGELOG.md"), "utf8"), process.argv[2] ?? "");
  if (!section) {
    console.error("no CHANGELOG.md section for " + process.argv[2]);
    process.exit(1);
  }
  console.log(section);
}
