---
name: flow-code-port
description: "Flow for porting a service to another language in stages without losing business logic, configs and contracts."
disable-model-invocation: true
---

# Flow: port a service

Purpose: rewrite a service in another language, staged, keeping behaviour, contracts and data compatibility.

Use when the old service stays the reference until traffic moves. New behaviour is `flow-code-feature`; restructuring in the same language is `flow-code-refactor`.

## Steps

1. Work from the workspace root where the old service, the new repository and the shared configs are visible.
2. `grill-with-docs` (main session): hidden rules, transaction boundaries, port 1:1 or pay down debt, how to split data and switch traffic. Decisions to ADRs through `domain-modeling`.
3. `to-spec`: API and broker contracts, error formats, data compatibility. Gate 1: spec approval, in a later turn.
4. `to-tickets` in this order: data and contracts, read-only endpoints, transactions and workers, configs, traffic switch, legacy retirement. Gate 2: ticket list approval.
5. `implement` per ticket in fresh subagents, with `tdd` contract tests that run against the old service's behaviour; or `implement-spec` without its full review, which `flow-code-release` runs.
6. Retiring the old API: `deprecation-and-migration`. Gate 3: the user decides the traffic switch and the retirement date.
7. `simplify-code`.
8. `flow-code-release`: full review, launch check (go or no-go, with the rollback plan), pull request, tag, retro.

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

Contract tests pass against both services, traffic switched or the switch ticket handed to the user, full review clean, plan reconciled.
