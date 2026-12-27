---
name: flow-desk-triage
description: "Flow for a queue of incoming bugs, requests and external PRs: triage each into a role, hand the ready ones to a code flow."
disable-model-invocation: true
---

# Flow: triage

Purpose: move incoming bugs, requests and external PRs through the triage roles.

Use for items you did not create. Tasks made by a flow are not triaged.

## Steps

1. Start agreement: read and follow `../flow/START.md`.
2. `triage` with "show what needs my attention": untriaged items, `needs-triage`, and `needs-info` with reporter activity. Read roles and statuses from the `triage-labels` document, not from memory.
3. For each item: a category (`bug` or `enhancement`), verify the claim (reproduce the bug, read the PR diff), interview the user if needed.
4. Gate 1: per item, the user confirms the outcome before it is applied:
   - `ready-for-agent`, only together with an agent brief, which counts as the spec of the task;
   - `ready-for-human` with the reason;
   - `needs-info` with questions to the reporter;
   - `wontfix`; a rejected enhancement is recorded in `out-of-scope`.
5. Name the flow of each agent-ready item: `flow-code-fix` for a bug, `flow-code-feature` for an enhancement. Each item runs it later from its own start agreement.

## Run rules

- How steps run: a step that names a skill whose frontmatter has `disable-model-invocation: true`, or another flow, is run by reading `../<name>/SKILL.md` and following it, not through the Skill tool. Other skills may be invoked normally or read the same way.
- Interviews and approvals run in the main session; research, writing and reviews in fresh subagents. Without subagents, run the same steps in order in the main session.
- Stop at every gate and wait for an explicit answer; silence is not approval.

## Done

Every item in the queue has a role and a recorded reason, and the agent-ready ones are named with the flow they go to.
