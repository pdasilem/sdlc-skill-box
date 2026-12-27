---
name: flow-desk-onboard
description: "Flow for getting into a workspace: multi-service (services, config repos, charts, clients) or a single service."
disable-model-invocation: true
---

# Flow: onboard

Purpose: understand a workspace and make it ready for work: the map, the links, the vocabulary, the quality bar.

Use on the first day in a workspace. One more service in a configured workspace is `flow-code-add-service`; judging quality is `flow-desk-audit`.

## Steps

1. Start agreement: read and follow `../flow/START.md`.
2. `sdlcsb-setup` in the root, unless it has already run. Then the agent file gets the repository map: for each repository its purpose, build and test commands and, for a service, its entry points (HTTP or gRPC, consumers, jobs) and the links to its configs and deploy files (Claude Code: `/init`).
3. **Multi-service:** `research` the links between repositories: who publishes which events, who calls which endpoints, how config and deploy values reach the services. Fresh subagents per service, one synthesis. **Single service:** `research` covers only its critical paths and its configs and deploy files.
4. `grill-with-docs` (main session) over the cross-cutting scenarios: critical paths, tech debt, fragile dependencies. Terms to the glossary and decisions to ADRs through `domain-modeling`.
5. `constraint-driven-development`: the shared quality bar. Gate 1: the user approves the bar.

## Run rules

- How steps run: a step that names a skill whose frontmatter has `disable-model-invocation: true`, or another flow, is run by reading `../<name>/SKILL.md` and following it, not through the Skill tool. Other skills may be invoked normally or read the same way.
- Interviews and approvals run in the main session; research, writing and reviews in fresh subagents. Without subagents, run the same steps in order in the main session.
- Stop at every gate and wait for an explicit answer; silence is not approval.

## With Atlas diagrams

Needs the Atlas tracker and an `### Architecture diagrams` section in the agent file. `service-diagram` draws the fact per service and a system overview for a multi-service workspace; it creates the plan as their copy. `service-diagram-check` on the result.

## Done

The agent file holds the map, the research note exists, glossary and ADRs record what was settled, the quality bar is approved, and with Atlas the fact diagrams pass `likec4_check`.
