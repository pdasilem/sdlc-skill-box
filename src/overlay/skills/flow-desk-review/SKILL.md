---
name: flow-desk-review
description: "Flow for reviewing written code: full review of a branch, PR or commit range, then agreed fixes."
disable-model-invocation: true
---

# Flow: review

Purpose: review code that already exists and turn the agreed findings into fixes.

Use for a branch, a pull request or changes since a commit. The last checks before shipping are `flow-code-release`.

## Steps

1. Fix the target: branch point, PR number or commit range. For a PR use the tracker document to read it.
2. `review-code` full, report-only, in fresh parallel subagents: standards, spec, security, architecture and each language in the diff. Findings carry severity Critical, Required, Optional or Nit, each checked against callers and tests.
3. Questions about module boundaries or the direction of dependencies: `improve-codebase-architecture`.
4. Present the findings. Gate 1: the user decides which to fix; nothing is changed before the answer.
5. Agreed fixes: `implement` (light review inside), then `simplify-code`, then `review-code` light over the fixes.

## Run rules

- How steps run: a step that names a skill whose frontmatter has `disable-model-invocation: true`, or another flow, is run by reading `../<name>/SKILL.md` and following it, not through the Skill tool. Other skills may be invoked normally or read the same way.
- Main session: interviews, specs, approvals. Fresh subagents: implementation (one per ticket) and reviews. Without subagents, run the same steps in order in the main session.
- Stop at every gate and wait for an explicit answer; silence is not approval.
- Git: when the agent file has no `### Git workflow` block, ask the user once in the main session, before the first `implement` or `implement-spec` is dispatched, whether to commit, push, open a PR or MR, and tag (when tagging, also the tag format), and pass the answer to every subagent.
- The tracker lifecycle (take a ticket, check blockers, close it, release dependents) belongs to `implement` and `implement-spec`; do not repeat it here.

## With Atlas diagrams

Needs the Atlas tracker and an `### Architecture diagrams` section in the agent file. The architecture reviewer reconciles plan and fact (`architecture-plan` Reconcile, report only) and the report lists drift by element id.

## Done

The findings report is delivered, the agreed fixes are committed, and a light review of them has no open Critical or Required finding.
