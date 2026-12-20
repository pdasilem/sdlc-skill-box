# Issue tracker: Atlas

Issues and specs for this project live as notes in the project's Atlas vault: the folder `<vault>/` in the project root that holds `.atlas/`. Read and write them only through the Atlas MCP tools, passing the vault's address from `list_workspaces` as `workspace`. A note is addressed by its uuid: find it by its `task` field with `find_notes`, or by its title with `list_notes`.

## Conventions

- One task per folder: `scratch/<name>/`, holding the task note titled `<name>`. The title holds no key: Atlas shows a task note as `<task>: <title>`. A story or task inside an epic, and a task inside a story, is a folder of the same shape inside its parent's folder.
- The spec is the body of the task note.
- Implementation issues are one subtask note per ticket in `scratch/<name>/issues/`, titled `<name>`, never a single combined tickets note.
- Notes are created only from the vault's templates in `Templates/`: task notes from `DevTask`, every other note from `Note`. Read the template, fill its frontmatter, replace `{{date:…}}` with the current date and time with zone (`YYYY-MM-DDTHH:mm±HH:MM`), drop the template's `uuid` line, leave `updated` empty (Atlas maintains it), and pass frontmatter plus body as `content` to `create_note`, with the title as `title`. Add no field the template does not have; `title` is the only one.
- `task` holds the key: the task number the user gives, otherwise `<prefix>-<N>`, where `<N>` is the highest number already used with `<prefix>` in the vault plus one. Subtasks get their own numbers.
- `task_type` is `epic`, `story`, `task` or `subtask`. A story or task inside an epic has `epic: <epic key>`; a task inside a story and a subtask have `subtask_of: <parent key>`.
- `step` is the stage of the task: `backlog`, `todo`, `in-progress`, `done` or `dropped`. The triage role is recorded in `state_role` (see `triage-labels` for the role strings and the stage each role goes with). Other labels, `bug` and `enhancement` among them, go in the `tags` field.
- Taking a ticket sets `step: in-progress`; closing it sets `step: done`, or `step: dropped` with `state_role: wontfix`. An agent takes tickets with `step: todo` and `state_role: ready-for-agent`.
- Blocking is a `blocked_by` list of keys on the blocked note only; Atlas mirrors it into `blocks`.
- Comments and conversation history append to the bottom of the note under a `## Comments` heading.

## When a skill says "publish to the issue tracker"

Create a new task note in its folder as above (`create_note` creates the folder if needed).

## When a skill says "fetch the relevant ticket"

Find the note by its key with `find_notes` (`match: {"task": "<KEY>"}`) and read it. The user will normally pass the key directly.

## Wayfinding operations

Used by `/wayfinder`. The **map** is a task note with one **child** subtask note per ticket.

- **Map**: a task note whose body holds the Notes / Decisions-so-far / Fog sections, tagged `wayfinder/map` (the skill's `wayfinder:map` label; a tag cannot hold `:`). Its `step` is `in-progress` while the map is worked and `done` when the destination is reached.
- **Child ticket**: a subtask note in the map's `issues/` folder with `subtask_of: <map key>` and the question in the body. A tag `wayfinder/<type>` (the skill's `wayfinder:<type>` label) records the ticket type (`research`/`prototype`/`grilling`/`task`); `step` is `in-progress` once claimed and `done` once resolved, and `dropped` with `state_role: wontfix` when the ticket is ruled out of scope.
- **Blocking**: `blocked_by` on the child. A ticket is unblocked when every note it lists has `step: done`.
- **Frontier**: list the map's children (`find_notes` with `match: {"subtask_of": "<map key>"}`) that are open, unblocked, and unclaimed; first by key number wins.
- **Claim**: set `step: in-progress` and save before any work.
- **Resolve**: append the answer under an `## Answer` heading, set `step: done`, then append a context pointer (gist + key) to the map's Decisions-so-far.
