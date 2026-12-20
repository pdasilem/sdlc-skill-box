---
name: flow-code-release
description: "Flow for finished work going into a pull request or a release: full review, launch check, pull request, retro."
disable-model-invocation: true
---

# Flow: release

Purpose: take finished work through the last checks into a pull request or a release.

Use when implementation is done. Work still in progress belongs to its own flow; reviewing someone else's code is `flow-desk-review`.

## Steps

1. `review-code` full since the branch point, in fresh parallel subagents; its fix loop handles the Critical and Required findings.
2. `launch-check`, given the full review report from step 1 so it reuses the code, security and language findings and runs only `test-engineer`, its checklist and the go or no-go decision with a rollback plan. Gate 1: the user answers go or no-go.
3. `pr`: the pull request body with the smallest visual of the change, before and after evidence, reversibility. Push it and open it only as far as the `### Git workflow` block or the user's git answer allows. Gate 2: the user reviews the body; merging is the user's.
4. Tag the release in the format the `Tags:` line of the `### Git workflow` block or the user's git answer gives, only when the block or the user says to tag.
5. `retro`: what to change in the agent's environment for the next task.

## Run rules

- How steps run: a step that names a skill whose frontmatter has `disable-model-invocation: true`, or another flow, is run by reading `../<name>/SKILL.md` and following it, not through the Skill tool. Other skills may be invoked normally or read the same way.
- Interviews and approvals run in the main session; research, writing and reviews in fresh subagents. Without subagents, run the same steps in order in the main session.
- Stop at every gate and wait for an explicit answer; silence is not approval.
- Git: when the agent file has no `### Git workflow` block and the calling flow has not asked already, ask the user once in the main session, before step 1 is dispatched, whether to commit, push, open a PR or MR, and tag (when tagging, also the tag format), and pass the answer to every subagent.

## With Atlas diagrams

Needs the Atlas tracker and an `### Architecture diagrams` section in the agent file. `architecture-plan` Reconcile runs in the full review and again in `launch-check`: every plan tag must be gone or explained, every `#drift` resolved or reported in the pull request.

## Done

Full review clean, a go decision and rollback plan recorded, the pull request body written, `retro` written.
