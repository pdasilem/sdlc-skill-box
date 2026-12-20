---
name: implement
description: "Implement a piece of work based on a spec or set of tickets."
disable-model-invocation: true
---

Implement the work described by the user in the spec or tickets.

If the user passes a ticket reference, fetch it (and its spec, if any) from the issue tracker and state its title before starting. If the reference is ambiguous, ask.

In a subagent you cannot reach the user: use the answers the orchestrator passed in, and return every other question this skill puts to the user to the orchestrator instead of asking it.

## Take the ticket

The tracker and triage label vocabulary come from the project pointers (`CLAUDE.md` or `AGENTS.md`); never invent or hardcode label names.

1. Read the ticket body, acceptance criteria, invariants and linked ADRs as the primary context.
2. Check the blocking links. Warn the user if any blocker is still open.
3. Mark the ticket active exactly as the tracker document says (assign it or set it in progress, and take it out of the ready pool so other agents don't pick it up).
4. If the project's agent file (`CLAUDE.md` or `AGENTS.md`) has a `### Architecture diagrams` section, call the Skill tool with "architecture-plan" and run Start for the ticket. Then read only the plan elements, links and flows listed on the ticket's `Plan:` line (`likec4_read` of the service plan) and treat them as the target design. If the code has to differ from them, stop and ask the user.
5. Note the commit you start from: it is the fixed point for the review.

## Build

Touch only what the ticket needs. Don't clean up adjacent code, refactor files you aren't changing, modernize syntax you are only reading, or add features that aren't in the ticket. Whatever you notice outside the ticket goes into a "noticed but not touching" list in your report; don't fix it.

Call the Skill tool with "tdd" where possible, at pre-agreed seams. If the Skill tool refuses a skill, read `../<name>/SKILL.md` and follow it.

Work in small increments: implement the smallest complete piece, run the targeted tests and the typecheck, commit it to the current branch, then take the next piece. Each commit leaves the project building with the existing tests green; one logical change per commit. Run single test files regularly and the full test suite once at the end.

Git follows the `### Git workflow` block in the agent file over this skill's defaults; with no such block and no git answer from the calling flow, ask the user once, before the first git action of the run, whether to commit, push, open a PR or MR, and tag (when tagging, also the tag format).

## Finish

1. Remove the imports, variables and functions your change made unused; leave dead code that was there before unless the user asks. Commit your work to the current branch.
2. Call the Skill tool with "review-code" in light mode over all commits made since the fixed point; its Critical and Required findings go through review-code's fix loop.
3. Before reporting done, run the verification commands (tests, typecheck, build) in this same turn and read their exit codes. A subagent saying it succeeded is not proof: check its diff and rerun the tests.
4. Close the ticket the way the tracker closes work. Never close the parent spec. With the `### Architecture diagrams` section, run the "architecture-plan" skill's Close for the ticket.
5. Find the tickets blocked by this one. For each whose blockers are now all closed, give it the ready-for-agent role as the `triage-labels` document says.
6. Report what was done, the "noticed but not touching" list, and name the next unblocked ticket.
