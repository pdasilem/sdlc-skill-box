<h1 align="center">sdlc-skill-box</h1>

<p align="center">
  The Matt Pocock and Addy Osmani skills in one pack, with end-to-end flows for a developer's typical work.<br>
  For Claude Code, Codex, Gemini CLI and any agent that supports Agent Skills.
</p>

<p align="center">
  <a href="#quick-start">Install</a> · <a href="docs/guide.md">Guide</a> · <a href="https://github.com/pdasilem/sdlc-skill-box/releases">All releases</a> · <a href="README.ru.md">Русский</a>
</p>

<p align="center">
  <a href="https://github.com/pdasilem/sdlc-skill-box/releases/latest"><img src="https://img.shields.io/github/v/release/pdasilem/sdlc-skill-box?style=flat-square&label=Release&color=1471eb" alt="Latest release"></a>
  <a href="LICENSE"><img src="https://img.shields.io/github/license/pdasilem/sdlc-skill-box?style=flat-square&label=License&color=1471eb" alt="License"></a>
</p>

---

## What it is

- An attempt to take the best of two good skill packs and merge them into one.
- End-to-end flows for the different ways a developer works. The free mode stays: any skill can be run by hand, step by step.
- 15 flows take a task through with one command: an agreement on the flow, interview, spec, implementation, review, release. Interviews, approvals, code and documents stay in the main session; subagents review, research and check.
- Review per language: 9 language reviewers and 5 personas (code, security, tests, accessibility, web performance).
- Works in Claude Code, Codex, Gemini CLI and any agent that supports Agent Skills. With [Atlas](https://github.com/pdasilem/elyvo-atlas/releases), tasks, documents and C4 diagrams live in a notes vault.

## Quick start

1. Install the pack for your agent (table below).
2. In the project root run `/sdlcsb-setup`: tracker (GitHub, GitLab or [Atlas](https://github.com/pdasilem/elyvo-atlas/releases)), labels, documents, diagrams, comment policy, git workflow.
3. Describe the task: `/flow <what needs doing>`. The router picks a flow, agrees it with you and walks you through it.

| Agent | Install | Update |
|---|---|---|
| Claude Code | `/plugin marketplace add pdasilem/sdlc-skill-box`, then `/plugin install sdlcsb@sdlc-skill-box`; from a terminal the same through `claude plugin` | `/plugin`, Marketplaces tab, `sdlc-skill-box`, turn on auto-update |
| Codex | `codex plugin marketplace add pdasilem/sdlc-skill-box`, then `codex plugin add sdlcsb@sdlc-skill-box` | install again |
| Gemini CLI | `gemini extensions install https://github.com/pdasilem/sdlc-skill-box --auto-update` | automatic |
| Other agents | `npx skills add pdasilem/sdlc-skill-box -g` or `bunx skills add pdasilem/sdlc-skill-box -g` | run the command again |

## How it works

```mermaid
flowchart LR
  S["/sdlcsb-setup"] --> F["/flow task"]
  F --> G0{{"you approve the flow and its steps"}} --> I["interview and spec with its steps"] --> G1{{"you approve the spec"}}
  G1 --> M["implementation in the main session"]
  M --> Y["simplify-code"] --> R["one review: a reviewer per axis"] --> G4{{"you decide on the open findings"}} --> L["launch-check"] --> G3{{"you decide: go or no-go"}} --> P["pull request"] --> C["the task is closed after the merge"]
```

One request is one task with one spec. Work with several separately checked results is split into the tasks of an epic by `flow-desk-decompose`, and you approve the list. After the last step every task is simplified and gets one review: a fresh reviewer for each axis and each language, three for a small change. You get every finding and decide on the open ones. Before a release comes a pre-launch check. Commits, pushes, PRs and tags happen only as the Git workflow block written at setup allows. Any skill can also be run by hand, without a flow.

## Flows

| Flow | Type | When |
|---|---|---|
| [`flow-code-new-service`](skills/flow-code-new-service/SKILL.md) | code | the skeleton of a new service or system in a new workspace |
| [`flow-code-add-service`](skills/flow-code-add-service/SKILL.md) | code | one more service in an already configured workspace |
| [`flow-code-feature`](skills/flow-code-feature/SKILL.md) | code | a feature in an existing workspace, or a tracker task by key |
| [`flow-code-port`](skills/flow-code-port/SKILL.md) | code | a task of a staged rewrite in another language, same behaviour |
| [`flow-code-fix`](skills/flow-code-fix/SKILL.md) | code | a bug or a small change |
| [`flow-code-legacy`](skills/flow-code-legacy/SKILL.md) | code | a workspace without tests where any edit risks a regression |
| [`flow-code-refactor`](skills/flow-code-refactor/SKILL.md) | code | restructuring a module, outside behaviour unchanged |
| [`flow-code-optimize`](skills/flow-code-optimize/SKILL.md) | code | a feature that is slow, heavy or overloaded with branches |
| [`flow-code-release`](skills/flow-code-release/SKILL.md) | code | finished work going into a pull request or a release |
| [`flow-desk-decompose`](skills/flow-desk-decompose/SKILL.md) | desk | large work split into the tasks of an epic; a new service from scratch; a port of a service |
| [`flow-desk-onboard`](skills/flow-desk-onboard/SKILL.md) | desk | getting into a multi-service or single-service workspace |
| [`flow-desk-audit`](skills/flow-desk-audit/SKILL.md) | desk | assessing codebase quality, web performance and accessibility included |
| [`flow-desk-review`](skills/flow-desk-review/SKILL.md) | desk | reviewing code that is already written |
| [`flow-desk-triage`](skills/flow-desk-triage/SKILL.md) | desk | a queue of incoming bugs, requests and external PRs |
| [`flow-desk-document`](skills/flow-desk-document/SKILL.md) | desk | documenting a feature, module or API |

Code flows change code; desk flows produce knowledge, decisions or documents.

## Skills

56 skills: 41 grouped by job below, plus 15 flows.

<details>
<summary><b>Setup and routing</b> (2)</summary>

| Skill | What it does |
|---|---|
| [`sdlcsb-setup`](skills/sdlcsb-setup/SKILL.md) | Configures a workspace once: tracker, labels, domain docs, diagrams, comment policy, git workflow |
| [`flow`](skills/flow/SKILL.md) | Router: picks one of the 15 flows from the request and runs it |

</details>

<details>
<summary><b>Interview</b> (6)</summary>

| Skill | What it does |
|---|---|
| [`grilling`](skills/grilling/SKILL.md) | Interview engine: rounds of numbered questions with recommended answers |
| [`grill-me`](skills/grill-me/SKILL.md) | The interview without records |
| [`grill-with-docs`](skills/grill-with-docs/SKILL.md) | Interview that records terms in GLOSSARY and decisions as ADRs |
| [`idea-refine`](skills/idea-refine/SKILL.md) | Turns a raw idea into a sharp concept |
| [`doubt-driven-development`](skills/doubt-driven-development/SKILL.md) | Adversarial fresh-context review of every non-trivial decision |
| [`wait-what`](skills/wait-what/SKILL.md) | Re-pitches the last message in simple language |

</details>

<details>
<summary><b>Spec</b> (1)</summary>

| Skill | What it does |
|---|---|
| [`to-spec`](skills/to-spec/SKILL.md) | Turns the conversation into a spec with the steps of the work; approval only in a later turn |

</details>

<details>
<summary><b>Implementation</b> (3)</summary>

| Skill | What it does |
|---|---|
| [`implement`](skills/implement/SKILL.md) | Implements one task by its approved spec, step by step and test-first, and ends with its review |
| [`tdd`](skills/tdd/SKILL.md) | Red-green loop from the approved test list, with anti-patterns, floor-guard, good-test rules and Rust, Java, Go and Kotlin references |
| [`simplify-code`](skills/simplify-code/SKILL.md) | Simplifies recently changed code, behaviour unchanged |

</details>

<details>
<summary><b>Review and release</b> (4)</summary>

| Skill | What it does |
|---|---|
| [`review-code`](skills/review-code/SKILL.md) | One review per task, a fresh reviewer per axis and language, a smaller set for a small change, a report-only mode without fixes |
| [`launch-check`](skills/launch-check/SKILL.md) | Parallel reviewers or the review record of the task, the security checklist, go or no-go and a rollback plan |
| [`pr`](skills/pr/SKILL.md) | Writes the title and body of a pull request: what the change brings and why |
| [`retro`](skills/retro/SKILL.md) | Retrospective of a session for the agent environment |

</details>

<details>
<summary><b>On-ramps</b> (4)</summary>

| Skill | What it does |
|---|---|
| [`triage`](skills/triage/SKILL.md) | Moves incoming issues and PRs through triage roles |
| [`diagnosing-bugs`](skills/diagnosing-bugs/SKILL.md) | Diagnosis loop for hard bugs and regressions; stops after three failed fixes |
| [`research`](skills/research/SKILL.md) | Background research against primary sources, written as a cited note |
| [`improve-codebase-architecture`](skills/improve-codebase-architecture/SKILL.md) | Finds deepening opportunities and grills through the chosen one |

</details>

<details>
<summary><b>Tools</b> (8)</summary>

| Skill | What it does |
|---|---|
| [`prototype`](skills/prototype/SKILL.md) | Throwaway prototype that answers a design question |
| [`handoff`](skills/handoff/SKILL.md) | Handoff document for another session |
| [`domain-modeling`](skills/domain-modeling/SKILL.md) | Writes terms into GLOSSARY and decisions as ADRs |
| [`codebase-design`](skills/codebase-design/SKILL.md) | Shared vocabulary for deep modules |
| [`to-questionnaire`](skills/to-questionnaire/SKILL.md) | Turns a decision you cannot make alone into a questionnaire |
| [`wizard`](skills/wizard/SKILL.md) | Interactive bash wizard for steps only a human can do |
| [`teach`](skills/teach/SKILL.md) | Teaches you a skill or concept in this workspace |
| [`writing-for-agents`](skills/writing-for-agents/SKILL.md) | Style guide for documents agents read |

</details>

<details>
<summary><b>Quality and engineering disciplines</b> (13)</summary>

| Skill | What it does |
|---|---|
| [`constraint-driven-development`](skills/constraint-driven-development/SKILL.md) | Writes the quality bar as a contract and guards it |
| [`security-and-hardening`](skills/security-and-hardening/SKILL.md) | Hardens code against vulnerabilities |
| [`performance-optimization`](skills/performance-optimization/SKILL.md) | Measure first, then optimize frontend, backend and queries |
| [`accessibility-engineering`](skills/accessibility-engineering/SKILL.md) | WCAG 2.2 AA audit and remediation |
| [`frontend-ui-engineering`](skills/frontend-ui-engineering/SKILL.md) | Production-quality, accessible, responsive UIs |
| [`browser-testing-with-devtools`](skills/browser-testing-with-devtools/SKILL.md) | Tests in a real browser through Chrome DevTools MCP |
| [`ci-cd-and-automation`](skills/ci-cd-and-automation/SKILL.md) | Pipelines, quality gates, deployment strategies |
| [`deprecation-and-migration`](skills/deprecation-and-migration/SKILL.md) | Deprecation and migration, expand and contract |
| [`observability-and-instrumentation`](skills/observability-and-instrumentation/SKILL.md) | Logging, metrics, tracing and alerting |
| [`api-and-interface-design`](skills/api-and-interface-design/SKILL.md) | Public APIs and contracts between services |
| [`source-driven-development`](skills/source-driven-development/SKILL.md) | Grounds decisions in official documentation |
| [`context-engineering`](skills/context-engineering/SKILL.md) | Decides what to load into an agent's context |
| [`git-workflow-and-versioning`](skills/git-workflow-and-versioning/SKILL.md) | Branching, atomic commits, pull requests |

</details>

## Agents

5 personas: `code-reviewer`, `security-auditor`, `test-engineer`, `accessibility-auditor`, `web-performance-auditor`. 9 language reviewers: Go, Java, Kotlin, Python, FastAPI, Rust, TypeScript, React, Flutter. SQL and migrations are checked by the reviewer of the language that owns them, with the SQL and migrations section of `review-code`. Agent files are in [agents/](agents).

## Atlas and C4 (optional)

With [Atlas](https://github.com/pdasilem/elyvo-atlas/releases), tasks, the glossary, ADRs and specs are notes in a vault, and LikeC4 diagrams are kept in two layers: `fact/` is the code as it is, `plan/` the target state. Flows draw the fact when you onboard a project, design changes in the plan, tie them to tasks and reconcile plan with fact in review and release. [Atlas](https://github.com/pdasilem/elyvo-atlas/releases) installs the diagram skills from its LikeC4 settings.

## Versions

What changed is in [CHANGELOG.md](CHANGELOG.md); builds are on the [releases](https://github.com/pdasilem/sdlc-skill-box/releases) page.

## Guide

[docs/guide.md](docs/guide.md): every skill, every flow with its diagram and gates, working with [Atlas](https://github.com/pdasilem/elyvo-atlas/releases) and C4. In Russian: [docs/guide.ru.md](docs/guide.ru.md).

## Credits and license

MIT, see [LICENSE](LICENSE). The pack includes material from [mattpocock/skills](https://github.com/mattpocock/skills) (Matt Pocock), [addyosmani/agent-skills](https://github.com/addyosmani/agent-skills) (Addy Osmani) and the language reviewers of affaan-m/ECC. All three are MIT; their license texts are in [NOTICE](NOTICE).
