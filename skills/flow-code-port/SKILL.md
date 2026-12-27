---
name: flow-code-port
description: "Flow for porting a service to another language in stages without losing business logic, configs and contracts."
disable-model-invocation: true
---

# Flow: port a service

Purpose: rewrite a service in another language, staged, keeping behaviour, contracts and data compatibility.

Use for one task of the port; the whole port is split by `flow-desk-decompose` first. The old service stays the reference until traffic moves. New behaviour is `flow-code-feature`; restructuring in the same language is `flow-code-refactor`.

## Steps

1. Start agreement: read and follow `../flow/START.md`.
2. Work from the workspace root where the old service, the new repository and the shared configs are visible.
3. `grill-with-docs` (main session): hidden rules, transaction boundaries, port 1:1 or pay down debt, how to split data and switch traffic. Decisions to ADRs through `domain-modeling`.
4. `to-spec`: API and broker contracts, error formats, data compatibility. Gate 1: approval of the spec with its Steps, in a later turn.
5. `implement` in one fresh subagent. Before reporting done it compares the new service with the old one once, on the same inputs: a check of the port, not part of the test suite.
6. A task that switches traffic or retires the old API: `deprecation-and-migration`. Gate 2: the user decides the traffic switch and the retirement date.
7. `simplify-code`.
8. `flow-code-release`: full review, launch check (go or no-go, with the rollback plan), pull request, tag, retro, closing the task.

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

The comparison with the old service shows no unagreed difference, traffic switched or the old API retired when that is the task, full review clean, plan reconciled, the task closed or waiting for the merge.
