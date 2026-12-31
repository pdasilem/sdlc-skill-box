# Start agreement

The first step of every flow, whether the router picked the flow or the user called it directly. A flow that an agreed flow runs as one of its steps does not repeat it, unless that step says to agree anew.

## Agree

1. Read the request, the task on the board, the agent file (`CLAUDE.md` or `AGENTS.md`) and the tracker document. Do not open the code: work on the task itself starts after the approval. Write nothing.
2. Show in one message, about the process only: no findings, no solution and no questions about the task. The one question allowed here is the one without which the flow or the size cannot be chosen.
   - the type of the task and its size (Size below);
   - the chosen flow and why;
   - the steps of that flow, in order;
   - every point where the flow stops and waits for the user: each gate, every other approval a step asks for, such as a test list, and the decision on the open findings of the review;
   - the steps you propose to skip, each with the reason;
   - the key of the task, or the title of the new one and its epic when it belongs to one, or that the flow runs without a card (Card below).
3. Stop and wait for explicit approval. Silence is not approval.
4. After the approval, in this order:
   1. `sdlcsb-setup`, when the agent file has no `## Agent skills` block.
   2. `GUIDE-SYNC.md` in this directory.
   3. The card, when the flow needs one and there is none.
   4. The next step of the chosen flow, or the step agreed as the entry.
5. Questions about the task belong to the interview of the flow. A flow without one asks them together with the draft of the short spec.

An untriaged task that neither the user nor a flow created: propose `flow-desk-triage`.

The type or the size turns out different during the work: stop and agree anew.

## Run rules

They hold in every flow.

- How steps run: a step that names a skill whose frontmatter has `disable-model-invocation: true`, or another flow, is run by reading `../<name>/SKILL.md` and following it, not through the Skill tool. Other skills may be invoked normally or read the same way.
- Main session: interviews, specs, approvals, code and documents. Fresh subagents: reviews, checks and research, `simplify-code`, and the code of a single step when `implement` allows it. Without subagents, run the same steps in order in the main session.
- Stop at every gate and wait for an explicit answer; silence is not approval.
- Git: when the agent file has no `### Git workflow` block and the user has not been asked yet, ask once, before the first git action, whether to commit, push, open a PR or MR, and tag (when tagging, also the tag format), and pass the answer to every subagent that commits.
- The tracker lifecycle belongs to `implement` (take the task, check blockers) and `CLOSE.md` in this directory (close it); a flow without `implement` names the step that takes the task.

## Size

- One result the user checks as a whole: one task.
- Several results checked separately: propose `flow-desk-decompose`.
- A new service from scratch or a port of a service: `flow-desk-decompose` at once, unless it has already been split into the tasks of an epic or found to be one result.
- An edit with no result of its own, such as one label or one paragraph of a document, is not a task when you find it yourself or when you split work; there is no threshold in lines. When you split work, it goes into the task it belongs to. When you find it yourself during the work, it is a line in the report: you do not add it to the approved spec and do not create a task from it. The only addition to an approved spec during the work on its task is the row of a test the user approves, as the `tdd` skill says.

## Card

- The code flows create a task when the user gave no key, except `flow-code-release`, which works on the task it releases. `flow-desk-document` creates one too. The other flows run without a card, unless the user gave the key of a task for this very work: they take that task and end with `CLOSE.md` in this directory. The task `flow-desk-decompose` splits becomes the epic; the item `flow-desk-triage` triages and the task whose code `flow-desk-review` reviews are what the flow works on, not its card. These flows do not take them and do not run `CLOSE.md` for them.
- Create the task as the tracker document says, with the role `needs-info` and the request in its body. It goes in progress only when it is taken into implementation.
- A new task of an existing epic is linked to that epic; a closed epic goes back in progress.
- Only `flow-desk-decompose` creates an epic.

## Skipping steps

- Never propose to skip the review. Do not propose to skip the interview either: it is absent only when the work starts at the implementation.
- Skip a step only when the user approved it here or said so later. The spec of another task does not prove that a step of this one is done.
- Propose to start at the implementation only when the task has the role `ready-for-agent` and a spec of its own: in its body, or the agent brief `triage` wrote on it. Without both, the flow runs from its first step.
- Every step of that spec is already ticked, or the spec has no steps and its change is already committed: with no review record in the comments of the task, propose to start at Finish of `implement`: simplify, then the review. With one, propose the step after the implementation, or `CLOSE.md` in this directory when the pull or merge request of the task already exists.

## Postponed question

The implementation raised a question and the user postpones the answer: give the task the role `needs-info` and the stage that goes with it, as the `triage-labels` document says.
