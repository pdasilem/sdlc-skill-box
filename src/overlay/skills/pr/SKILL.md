---
name: pr
description: "Use when writing the title and body of a pull request or merge request."
---

Describe what the change brings into the codebase, and nothing else. The description stands alone in version control history.

When the project's agent file (`CLAUDE.md` or `AGENTS.md`) has a `### Git workflow` block with a PR or MR title and body format, that format overrides this skill.

**Title:** short, imperative, standalone. "Delete the FizzBuzz RPC" not "Deleting the FizzBuzz RPC." Must be informative enough that someone searching history can understand the change without reading the diff.

**Body:** what is changing and why. Include context, decisions, and reasoning not visible in the code itself. Link to bug numbers or design docs where relevant. Acknowledge approach shortcomings when they exist.

Open with one sentence that says what the change brings. Then a list, one point per change: what is added, changed or removed, as whoever uses the code or the product sees it. A step that cannot be undone, such as a destructive migration, is a point of the list.

Use the user's domain language from `GLOSSARY.md` (in an Atlas vault: the `GLOSSARY` note).

**Leave out:** diagrams, diffs, file and call trees, test results, measurements, risk ratings, and the story of how the work went.

**Anti-patterns:** "Fix bug," "Fix build," "Add patch," "Moving code from A to B," "Phase 1," "Add convenience functions."
