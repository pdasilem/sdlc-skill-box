---
name: review-code
description: "Review the changes since a fixed point (commit, branch, tag, or merge-base) against the repo's standards, the originating spec, security and the architecture, with a fresh-context reviewer for each axis and each language. A small change gets a smaller set. Use when the user wants to review a branch, a PR, work-in-progress changes, or asks to \"review since X\"."
---

Review the changes since a fixed point. Every reviewer starts with a fresh context window so axes and languages don't pollute each other; this skill aggregates their reports.

The issue tracker should have been provided to you. If not, tell the user to run `/sdlcsb-setup`.

## Sets

One review per task, over its whole diff, after the last step. Every axis has its own fresh subagent.

- **Full set** (default): standards, spec, security, architecture, and one reviewer per language in the diff.
- **Small set**: standards, spec and security. Only when both hold: the diff has fewer than 50 changed lines written by hand, added and deleted together, and it does not touch authentication, payments, data access, dependencies or config and environment. Built and generated files and documentation do not count towards the lines, and the number of files does not matter. Judge by the diff, not by the flow.
- **Report-only**: either set without steps 6 to 8; nothing is changed or committed, and the findings are returned.

`implement` runs the review at its end, `flow-code-legacy` over its tests, `flow-code-release` only over commits no review has covered. `flow-desk-review` runs it report-only before its gate.

## Reviewers

Agents are referenced by name. When the harness has no such agent, give a fresh subagent the persona from the pack file `../../agents/<name>.md`. When the Skill tool refuses a skill this one names, read `../<name>/SKILL.md` and follow it. When the harness has no subagents, run the reviews one after another yourself.

Pick the language reviewer by the extensions in the diff:

| Files | Agent |
| --- | --- |
| `.go` | go-reviewer |
| `.java` | java-reviewer |
| `.kt`, `.kts` | kotlin-reviewer |
| `.py` | python-reviewer (fastapi-reviewer when FastAPI is imported) |
| `.rs` | rust-reviewer |
| `.ts`, `.tsx`, `.js`, `.jsx` | typescript-reviewer (react-reviewer too for React `.tsx`/`.jsx`) |
| `.dart` | flutter-reviewer |
| anything else | code-reviewer |

Security: security-auditor. Standards, spec and architecture: code-reviewer.

### SQL and migrations

When the diff has `.sql` files or migrations, paste this section into the brief of the reviewer for the language that owns the migrations, or of the standards reviewer when there is none. The reviewer reads the diff only and never connects to a database. It checks:

- Lock-safe DDL on large tables: indexes created concurrently where the database supports it; a new column added nullable, backfilled, then set NOT NULL.
- An applied migration is never edited; a change is a new migration.
- Foreign-key columns are indexed.
- Queries are parameterised.
- Large tables page by keyset, not OFFSET.
- Types fit the data: timestamps with time zone, exact decimals for money.
- Every migration has a way back, or says why not.

## Process

### 1. Pin the fixed point

Whatever the user said is the fixed point (a commit SHA, branch name, tag, `main`, `HEAD~5`, etc.); `implement` passes it. For a task it is the commit before the first one of the task. If neither gives one, ask for it.

The diff is `git diff --merge-base <fixed-point>` plus the untracked files (`git ls-files --others --exclude-standard`). List the commits with `git log <fixed-point>..HEAD --oneline`.

Confirm the fixed point resolves (`git rev-parse <fixed-point>`) and the diff is non-empty before spawning anything.

### 2. Identify the spec source

Look for the originating spec, in this order:

1. Issue references in the commit messages (`#123`, `Closes #45`, GitLab `!67`, etc.), fetched via the workflow in the tracker document.
2. A path the user passed as an argument.
3. With the Atlas tracker: the task note whose `task` key is in the branch name (`find_notes` with `match: {"task": "<KEY>"}`).
4. If nothing is found, ask the user where the spec is. If they say there isn't one, the spec axis is skipped and the report says "no spec available".

The test list is the spec's Tests table or Tests point together with any list the user approved in chat, the characterisation list of `flow-code-legacy` or `flow-code-refactor` included.

### 3. Identify the standards sources

Search the repo for every file that documents how code should be written: `CODING_STANDARDS.md` and `CONTRIBUTING.md` when they exist, and the pointers in `CLAUDE.md` or `AGENTS.md`, including the comment policy.

On top of whatever the repo documents, the standards axis always carries the **smell baseline** below, a fixed set of Fowler code smells (_Refactoring_, ch.3) that applies even when a repo documents nothing. Two rules bind it:

- **The repo overrides.** A documented repo standard always wins; where it endorses something the baseline would flag, suppress the smell.
- **Always a judgement call.** Each smell is a labelled heuristic ("possible Feature Envy"), never a hard violation. Skip anything tooling already enforces.

Each smell reads *what it is* → *how to fix*:

- **Mysterious Name**: a name that doesn't reveal what it does or holds. → rename it; if no honest name comes, the design's murky.
- **Duplicated Code**: the same logic shape in more than one hunk or file. → extract the shared shape.
- **Feature Envy**: a method that reaches into another object's data more than its own. → move it onto the data it envies.
- **Data Clumps**: the same few fields or params travelling together. → bundle them into one type.
- **Primitive Obsession**: a primitive or string standing in for a domain concept. → give the concept its own small type.
- **Repeated Switches**: the same `switch`/`if`-cascade on the same type recurs. → polymorphism, or one shared map.
- **Shotgun Surgery**: one logical change forces scattered edits across many files. → gather what changes together.
- **Divergent Change**: one file edited for several unrelated reasons. → split so each module changes for one reason.
- **Speculative Generality**: abstraction, parameters, or hooks for needs the spec doesn't have. → delete it.
- **Message Chains**: long `a.b().c().d()` navigation. → hide the walk behind one method.
- **Middle Man**: a class or function that mostly delegates onward. → call the real target direct.
- **Refused Bequest**: a subclass that ignores or overrides most of what it inherits. → composition.

