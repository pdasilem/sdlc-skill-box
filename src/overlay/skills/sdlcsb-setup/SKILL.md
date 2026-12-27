---
name: sdlcsb-setup
description: "Configure a workspace for the sdlcsb skills: issue tracker, triage labels, domain docs, architecture diagrams, comment policy, git workflow. Run once in the workspace root before the first flow."
disable-model-invocation: true
---

# sdlcsb setup

Write the per-workspace configuration the other skills read: an `## Agent skills` block in the agent file, plus the tracker, label and domain documents it points at. Explore, present, confirm, then write. Lead each question with the recommended answer; ask one section at a time.

## 1. Explore

Read, do not assume:

- `git remote -v`: GitHub, GitLab or none.
- The agent file: `CLAUDE.md` when the agent is Claude Code, otherwise `AGENTS.md`. Does it exist, and does it already have an `## Agent skills` block?
- `GLOSSARY.md` / `GLOSSARY-MAP.md` (legacy `CONTEXT.md` / `CONTEXT-MAP.md`: if it is a domain glossary, offer `git mv` to the `GLOSSARY` name and update `docs/agents/domain.md`), `docs/adr/`, `src/*/docs/adr/`, `docs/agents/`.
- An Atlas vault: a folder in the workspace root holding `.atlas/` and listed by the Atlas MCP `list_workspaces`. Check that its `Templates/` folder has `DevTask` and `Note`. With Atlas, `GLOSSARY`, `docs/adr` and `docs/agents` are looked for inside the vault.
- Whether the tools `likec4_list`, `likec4_read`, `likec4_write` and `likec4_check` are available (Atlas MCP with LikeC4), and whether the skills `architecture-plan`, `service-diagram`, `service-diagram-update` and `service-diagram-check` are installed.
- Whether the context-mode tools (`ctx_execute` and friends) are available.
- Several bounded contexts (DDD sense)? Almost every repo has one.
- The git habits: `git log -n 30` (message convention, one line or a body, attribution lines), `git branch -a` (branch names), `git tag --sort=-creatordate` (tag format).

## 2. Ask

**A. Issue tracker.** Propose Atlas when a vault with the templates exists; GitHub when a remote points at GitHub; GitLab when it points at GitLab. Options:

- **GitHub**: GitHub Issues through `gh`.
- **GitLab**: GitLab Issues through `glab`.
- **Atlas**: tasks are notes under `scratch/` in the project's Atlas vault; every other project document lives in the vault too.

Any other tracker is not supported: say so and stop. Atlas with no vault found: stop and ask the user to create it in the Atlas app in the workspace root, with `DevTask` and `Note` in `Templates/`; continue when it exists. With Atlas, also ask for the key prefix for tasks without a number of their own (Latin capitals, e.g. `ATL`).

GitHub or GitLab needs a reachable repo: when no remote points at that host, get the URL, `git init` if needed, `git remote add origin <url>`. Done when `gh repo view` / `glab repo view` prints the project.

The GitHub and GitLab templates carry the flag "PRs as a request surface", default off. Leave it off.

**B. Triage labels.** One question: keep the default labels (`needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`)? Recommended: yes. Only on no, collect the overrides.

**C. Domain docs.** Default single-context; write it without asking. Offer multi-context only when several bounded contexts were found. With Atlas skip this: one vault is one project with one `GLOSSARY` note.

**D. Architecture diagrams.** Ask only when the `likec4_*` tools and the four diagram skills are available and the tracker is Atlas (or the diagrams live in an Atlas vault anyway). With Atlas but without those skills, skip the question and tell the user that Atlas installs them from its LikeC4 settings. Ask for the diagrams folder in the vault (recommended `docs/architecture/diagrams`). In a project with code and no diagrams, offer to draw them with `service-diagram`; it draws the fact and creates the plan as its copy.

**E. Comment policy.** Ask whether code comments, doc comments and docstrings are allowed. Default: no comments in code. If allowed, record the user's rule in one line.

**F. Large output.** No question. Only when the context-mode tools are available.

