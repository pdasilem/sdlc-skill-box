---
name: flow-code-new-service
description: "Flow for a new service or system from scratch in a new workspace: setup, interview, spec, implementation with its review, then flow-code-release."
disable-model-invocation: true
---

# Flow: new service

Purpose: take a new service or application from an idea to released code, with a tracker, glossary, ADRs, spec and tests.

Use when the workspace is new, for the skeleton of the service. The whole service is split by `flow-desk-decompose` first. A service joining a configured workspace is `flow-code-add-service`; a feature in existing code is `flow-code-feature`.

## Steps

1. Start agreement: read and follow `../flow/START.md`.
2. `sdlcsb-setup` in the workspace root, unless it has already run. Write the repository map and build commands into the agent file (Claude Code: `/init`).
3. Raw idea only: `idea-refine` (why, for whom, smallest MVP).
4. `grill-with-docs` (main session): protocols, data, configuration, deployment, concurrency, edge cases. Terms go to the glossary and decisions to ADRs through `domain-modeling`.
5. A question that needs running code: `handoff`, `prototype` in a new session, `handoff` back, then continue step 4.
6. `to-spec`. Gate 1: approval of the spec with its Steps, in a later turn than the draft.
7. `implement`: the code step by step, then `simplify-code`, then the one review of the task. The review ends with its full report: stop until the user decides on the open findings.
8. `flow-code-release`: launch check (go or no-go, with the rollback plan), pull request, tag, retro, closing the task.

## With Atlas diagrams

Needs the Atlas tracker and an `### Architecture diagrams` section in the agent file.

- There is no fact yet: `architecture-plan` Design draws the new service in `plan/` after the interview and when `to-spec` settles the decisions.
- After the spec is approved: `architecture-plan` Tie to tickets with the key of the task (`to-spec` runs it). `implement` follows the plan elements the spec lists and stops to ask on deviation.
- Once code exists, `service-diagram` draws the fact; `architecture-plan` Close and Reconcile match plan and fact by id.

## Done

Spec approved, the review has no open Critical or Required finding, go decision recorded, `retro` written, the task closed or waiting for the merge.
