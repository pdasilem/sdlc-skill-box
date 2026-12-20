---
name: flow-code-fix
description: "Flow for a bug or a small change: pick the branch by how much is known, fix with a test, review, retro."
disable-model-invocation: true
---

# Flow: fix

Purpose: fix a bug or make a small change with a regression test and a review.

Use for local edits. New behaviour is `flow-code-feature`; a slow feature is `flow-code-optimize`; a queue of reports is `flow-desk-triage`. In a workspace without tests start with `flow-code-legacy`.

## Steps

1. Read the bug or the ticket and state it in one line.
2. Pick the branch:
   - **Cause unknown** (flaky, race, regression): `diagnosing-bugs`.
   - **Symptom known** (stack trace, wrong output): `tdd` with a reproducing test first, red for the right reason, then the fix.
   - **Small clear change**: `implement`.

   In the first two branches the flow owns the ticket: take it now and close it after step 5, both as the tracker document says.
3. State the cause and the intended change. Gate 1: when the fix goes beyond the reported symptom (behaviour change, other modules), stop and wait for go.
4. Fix with a regression test; full test run once at the end; commit.
5. `review-code` light in a fresh subagent (`implement` already runs it); its fix loop handles the Critical and Required findings.
6. `retro`: what would have prevented the bug.

## Run rules

- How steps run: a step that names a skill whose frontmatter has `disable-model-invocation: true`, or another flow, is run by reading `../<name>/SKILL.md` and following it, not through the Skill tool. Other skills may be invoked normally or read the same way.
- Main session: interviews, specs, approvals. Fresh subagents: implementation (one per ticket) and reviews. Without subagents, run the same steps in order in the main session.
- Stop at every gate and wait for an explicit answer; silence is not approval.
- Git: when the agent file has no `### Git workflow` block, ask the user once in the main session, before step 2 starts, whether to commit, push, open a PR or MR, and tag (when tagging, also the tag format), and pass the answer to every subagent.
- The tracker lifecycle (take a ticket, check blockers, close it, release dependents) belongs to `implement` and `implement-spec`; do not repeat it here, except in the `diagnosing-bugs` and `tdd` branches of step 2.

## With Atlas diagrams

Needs the Atlas tracker and an `### Architecture diagrams` section in the agent file. A fix that adds or changes an element, link or flow is not a fix: stop and go to `flow-code-feature`. Light review checks the ticket scope; `service-diagram-update` runs only if the fact drawing is now wrong.

## Done

A reproducing test that failed before and passes now, the full suite green, light review with no open Critical or Required finding, the tracker task closed.
