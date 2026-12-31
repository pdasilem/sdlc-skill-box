---
name: tdd
description: Test-driven development. Use when the user wants to build features or fix bugs test-first, mentions "red-green-refactor", or wants integration tests.
---

# Test-Driven Development

TDD is the red → green loop. This skill is the reference that makes that loop produce tests worth keeping: which rules get tests, the approved test list, what a good test is, where tests go, the anti-patterns, and the rules of the loop. Every section applies on every cycle: consult them before and during the loop, not after.

When exploring the codebase, read `GLOSSARY.md` (if it exists; in an Atlas vault: the `GLOSSARY` note) so test names and interface vocabulary match the project's domain language, and respect ADRs in the area you're touching. Use the repository's own test commands (build files, wrappers, CI workflows), never an assumed default.

For a change in Rust, Java, Go or Kotlin, read only that language's file before the first test: [rust.md](references/rust.md), [java.md](references/java.md), [go.md](references/go.md), [kotlin.md](references/kotlin.md).

In a subagent you cannot reach the user: use the answers the orchestrator passed in, and return every other question this skill puts to the user to the orchestrator instead of asking it.

## Rules that get tests

A **rule** is a decision the program makes: what to choose, compute, allow or reject, which state to move to, how to answer an error. A rule gets a test when its result depends on a combination of conditions, the order of events or state; so does a requirement of an external service. Every such rule has a test: without it the work is unfinished. A rule about who may do what (access, permissions) always gets a test, even with one condition.

No test for a single limit on a value, a single default, a fall back to default values, plain saving of values and reading them back, a table of constants or a lookup in it, an error in a label or a setting, or a typo. No test checks that an element exists, a label, a mock or another library.

When conditions decide what is kept, that is a rule and gets a test: an added item stays, a removed one does not come back. A table that says who may do what (roles, permissions) is an access rule and gets a test, although a table of constants gets none.

## Test list

Tests come only from a list the user approved: the `## Tests` table of the spec, or the Tests point of a short spec.

| Rule | Input | Expected result |
| --- | --- | --- |

Under the table, a `No test` line names the rules that need none, each with the reason. A change with no rule to test has an empty list.

- No approved list (a direct call of this skill or of `diagnosing-bugs`, approved review findings, a spec without the list, a triage brief): show the list in chat in this form and wait for the user's yes. Without it write no tests.
- You need a test that is not on the list, or find a rule the list misses: stop, show the rule and the test, and ask.
- After the user's yes in chat, the main session adds exactly the approved row to the Tests table or Tests point of the spec before it dispatches anyone: the one addition an approved spec takes during the work on its task. With no spec, it writes the approved list into the task; with no task (a direct call of this skill outside any flow), the list stays in the chat. A subagent returns the row to the orchestrator and does not write it.
- A bug in a rule that gets a test: the list has a test that repeats the bug. A bug in what gets no test, such as a single limit or a default, gets no regression test: the spec, or with no spec the report, says "no test" with the reason.
- Existing tests that break this skill: leave them and name them in the report; delete them only on the user's word. When your change breaks one, show it to the user. When the project has the floor guard, the change that makes an approved deletion adds a line with the file to `.constraintsignore`.
- A coverage or mutation threshold counts only when the user named it. Short of it, show the rules without a test and ask; write no test for the number.

## What a good test is

- It fails when the rule is broken, and survives a rewrite of the code that keeps the behavior.
- Its expected result comes from the spec or the docs, not from the code.
- It checks behavior from outside the module.
- It repeats no other test: different inputs of one rule are one table in one test.
- Its name says the rule in the user's words.

"Which break would fail it" does not decide whether a test is needed: every test answers that.

See [tests.md](tests.md) for examples and [mocking.md](mocking.md) for mocking guidelines.

## Seams: where tests go

A **seam** is the public boundary you test at: the interface where you observe behavior without reaching inside. Tests live at seams, never against internals.

A rule of one module gets a unit test of that module; an integration test is for a result that depends on several modules.

When the shape of that interface is itself in question (how deep the module is, where the seam belongs, what the interface should expose), call the Skill tool with "codebase-design" for the vocabulary. It is the shared source of the module, interface, depth, seam, adapter, leverage and locality terms, and it is a reference to consult, not a session to run.

## Scenarios: where to look for forgotten rules

For each behavior, walk the table. A row that reveals a rule missing from the list is a question for the user.

| Scenario | Ask |
| --- | --- |
| Happy path | Does valid input give the specified result? |
| Empty input | Null, empty, zero, missing: what happens? |
| Boundaries | Min, max, one off each side, limits and size caps |
| Error paths | Invalid input, failing dependency, timeout: is the failure reported, not swallowed? |
| Concurrency | Two callers at once, retries, duplicate delivery: is the state still correct? |

## Sizes

| Size | Constraints | Typical |
| --- | --- | --- |
| Small | One process, no I/O, no network, no database | Pure logic, milliseconds |
| Medium | Localhost only, test database, no external services | API and component tests, seconds |

