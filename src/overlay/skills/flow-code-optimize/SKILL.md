---
name: flow-code-optimize
description: "Flow for optimising or simplifying a feature: measure, change, prove with before and after numbers."
disable-model-invocation: true
---

# Flow: optimise

Purpose: make a working feature faster, lighter or simpler, with evidence.

Use for performance, memory, SQL, web performance, or removing branches and settings. Broken behaviour is `flow-code-fix`; structure without a goal metric is `flow-code-refactor`.

## Steps

1. Start agreement: read and follow `../flow/START.md`.
2. Pick the goal; nothing is changed yet:
   - **Performance** (CPU, memory, SQL, latency): `diagnosing-bugs` for a baseline measurement and bisection to the cause; the fix in step 5 follows `performance-optimization`. Web pages: `browser-testing-with-devtools` for the measurements.
   - **Simplification** (behaviour or API): `grill-with-docs` over which branches and settings to remove.
3. Record the baseline and the target metric. Gate 1: the user approves the target.
4. Many changes: `to-spec` with the target metrics. A local change: `to-spec`, short spec. Gate 2: spec approval, in a later turn than the draft.
5. `implement`: the code step by step, then `simplify-code`, then the one review of the task. It reports before and after numbers. The review ends with its full report: stop until the user decides on the open findings.
6. `pr`: the pull request, as far as the `### Git workflow` block or the user's git answer allows. Skip it when the work went straight into the main branch.
7. Close the task: read and follow `../flow/CLOSE.md`.

## With Atlas diagrams

Needs the Atlas tracker and an `### Architecture diagrams` section in the agent file.

- After the interview and when `to-spec` settles the decisions: `architecture-plan` Design; the spec quotes the plan ids.
- After the spec is approved: `architecture-plan` Tie to tickets with the key of the task (`to-spec` runs it).
- `implement` reads the plan elements the spec lists as the target design and stops to ask when the code has to differ; `review-code` checks the diff against those ids.
- The end of the flow: `architecture-plan` Reconcile.

## Done

The target metric is met with before and after numbers, tests green, no open Critical or Required finding in the review, the task closed or waiting for the merge.
