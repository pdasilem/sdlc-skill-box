---
name: flow-code-fix
description: "Flow for a bug or a small change: diagnose without changing code, short spec, fix with its listed test, review, retro."
disable-model-invocation: true
---

# Flow: fix

Purpose: fix a bug or make a small change with a review, and with a regression test when the broken rule gets a test.

Use for local edits. New behaviour is `flow-code-feature`; a slow feature is `flow-code-optimize`; a queue of reports is `flow-desk-triage`. In a workspace without tests start with `flow-code-legacy`.

## Steps

1. Start agreement: read and follow `../flow/START.md`.
2. State the bug or the change in one line.
3. Find the cause; until Gate 1 this is diagnosis only and the code stays as it is:
   - **Cause unknown** (flaky, race, regression): `diagnosing-bugs` up to the proven cause, its probes removed.
   - **Symptom known** (stack trace, wrong output): trace it to the cause.
   - **Small clear change**: state what changes.
4. `to-spec`, short spec. Gate 1: the user approves it, in a later turn than the draft.
5. `implement` in one fresh subagent, given the diagnosis: the test of the short spec first, red for the right reason, then the fix, or the fix alone when the spec says "no test"; the full test run once at the end; commit. It runs `review-code` light and its fix loop.
6. `retro`: what would have prevented the bug.
7. Close the task: read and follow `../flow/CLOSE.md`.

## Run rules

- How steps run: a step that names a skill whose frontmatter has `disable-model-invocation: true`, or another flow, is run by reading `../<name>/SKILL.md` and following it, not through the Skill tool. Other skills may be invoked normally or read the same way.
- Main session: interviews, specs, approvals. Fresh subagents: implementation (one for the task) and reviews. Without subagents, run the same steps in order in the main session.
- Stop at every gate and wait for an explicit answer; silence is not approval.
- Git: when the agent file has no `### Git workflow` block, ask the user once in the main session, before `implement` is dispatched, whether to commit, push, open a PR or MR, and tag (when tagging, also the tag format), and pass the answer to every subagent.
- The tracker lifecycle belongs to `implement` (take the task, check blockers) and `../flow/CLOSE.md` (close it); do not repeat it here.

## With Atlas diagrams

Needs the Atlas tracker and an `### Architecture diagrams` section in the agent file. A fix that adds or changes an element, link or flow is not a fix: stop and agree anew by `../flow/START.md` on `flow-code-feature`. Light review checks the task scope; `service-diagram-update` runs only if the fact drawing is now wrong.

## Done

The test of the short spec failed before and passes now, unless it says "no test"; the full suite green, light review with no open Critical or Required finding, the task closed or waiting for the merge.
