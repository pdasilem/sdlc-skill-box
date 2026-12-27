---
name: flow-code-refactor
description: "Flow for restructuring a feature or module while its outside behaviour stays the same."
disable-model-invocation: true
---

# Flow: refactor

Purpose: change the structure of a module without changing what it does from outside.

Use when a module has grown or abstractions leak. Slow code is `flow-code-optimize`; a rewrite in another language is `flow-code-port`; no tests yet means `flow-code-legacy` first.

## Steps

1. Start agreement: read and follow `../flow/START.md`.
2. Tests of the rules of the module's current behaviour: show their list in the main session and get the user's approval, then `tdd` (section Legacy code: characterise first) in a fresh subagent, given the approved list.
3. `improve-codebase-architecture` and `codebase-design`: target boundaries and interface.
4. `grill-with-docs` (main session): only internals or the public interface too, how callers migrate. Decisions to ADRs through `domain-modeling`.
5. `to-spec`; the step 2 list goes into its Tests table, and its Steps go along expand and contract: new structure beside the old, switch the calls in batches, remove the old. Gate 1: approval of the spec with its Steps, in a later turn.
6. `implement` in one fresh subagent with the tests green on every commit.
7. `simplify-code`, then `review-code` full.
8. Close the task: read and follow `../flow/CLOSE.md`.

## Run rules

- How steps run: a step that names a skill whose frontmatter has `disable-model-invocation: true`, or another flow, is run by reading `../<name>/SKILL.md` and following it, not through the Skill tool. Other skills may be invoked normally or read the same way.
- Main session: interviews, specs, approvals. Fresh subagents: implementation (one for the task) and reviews. Without subagents, run the same steps in order in the main session.
- Stop at every gate and wait for an explicit answer; silence is not approval.
- Git: when the agent file has no `### Git workflow` block, ask the user once in the main session, before `implement` is dispatched, whether to commit, push, open a PR or MR, and tag (when tagging, also the tag format), and pass the answer to every subagent.
- The tracker lifecycle belongs to `implement` (take the task, check blockers) and `../flow/CLOSE.md` (close it); do not repeat it here.

## With Atlas diagrams

Needs the Atlas tracker and an `### Architecture diagrams` section in the agent file.

- After the interview and when `to-spec` settles the decisions: `architecture-plan` Design; the spec quotes the plan ids.
- After the spec is approved: `architecture-plan` Tie to tickets with the key of the task (`to-spec` runs it).
- `implement` reads the plan elements the spec lists as the target design and stops to ask when the code has to differ; `review-code` light checks the diff against those ids.
- `review-code` full and the end of the flow: `architecture-plan` Reconcile.

## Done

Outside behaviour unchanged (the step 2 tests never edited to pass), old structure removed, full review clean, plan reconciled, the task closed or waiting for the merge.
