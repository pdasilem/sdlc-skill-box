import assert from "node:assert/strict";
import test from "node:test";
import { extractSection } from "../scripts/changelog-section.mjs";

const text = "# Changelog\n\n## 0.2.0 - 2027-01-01\n\nAdded x.\n\n## 0.1.0 - 2026-12-20\n\nInitial release.\n";

test("returns the section of the requested version only", () => {
  assert.equal(extractSection(text, "0.1.0"), "Initial release.");
  assert.equal(extractSection(text, "0.2.0"), "Added x.");
});

test("returns an empty string for an unknown version and does not match a prefix", () => {
  assert.equal(extractSection(text, "0.3.0"), "");
  assert.equal(extractSection("## 0.10.0\n\nx\n", "0.1.0"), "");
});
