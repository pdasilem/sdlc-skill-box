---
name: launch-check
description: "Run the pre-launch check on the current change: parallel reviewers (code, security, tests, one per language in the diff), a merged go or no-go decision, and a rollback plan. Use when the user wants to know whether a change is ready to ship to production."
disable-model-invocation: true
---

Decide whether the current change can go to production. Reviewers run in parallel and independently, and you merge their reports into one go or no-go with a rollback plan.

## Phase A: Parallel fan-out

Reuse mode: when a `review-code` full report for the same change exists in this session (the flow passes it, or it is in the conversation) and no commits were added after it, take its code, security and language findings as the reviewer reports and do not spawn code-reviewer, security-auditor or the language reviewers again. Run only test-engineer, then Phase B and Phase C. When commits came after the report, run the full fan-out for the new commits' files only. Run on its own, with no such report, it always runs the full fan-out below.

Spawn the reviewers concurrently. Issue every Agent call in one assistant turn so they run in parallel; sequential calls defeat the purpose. Each gets the diff of the change (staged changes or the commits since the fixed point the user names), the test list (the spec's and any the user approved in chat, together) and, when there are any, the other repositories of the change with their fixed points, and returns only its report. Each brief ends with: "Label every finding Critical, Required, Optional or Nit." Subagents do not spawn other subagents.

Always:

1. **code-reviewer**: five-axis review (correctness, readability, architecture, security, performance), standard review template.
2. **security-auditor**: vulnerability and threat-model pass: OWASP Top 10, secrets handling, authentication and authorization, dependency CVEs, standard audit report.
3. **test-engineer**: the tests against the test list, both ways: listed rules with no test in any repository of the change, tests added by the change that are not on the list, rules the list misses.

Plus one language reviewer for every language present in the diff, chosen by file extension:

| Files | Agent |
| --- | --- |
| `.go` | go-reviewer |
| `.java` | java-reviewer |
| `.kt`, `.kts` | kotlin-reviewer |
| `.py` | python-reviewer (fastapi-reviewer when FastAPI is imported) |
| `.rs` | rust-reviewer |
| `.ts`, `.tsx`, `.js`, `.jsx` | typescript-reviewer (react-reviewer too for React `.tsx` and `.jsx`) |
| `.dart` | flutter-reviewer |

Agents are referenced by name. When the harness has no such agent, give a fresh subagent the persona from the pack file `../../agents/<name>.md`. A reviewer you defined yourself in `.claude/agents/` or `~/.claude/agents/` takes precedence over the pack's. When the harness has no subagents, run the personas one after another in the main session and treat their outputs as if they had returned in parallel.

Skip the fan-out only when all of these hold: the change touches two files or fewer, the diff is under 50 lines, and it does not touch authentication, payments, data access or config and environment. Otherwise run it, even when the diff looks small.

## Phase B: Merge in the main session

You, not a persona, merge the reports:

1. **Code quality**: Critical and Required findings from the reviewers and any failing tests, lint or build output; resolve duplicates between reviewers. A listed rule with no test in any repository of the change and a test added by the change that is not on the list are Required. A rule the list misses is a question for the user; write no test before the answer.
2. **Security**: promote every Critical or Required security-auditor finding to a launch blocker; cross-reference the code-reviewer security axis.
3. **Performance, accessibility, infrastructure, documentation**: the code-reviewer performance axis or the performance findings of the language reviewers, then verify directly each item of the pre-launch checklist below that no reviewer covered.
4. **Architecture diagrams**: when the project's `CLAUDE.md` or `AGENTS.md` has a `### Architecture diagrams` section, call the Skill tool with `architecture-plan` and run Reconcile, report-only, for every service the change touches. Every difference between plan and fact is a finding, and a `#drift` left without a task is a blocker.

## Pre-launch checklist

- [ ] Tests pass (unit, integration, e2e), the build has no warnings, lint and type checks pass
- [ ] No debugging output or unresolved TODOs in production code; error handling covers the expected failures
- [ ] No secrets in code or history; the ecosystem's dependency audit shows nothing critical or high
- [ ] Input validation on user-facing endpoints; authentication and authorization in place; security headers; rate limiting on authentication; CORS to specific origins
- [ ] Every item of the security checklist in `../security-and-hardening/references/shared/security-checklist.md` that applies to the change
- [ ] Core Web Vitals in the Good range; no N+1 queries on critical paths; indexes in place; assets optimized and cached; bundle within budget
- [ ] Keyboard, screen reader, contrast (4.5:1 for text) and focus management verified; no axe-core or Lighthouse accessibility warnings
- [ ] Production environment variables set, migrations applied or ready, DNS and SSL, CDN, logging and error reporting, health check endpoint
- [ ] README, API documentation, ADRs, changelog and user-facing documentation current

## Rollout rules

Ship behind a feature flag with an owner and an expiry date; clean it up within two weeks of full rollout; never nest flags; test both flag states in CI. Roll out in stages: staging with the full suite and a smoke test of critical flows, production with the flag off and a health check, the team, a 5 percent canary for 24 to 48 hours, 25, 50 and 100 percent with the same monitoring and the ability to step back, then one week of monitoring before the flag is removed.

| Metric | Advance | Hold and investigate | Roll back |
| --- | --- | --- | --- |
| Error rate | within 10% of baseline | 10 to 100% above | more than 2x baseline |
| P95 latency | within 20% of baseline | 20 to 50% above | more than 50% above |
| Client JS errors | no new error types | new errors in under 0.1% of sessions | new errors in over 0.1% of sessions |
| Business metrics | neutral or positive | decline under 5% | decline over 5% |

Error budget gate: more than 20% remaining, ship normally; 0 to 20%, slow rollouts and no high-risk changes; exhausted, freeze feature work. A burn rate above baseline during a canary is a hold signal.

Monitor application metrics (error rate by endpoint, p50, p95 and p99 response time, request volume, key business metrics), infrastructure metrics (CPU, memory, connection pool, disk, queue depth) and client metrics (LCP, INP, CLS, JavaScript errors, API error rates). Report errors to a tracking service and never expose internals to users. In the first hour after launch: health endpoint returns 200, no new error types, no latency regression, critical flow tested by hand, logs flowing, rollback mechanism verified.

## Phase C: Decision and rollback

Produce one output. The rollback plan is mandatory before any GO. A Critical finding from any reviewer makes the default verdict NO-GO unless the user explicitly accepts the risk.

```markdown
## Launch decision: GO | NO-GO

### Blockers (must fix before launch)
- [source reviewer: Critical finding with file:line]

### Recommended fixes (should fix before launch)
- [source reviewer: Required finding with file:line]

### Acknowledged risks (launching anyway)
- [risk and mitigation]

### Rollback plan
- Trigger conditions: [error rate above 2x baseline, P95 latency above X ms, reports of a specific issue]
- Procedure: [disable the feature flag, or deploy the previous version, then verify with the health check and error monitoring, then notify the team]
- Database: [the migration has a verified rollback command or runbook link; data inserted by the new feature is preserved or cleaned up]
- Time to rollback: [flag under 1 minute, redeploy under 5 minutes, database under 15 minutes]
- Recovery time objective: [target]

### Reviewer reports (full)
- [code-reviewer, security-auditor, test-engineer, one per language]
```

## Rationalizations

- "It works in staging": production has different data and traffic, so monitor after deploy.
- "No flag needed for this": every change benefits from a kill switch.
- "Monitoring can come later": you cannot debug what you cannot see, so add it before launch.
- "Rolling back is failure": rolling back is responsible; shipping a broken feature is the failure.
- "The error rate looks fine": check the burn rate too, it is a hold signal even when the thresholds are green.

## Red flags

- No rollback plan, no monitoring, or no one watching the first hour
- Big-bang release with no staging, or a flag with no owner or expiry
- Production configuration done by memory, not code
- Error budget exhausted while feature work continues
