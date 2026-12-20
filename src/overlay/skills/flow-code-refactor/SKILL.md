---
name: flow-code-refactor
description: "Flow for restructuring a feature or module while its outside behaviour stays the same."
disable-model-invocation: true
---

# Flow: refactor

Purpose: change the structure of a module without changing what it does from outside.

Use when a module has grown or abstractions leak. Slow code is `flow-code-optimize`; a rewrite in another language is `flow-code-port`; no tests yet means `flow-code-legacy` first.

## Steps

1. Tests on the module's current inputs and outputs: confirm the seams with the user in the main session, then `tdd` (section Legacy code: characterise first) in a fresh subagent, given the confirmed seams.
2. `improve-codebase-architecture` and `codebase-design`: target boundaries and interface.
3. `grill-with-docs` (main session): only internals or the public interface too, how callers migrate. Decisions to ADRs through `domain-modeling`.
4. `to-spec`. Gate 1: spec approval, in a later turn.
5. `to-tickets` along expand and contract: new structure beside the old, switch the calls in batches, remove the old. Gate 2: ticket list approval.
6. `implement` per ticket in fresh subagents with the tests green on every commit; or `implement-spec` without its full review, which a later step runs.
7. `simplify-code`, then `review-code` full.

## Run rules

- How steps run: a step that names a skill whose frontmatter has `disable-model-invocation: true`, or another flow, is run by reading `../<name>/SKILL.md` and following it, not through the Skill tool. Other skills may be invoked normally or read the same way.
- Main session: interviews, specs, approvals. Fresh subagents: implementation (one per ticket) and reviews. Without subagents, run the same steps in order in the main session.
- Stop at every gate and wait for an explicit answer; silence is not approval.
- Git: when the agent file has no `### Git workflow` block, ask the user once in the main session, before the first `implement` or `implement-spec` is dispatched, whether to commit, push, open a PR or MR, and tag (when tagging, also the tag format), and pass the answer to every subagent.
- The tracker lifecycle (take a ticket, check blockers, close it, release dependents) belongs to `implement` and `implement-spec`; do not repeat it here.

## With Atlas diagrams

Needs the Atlas tracker and an `### Architecture diagrams` section in the agent file.

- After the interview and when `to-spec` settles the decisions: `architecture-plan` Design; the spec quotes the plan ids.
- `to-tickets`: every ticket carries a `Plan:` line, then `architecture-plan` Tie to tickets.
- `implement` reads the plan elements of its ticket as the target design and stops to ask when the code has to differ; `review-code` light checks the diff against those ids.
- `review-code` full and the end of the flow: `architecture-plan` Reconcile.

## Done

Outside behaviour unchanged (the step 1 tests never edited to pass), old structure removed, full review clean, plan reconciled.
