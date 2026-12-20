---
name: to-tickets
description: Break a plan, spec, or the current conversation into a set of tracer-bullet tickets, each declaring its blocking edges, published to the configured tracker (one task note per ticket with `blocked_by` in an Atlas vault, or native blocking links on a real tracker).
disable-model-invocation: true
---

# To Tickets

Break a plan, spec, or conversation into a set of **tickets**: tracer-bullet vertical slices, each declaring the tickets that **block** it.

The issue tracker and triage label vocabulary should have been provided to you. If not, tell the user to run `/sdlcsb-setup`.

## Process

### 1. Gather context

Work from whatever is already in the conversation context. If the user passes a reference (a spec path, an issue number or URL) as an argument, fetch it and read its full body and comments.

### 2. Explore the codebase (optional)

If you have not already explored the codebase, do so to understand the current state of the code. Ticket titles and descriptions should use the project's domain glossary vocabulary, and respect ADRs in the area you're touching.

Look for opportunities to prefactor the code to make the implementation easier. "Make the change easy, then make the easy change."

### 3. Draft vertical slices

Break the work into **tracer bullet** tickets.

<vertical-slice-rules>

- Each slice cuts a narrow but COMPLETE path through every layer (schema, API, UI, tests): vertical, NOT a horizontal slice of one layer
- A completed slice is demoable or verifiable on its own
- Each slice is sized to fit in a single fresh context window
- Any prefactoring should be done first

</vertical-slice-rules>

Give each ticket its **blocking edges**: the other tickets that must complete before it can start. A ticket with no blockers can start immediately.

When a ticket shares something with another ticket, give it an **Interfaces** block with two lists: **Consumes**, what it relies on that another ticket creates, and **Produces**, what it creates that another ticket relies on. Each entry is an exact name and type: a function signature, a type, an endpoint, an event, a table. A ticket that shares nothing gets no block.

If the project's agent file (`CLAUDE.md` or `AGENTS.md`) has a `### Architecture diagrams` section, give each ticket the plan ids it implements (elements, links and flows tagged `#planned` or `#removing` in the plan diagram) and put them in its body as a line `Plan: <ids>`. Every tagged plan item belongs to exactly one ticket.

Group tickets that depend on each other into **phases**. After each phase put a **checkpoint**: a human review point where the user verifies what the phase delivered before the next phase starts. Give each checkpoint one line saying what to verify.

**Wide refactors are the exception to vertical slicing.** A **wide refactor** is one mechanical change (rename a column, retype a shared symbol) whose **blast radius** fans across the whole codebase, so a single edit breaks thousands of call sites at once and no vertical slice can land green. Don't force it into a tracer bullet; sequence it as **expand–contract**. First expand: add the new form beside the old so nothing breaks. Then migrate the call sites over in batches sized by blast radius (per package, per directory), each batch its own ticket blocked by the expand, keeping CI green batch to batch because the old form still exists. Finally contract: delete the old form once no caller remains, in a ticket blocked by every migrate batch. When even the batches can't stay green alone, keep the sequence but let them share an integration branch that all block a final integrate-and-verify ticket; green is promised only there.

### 4. Quiz the user

Present the proposed breakdown as a numbered list. For each ticket, show:

- **Title**: short descriptive name
- **Blocked by**: which other tickets (if any) must complete first
- **What it delivers**: the end-to-end behaviour this ticket makes work
- **Phase**: the phase it belongs to

Ask the user:

- Does the granularity feel right? (too coarse / too fine)
- Are the blocking edges correct: does each ticket only depend on tickets that genuinely gate it?
- Are the phases and their checkpoints right?
- Should any tickets be merged or split further?

Iterate until the user approves the breakdown.

### 5. Publish the tickets to the configured tracker

Publish the approved tickets. **How** depends on the tracker `/sdlcsb-setup` configured; the tickets are the same either way, only the shape of the blocking edges changes:

- **Atlas** → create one subtask note per ticket from the `DevTask` template in the parent task's `issues/` folder, in dependency order (blockers first), as the tracker note describes: title `<ticket title>`, `task: <key>`, `task_type: subtask`, `subtask_of: <parent key>`, `step: todo`, `state_role: ready-for-agent`, and `blocked_by` listing the keys of its blockers. Use the Atlas ticket template below for the body: one ticket per note, never a single combined note.
- **GitHub or GitLab** → publish one issue per ticket in dependency order (blockers first) so each ticket's blocking edges can reference real identifiers. Use the platform's native blocking relationship where it has one; otherwise set each ticket's "Blocked by" to the blocking issues. If the source was an existing issue, make each ticket its sub-issue (the tracker document's operation). Give each ticket the ready-for-agent role as the `triage-labels` document says; the tickets are agent-grabbable by construction.

Work the **frontier**: any ticket whose blockers are all done. For a purely linear chain that means top to bottom.

Do NOT close or modify any parent issue (with Atlas: the parent task note).

With a `### Architecture diagrams` section in the agent file, once the tickets exist call the Skill tool with "architecture-plan" and run Tie to tickets with their keys.

<atlas-ticket-template>

**What to build:** the end-to-end behaviour this ticket makes work, from the user's perspective, not a layer-by-layer implementation list.

- [ ] Acceptance criterion 1
- [ ] Acceptance criterion 2

**Interfaces:**

- Consumes: each name and type it relies on from another ticket
- Produces: each name and type it creates for another ticket

</atlas-ticket-template>

<issue-template>

## Parent (optional)

The parent issue's title followed by its reference on the tracker.

## What to build

The end-to-end behaviour this ticket makes work, from the user's perspective, not layer-by-layer implementation.

## Acceptance criteria

- [ ] Criterion 1
- [ ] Criterion 2

## Interfaces

- Consumes: each name and type it relies on from another ticket
- Produces: each name and type it creates for another ticket

Omit this section when the ticket shares nothing with another ticket.

## Blocked by

- A reference to each blocking ticket, or "None (can start immediately)". Omit this section when blockers were set as native edges.

</issue-template>

In either form, put the checkpoint of a phase as a line `Checkpoint: <what to verify>` in the body of the phase's last ticket, and avoid specific file paths or code snippets: they go stale fast. The Interfaces block gives names and types, never paths or code bodies. Exception: if a prototype produced a snippet that encodes a decision more precisely than prose can (state machine, reducer, schema, type shape), inline it and note briefly that it came from a prototype. Trim to the decision-rich parts, not a working demo, just the important bits.
