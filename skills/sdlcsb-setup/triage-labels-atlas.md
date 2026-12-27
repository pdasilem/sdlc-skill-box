# Triage Labels

The skills speak in terms of five canonical triage roles. This note maps those roles to the `state_role` values used in this project's Atlas tracker; `step` holds the stage of the task.

| Role                       | `state_role` value in our tracker | Meaning                                  |
| -------------------------- | --------------------------------- | ---------------------------------------- |
| `needs-triage`             | `needs-triage`                    | Maintainer needs to evaluate this issue  |
| `needs-info`               | `needs-info`                      | No approved spec yet, or an open question |
| `ready-for-agent`          | `ready-for-agent`                 | Its own spec is approved, or triage wrote an agent brief |
| `ready-for-human`          | `ready-for-human`                 | Requires human implementation            |
| `wontfix`                  | `wontfix`                         | Will not be actioned                     |

When a skill mentions a role (e.g. "apply the AFK-ready triage label"), set `state_role` to the corresponding value from this table and `step` to the stage that goes with it:

| `state_role`                         | `step`    |
| ------------------------------------ | --------- |
| `needs-triage`, `needs-info`         | `backlog` |
| `ready-for-agent`, `ready-for-human` | `todo`    |
| `wontfix`                            | `dropped` |

When a task made by a flow changes its role and stage:

| When | `state_role` | `step` |
| --- | --- | --- |
| The task is created, no spec yet | `needs-info` | `backlog` |
| The user approved the spec of this task | `ready-for-agent` | `todo` |
| The task is taken into implementation | unchanged | `in-progress` |
| The implementation raised a question and the user postponed it | `needs-info` | `backlog` |
| The change is merged | unchanged | `done` |

- `ready-for-agent` goes to one task at a time, never to a whole list. Closing a blocker does not change the role of the tasks it blocked.
- Triage gives `ready-for-agent` only together with an agent brief; the brief counts as the spec of the task.
- An epic has no role.

Edit the "`state_role` value in our tracker" column to match whatever vocabulary you actually use.