Pure logic with no side effects: small. Crosses a boundary (API, database, file system): medium. No test uses real time, sleeps or the network beyond localhost. The code takes the clock as a parameter only when the rule itself depends on time (a session expires after 30 minutes): an ordinary parameter that production code passes too.

## Anti-patterns

- **Implementation-coupled**: mocks internal collaborators, tests private methods, or verifies through a side channel (querying the database instead of using the interface). The tell: the test breaks when you refactor but behavior hasn't changed.
- **Tautological**: the assertion recomputes the expected value the way the code does (`expect(add(a, b)).toBe(a + b)`, a snapshot derived by hand the same way, a constant asserted equal to itself), so it passes by construction and can never disagree with the code. Expected values must come from an independent source of truth: a known-good literal, a worked example, the spec.
- **Mock drift**: see Mock drift below.
- **Horizontal slicing**: writing all tests first, then all implementation. Bulk tests verify _imagined_ behavior: you test the _shape_ of things rather than user-facing behavior, the tests go insensitive to real changes, and you commit to test structure before understanding the implementation. Work in **vertical slices** instead: one test → one implementation → repeat, each test a **tracer bullet** that responds to what the last cycle taught you.
- **Flaky**: depends on time, order, or shared state. Pin the clock, seed randomness, isolate state; never fix it with a sleep.
- **Snapshot abuse**: large snapshots nobody reviews. Assert the specific values that matter.
- **Change detector**: asserts a value that changes only on purpose: a constant, message wording, private structure. It fails on every redesign and passes every bug; assert the behavior that depends on the value (a failing call is retried 5 times, not `MAX_RETRIES == 5`).
- **Source reading**: greps or parses the code's source text instead of running it. Run the code on controlled input and assert its outputs, side effects or exit code.
- **Framework test**: checks what the framework or library already guarantees. Test the contract your code makes at its boundary: the route it registers, the query it emits, the payload it produces.
- **Mock assertion**: asserts on the mock itself (that it exists, renders, or returns what it was told to). It passes whenever the mock is present; assert the real component's behavior.
- **Test-only production code**: a method, constructor or flag in production code that only tests call. Put it in test utilities; production code carries production paths only.

## Never make a test pass by making it weaker

Never skip, disable, delete, or loosen a test or an assertion to get green. A failing test is either right (fix the code) or wrong (fix the test in its own change, with the reason in the commit message). Before declaring done, scan your diff for these moves:

1. A threshold lowered, or a check removed from the fast stage.
2. A test made easier: `.skip` or its equivalent added, a test or a test file deleted without the user's word, assertions pulled out of tests that stayed, an expected value edited to match the new output.
3. A checker silenced: a new suppression (`@ts-ignore`, `eslint-disable`, `nolint`, `#[allow]`, a coverage-ignore, a mutation-disable).
4. Work left unfinished: a stub that throws, an empty catch that turns a failure into silence, a TODO where the implementation should be.
5. An exception added to a quality bar without anyone agreeing to it.

Tightening the bar should be silent; loosening it should be loud: report it to the user.

## Rules of the loop

- **Red before green, and red for the right reason.** Write the failing test of a listed rule before the code of that rule and run it. It must fail because the behavior is missing, with the failure message of that behavior, not because of a compile error, a bad import or broken setup. A test that passes at once proves nothing. Then write only enough code to pass it. Don't anticipate future tests or add speculative features.
- **One slice at a time.** One rule, one test, one minimal implementation per cycle.
- **One mutation per new behavior.** Once green, invert one condition the new code adds (drop a negation, swap `&&` for `||`, change a boundary), run that test, then restore the file from a copy. If the test stays green it cannot fail: strengthen the input of that approved test. Run it on the new behavior only, not the whole suite.
- **Property and fuzz tests** only where a row of the list calls for one.
- **Bugs: Prove-It.** For a bug in a rule that gets a test, reproduce it as the listed failing test at a correct seam before any fix, then fix, then watch it pass. Call the Skill tool with "diagnosing-bugs" to build the loop and find the seam; its regression-test phase is this step.
- **Refactoring is not part of the loop.** It belongs to the review stage (see the `review-code` skill), not the red → green implementation cycle.
- **Don't re-run without a change.** After a clean run, run the same command again only after the code changed.

## Mock drift

Mock only at system boundaries (see [mocking.md](mocking.md)). A mock that returns, raises or writes something the real dependency never would makes the test pass against behavior that doesn't exist. Build the stub of an external service from its docs or from a recorded fixture (a real captured response, committed), and make it require what the real service requires.

## Legacy code: characterise first

Before changing code that has no tests, list the rules of its current behavior in the test list form and get the user's approval; then write characterisation tests at its seam that pin what it does today, including odd results. Here alone the expected result comes from the code. They are not a spec of correct behavior; they make a behavior change visible. Change the code only after they are green, and update a pinned value only when the change is intended.
