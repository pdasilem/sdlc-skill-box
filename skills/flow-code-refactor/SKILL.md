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
2. List the rules of the module's current behaviour as the `tdd` skill says (section Legacy code: characterise first) and get the user's approval of the list. No test is written yet.
3. `improve-codebase-architecture` and `codebase-design`: target boundaries and interface.
4. `grill-with-docs` (main session): only internals or the public interface too, how callers migrate. Decisions to ADRs through `domain-modeling`.
5. `to-spec`; the step 2 list goes into its Tests table. Its first Step writes the tests of that list and gets them green on the current code; the others go along expand and contract: new structure beside the old, switch the calls in batches, remove the old. Gate 1: approval of the spec with its Steps, in a later turn.
6. `implement`: the code step by step, then `simplify-code`, then the one review of the task. The tests are green on every commit. The review ends with its full report: stop until the user decides on the open findings.
7. `pr`: the pull request, as far as the `### Git workflow` block or the user's git answer allows. Skip it when the work went straight into the main branch.
8. Close the task: read and follow `../flow/CLOSE.md`.

## With Atlas diagrams

Needs the Atlas tracker and an `### Architecture diagrams` section in the agent file.

- After the interview and when `to-spec` settles the decisions: `architecture-plan` Design; the spec quotes the plan ids.
- After the spec is approved: `architecture-plan` Tie to tickets with the key of the task (`to-spec` runs it).
- `implement` reads the plan elements the spec lists as the target design and stops to ask when the code has to differ; `review-code` checks the diff against those ids.
- The end of the flow: `architecture-plan` Reconcile.

## Done

Outside behaviour unchanged (the tests of the step 2 list never edited to pass), old structure removed, no open Critical or Required finding in the review, plan reconciled, the task closed or waiting for the merge.
