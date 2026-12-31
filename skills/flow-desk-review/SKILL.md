---
name: flow-desk-review
description: "Flow for reviewing written code: review of a branch, PR or commit range, then agreed fixes."
disable-model-invocation: true
---

# Flow: review

Purpose: review code that already exists and turn the agreed findings into fixes.

Use for a branch, a pull request or changes since a commit. The last checks before shipping are `flow-code-release`.

## Steps

1. Start agreement: read and follow `../flow/START.md`.
2. Fix the target: branch point, PR number or commit range. For a PR use the tracker document to read it.
3. `review-code`, report-only. Findings carry severity Critical, Required, Optional or Nit, each checked against callers and tests.
4. Questions about module boundaries or the direction of dependencies: `improve-codebase-architecture`.
5. Present the findings. Gate 1: the user decides which to fix; nothing is changed before the answer.
6. Agreed fixes: show the test list for the approved findings as the `tdd` skill says and wait for the user's yes, then `implement`, given the approved list of findings as its spec and that test list; it ends with `simplify-code` and the one review of the fixes. The review ends with its full report: stop until the user decides on the open findings.

## With Atlas diagrams

Needs the Atlas tracker and an `### Architecture diagrams` section in the agent file. The architecture reviewer reconciles plan and fact (`architecture-plan` Reconcile, report only) and the report lists drift by element id.

## Done

The findings report is delivered, the agreed fixes are committed, and their review has no open Critical or Required finding.
