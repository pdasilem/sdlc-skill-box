---
name: flow-code-release
description: "Flow for finished work going into a pull request or a release: launch check, pull request, retro, closing the task."
disable-model-invocation: true
---

# Flow: release

Purpose: take finished work through the last checks into a pull request or a release.

Use when implementation is done. Work still in progress belongs to its own flow; reviewing someone else's code is `flow-desk-review`.

## Steps

1. Start agreement: read and follow `../flow/START.md`.
2. Read the review record of the task, in its comments or in this session. It covers every commit up to the last one it names, the fixes of its findings included. No record: points 2 and 3 of Finish in `../implement/SKILL.md`, simplify and the review, since the commit before the first one of the task. Commits after the recorded one: `review-code` over those commits only. Otherwise no review runs.
3. `launch-check`, given the review record: its checklist and the go or no-go decision with a rollback plan. Gate 1: the user answers go or no-go.
4. `pr`: the title and body of the pull request, what the change brings and why. Push it and open it only as far as the `### Git workflow` block or the user's git answer allows. Gate 2: the user reviews the body; merging is the user's.
5. Tag the release in the format the `Tags:` line of the `### Git workflow` block or the user's git answer gives, only when the block or the user says to tag.
6. `retro`: what to change in the agent's environment for the next task.
7. Close the task: read and follow `../flow/CLOSE.md`.

## With Atlas diagrams

Needs the Atlas tracker and an `### Architecture diagrams` section in the agent file. `architecture-plan` Reconcile runs in `launch-check`: every plan tag must be gone or explained (the tags of the released task come off when it is closed), every `#drift` resolved or reported in the pull request.

## Done

No open Critical or Required finding in the review, a go decision and rollback plan recorded, the pull request body written, `retro` written, the task closed or waiting for the merge.
