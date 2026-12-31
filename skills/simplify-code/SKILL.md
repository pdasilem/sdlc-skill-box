---
name: simplify-code
description: "Simplify recently changed code (or a named scope) for clarity and maintainability while preserving exact behavior. Use when code works but is harder to read, maintain or extend than it should be."
disable-model-invocation: true
---

Simplify code by reducing complexity while preserving exact behavior. The goal is not fewer lines but code a new team member understands faster than the original. Default scope is recently changed code; broaden it only when the user says so.

## Where it runs

In one fresh subagent, whoever asks for it: the search, the edits and the commits all happen there, away from the context of the session that wrote the code. When you are that subagent, go on to the Process. When you are the session that was asked, spawn it and give it pointers only: the path of this file, the form, the repositories with their fixed points, the key of the task, the user's git answer. Do not pass your reasoning about the code. When it reports, read its diff and the result of its last full test run; do not run the tests again. Without subagents, follow the skill in this session.

## Forms

- **Full** (default): four searchers, each a fresh subagent with one question of the Questions section; you apply what they find.
- **Short**, only when the calling flow asks for it: no searchers, you scan for the Opportunities yourself.

## Process

1. Read the project pointers (`CLAUDE.md` or `AGENTS.md`) and study the conventions, including the comment policy. Match neighboring code for import ordering, function style, naming, error handling and type annotation depth.
2. Identify the target: recent changes unless a broader scope is given.
3. Understand before touching (Chesterton's Fence): the code's responsibility, callers, callees, edge cases, error paths, the tests that define its behavior, and why it was written this way (check git blame). If you cannot answer, read more context first.
4. Find. Full form: spawn the four searchers of the Questions section in parallel, wait for all of them and join the findings that point at the same place. When you cannot spawn them, go through the four questions yourself, one after another. Short form: scan for the Opportunities below.
5. Apply one simplification at a time. After each, compile and run only the tests of the place it touches, never the full suite. If they pass, continue; if they fail, revert that change. Keep refactoring commits separate from feature or bug-fix changes. If a refactor would touch more than 500 lines, use automation (codemods, AST transforms) instead of hand edits.
6. Run the full test suite once, after the last simplification. When it fails, find the simplification that broke it, revert only that one and run the suite again. Then verify: tests pass without modification, the code compiles, linter and formatter pass, the diff is clean, and the result is genuinely easier to understand. If it is not, revert. Use `review-code` to review the result, unless the calling skill runs it right after.
7. Report briefly what was simplified, what was skipped, and the result of the full test run. Skip, and name with the reason, every finding whose fix would change behavior or needs a rework of code outside the change.

Git follows the `### Git workflow` block in the agent file over this skill's defaults; with no such block and no git answer from the calling flow, ask the user once, before the first git action of the run, whether to commit, push, open a PR or MR, and tag (when tagging, also the tag format).

In a subagent you cannot reach the user: use the answers the orchestrator passed in, and return every other question this skill puts to the user to the orchestrator instead of asking it.

Before every change ask: same output for every input, same error behavior, same side effects and ordering, existing tests pass unmodified. If you are not sure a change preserves behavior, do not make it.

## Questions

Each searcher gets the diff commands, the commit list and its one question, changes nothing, and returns for every finding `file:line`, what is wrong, what it costs and the simpler form.

- **Repeats**: what does the changed code write anew that the project already has? Search the whole project, the shared modules and the neighbours of the change first, and name the existing code to call instead. Two new pieces that do the same thing count too.
- **Complexity**: the Opportunities and Balance sections below, pasted in full.
- **Wasted work**: what does the change compute, read or build more often than needed? Repeated calls and reads, independent operations run one after another, heavy work at startup or in a frequent path, objects that keep more alive than they use.
- **Wrong place**: does the change sit where the cause is? Look for a special case attached to shared code, the same decision taken in two places by two rules, and a workaround over a mechanism that should change itself.

## Opportunities

| Signal | Simplification |
| --- | --- |
| Nesting of 3 or more levels | Guard clauses or extracted helpers |
| Functions over 50 lines with several responsibilities | Split into focused, well-named functions |
| Nested ternaries | if/else, switch or a lookup object |
| Boolean flag parameters | Options object or separate functions |
| Same conditional repeated | A named predicate |
| Generic, abbreviated or misleading names (`data`, `temp`, `usr`, a `get` that mutates) | Names that describe the content and behavior; abbreviations only when universal (`id`, `url`, `api`) |
| Comments restating what the code does | Delete them; otherwise follow the project comment policy and do not add or keep comments the policy forbids |
| Duplicated logic of 5 or more lines | Shared function |
| Dead code (unreachable branches, unused variables, commented-out blocks) | Remove after confirming it is dead |
| Wrappers that add nothing, factory-for-a-factory, strategy-with-one-strategy | Inline or replace with the direct approach |
| Redundant type assertions | Remove |

Prefer clarity over cleverness: a five-line if chain beats a one-line ternary chain, and a loop with a named map beats chained reduces with inline logic. Examples of safe rewrites: an `async` function that only returns `await x` becomes a plain function returning `x`; a manual loop that pushes matches becomes `filter`; `if (c) { return true; } return false;` becomes `return c;`; a Python dict built in a loop becomes a comprehension; nested conditionals become early raises. Prop drilling through intermediate components is a judgment call: flag it, do not auto-refactor.

## Balance

Over-simplification is a failure mode: inlining a helper that named a concept, merging unrelated functions, removing an abstraction that exists for extensibility or testability, optimizing for line count. Do not simplify code you do not understand, code that is already clean, performance-critical code where the simpler version is measurably slower, or code about to be rewritten.

## Rationalizations

- "It works, leave it": hard-to-read working code is hard to fix when it breaks.
- "Fewer lines is simpler": simplicity is comprehension speed, not line count.
- "Quickly simplify this unrelated code too": unscoped changes make noisy diffs and risk regressions.
- "The author must have had a reason": maybe, so apply Chesterton's Fence, but complexity is often just residue of iteration under pressure.
- "I'll refactor while adding the feature": mixed changes are harder to review and revert.

## Red flags

- A simplification that needs tests modified to pass, so behavior changed
- A result longer and harder to follow than the original
- Renames that follow your taste, not project conventions
- Error handling removed to make code cleaner
- Many simplifications batched into one hard-to-review commit, or refactors outside the task scope
