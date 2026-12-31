---
name: flow-code-add-service
description: "Flow for adding one more service to an already configured workspace: clone it, register it in the agent file, research its links, draw it with Atlas."
disable-model-invocation: true
---

# Flow: add a service

Purpose: bring one more service into a workspace that is already set up, so agents know it and its links.

Use for a service that already exists as a repository. Building one from scratch is `flow-code-new-service`; a first-time workspace is `flow-desk-onboard`. Do not run `sdlcsb-setup` again.

## Steps

1. Start agreement: read and follow `../flow/START.md`.
2. Take the task as the tracker document says (in progress) and clone the repository into the workspace root.
3. Add it to the root agent file (`CLAUDE.md` or `AGENTS.md`) without overwriting any section: read the file, append the service's entry (path, purpose, build and test commands, entry points), show the diff. Gate 1: the user approves the diff before it is written.
4. `research`: who the service talks to (events, endpoints), which configs and deploy values it reads, which services depend on it. With the Atlas tracker the note goes to `docs/research`.
5. Optional, ask which: `grill-with-docs` over its logic (terms and ADRs through `domain-modeling`), `constraint-driven-development` for its quality bar.
6. With Atlas diagrams, the section below. Then commit the changes and `pr`: the pull request, as far as the `### Git workflow` block or the user's git answer allows. Skip it when the work went straight into the main branch.
7. Close the task: read and follow `../flow/CLOSE.md`.

## With Atlas diagrams

Needs the Atlas tracker and an `### Architecture diagrams` section in the agent file.

- `service-diagram` draws the fact diagram of the service and adds it to the system overview.
- `architecture-plan` Create copies the fact into `plan/`; the system plan gets the service too.
- `service-diagram-check` on the result. Gate 2: the user confirms the links drawn from the research.

## Done

The service is in the agent file, the research note exists, with Atlas the fact and plan diagrams pass `likec4_check`, and the task is closed or waits for the merge.
