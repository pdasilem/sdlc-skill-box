---
name: flow-desk-decompose
description: "Flow for splitting large work into the tasks of one epic: an interview in breadth, a task list the user approves, then the epic and its tasks on the board."
disable-model-invocation: true
---

# Flow: decompose

Purpose: split work with several separately checked results into tasks grouped by one epic.

Use for several results that are checked separately, a new service from scratch, a port of a service, or more tasks for an existing epic. Work with one result is one task and goes to its own flow.

## Steps

1. Start agreement: read and follow `../flow/START.md`.
2. `grilling` (main session), breadth first: fan out across the whole work instead of going deep on one part. Settle which results are needed, where the boundaries between them are, and what depends on what. Do not discuss the details of a task. The interview shows one result: create no epic and go back to `../flow/START.md` with one task.
3. Show the list: the title of the epic, and for each task its title, its result, why it is a separate task, and which tasks block it. A task is blocked only by the tasks that have to be done before it can start.
4. Gate 1: the user approves the list, in a later turn than the one that showed it. Nothing is created before the approval.
5. Create on the board, as the tracker document says:
   - the epic, with a title and an empty body: no spec, no plan, no role; a split task is already the epic, so create no second one;
   - the tasks, blockers first, each linked to the epic, with its blockers and the role `needs-info`. The body holds only the result and the boundaries from the interview; the tasks of a split task then get its content, as Cases says.
6. Report the list with the keys and name the first unblocked task. The flow ends here: each task later runs its own flow from the start agreement.

## Cases

- **An existing task is split**: it becomes the epic and keeps its key, and step 5 creates no second epic. The interview of step 2 starts from its body, and the list of step 3 says that its content moves into the new tasks. After the user approved the list and the new tasks exist, move each part of the old body into the body of the task it belongs to; copy a part that concerns several tasks into each of them, and ask the user where a part that fits no task goes. Only when every part has its place, empty the body and role of the old task and make its type epic, as the tracker document describes one (`task_type: epic` in Atlas, the label `epic` on GitHub and GitLab). Nothing is written into the epic.
- **More tasks for an existing epic**: the list of step 3 holds the new tasks only, and step 5 creates only them. A closed epic goes back in progress.
- **A port of a service**: the order of the tasks is contracts and data, reads, writes and workers, configs, traffic switch, retirement of the old service. The tasks run by `flow-code-port`.
- **A new service**: the skeleton is the first task and runs by `flow-code-new-service`, the other tasks by `flow-code-feature`.

## Run rules

- How steps run: a step that names a skill whose frontmatter has `disable-model-invocation: true`, or another flow, is run by reading `../<name>/SKILL.md` and following it, not through the Skill tool. Other skills may be invoked normally or read the same way.
- Interviews and approvals run in the main session; research, writing and reviews in fresh subagents. Without subagents, run the same steps in order in the main session.
- Stop at every gate and wait for an explicit answer; silence is not approval.

## Done

The epic and its tasks are on the board with their blocking edges, every task has the role `needs-info`, and the first unblocked task is named.
