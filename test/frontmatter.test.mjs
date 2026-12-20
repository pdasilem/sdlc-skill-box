import assert from "node:assert/strict";
import test from "node:test";
import { getField, isUserInvoked, setName } from "../scripts/lib/frontmatter.mjs";

test("replaces the frontmatter name and keeps the rest", () => {
  const text = "---\nname: old\ndescription: \"Does things\"\n---\n\nBody name: old\n";
  assert.equal(setName(text, "new"), "---\nname: new\ndescription: \"Does things\"\n---\n\nBody name: old\n");
});

test("inserts a name when the frontmatter has none", () => {
  assert.equal(setName("---\ndescription: x\n---\nBody\n", "new"), "---\nname: new\ndescription: x\n---\nBody\n");
});

test("adds frontmatter when the file has none", () => {
  assert.equal(setName("Body\n", "new"), "---\nname: new\n---\nBody\n");
});

test("reads quoted and plain fields", () => {
  const text = "---\nname: a\ndescription: \"Quoted: yes\"\ndisable-model-invocation: true\n---\n";
  assert.equal(getField(text, "description"), "Quoted: yes");
  assert.equal(isUserInvoked(text), true);
});

test("a skill without the flag is not user-invoked", () => {
  assert.equal(isUserInvoked("---\nname: a\ndisable-model-invocation: false\n---\n"), false);
  assert.equal(isUserInvoked("---\nname: a\n---\n"), false);
});
