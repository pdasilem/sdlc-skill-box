# Issue tracker: Atlas

Issues and specs for this project live as notes in the project's Atlas vault: the folder `<vault>/` in the project root that holds `.atlas/`. Read and write them only through the Atlas MCP tools, passing the vault's address from `list_workspaces` as `workspace`. A note is addressed by its uuid: find it by its `task` field with `find_notes`, or by its title with `list_notes`.

## Conventions

- One task per folder: `scratch/<name>/`, holding the task note titled `<name>`. The title holds no key: Atlas shows a task note as `<task>: <title>`. An epic is a folder of the same shape; a task of an epic is a folder of the same shape inside the folder of the epic.
- The spec is the body of its own task note. The body of an epic stays empty.
- Notes are created only from the vault's templates in `Templates/`: task notes from `DevTask`, every other note from `Note`. Read the template, fill its frontmatter, replace `{{date:…}}` with the current date and time with zone (`YYYY-MM-DDTHH:mm±HH:MM`), drop the template's `uuid` line, leave `updated` empty (Atlas maintains it), and pass frontmatter plus body as `content` to `create_note`, with the title as `title`. Add no field the template does not have, except `title` and `state_role`.
- `task` holds the key: the task number the user gives, otherwise `<prefix>-<N>`, where `<N>` is the highest number already used with `<prefix>` in the vault plus one.
- `task_type` is `epic` or `task`. An epic is a label that groups tasks and holds no spec and no plan; only `flow-desk-decompose` creates one. A task of an epic has `epic: <epic key>`. `subtask_of` is deprecated: leave it empty.
- `step` is the stage of the task: `backlog`, `todo`, `in-progress`, `done` or `dropped`. The triage role is recorded in `state_role` (see `triage-labels` for the role strings and the stage each role goes with); an epic has none. Other labels, `bug` and `enhancement` among them, go in the `tags` field.
- An agent takes a task only after the start agreement of a flow; the user calling `implement` with a key directly is such an agreement. Taking it sets `step: in-progress` and keeps the role.
- Closing a task sets `step: done`, only after its change is merged; a rejected one gets `step: dropped` with `state_role: wontfix`.
- An epic has `step: todo` when created, `in-progress` once its first task is taken, `done` once its last open task is closed. A new task in a `done` epic returns it to `in-progress`.
- Blocking is a `blocked_by` list of keys on the blocked note only; Atlas mirrors it into `blocks`. A task is unblocked when every note it lists has `step: done`.
- The tasks of an epic: `find_notes` with `match: {"epic": "<epic key>"}`. The next one is the first by key number that is open, unblocked and not in progress.
- A task that joins an epic later: set its `epic` and move its note into its folder inside the folder of the epic with `move_note`.
- Comments and conversation history append to the bottom of the note under a `## Comments` heading.

## When a skill says "publish to the issue tracker"

Create a new task note in its folder as above (`create_note` creates the folder if needed).

## When a skill says "fetch the relevant task"

Find the note by its key with `find_notes` (`match: {"task": "<KEY>"}`) and read it. The user will normally pass the key directly.
