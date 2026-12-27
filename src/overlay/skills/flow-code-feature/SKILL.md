---
name: flow-code-feature
description: "Flow for a feature or a tracker task in an existing workspace: interview, spec, implementation, simplify, then flow-code-release."
disable-model-invocation: true
---

# Flow: feature

Purpose: deliver a feature, including one spanning several services, configs and deploy files, from a request or a tracker task key.

Use for new behaviour. A bug or small change is `flow-code-fix`; a rewrite in another language is `flow-code-port`; a legacy workspace without tests starts with `flow-code-legacy`.

## Steps

1. Start agreement: read and follow `../flow/START.md`.
2. State the request or the tracker task in one line. An untriaged task that neither the user nor a flow created goes through `flow-desk-triage` first.
3. No stack or approach chosen yet: `research` with the task text.
4. `grill-with-docs` (main session) over code, configs and contracts: integration points, load, failure, migrations. Metrics or tracing involved: `observability-and-instrumentation`. The choice becomes an ADR through `domain-modeling`.
5. A question that needs running code: `handoff`, `prototype`, `handoff` back.
6. `to-spec` with a change matrix across repositories and a builder check; its Steps go shared changes and contracts first, then service by service. Gate 1: approval of the spec with its Steps, in a later turn than the draft.
7. `implement` in one fresh subagent (light review inside).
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

- After the interview and when `to-spec` settles the decisions: `architecture-plan` Design; the spec quotes the plan ids.
- After the spec is approved: `architecture-plan` Tie to tickets with the key of the task (`to-spec` runs it).
- `implement` reads the plan elements the spec lists as the target design and stops to ask when the code has to differ; `review-code` light checks the diff against those ids.
- `review-code` full and the end of the flow: `architecture-plan` Reconcile.

## Done

The spec's Steps all ticked, full review clean of Critical and Required findings, go decision recorded, the task closed or waiting for the merge.