**G. Git workflow.** Always ask, for an existing project and a new one. One question each, proposing what step 1 found (an existing `### Git workflow` block first); with nothing found, ask without a proposal:

1. Commit message format: the convention, one line only or a body allowed, attribution lines or none.
2. May the agent make commits?
3. May the agent push?
4. Does the agent open PRs (GitLab: MRs), and in what format: title, body sections?
5. Branching model: commit on the current branch, feature branches and their naming, trunk-based, or gitflow.
6. Tag format, for example `0.1.0` or `v0.1.0`.

## 3. Confirm

Show the draft `## Agent skills` block and the contents of the documents below. Let the user edit before anything is written.

## 4. Write

Edit the agent file chosen in step 1; create it if missing. Never create the other one. Update an existing `## Agent skills` block in place and leave the surrounding sections as they are.

```markdown
## Agent skills

### Issue tracker

[one line: where issues live]. See `docs/agents/issue-tracker.md`.

### Triage labels

[one line: the label vocabulary]. See `docs/agents/triage-labels.md`.

### Domain docs

[one line: "single-context" or "multi-context"]. See `docs/agents/domain.md`.

### Architecture diagrams

LikeC4 in the Atlas vault `<vault>`, folder `<diagrams folder>`: `fact/` is drawn from the code, `plan/` is the target state. Skills: `service-diagram`, `service-diagram-update`, `service-diagram-check`, `architecture-plan`.

### Comment policy

No comments in code. Do not write code comments, doc comments, JSDoc or docstrings, and do not add them back during refactors.

### Git workflow

- Commit messages: [convention; one line only or body allowed; attribution lines or none].
- Commits: [the agent commits, or asks first, or never].
- Push: [the agent pushes, or asks first, or never].
- PRs or MRs: [none, or the agent opens them; title and body sections].
- Branches: [the model and the branch naming].
- Tags: [the format, e.g. `0.1.0`].

### Large output

Run commands with large output (tests, builds, logs) through the context-mode tools (`ctx_execute`, `ctx_execute_file`) and read the answer, not the raw output.
```

- Omit `### Architecture diagrams` when D was not asked or declined, and `### Large output` when the context-mode tools are absent.
- `### Comment policy`: when comments are allowed, replace the sentence with the user's rule.
- GitLab: end the `### Issue tracker` line with "Write merge request descriptions with the `pr` skill."
- Atlas: the lines name the vault and point at its notes, for example:

```markdown
Atlas, vault `<vault>`. See the note `issue-tracker` in `<vault>/docs/agents`.
`step` is the stage of a task note; triage roles are its `state_role` values. See the note `triage-labels` in `<vault>/docs/agents`.
All project documents live in the vault `<vault>`. See the note `domain` in `<vault>/docs/agents`.
```

Documents (seed templates in this skill folder):

- [issue-tracker-github.md](./issue-tracker-github.md), [issue-tracker-gitlab.md](./issue-tracker-gitlab.md), [issue-tracker-atlas.md](./issue-tracker-atlas.md)
- [triage-labels.md](./triage-labels.md), [triage-labels-atlas.md](./triage-labels-atlas.md)
- [domain.md](./domain.md), [domain-atlas.md](./domain-atlas.md)

Write them to `docs/agents/issue-tracker.md`, `docs/agents/triage-labels.md`, `docs/agents/domain.md`. On GitHub or GitLab create each configured label and the label `epic` when the tracker lacks it (`gh label create` / `glab label create`).

With Atlas use the `-atlas` seeds: fill `<vault>` and `<prefix>`, leave other `<...>` tokens, and write each as a note in the vault's `docs/agents` folder, created from the `Note` template with the Atlas MCP `create_note` (an existing note is updated in place). Create the `GLOSSARY` note in the vault root from `Note` if missing. Write nothing to the project's `docs/` folder. Then write or refresh the guide note: follow `GUIDE-SYNC.md` in the `flow` skill directory (a sibling of this one).

## 5. Done

Tell the user the setup is complete, that the documents can be edited directly (with Atlas: the notes in `<vault>/docs/agents`), and that re-running is needed only to switch trackers or start over. Point to `flow` as the next step.
