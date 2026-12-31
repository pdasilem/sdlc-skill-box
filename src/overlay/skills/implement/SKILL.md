---
name: implement
description: "Implement one task by its approved spec, step by step."
disable-model-invocation: true
---

Implement one task by the approved spec in its body, in this session: it holds the reasoning behind the spec.

## Subagents

A single step may go to a fresh subagent when it is scoped tightly enough to run with the user away from the keyboard, no steering. Only its code goes there: taking the task, the ticks, the review and everything in Finish stay in this session. Its brief names the path of this file: the subagent follows the Build section for that one step, without the tick and without the full test suite. When it reports, read its diff and run the check of the step yourself before you tick it.

Communication to and from subagents should be sparse. Communicate primarily through **context pointers**: to the spec, tickets, research notes, and previous commits. Don't duplicate information already available via pointers.

In a subagent you cannot reach the user: return every question this skill puts to the user instead of asking it.

## Take the task

The tracker and triage label vocabulary come from the project pointers (`CLAUDE.md` or `AGENTS.md`); never invent or hardcode label names.

`flow-desk-review` passes the list of findings the user approved: that list is the spec, no task is taken, and only point 6 of this section applies.

1. Fetch the task from the issue tracker and state its title before starting. If the reference is ambiguous, ask.
2. Check that the task has the ready-for-agent role and an approved spec of its own: in its body, or the agent brief `triage` wrote on it. When either is missing, do not start and say so. The spec of another task does not count.
3. Read the spec and the linked ADRs as the primary context. Check the blocking links and warn the user if any blocker is still open.
4. Mark the task in progress exactly as the tracker document says; its role stays as it is. The first task of an epic taken into work puts the epic in progress too.
5. If the project's agent file (`CLAUDE.md` or `AGENTS.md`) has a `### Architecture diagrams` section, call the Skill tool with "architecture-plan" and run Start for the task. Then read only the plan elements, links and flows the spec lists (`likec4_read_part` of the service plan for each element and flow, their links come with them; `likec4_read` when there is no such tool) and treat them as the target design. If the code has to differ from them, stop and ask the user.
6. Note the fixed point for the review: the commit before the first one of the task, also when you continue interrupted work.

## Build

Work through the `## Steps` section of the spec in order, starting at the first step without a tick. For each step: make the change, run its check, commit, tick its checkbox in the task. A short spec, an agent brief or a list of findings has no steps: the whole work is one step.

The spec leaves something open and a wrong guess would matter: stop and ask the user.

Touch only what the task needs. Don't clean up adjacent code, refactor files you aren't changing, modernize syntax you are only reading, or add features that aren't in the spec. Whatever you notice outside the task goes into a "noticed but not touching" list in your report; don't fix it.

Call the Skill tool with "tdd" before the first test: tests come only from the approved test list, each written before the code of its rule. If the Skill tool refuses a skill, read `../<name>/SKILL.md` and follow it.

Building means compiling. Make a package, a bundle, an installer or any other release artifact only when the user asks for it or after every step of the flow is done; earlier only when the check of a step cannot run without it.

Work in small increments within a step: implement the smallest complete piece, run the targeted tests and the typecheck, commit it to the current branch, then take the next piece. Each commit leaves the project building with the existing tests green; one logical change per commit. Run single test files regularly and the full test suite once at the end.

Git follows the `### Git workflow` block in the agent file over this skill's defaults; with no such block and no git answer from the calling flow, ask the user once, before the first git action of the run, whether to commit, push, open a PR or MR, and tag (when tagging, also the tag format).

## Finish

1. Remove the imports, variables and functions your change made unused; leave dead code that was there before unless the user asks. Commit your work to the current branch.
2. Simplify, in every task whatever its size: call the Skill tool with "simplify", the target being all commits made since the fixed point. It applies its fixes itself. When the harness has no such skill, read `../simplify-code/SKILL.md` and follow it over the same commits. When its commit is already among them, do not run it again. Run the tests, commit the result on its own, and keep the list of what was simplified and what was skipped for the report of the review.
3. Call the Skill tool with "review-code" over all commits made since the fixed point. It is the one review of the task: no step gets its own. Start it without waiting for the user. It ends with its report, and the task goes on only after the user decided on the open findings.
4. Before reporting done, run the verification commands (tests, typecheck, compile) in this same turn and read their exit codes. A subagent saying it succeeded is not proof: check its diff and rerun the tests.
5. Report what was done and the "noticed but not touching" list. Do not close the task: it is closed after the merge, by `../flow/CLOSE.md`.
