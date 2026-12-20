# Domain Docs

How the engineering skills should consume this project's domain documentation. All project documents live in the Atlas vault `<vault>`; the project root holds only the agent file (`CLAUDE.md` or `AGENTS.md`). Read and write them only through the Atlas MCP tools with `workspace: <vault>`. New notes are created only from the vault's `Note` template, as described in `docs/agents/issue-tracker`.

## Before exploring, read these

- **`GLOSSARY`**: the note with this title in the vault root. One glossary per project.
- **`docs/adr`**: read ADR notes in this folder that touch the area you're about to work in.

If any of these notes don't exist, **proceed silently**. Don't flag their absence; don't suggest creating them upfront. The `/domain-modeling` skill (reached via `/grill-with-docs` and `/improve-codebase-architecture`) creates them lazily when terms or decisions actually get resolved.

## Where documents live

| Document | Place in the vault |
|---|---|
| Glossary | note `GLOSSARY` in the root |
| Constraints | note `CONSTRAINTS` in the root |
| ADRs | folder `docs/adr`, one note per decision |
| Rejected enhancement requests (`/triage`) | folder `out-of-scope` |
| Research notes (`/research`) | folder `docs/research` |
| Ideas | folder `docs/ideas` |
| Intent documents | folder `docs/intent` |
| Agent configuration | folder `docs/agents`: notes `issue-tracker`, `triage-labels`, `domain` |

README, CHANGELOG, `CONTRIBUTING.md` and `CODING_STANDARDS.md` of the project's git repositories stay in those repositories.

## ADRs

- Title: `NNNN-slug`. The number is the highest `NNNN` among the titles in `docs/adr` (`list_notes` with `folder: "docs/adr"`) plus one, starting at `0001`.

## Use the glossary's vocabulary

When your output names a domain concept (in an issue title, a refactor proposal, a hypothesis, a test name), use the term as defined in `GLOSSARY`. Don't drift to synonyms the glossary explicitly avoids.

If the concept you need isn't in the glossary yet, that's a signal: either you're inventing language the project doesn't use (reconsider) or there's a real gap (note it for `/domain-modeling`).

## Flag ADR conflicts

If your output contradicts an existing ADR, surface it explicitly rather than silently overriding:

> _Contradicts ADR-0007 (event-sourced orders), but worth reopening because…_
