# Changelog

## 0.1.0 - 2026-12-20

Initial release.

- 58 skills: setup (`sdlcsb-setup`), the router (`flow`), 14 flows (9 code, 5 desk) and 42 job skills for interview, spec and tickets, implementation, review and release, on-ramps, tools and engineering disciplines.
- Skills assembled from both the Pocock and Osmani packs: `tdd`, `review-code`, `implement`, `to-spec`, `to-tickets`, `diagnosing-bugs`. `implement-spec` adapted from Pocock; `launch-check` and `simplify-code` from Osmani. `sdlcsb-setup`, the router and the flows are the pack's own.
- 14 agents: `code-reviewer`, `security-auditor`, `test-engineer`, `accessibility-auditor`, `web-performance-auditor` and 9 language reviewers (Go, Java, Kotlin, Python, FastAPI, Rust, TypeScript, React, Flutter), picked by file extension and scoped to the diff of the brief.
- `sdlcsb-setup` asks the diagram question only when the Atlas diagram skills (`architecture-plan`, `service-diagram`, `service-diagram-update`, `service-diagram-check`) are installed.
- Trackers: GitHub, GitLab and Atlas. Atlas support covers task notes, `step` and `state_role`, blockers, and LikeC4 plan and fact diagrams used in planning, implementation and review.
- Review depth: `review-code` light per ticket and full at the end of a flow; Critical and Required findings go through at most two fix rounds, then to the user.
- `review-code` report-only mode: the findings without the fix loop; `flow-desk-review` runs the full review report-only before its gate.
- Subagents never ask the user: `implement`, `tdd` and `review-code` return their questions to the orchestrator; `flow-code-legacy` and `flow-code-refactor` confirm the `tdd` seams in the main session before dispatching.
- `implement-spec`: each implementer subagent runs `review-code` light over its own commits.
- Reviewer agents label findings Critical, Required, Optional or Nit, as `review-code` does, and keep reviewing after a Critical finding, red CI or a merge conflict; language reviewers run format and lint on the changed files only.
- `database-reviewer` replaced by the SQL and migrations section of `review-code`, handed to the reviewer of the owning language.
- `java-reviewer` flags Spring self-invocation that bypasses the proxy.
- `sdlcsb-setup` asks about the git workflow: commit format, commit and push permissions, PRs or MRs, branching, tag format. Without that block, skills ask once per run before the first git action, and flows ask in the main session before dispatching the work; the question includes the tag format when tagging.
- `flow-code-new-service`, `flow-code-feature` and `flow-code-port` end with `simplify-code` and hand the full review, launch check and pull request to `flow-code-release`, which also tags the release when the git workflow block or the user says to.
- `to-spec`: optional change matrix and builder check. `to-tickets`: an Interfaces block for tickets that share names and types.
- `launch-check`: reuse mode over a full review report of the same change, and a walk through the `security-and-hardening` security checklist.
- `tdd`: good-test rules and Rust, Java, Go and Kotlin references loaded only for that language. `diagnosing-bugs`: diff against working code, and a stop after three failed fixes.
- `security-and-hardening`: JWT validation, CSP nonces, Subresource Integrity, outbound timeouts, containers. `api-and-interface-design`: cursor pagination, 201 with Location, 429 with Retry-After, a retry policy.
- Guide in English and Russian in `docs/`, refreshed into the vault note `Instructions/sdlcsb-guide` for Atlas projects.
- Installable as a Claude Code plugin, a Codex plugin, a Gemini extension, or through `npx skills` and `bunx skills`.
