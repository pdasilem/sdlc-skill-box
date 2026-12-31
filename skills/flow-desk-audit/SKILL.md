---
name: flow-desk-audit
description: "Flow for assessing the quality of a codebase: architecture, security, performance, quality bar, and for web UIs performance and accessibility."
disable-model-invocation: true
---

# Flow: audit

Purpose: assess a workspace and produce a findings report, with an optional path into fixing the debt.

Use before development, at a handover or for tech-debt planning. Reviewing a change is `flow-desk-review`; fixing one known problem is `flow-code-fix`.

## Steps

1. Start agreement: read and follow `../flow/START.md`.
2. Repository map in the agent file if missing (Claude Code: `/init`).
3. Run in parallel in fresh subagents, each reporting findings only:
   - `improve-codebase-architecture`: shallow and leaky modules, deepening candidates.
   - `security-and-hardening`: audit of the code and its dependencies.
   - `performance-optimization`: bottlenecks and anti-patterns.
   - Web UI only: `accessibility-engineering` (WCAG 2.2 AA), `frontend-ui-engineering`, and measured web performance through `browser-testing-with-devtools`.
4. `constraint-driven-development`, measuring only: dependency vulnerabilities and other metrics. Nothing is written as the bar yet.
5. One report, findings by severity, with the measured values proposed as the bar. Gate 1: the user chooses which findings to fix and approves the bar; nothing is changed before the answer. Then record the approved bar.
6. Chosen debt: agree anew by `../flow/START.md` on the flow for it. One result goes to its code flow, several to `flow-desk-decompose`.

## With Atlas diagrams

Needs the Atlas tracker and an `### Architecture diagrams` section in the agent file. `service-diagram-check` on the fact diagrams; `architecture-plan` Reconcile in report-only mode. Findings join the report.

## Done

The report is delivered, the user has chosen what to fix, and the bar is recorded.
