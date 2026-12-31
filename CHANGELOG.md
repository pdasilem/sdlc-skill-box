# Changelog

## 0.3.1 - 2026-12-31

- `simplify-code` is a step again, in every task after the last step of the code and before the review, and it applies its changes itself. The simplicity axis of `review-code` is gone.
- `simplify-code` runs in one fresh subagent that gets pointers only. Full form: four searchers look for repeats of what the project already has, needless complexity, wasted work and a fix in the wrong place. Short form, in `flow-code-fix`: one pass over the list of opportunities, no searchers. Findings are applied one at a time with the tests of the touched place; the full suite runs once at the end.
- `review-code` still fixes Critical and Required findings by itself, then shows every finding of every reviewer and every question, and stops until the user decides on what is open. After fixes it runs only the tests of the touched places; the full suite runs once before the task is reported done.
- The start agreement names every point where the flow stops and waits for the user, the decision on the review findings included.
- Building means compiling: a package, a bundle or an installer is made only when the user asks for it or after every step of the flow, and earlier only when the check of a step needs it.

## 0.3.0 - 2026-12-31

The main session writes the code, and every task gets one review.

- `implement` runs in the main session. A single step may go to a fresh subagent when it is tightly scoped, its code only; the brief is made of pointers, not of a retelling. Before, one subagent got the whole task.
- One review per task, at the end of `implement`, simplification included. The light and full modes are gone: each axis (standards, spec, security, architecture, simplicity) and each language has its own reviewer; a small change, fewer than 50 lines written by hand and nothing sensitive, gets standards, spec, security and simplicity.
- Critical and Required findings are fixed on top, then the tests and the build run; the fixes get no second review.
- `review-code` writes a review record into the comments of the task. `flow-code-release` and `launch-check` read it and review only the commits it does not cover; with a record `launch-check` starts no reviewer.
- The separate `simplify-code` step is removed from the flows; the skill stays for a call of its own.
- The start agreement is about the process only: the agent reads the request, the task, the agent file and the tracker document, does not open the code and asks nothing about the task. It never proposes to skip the interview or the review.
- The run rules of the flows are in `flow/START.md` once instead of a copy in every flow.
- `to-spec` runs the builder check on every full spec.
- `flow-code-refactor` approves the list of rules first and writes their tests as the first step of the implementation. `flow-code-legacy` reviews its tests.
- `flow-code-fix`, `flow-code-optimize`, `flow-code-refactor`, `flow-code-legacy`, `flow-code-add-service` and `flow-desk-document` open the pull request.
- `pr` describes only what the change brings and why, after the Change Descriptions of Osmani. The visuals, the Evidence and the Merge Danger sections are gone.
- `flow-desk-audit` records the quality bar only after the user approved it. `flow-desk-document` writes the document in the main session.
- The guide starts with a note that sends an agent to the skills, and `GUIDE-SYNC.md` copies it with a shell command instead of through the context.

## 0.2.1 - 2026-12-29

- `implement` reads the plan elements and flows of the spec one by one with `likec4_read_part`, and with `likec4_read` only when Atlas has no such tool.

## 0.2.0 - 2026-12-27

One request is one task with one spec, and every flow starts with an agreement.

- Removed: `to-tickets`, `implement-spec`, `wayfinder`. The plan of the work is the Steps section of the spec and is approved together with it; `flow-desk-decompose` splits large work into tasks.
- Every flow starts with `flow/START.md`, called by the router or directly: the agent shows the type and size of the task, the flow, its steps and the steps it proposes to skip, and writes nothing before the approval. `GUIDE-SYNC.md` runs after it.
- New flow `flow-desk-decompose`: an interview in breadth, a task list the user approves, then an epic and its tasks on the board. A new service from scratch and a port of a service start with it.
- Epic and task are the only task types. An epic groups tasks and holds no spec and no plan.
- A new task gets `needs-info`; `ready-for-agent` is given to one task at a time, after the user approved its own spec. Closing a blocker no longer changes the role of the tasks it blocked.
- A task is closed after its change is merged, by `flow/CLOSE.md`; its epic is closed with the last task.
- `to-spec`: the Steps section, and a short spec for `flow-code-fix` and a local change in `flow-code-optimize`. The spec is written into the body of its own task.
- `implement`: one task in one fresh subagent, step by step, each step checked, committed and ticked; it does not start without an approved spec and the `ready-for-agent` role, and does not close the task.
- `flow-code-fix`: the code stays unchanged until the short spec is approved; Gate 1 is there every time.
- `flow-desk-audit`: the flow for the chosen debt is agreed anew.
- Tracker documents: epics with their tasks in Atlas, GitHub and GitLab; stories, subtasks and the wayfinding section are gone, `subtask_of` is deprecated. Label documents: a table of roles by moment.
- Tests check rules. `tdd` defines what a rule is, what gets no test and the form of the test list; tests are written only from a list the user approved, in the `## Tests` table of the spec or in chat. Access rules, tables of roles and permissions included, always get a test; so does a choice by conditions of what is kept. A row approved in chat is added to the list of the spec.
- `to-spec`: the Tests section replaces Testing Decisions and the separate agreement of seams; a short spec has a Tests point.
- `review-code`, `launch-check` and the reviewers check the tests against the list both ways; the fix loop writes the missing test of a listed rule, and adds or deletes no other without the user's answer; an added test that is not on the list is shown to the user and removed only on their word.
- The floor guard reports neither the deletion of a test file that the change adds to `.constraintsignore` nor an assertion removed from it.
- Characterisation tests in `flow-code-legacy` and `flow-code-refactor` are written from an approved list of current rules; `flow-code-port` compares with the old service once, outside the test suite.
- Removed: a test for every scenario row, the test pyramid shares, default coverage and mutation thresholds, required widget and golden tests, contract tests against the real service, tests and time budgets as a guard against a performance regression.
- Old tests are deleted only on the user's word.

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
