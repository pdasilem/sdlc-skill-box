---
name: flow-code-new-service
description: "Flow for a new service or system from scratch in a new workspace: setup, interview, spec, implementation, simplify, then flow-code-release."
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
7. `implement` in one fresh subagent (light review runs inside).
8. `simplify-code`.
9. `flow-code-release`: full review, launch check (go or no-go, with the rollback plan), pull request, tag, retro, closing the task.

## Run rules

- How steps run: a step that names a skill whose frontmatter has `disable-model-invocation: true`, or another flow, is run by reading `../<name>/SKILL.md` and following it, not through the Skill tool. Other skills may be invoked normally or read the same way.
- Main session: interviews, specs, approvals. Fresh subagents: implementation (one for the task) and reviews. Without subagents, run the same steps in order in the main session.
- Stop at every gate and wait for an explicit answer; silence is not approval.
- Git: when the agent file has no `### Git workflow` block, ask the user once in the main session, before `implement` is dispatched, whether to commit, push, open a PR or MR, and tag (when tagging, also the tag format), and pass the answer to every subagent.
- The tracker lifecycle belongs to `implement` (take the task, check blockers) and `../flow/CLOSE.md` (close it); do not repeat it here.

## With Atlas diagrams

Needs the Atlas tracker and an `### Architecture diagrams` section in the agent file.

- There is no fact yet: `architecture-plan` Design draws the new service in `plan/` after the interview and when `to-spec` settles the decisions.
- After the spec is approved: `architecture-plan` Tie to tickets with the key of the task (`to-spec` runs it). `implement` follows the plan elements the spec lists and stops to ask on deviation; light review checks the task scope.
- Once code exists, `service-diagram` draws the fact; `architecture-plan` Close and Reconcile match plan and fact by id.

## Done

Spec approved, full review has no open Critical or Required finding, go decision recorded, `retro` written, the task closed or waiting for the merge.
