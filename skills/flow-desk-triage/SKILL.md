---
name: flow-desk-triage
description: "Flow for a queue of incoming bugs, requests and external PRs: triage each into a role, hand the ready ones to a code flow."
disable-model-invocation: true
---

# Flow: triage

Purpose: move incoming bugs, requests and external PRs through the triage roles.

Use for items you did not create. Tickets made by `to-tickets` are already ready and are not triaged.

## Steps

1. `triage` with "show what needs my attention": untriaged items, `needs-triage`, and `needs-info` with reporter activity. Read roles and statuses from the `triage-labels` document, not from memory.
2. For each item: a category (`bug` or `enhancement`), verify the claim (reproduce the bug, read the PR diff), interview the user if needed.
3. Gate 1: per item, the user confirms the outcome before it is applied:
   - `ready-for-agent` with an agent brief;
   - `ready-for-human` with the reason;
   - `needs-info` with questions to the reporter;
   - `wontfix`; a rejected enhancement is recorded in `out-of-scope`.
4. Hand off the agent-ready items: bugs to `flow-code-fix`, enhancements to `flow-code-feature`.

## Run rules

- How steps run: a step that names a skill whose frontmatter has `disable-model-invocation: true`, or another flow, is run by reading `../<name>/SKILL.md` and following it, not through the Skill tool. Other skills may be invoked normally or read the same way.
- Interviews and approvals run in the main session; research, writing and reviews in fresh subagents. Without subagents, run the same steps in order in the main session.
- Stop at every gate and wait for an explicit answer; silence is not approval.

## Done

Every item in the queue has a role and a recorded reason, and the agent-ready ones are named with the flow they go to.
