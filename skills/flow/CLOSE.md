# Closing a task

The last step of every flow that works on a task. A task is closed after its change is merged into the main branch; until then it stays in progress, even when the review is clean.

1. Check the merge in every repository the task changed: the state of the pull or merge request, or the commits in the main branch.
   - **Merged**: go on.
   - **Not merged yet**: say that the task waits for the merge and stop. When the user reports the merge, in this session or a later one, check again, and go on only when the check confirms it.
   - **The work went straight into the main branch**: the commit there is the merge; go on after the review.
   - **A result with no branch**, such as a document in the Atlas vault: go on once the user has accepted it.
2. Close the task as the tracker document says; its role stays as it is. With a `### Architecture diagrams` section in the agent file, run the "architecture-plan" skill's Close for the task.
3. The task was the last open one of its epic: close the epic.
4. Name the next unblocked task of the epic and do not start it. The roles of the tasks this one blocked stay as they are.
