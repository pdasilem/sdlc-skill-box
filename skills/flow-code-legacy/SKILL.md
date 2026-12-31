---
name: flow-code-legacy
description: "Flow for a legacy workspace without tests: setup, quality bar, invariants, characterisation tests, then the feature or fix flow."
disable-model-invocation: true
---

# Flow: legacy workspace

Purpose: make a workspace without tests safe to change before any edit.

Use when tests are missing and an edit risks a regression. With tests in place go straight to `flow-code-feature` or `flow-code-fix`.

## Steps

1. Start agreement: read and follow `../flow/START.md`.
2. `sdlcsb-setup`, unless it has already run, and the repository map in the agent file (Claude Code: `/init`).
3. `constraint-driven-development`: which checks (types, lint, secrets, tests) block work and at what thresholds; measure today's values and hold them. Gate 1: the user approves the quality bar.
4. Critical invariants (data formats, API backward compatibility): `grill-with-docs`, recorded as ADRs through `domain-modeling`.
5. Take the task as the tracker document says (in progress). Characterisation tests that pin the current behaviour of the area to be changed, before any edit: show the list of its current rules and get the user's approval, then write them as the `tdd` skill says (section Legacy code: characterise first) and commit them as far as the Git rule allows.
6. `simplify-code` and then `review-code` over the tests, as points 2 and 3 of Finish in `../implement/SKILL.md` say, since the commit before the first one of the task. The review ends with its full report: stop until the user decides on the open findings.
7. `pr`: the pull request, as far as the `### Git workflow` block or the user's git answer allows. Skip it when the work went straight into the main branch.
8. Gate 2: the user chooses what follows: a feature in `flow-code-feature`, a bug in `flow-code-fix`. It is another task with its own start agreement.
9. Close the task: read and follow `../flow/CLOSE.md`.

## With Atlas diagrams

Needs the Atlas tracker and an `### Architecture diagrams` section in the agent file. Without fact diagrams, `service-diagram` draws them from the code (it creates the plan as their copy) so the next flow starts with a fact.

## Done

The quality bar is written down, the invariants are ADRs, the approved rules of the area to change have green characterisation tests, no open Critical or Required finding in the review, the next flow is named, and the task is closed or waits for the merge.
