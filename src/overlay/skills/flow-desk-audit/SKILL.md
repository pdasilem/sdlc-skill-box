---
name: flow-desk-audit
description: "Flow for assessing the quality of a codebase: architecture, security, performance, quality bar, and for web UIs performance and accessibility."
disable-model-invocation: true
---

# Flow: audit

Purpose: assess a workspace and produce a findings report, with an optional path into fixing the debt.

Use before development, at a handover or for tech-debt planning. Reviewing a change is `flow-desk-review`; fixing one known problem is `flow-code-fix`.

## Steps

1. Repository map in the agent file if missing (Claude Code: `/init`).
2. Run in parallel in fresh subagents, each reporting findings only:
   - `improve-codebase-architecture`: shallow and leaky modules, deepening candidates.
   - `security-and-hardening`: audit of the code and its dependencies.
   - `performance-optimization`: bottlenecks and anti-patterns.
   - Web UI only: `accessibility-engineering` (WCAG 2.2 AA), `frontend-ui-engineering`, and measured web performance through `browser-testing-with-devtools`.
3. `constraint-driven-development`: measure coverage, dependency vulnerabilities and other metrics and hold them as the bar.
4. One report, findings by severity. Gate 1: the user chooses which findings to fix; nothing is changed before the answer.
5. Chosen debt: `grill-with-docs`, `to-spec`, `to-tickets` (Gate 2: spec and ticket list approval), then `flow-code-feature` from its step 7 (`implement`); small findings go to `flow-code-fix`.

## Run rules

- How steps run: a step that names a skill whose frontmatter has `disable-model-invocation: true`, or another flow, is run by reading `../<name>/SKILL.md` and following it, not through the Skill tool. Other skills may be invoked normally or read the same way.
- Interviews and approvals run in the main session; research, writing and reviews in fresh subagents. Without subagents, run the same steps in order in the main session.
- Stop at every gate and wait for an explicit answer; silence is not approval.

## With Atlas diagrams

Needs the Atlas tracker and an `### Architecture diagrams` section in the agent file. `service-diagram-check` on the fact diagrams; `architecture-plan` Reconcile in report-only mode. Findings join the report.

## Done

The report is delivered, the user has chosen what to fix, and the bar is recorded.
