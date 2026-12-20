# Triage Labels

The skills speak in terms of five canonical triage roles. This note maps those roles to the `state_role` values used in this project's Atlas tracker; `step` holds the stage of the task.

| Role                       | `state_role` value in our tracker | Meaning                                  |
| -------------------------- | --------------------------------- | ---------------------------------------- |
| `needs-triage`             | `needs-triage`                    | Maintainer needs to evaluate this issue  |
| `needs-info`               | `needs-info`                      | Waiting on reporter for more information |
| `ready-for-agent`          | `ready-for-agent`                 | Fully specified, ready for an AFK agent  |
| `ready-for-human`          | `ready-for-human`                 | Requires human implementation            |
| `wontfix`                  | `wontfix`                         | Will not be actioned                     |

When a skill mentions a role (e.g. "apply the AFK-ready triage label"), set `state_role` to the corresponding value from this table and `step` to the stage that goes with it:

| `state_role`                         | `step`    |
| ------------------------------------ | --------- |
| `needs-triage`, `needs-info`         | `backlog` |
| `ready-for-agent`, `ready-for-human` | `todo`    |
| `wontfix`                            | `dropped` |

Taking a ticket sets `step: in-progress` and keeps the role; finished work sets `step: done`.

Edit the "`state_role` value in our tracker" column to match whatever vocabulary you actually use.
