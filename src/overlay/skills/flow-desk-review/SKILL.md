---
name: flow-desk-review
description: "Flow for reviewing written code: full review of a branch, PR or commit range, then agreed fixes."
disable-model-invocation: true
---

# Flow: review

Purpose: review code that already exists and turn the agreed findings into fixes.

Use for a branch, a pull request or changes since a commit. The last checks before shipping are `flow-code-release`.

## Steps

1. Start agreement: read and follow `../flow/START.md`.
2. Fix the target: branch point, PR number or commit range. For a PR use the tracker document to read it.
3. `review-code` full, report-only, in fresh parallel subagents: standards, spec, security, architecture and each language in the diff. Findings carry severity Critical, Required, Optional or Nit, each checked against callers and tests.
4. Questions about module boundaries or the direction of dependencies: `improve-codebase-architecture`.
5. Present the findings. Gate 1: the user decides which to fix; nothing is changed before the answer.
6. Agreed fixes: show the test list for the approved findings as the `tdd` skill says and wait for the user's yes, then `implement` in one fresh subagent, given the approved list of findings as its spec and that test list (light review inside), then `simplify-code`, then `review-code` light over the fixes.

## Run rules

- How steps run: a step that names a skill whose frontmatter has `disable-model-invocation: true`, or another flow, is run by reading `../<name>/SKILL.md` and following it, not through the Skill tool. Other skills may be invoked normally or read the same way.
- Main session: interviews, specs, approvals. Fresh subagents: implementation (one for the agreed fixes) and reviews. Without subagents, run the same steps in order in the main session.
- Stop at every gate and wait for an explicit answer; silence is not approval.
- Git: when the agent file has no `### Git workflow` block, ask the user once in the main session, before `implement` is dispatched, whether to commit, push, open a PR or MR, and tag (when tagging, also the tag format), and pass the answer to every subagent.

## With Atlas diagrams

Needs the Atlas tracker and an `### Architecture diagrams` section in the agent file. The architecture reviewer reconciles plan and fact (`architecture-plan` Reconcile, report only) and the report lists drift by element id.

## Done

The findings report is delivered, the agreed fixes are committed, and a light review of them has no open Critical or Required finding.
