import assert from "node:assert/strict";
import test from "node:test";
import { applyRewrites, fillVersion, scanUnshipped, stripPluginPrefixes } from "../scripts/lib/refs.mjs";

const rewrites = { "test-driven-development": "tdd", "code-review-and-quality": "review-code", plan: "to-tickets" };

test("rewrites a backticked skill name", () => {
  assert.equal(applyRewrites("Run `test-driven-development` first.", rewrites), "Run `tdd` first.");
});

test("rewrites a backticked slash invocation and keeps its arguments", () => {
  assert.equal(applyRewrites("Use `/code-review-and-quality src/a.ts` now.", rewrites), "Use `/review-code src/a.ts` now.");
});

test("rewrites a bare slash invocation including before sentence punctuation", () => {
  assert.equal(applyRewrites("Type /plan. Then /plan, then (/plan).", rewrites), "Type /to-tickets. Then /to-tickets, then (/to-tickets).");
});

test("rewrites the phrase the name skill", () => {
  assert.equal(applyRewrites("Load the test-driven-development skill. The plan skill too.", rewrites), "Load the tdd skill. The to-tickets skill too.");
});

test("rewrites a markdown link to a SKILL.md and keeps the directory prefix", () => {
  assert.equal(
    applyRewrites("[tdd](../test-driven-development/SKILL.md) and [x](skills/plan/SKILL.md#top)", rewrites),
    "[tdd](../tdd/SKILL.md) and [x](skills/to-tickets/SKILL.md#top)",
  );
});

test("leaves url links to SKILL.md alone", () => {
  const text = "[x](https://example.com/plan/SKILL.md)";
  assert.equal(applyRewrites(text, rewrites), text);
});

test("does not touch file paths or urls that contain an old name", () => {
  const text = "See tasks/plan.md, ./plan, /tmp/plan/x, https://example.com/plan and docs/plan/notes, also /plan.md.";
  assert.equal(applyRewrites(text, rewrites), text);
});

test("does not touch backticked file names or code that merely start with an old name", () => {
  const text = "Edit `plan.md` and `plan-b` and `plans`.";
  assert.equal(applyRewrites(text, rewrites), text);
});

test("does not touch plain prose words", () => {
  const text = "We plan the work and review the test-driven-development habit.";
  assert.equal(applyRewrites(text, rewrites), text);
});

test("rewrites each reference once and does not chain renames", () => {
  const chained = { a: "b", b: "c" };
  assert.equal(applyRewrites("Use `a` then `b`.", chained), "Use `b` then `c`.");
});

test("strips plugin prefixes in slash and backtick contexts", () => {
  assert.equal(
    applyRewrites("Run /mattpocock-skills:tdd or `agent-skills:test-driven-development`.", rewrites),
    "Run /tdd or `tdd`.",
  );
});

test("keeps repository names that contain the prefix words", () => {
  const text = "Clone github.com/addyosmani/agent-skills and mattpocock/skills.";
  assert.equal(stripPluginPrefixes(text), text);
});

test("scan reports referenced source skills the pack does not ship", () => {
  const files = [
    { path: "skills/a/SKILL.md", text: "Line one\nUse `ask-matt` and /interview-me and `tdd`.\nthe spec-driven-development skill" },
  ];
  const all = new Set(["ask-matt", "interview-me", "tdd", "spec-driven-development"]);
  const found = scanUnshipped(files, all, new Set(["tdd"]));
  assert.deepEqual([...found.keys()].sort(), ["ask-matt", "interview-me", "spec-driven-development"]);
  assert.deepEqual(found.get("spec-driven-development"), ["skills/a/SKILL.md:3"]);
});

test("scan ignores names that are not skill directories and paths", () => {
  const files = [{ path: "skills/a/SKILL.md", text: "Use `npm` and tasks/plan.md and /usr/bin" }];
  assert.equal(scanUnshipped(files, new Set(["plan"]), new Set()).size, 0);
});

test("fills every pack version placeholder and leaves other braces alone", () => {
  assert.equal(
    fillVersion("sdlcsb {{sdlcsb-version}}, tag {{sdlcsb-version}}, keep {{date:YYYY}}", "0.1.0"),
    "sdlcsb 0.1.0, tag 0.1.0, keep {{date:YYYY}}",
  );
});

test("command rewrites apply only to slash invocations", () => {
  const commands = { test: "tdd", spec: "to-spec" };
  assert.equal(
    applyRewrites("Run /test, then `/spec`; keep the `test` script and the spec skill.", {}, commands),
    "Run /tdd, then `/to-spec`; keep the `test` script and the spec skill.",
  );
});

test("rewrites a skill named in prose without an article", () => {
  assert.equal(
    applyRewrites("Agent follows test-driven-development skill (with code-review-and-quality skill).", rewrites),
    "Agent follows tdd skill (with review-code skill).",
  );
});

test("leaves prose that only ends with the word skill alone", () => {
  const text = "A new skill, this skill and the plan-b skill stay as written.";
  assert.equal(applyRewrites(text, rewrites), text);
});
