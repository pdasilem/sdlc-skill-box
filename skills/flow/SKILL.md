---
name: flow
description: "Router for the sdlcsb flows: reads the request, picks one flow and runs it, or explains which skills to run when no flow fits."
disable-model-invocation: true
---

# Flow router

1. Read the request and pick exactly one flow below. When two fit, ask.
2. Run the flow. Its first step is the start agreement in `START.md` in this directory: nothing is written before the user approves it.
3. When none fits, use the scenarios below, or name the skills to run and in what order, and wait for the user to confirm; then run `GUIDE-SYNC.md` in this directory and the skills.
4. The user reports that a task is merged: no flow, follow `CLOSE.md` in this directory.

The flows and this router are user-only skills: run a flow or any other skill the model cannot invoke by reading `../<name>/SKILL.md` and following it, not through the Skill tool. When the `## Agent skills` block is missing from the agent file, run `sdlcsb-setup` first, after the approval.

## Code work (the result is changed code)

| Flow | Use for |
|---|---|
| `flow-code-new-service` | the skeleton of a new service or system in a new workspace; the whole service starts with `flow-desk-decompose` |
| `flow-code-add-service` | one more service in an already configured workspace |
| `flow-code-feature` | a feature in an existing workspace, or a tracker task by key |
| `flow-code-port` | a task of a staged rewrite in another language, same behaviour; the whole port starts with `flow-desk-decompose` |
| `flow-code-fix` | a bug or a small change |
| `flow-code-legacy` | a workspace without tests where any edit risks a regression |
| `flow-code-refactor` | restructuring a module, outside behaviour unchanged |
| `flow-code-optimize` | a feature that is slow, heavy or overloaded with branches |
| `flow-code-release` | finished work going into a pull request or a release |

## Desk work (the result is knowledge, decisions or documents)

| Flow | Use for |
|---|---|
| `flow-desk-decompose` | large work with several separately checked results, split into the tasks of an epic; a new service from scratch; a port of a service |
| `flow-desk-onboard` | getting into a multi-service or single-service workspace |
| `flow-desk-audit` | assessing codebase quality, web performance and accessibility included |
| `flow-desk-review` | reviewing code that is already written |
| `flow-desk-triage` | a queue of incoming bugs, requests and external PRs |
| `flow-desk-document` | documenting a feature, module or API |

## Scenarios without a flow

Run the skills in this order.

- **Research a choice** (library, stack, broker, pattern, under constraints; no code): `research` with the task and constraints, then `grill-with-docs` over its result for load, failure, operations and two or three options with a recommendation; the decision is recorded as an ADR by `domain-modeling`.
- **A design question that needs running code** (a state model, business logic, the look of a UI): `handoff` from the interview session; a new session reads the file and runs `prototype`; `handoff` back with the findings and the prototype branch; continue with `grill-with-docs`.
- **Steps only a human can take** (cloud console, CI secrets, a third-party dashboard, a one-off migration): `wizard` writes an interactive script; skip it when the agent can do the step itself. **Another person's answer**: `to-questionnaire`; the answers feed `grill-with-docs` or `to-spec`.
