---
name: flow-code-new-service
description: "Flow for a new service or system from scratch in a new workspace: setup, interview, spec, tickets, implementation, simplify, then flow-code-release."
disable-model-invocation: true
---

# Flow: new service

Purpose: take a new service or application from an idea to released code, with a tracker, glossary, ADRs, spec, tickets and tests.

Use when the workspace is new. A service joining a configured workspace is `flow-code-add-service`; a feature in existing code is `flow-code-feature`.

## Steps

1. `sdlcsb-setup` in the workspace root. Write the repository map and build commands into the agent file (Claude Code: `/init`).
2. Raw idea only: `idea-refine` (why, for whom, smallest MVP).
3. `grill-with-docs` (main session): protocols, data, configuration, deployment, concurrency, edge cases. Terms go to the glossary and decisions to ADRs through `domain-modeling`.
4. A question that needs running code: `handoff`, `prototype` in a new session, `handoff` back, then continue step 3.
5. `to-spec`. Gate 1: spec approval, in a later turn than the draft.
6. `to-tickets`. Gate 2: the user approves the ticket list and blocking edges.
7. Implement: `implement` per ticket, one fresh subagent each (light review runs inside), or `implement-spec` for the whole spec, without its full review, which `flow-code-release` runs.
8. `simplify-code`.
9. `flow-code-release`: full review, launch check (go or no-go, with the rollback plan), pull request, tag, retro.

## Run rules

- How steps run: a step that names a skill whose frontmatter has `disable-model-invocation: true`, or another flow, is run by reading `../<name>/SKILL.md` and following it, not through the Skill tool. Other skills may be invoked normally or read the same way.
- Main session: interviews, specs, approvals. Fresh subagents: implementation (one per ticket) and reviews. Without subagents, run the same steps in order in the main session.
- Stop at every gate and wait for an explicit answer; silence is not approval.
- Git: when the agent file has no `### Git workflow` block, ask the user once in the main session, before the first `implement` or `implement-spec` is dispatched, whether to commit, push, open a PR or MR, and tag (when tagging, also the tag format), and pass the answer to every subagent.
- The tracker lifecycle (take a ticket, check blockers, close it, release dependents) belongs to `implement` and `implement-spec`; do not repeat it here.

## With Atlas diagrams

Needs the Atlas tracker and an `### Architecture diagrams` section in the agent file.

- There is no fact yet: `architecture-plan` Design draws the new service in `plan/` after the interview and when `to-spec` settles the decisions.
- `to-tickets`: `Plan:` ids on every ticket, then Tie to tickets. `implement` follows the ticket's plan elements and stops to ask on deviation; light review checks ticket scope.
- Once code exists, `service-diagram` draws the fact; `architecture-plan` Close and Reconcile match plan and fact by id.

## Done

Spec approved, tickets closed, full review has no open Critical or Required finding, go decision recorded, `retro` written.
