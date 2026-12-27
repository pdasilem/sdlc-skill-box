# Triage Labels

The skills speak in terms of five canonical triage roles. This file maps those roles to the actual label strings used in this repo's issue tracker.

| Role                       | Label in our tracker | Meaning                                  |
| -------------------------- | -------------------- | ---------------------------------------- |
| `needs-triage`             | `needs-triage`       | Maintainer needs to evaluate this issue  |
| `needs-info`               | `needs-info`         | No approved spec yet, or an open question |
| `ready-for-agent`          | `ready-for-agent`    | Its own spec is approved, or triage wrote an agent brief |
| `ready-for-human`          | `ready-for-human`    | Requires human implementation            |
| `wontfix`                  | `wontfix`            | Will not be actioned                     |

When a skill mentions a role (e.g. "apply the AFK-ready triage label"), use the corresponding label string from this table. A task carries one role label: remove the old one when you add another.

When a task made by a flow changes its role:

| When | Role |
| --- | --- |
| The task is created, no spec yet | `needs-info` |
| The user approved the spec of this task | `ready-for-agent` |
| The task is taken into implementation | unchanged |
| The implementation raised a question and the user postponed it | `needs-info` |
| The change is merged | unchanged |

- `ready-for-agent` goes to one task at a time, never to a whole list. Closing a blocker does not change the role of the tasks it blocked.
- Triage gives `ready-for-agent` only together with an agent brief; the brief counts as the spec of the task.
- An epic has no role.

Edit the "Label in our tracker" column to match whatever vocabulary you actually use.
