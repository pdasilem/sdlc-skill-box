---
name: implement-spec
description: "Implement the result of /to-spec and /to-tickets in code."
disable-model-invocation: true
---

You have been provided a spec. This spec should have tickets associated with it, describing how to implement the spec.

The issue tracker should have been provided to you. If not, tell the user to run `/sdlcsb-setup`.

The goal is the entire spec implemented on a single **integration branch**, with every ticket resolved the way the issue tracker closes work.

The tickets are not a list of steps. They are a **task graph** with blocking relationships between them. This means there is always a **frontier** of tickets which are ready to be grabbed.

Delegate all hands-on work, including debugging, to subagents, each started with a fresh context window. If the Skill tool refuses a skill, read `../<name>/SKILL.md` and follow it.

Communication to and from subagents should be sparse. Communicate primarily through **context pointers**: to the spec, tickets, research notes, and previous commits. Don't duplicate information already available via pointers.

**Implementer subagents** should be run in the background where possible for maximum concurrency.

Git follows the `### Git workflow` block in the agent file over this skill's defaults; with no such block and no git answer from the calling flow, ask the user once, before the first git action of the run, whether to commit, push, open a PR or MR, and tag (when tagging, also the tag format).

## Ticket lifecycle

The orchestrator owns the lifecycle; the tracker and triage label vocabulary come from the project pointers (`CLAUDE.md` or `AGENTS.md`), and label names are never invented or hardcoded.

- **Take**: read the ticket body, acceptance criteria, invariants and linked ADRs; check the blocking links and warn the user if any blocker is still open; mark the ticket active exactly as the tracker document says, so other agents don't pick it up.
- **Close**: close the ticket the way the tracker closes work; never close the parent spec. Then find the tickets blocked by it, give the ready-for-agent role (per `triage-labels`) to each whose blockers are now all closed, and name the next unblocked ticket.

## Steps

1. Read the spec and tickets to understand the task graph.

2. (optional) Use an **exploration subagent** to conduct any exploration required by the tickets - relevant codebase files or external documentation. Ensure the exploration subagent can save files - it should save its markdown notes in a directory outside the repo, accessible by all future subagents. This lets **implementer subagents** focus on implementation rather than exploration.

3. Create the integration branch. If the issue tracker closes work through PRs, or the user asks for one, open a draft PR after the first merge in step 5 (a branch with no commits ahead of main can't open one), marked as closing the spec and tickets.

4. Take each frontier ticket (Ticket lifecycle), then use a fresh **implementer subagent** for it, each in its own worktree on its own branch. If the project's agent file (`CLAUDE.md` or `AGENTS.md`) has a `### Architecture diagrams` section, run the "architecture-plan" skill's Start for a ticket before spawning its subagent; only the orchestrator writes the plan, so parallel subagents never edit the same diagram. Each implementer subagent:
   - confirms its worktree is based on the integration branch before starting, and resets onto it if not;
   - reads only the plan elements, links and flows on the ticket's `Plan:` line and treats them as the target design, stopping to report back when the code has to differ;
   - calls the Skill tool with `tdd` to build the ticket;
   - removes the imports, variables and functions its change made unused; dead code that was there before stays unless the user asks;
   - calls the Skill tool with `review-code` in light mode over its own commits, from the commit it started on; their Critical and Required findings go through review-code's fix loop;
   - merges the integration branch tip into its own branch before reporting done

5. Once an **implementer subagent** completes, merge its work to the integration branch with a **merger subagent**.

6. If this changes the **frontier** of available tickets, take the newly ready tickets and kick off more **implementer subagents** to work on them. This allows for maximum concurrency.

7. Once all tickets are complete, call the Skill tool with `review-code` in full mode on the integration branch; its Critical and Required findings go through review-code's fix loop. Skip this step when the calling flow runs the full review itself.

8. Before reporting done, run the verification commands (tests, typecheck, build) on the integration branch in this same turn and read their exit codes. A subagent saying it succeeded is not proof: check its diff and rerun the tests.

9. If a draft PR exists, rewrite its body (keeping the closing references), comment the review's reports on it when step 7 ran, and mark it ready for review. Otherwise, report the integration branch. Close each ticket (Ticket lifecycle), one after another; with a `### Architecture diagrams` section in the agent file, run the "architecture-plan" skill's Close for each ticket as well.

10. Clean up all **implementer subagent** worktrees.
