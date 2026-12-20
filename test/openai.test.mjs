import assert from "node:assert/strict";
import test from "node:test";
import { ensureOpenaiYaml } from "../scripts/lib/openai.mjs";

test("creates the file content when none exists", () => {
  assert.equal(ensureOpenaiYaml(null), "policy:\n  allow_implicit_invocation: false\n");
});

test("forces the flag to false and keeps other fields", () => {
  const existing = "interface:\n  display_name: \"X\"\npolicy:\n  allow_implicit_invocation: true\n";
  assert.equal(
    ensureOpenaiYaml(existing),
    "interface:\n  display_name: \"X\"\npolicy:\n  allow_implicit_invocation: false\n",
  );
});

test("adds the flag to an existing policy block", () => {
  const existing = "policy:\n  other: 1\ninterface:\n  display_name: \"X\"\n";
  assert.equal(
    ensureOpenaiYaml(existing),
    "policy:\n  allow_implicit_invocation: false\n  other: 1\ninterface:\n  display_name: \"X\"\n",
  );
});

test("appends a policy block when the file has none", () => {
  assert.equal(
    ensureOpenaiYaml("interface:\n  display_name: \"X\""),
    "interface:\n  display_name: \"X\"\npolicy:\n  allow_implicit_invocation: false\n",
  );
});

test("is idempotent", () => {
  const once = ensureOpenaiYaml("interface:\n  display_name: \"X\"\n");
  assert.equal(ensureOpenaiYaml(once), once);
});

test("refuses an inline policy value", () => {
  assert.throws(() => ensureOpenaiYaml("policy: { allow_implicit_invocation: true }\n"));
});
