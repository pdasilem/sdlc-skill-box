---
name: flow-code-legacy
description: "Flow for a legacy workspace without tests: setup, quality bar, invariants, characterisation tests, then the feature or fix flow."
disable-model-invocation: true
---

# Flow: legacy workspace

Purpose: make a workspace without tests safe to change before any edit.

Use when tests are missing and an edit risks a regression. With tests in place go straight to `flow-code-feature` or `flow-code-fix`.

## Steps

1. `sdlcsb-setup`, and the repository map in the agent file (Claude Code: `/init`).
2. `constraint-driven-development`: which checks (types, lint, secrets, tests, coverage) block work and at what thresholds; measure today's values and hold them. Gate 1: the user approves the quality bar.
3. Critical invariants (data formats, API backward compatibility): `grill-with-docs`, recorded as ADRs through `domain-modeling`.
4. Characterisation tests that pin the current behaviour of the area to be changed, before any edit: confirm the seams with the user in the main session, then `tdd` (section Legacy code: characterise first) in fresh subagents per area, given the confirmed seams.
5. Gate 2: the user chooses what follows. A feature continues in `flow-code-feature`, a bug in `flow-code-fix`.

## Run rules

- How steps run: a step that names a skill whose frontmatter has `disable-model-invocation: true`, or another flow, is run by reading `../<name>/SKILL.md` and following it, not through the Skill tool. Other skills may be invoked normally or read the same way.
- Interviews and approvals run in the main session; research, writing and reviews in fresh subagents. Without subagents, run the same steps in order in the main session.
- Stop at every gate and wait for an explicit answer; silence is not approval.

## With Atlas diagrams

Needs the Atlas tracker and an `### Architecture diagrams` section in the agent file. Without fact diagrams, `service-diagram` draws them from the code (it creates the plan as their copy) so the next flow starts with a fact.

## Done

The quality bar is written down, the invariants are ADRs, the area to change is covered by green characterisation tests, and the next flow is named.
