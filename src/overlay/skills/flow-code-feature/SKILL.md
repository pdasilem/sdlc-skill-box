---
name: flow-code-feature
description: "Flow for a feature or a tracker task in an existing workspace: interview, spec, tickets, implementation, simplify, then flow-code-release."
disable-model-invocation: true
---

# Flow: feature

Purpose: deliver a feature, including one spanning several services, configs and deploy files, from a request or a tracker task key.

Use for new behaviour. A bug or small change is `flow-code-fix`; a rewrite in another language is `flow-code-port`; a legacy workspace without tests starts with `flow-code-legacy`.

## Steps

1. Read the request or the tracker task and state it in one line. A task the user did not create goes through `flow-desk-triage` first.
2. No stack or approach chosen yet: `research` with the task text.
3. `grill-with-docs` (main session) over code, configs and contracts: integration points, load, failure, migrations. Too big for one session: `wayfinder`, then step 5. Metrics or tracing involved: `observability-and-instrumentation`. The choice becomes an ADR through `domain-modeling`.
4. A question that needs running code: `handoff`, `prototype`, `handoff` back.
5. `to-spec` with a change matrix across repositories and a builder check. Gate 1: spec approval, in a later turn than the draft.
6. `to-tickets`: shared changes and contracts first, per-service tickets after. Gate 2: ticket list approval.
7. `implement` per ticket in fresh subagents (light review inside), or `implement-spec` without its full review, which `flow-code-release` runs.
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

- After the interview and when `to-spec` settles the decisions: `architecture-plan` Design; the spec quotes the plan ids.
- `to-tickets`: every ticket carries a `Plan:` line, then `architecture-plan` Tie to tickets.
- `implement` reads the plan elements of its ticket as the target design and stops to ask when the code has to differ; `review-code` light checks the diff against those ids.
- `review-code` full and the end of the flow: `architecture-plan` Reconcile.

## Done

Tickets closed, the spec's acceptance criteria met, full review clean of Critical and Required findings, go decision recorded.