### 4. Brief the reviewers

Every brief carries both diff commands, the commit list and, when there are any, the other repositories of the change with their fixed points, and ends with: "Check each finding against the callers, guards and tests that reach the code before reporting it, and drop it if they rule it out. Label a defect already present in the base separately from a regression this change introduces. Zero findings is a valid result: do not invent one. Label every finding Critical, Required, Optional or Nit."

A brief names what to review; the reviewer decides what to report. Never tell a reviewer not to flag something. Do not pass your own conclusions about the change: handing the reviewer your conclusion biases it toward agreement.

With a test list, paste it into the brief of the spec reviewer and of each language reviewer.

The four axes:

- **Standards**: the standards files from step 3 and the smell baseline pasted in full (the reviewer has no other access to it). Report every place the diff violates a documented standard, citing the file and the rule, and any baseline smell, naming it and quoting the hunk. Documented-standard breaches can be hard; smells are judgement calls.
- **Spec**: the path or fetched contents of the spec. Report requirements that are missing or partial, behavior in the diff that wasn't asked for (scope creep), and requirements that look implemented but wrong. Quote the spec line for each finding. Compare the tests with the test list both ways: a listed rule with no test in any repository of the change, and a test added by the change that is not on the list, are Required. A rule the list misses is a question for the user.
- **Security**: core checks on the diff: secrets in code or logs, input validated at boundaries, injection, output encoding, authentication and authorization where needed, external data treated as untrusted, new dependencies.
- **Architecture**: fit with the existing design: module boundaries, dependency direction, duplication of an existing helper, feature logic leaking into a shared module, a refactor that relocates complexity instead of reducing it. When the project's `CLAUDE.md` (or `AGENTS.md`) has a `### Architecture diagrams` section, add the C4 plan ids the spec lists and report the plan elements the diff contradicts or leaves undone. In the small set these ids go to the spec reviewer.

**Full set.** Spawn in parallel, in the foreground:

- a standards reviewer (code-reviewer persona) with the Standards brief;
- a spec reviewer (code-reviewer persona) with the Spec brief, skipped when no spec exists;
- security-auditor with the Security brief;
- an architecture reviewer (code-reviewer persona) with the Architecture brief; with the `### Architecture diagrams` section, it calls the Skill tool with `architecture-plan` and runs Reconcile, report-only, for every service the diff touches, and reports each difference between plan and fact with the element id and the task key. Under 300 words;
- one language reviewer per language in the diff, given only its own files, with the language-specific correctness, idiom and performance brief.

**Small set.** Spawn in parallel, in the foreground, the standards, spec and security reviewers with the same briefs.

With either set read the diff yourself for the floor-guard moves listed in the `tdd` skill (a test made easier or skipped, a silenced checker, unfinished work, a lowered threshold) and add any hit as a finding.

### 5. Aggregate

Wait for every reviewer, then collect the reports under `## Standards`, `## Spec`, `## Security`, `## Architecture` and one heading per language, only those that ran, verbatim or lightly cleaned. Do **not** merge or rerank findings: the axes are deliberately separate, and a change can pass one and fail another (code that follows every standard but implements the wrong thing, or does exactly what was asked and breaks the project's conventions).

Within a report, order findings by leverage: correctness and security first, then structure, then the rest. End with one line: findings per axis by severity, and the worst issue within each axis. Don't pick a single winner across axes.

### 6. Fixes

Severities: **Critical** blocks (security hole, data loss, broken functionality); **Required** must be addressed before merge; **Optional** is worth considering; **Nit** is minor and may be ignored.

In report-only mode return the aggregated report and stop here. Otherwise fix the Critical and Required findings in this session without asking, commit the fixes on top, compile, and run the typecheck and only the tests of the places the fixes touch, never the full suite. The fixes get no second review. A listed rule with no test gets its test here: the user has approved it. Any other test is added or deleted only on the user's answer: each added test that is not on the list and each rule the list misses is a question in the report. A Critical or Required finding you cannot fix or disagree with stays open. Leave Optional and Nit as they are: the user decides on them in step 7.

Git follows the `### Git workflow` block in the agent file over this skill's defaults; with no such block and no git answer from the calling flow, ask the user once, before the first git action of the run, whether to commit, push, open a PR or MR, and tag (when tagging, also the tag format).

### 7. Report and decision

Show the user the whole review in one message, after the fixes and before anything else:

- every finding of every reviewer, Optional and Nit included: axis, severity, `file:line`, what is wrong, and whether it is fixed or open. For an open one, what you propose;
- every question a reviewer raised for the user;
- when `simplify-code` ran before the review, what it changed and what it skipped.

You do not decide what matters: drop nothing, and do not fold findings into a summary such as "a few small remarks". Then stop and ask the user to decide on every open finding and question; silence is not a decision. Do what they chose and commit it, with the same checks as in step 6. With nothing open, show the report and go on.

### 8. Record

When the work has a task, append the review record to its comments, as the tracker document says: for every repository of the change the fixed point and the last commit covered (the fixes of step 6 and the commits made on the user's decision in step 7 included), the set that ran, the number of findings per axis by severity, and for every Critical and Required finding its axis, `file:line`, one line of what is wrong, and whether it was fixed, accepted by the user or is still open.
