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
4. `to-spec`, short spec; the questions the diagnosis left open go to the user with the draft. Gate 1: the user approves it, in a later turn than the draft.
5. `implement`: the test of the short spec first, red for the right reason, then the fix, or the fix alone when the spec says "no test"; the full test run once at the end; commit; then `simplify-code` in its short form and the one review of the task. The review ends with its full report: stop until the user decides on the open findings.
6. `pr`: the pull request, as far as the `### Git workflow` block or the user's git answer allows. Skip it when the work went straight into the main branch.
7. `retro`: what would have prevented the bug.
8. Close the task: read and follow `../flow/CLOSE.md`.

## With Atlas diagrams

Needs the Atlas tracker and an `### Architecture diagrams` section in the agent file. A fix that adds or changes an element, link or flow is not a fix: stop and agree anew by `../flow/START.md` on `flow-code-feature`. `service-diagram-update` runs only if the fact drawing is now wrong.

## Done

The test of the short spec failed before and passes now, unless it says "no test"; the full suite green, no open Critical or Required finding in the review, the task closed or waiting for the merge.
