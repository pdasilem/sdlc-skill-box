---
name: flow-code-feature
description: "Flow for a feature or a tracker task in an existing workspace: interview, spec, implementation with its review, then flow-code-release."
disable-model-invocation: true
---

# Flow: feature

Purpose: deliver a feature, including one spanning several services, configs and deploy files, from a request or a tracker task key.

Use for new behaviour. A bug or small change is `flow-code-fix`; a rewrite in another language is `flow-code-port`; a legacy workspace without tests starts with `flow-code-legacy`.

## Steps

1. Start agreement: read and follow `../flow/START.md`.
2. State the request or the tracker task in one line.
3. No stack or approach chosen yet: `research` with the task text.
4. `grill-with-docs` (main session) over code, configs and contracts: integration points, load, failure, migrations. Metrics or tracing involved: `observability-and-instrumentation`. The choice becomes an ADR through `domain-modeling`.
5. A question that needs running code: `handoff`, `prototype`, `handoff` back.
6. `to-spec` with a change matrix across repositories; its Steps go shared changes and contracts first, then service by service. Gate 1: approval of the spec with its Steps, in a later turn than the draft.
7. `implement`: the code step by step, then `simplify-code`, then the one review of the task. The review ends with its full report: stop until the user decides on the open findings.
8. `flow-code-release`: launch check (go or no-go, with the rollback plan), pull request, tag, retro, closing the task.

## With Atlas diagrams

Needs the Atlas tracker and an `### Architecture diagrams` section in the agent file.

- After the interview and when `to-spec` settles the decisions: `architecture-plan` Design; the spec quotes the plan ids.
- After the spec is approved: `architecture-plan` Tie to tickets with the key of the task (`to-spec` runs it).
- `implement` reads the plan elements the spec lists as the target design and stops to ask when the code has to differ; `review-code` checks the diff against those ids.
- The end of the flow: `architecture-plan` Reconcile.

## Done

The spec's Steps all ticked, no open Critical or Required finding in the review, go decision recorded, the task closed or waiting for the merge.
