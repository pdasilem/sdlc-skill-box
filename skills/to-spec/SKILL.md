---
name: to-spec
description: "Turn the current conversation into a spec in the body of its task: a synthesis of what you've already discussed, with the steps of the work, not a new interview."
disable-model-invocation: true
---

This skill takes the current conversation context and codebase understanding and produces a spec. No open-ended interview, only the checks below; synthesize what you already know.

The issue tracker and triage label vocabulary should have been provided to you. If not, tell the user to run `/sdlcsb-setup`.

## Process

1. Explore the repo to understand the current state of the codebase, if you haven't already. Use the project's domain glossary vocabulary throughout the spec, and respect any ADRs in the area you're touching.

2. Sketch out the seams at which you're going to test the feature. Existing seams should be preferred to new ones. Use the highest seam possible. If new seams are needed, propose them at the highest point you can. The fewer seams across the codebase, the better - the ideal number is one.

Check with the user that these seams match their expectations.

3. If the project's agent file (`CLAUDE.md` or `AGENTS.md`) has a `### Architecture diagrams` section, call the Skill tool with "architecture-plan" and run Design for every decision of the spec the plan does not show yet.

4. When the change targets a feature that has already shipped, write a **delta spec** in the body of the current task, linked to the original spec: it lists only what is added, changed or removed relative to the current behavior, and inherits everything else. Never rewrite the shipped spec; after the change ships, fold the outcome back into the original. "Implemented" is the delta task's closed state, not a status line.

5. Write the spec using the template below. Its Steps section is the plan of the work and is approved together with the spec. When the calling flow asks for a builder check, run the **builder check** below on the draft first. Show the spec to the user. **Stop there.** The spec needs the user's explicit approval, given in a later turn than the one that showed it: silence is not approval, and neither is a reply that arrives in the same turn. Publish only after that approval, in this order:

   1. Write the spec into the body of its own task; with no task yet, create one as the tracker document says.
   2. Give that one task the ready-for-agent role as the `triage-labels` document says, never earlier and never to several tasks at once. No additional triage is needed.
   3. With the `### Architecture diagrams` section, call the Skill tool with "architecture-plan" and run Tie to tickets for the ids on the spec's plan diagram line, with the key of the task.

## Short spec

When the calling flow asks for a short spec, skip steps 3 and 4 and the template and draft only the four points below. The rest of the process stays the same, the approval and the order of publishing included.

- **Cause**: why the change is needed.
- **Behavior**: what changes, and the seam where a test shows it.
- **Files**: which files change.
- **Not changed**: what stays as it is.

## Builder check

Run it only when the calling flow asks for it. Dispatch a fresh subagent with the prompt in [builder-check-prompt.md](builder-check-prompt.md), filled with the domain and the draft spec pasted in. It reads the spec as an implementer who cannot ask questions and returns a ranked list of questions where a wrong guess would matter.

When it reports nothing important left, show the spec. Otherwise put its questions to the user in one message, most important first, each as a proposal to confirm: the question and the answer you propose. Update the draft with their answers, then show the spec.

<spec-template>

## Problem Statement

The problem that the user is facing, from the user's perspective.

## Solution

The solution to the problem, from the user's perspective.

## User Stories

A LONG, numbered list of user stories. Each user story should be in the format of:

1. As an <actor>, I want a <feature>, so that <benefit>

<user-story-example>
1. As a mobile bank customer, I want to see balance on my accounts, so that I can make better informed decisions about my spending
</user-story-example>

This list of user stories should be extremely extensive and cover all aspects of the feature.

## Implementation Decisions

A list of implementation decisions that were made. This can include:

- The modules that will be built/modified
- The interfaces of those modules that will be modified
- Technical clarifications from the developer
- Architectural decisions
- Schema changes
- API contracts
- Specific interactions
- Plan diagram: the element, link and flow ids the spec adds, changes or removes (only with a `### Architecture diagrams` section in the agent file)

Do NOT include specific file paths or code snippets. They may end up being outdated very quickly.

Exception: if a prototype produced a snippet that encodes a decision more precisely than prose can (state machine, reducer, schema, type shape), inline it within the relevant decision and note briefly that it came from a prototype. Trim to the decision-rich parts, not a working demo, just the important bits.

## Change matrix

Only when the calling flow asks for it: a table of the repositories against the changes each one needs.

## Steps

The steps of the work, in order, each a checkbox with the way it is verified:

- [ ] <what the step changes>. Check: <the test, command or observation that proves it>

- Preparatory refactoring goes first: make the change easy, then make the easy change.
- A wide replacement (one mechanical change with call sites across the codebase) goes in this order: add the new form beside the old, move the call sites over in batches, remove the old form once nothing uses it.

## Testing Decisions

A list of testing decisions that were made. Include:

- A description of what makes a good test (only test external behavior, not implementation details)
- Which modules will be tested
- Prior art for the tests (i.e. similar types of tests in the codebase)

## Boundaries

- **Always**: what the implementation does without asking.
- **Ask first**: what needs the user's decision before it is done (schema changes, new dependencies, CI changes, anything that changes existing behavior).
- **Never**: what must not happen.

## Out of Scope

A description of the things that are out of scope for this spec.

## Further Notes

Any further notes about the feature.

</spec-template>
