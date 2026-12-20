---
name: flow-code-optimize
description: "Flow for optimising or simplifying a feature: measure, change, prove with before and after numbers."
disable-model-invocation: true
---

# Flow: optimise

Purpose: make a working feature faster, lighter or simpler, with evidence.

Use for performance, memory, SQL, web performance, or removing branches and settings. Broken behaviour is `flow-code-fix`; structure without a goal metric is `flow-code-refactor`.

## Steps

1. Pick the goal:
   - **Performance** (CPU, memory, SQL, latency): `diagnosing-bugs` for a baseline measurement and bisection to the cause; `performance-optimization` for the fix. Web pages: `browser-testing-with-devtools` for the measurements.
   - **Simplification** (behaviour or API): `grill-with-docs` over which branches and settings to remove.
2. Record the baseline and the target metric. Gate 1: the user approves the target.
3. Many changes: `to-spec` and `to-tickets` with target metrics (Gate 2: spec and ticket list approval). A local change: `implement` directly.
4. `implement` per ticket in fresh subagents; each ticket reports before and after numbers.
5. `simplify-code`, then `review-code` full (light for a local change).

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

The target metric is met with before and after numbers, tests green, review clean of Critical and Required findings.
