---
name: flow-desk-document
description: "Flow for documenting a feature, module, algorithm or API together with its configs and deployment, checked against the code."
disable-model-invocation: true
---

# Flow: document

Purpose: restore or create documentation that matches the code.

Use for a module, algorithm, API or deployment. Recording a single decision is a `grill-with-docs` ADR, not a flow.

## Steps

1. Start agreement: read and follow `../flow/START.md`.
2. `grill-with-docs` (main session) with the module paths: entry points, dependencies, data, parameters, why the non-obvious decisions were made, and who the document is for.
3. Gate 1: the user confirms the audience, the outline and where the document lives (the `domain` document lists the places; repository README and contributing files stay in the repository).
4. Take the task as the tracker document says (in progress). Write the document in a fresh subagent from the code, configs and deploy files, not from memory.
5. Check every parameter, endpoint, default and command against the code and configs in a second fresh subagent; fix mismatches.
6. `domain-modeling`: new terms into the glossary, decisions into ADRs.
7. Gate 2: the user reads and accepts the document.
8. Close the task: read and follow `../flow/CLOSE.md`.

## Run rules

- How steps run: a step that names a skill whose frontmatter has `disable-model-invocation: true`, or another flow, is run by reading `../<name>/SKILL.md` and following it, not through the Skill tool. Other skills may be invoked normally or read the same way.
- Interviews and approvals run in the main session; research, writing and reviews in fresh subagents. Without subagents, run the same steps in order in the main session.
- Stop at every gate and wait for an explicit answer; silence is not approval.

## With Atlas diagrams

Needs the Atlas tracker and an `### Architecture diagrams` section in the agent file. When the document describes structure, link to the fact diagram and run `service-diagram-update` if it is stale.

## Done

The document is in its agreed place, every parameter and endpoint in it was verified against the code, glossary and ADRs updated, the task closed or waiting for the merge.
