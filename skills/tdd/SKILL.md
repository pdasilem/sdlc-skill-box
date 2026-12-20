---
name: tdd
description: Test-driven development. Use when the user wants to build features or fix bugs test-first, mentions "red-green-refactor", or wants integration tests.
---

# Test-Driven Development

TDD is the red → green loop. This skill is the reference that makes that loop produce tests worth keeping: what a good test is, where tests go, the anti-patterns, and the rules of the loop. Every section applies on every cycle: consult them before and during the loop, not after.

When exploring the codebase, read `GLOSSARY.md` (if it exists; in an Atlas vault: the `GLOSSARY` note) so test names and interface vocabulary match the project's domain language, and respect ADRs in the area you're touching. Use the repository's own test commands (build files, wrappers, CI workflows), never an assumed default.

For a change in Rust, Java, Go or Kotlin, read only that language's file before the first test: [rust.md](references/rust.md), [java.md](references/java.md), [go.md](references/go.md), [kotlin.md](references/kotlin.md).

In a subagent you cannot reach the user: use the answers the orchestrator passed in, and return every other question this skill puts to the user to the orchestrator instead of asking it.

## What a good test is

Tests verify behavior through public interfaces, not implementation details. Code can change entirely; tests shouldn't. A good test reads like a specification: "user can checkout with valid cart" tells you exactly what capability exists, and it survives refactors because it doesn't care about internal structure.

See [tests.md](tests.md) for examples and [mocking.md](mocking.md) for mocking guidelines.

## Seams: where tests go

A **seam** is the public boundary you test at: the interface where you observe behavior without reaching inside. Tests live at seams, never against internals.

**Test only at pre-agreed seams.** Before writing any test, write down the seams under test and confirm them with the user. Seams already agreed in an approved spec or ticket count as confirmed. No test is written at an unconfirmed seam. You can't test everything, so agreeing the seams up front is how testing effort lands on the critical paths and complex logic instead of every edge case.

Ask: "What's the public interface, and which seams should we test?" Give each proposed seam a one-line note on what it catches and what it misses.

When the shape of that interface is itself in question (how deep the module is, where the seam belongs, what the interface should expose), call the Skill tool with "codebase-design" for the vocabulary. It is the shared source of the module, interface, depth, seam, adapter, leverage and locality terms, and it is a reference to consult, not a session to run.

## Scenarios: what to cover at a seam

For each behavior, walk the table and write a test for every row that can occur. Skip a row only when it cannot happen at that seam.

| Scenario | Ask |
| --- | --- |
| Happy path | Does valid input give the specified result? |
| Empty input | Null, empty, zero, missing: what happens? |
| Boundaries | Min, max, one off each side, limits and size caps |
| Error paths | Invalid input, failing dependency, timeout: is the failure reported, not swallowed? |
| Concurrency | Two callers at once, retries, duplicate delivery: is the state still correct? |

## Pyramid and sizes

Most tests small and fast, fewer at each level up: about 80% unit, 15% integration, 5% end-to-end.

| Size | Constraints | Typical |
| --- | --- | --- |
| Small | One process, no I/O, no network, no database | Pure logic, milliseconds |
| Medium | Localhost only, test database, no external services | API and component tests, seconds |
| Large | External services allowed | Critical user flows only, minutes |

Pure logic with no side effects: small. Crosses a boundary (API, database, file system): medium. A critical user flow that must work end to end: large, and few of them.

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
2. A test made easier: `.skip` or its equivalent added, a test file deleted, assertions pulled out of tests that stayed, an expected value edited to match the new output.
3. A checker silenced: a new suppression (`@ts-ignore`, `eslint-disable`, `nolint`, `#[allow]`, a coverage-ignore, a mutation-disable).
4. Work left unfinished: a stub that throws, an empty catch that turns a failure into silence, a TODO where the implementation should be.
5. An exception added to a quality bar without anyone agreeing to it.

Tightening the bar should be silent; loosening it should be loud: report it to the user.

## Rules of the loop

- **Name the break first.** Before writing a test, name the production change that would make it fail. If none comes to mind, or the only one is a deliberate decision, the test guards nothing: aim it at an observable behavior.
- **Red before green, and red for the right reason.** Write the failing test first and run it. It must fail because the behavior is missing, with the failure message of that behavior, not because of a compile error, a bad import or broken setup. A test that passes at once proves nothing. Then write only enough code to pass it. Don't anticipate future tests or add speculative features.
- **One slice at a time.** One seam, one test, one minimal implementation per cycle.
- **One mutation per new behavior.** Once green, invert one condition the new code adds (drop a negation, swap `&&` for `||`, change a boundary), run that test, then restore the file from a copy. If the test stays green it cannot fail: add the missing case. Run it on the new behavior only, not the whole suite.
- **Bugs: Prove-It.** Reproduce the bug as a failing test at a correct seam before any fix, then fix, then watch it pass. Call the Skill tool with "diagnosing-bugs" to build the loop and find the seam; its regression-test phase is this step.
- **Refactoring is not part of the loop.** It belongs to the `simplify-code` skill after the cycle, not to the red → green implementation cycle.
- **Don't re-run without a change.** After a clean run, run the same command again only after the code changed.

## Mock drift

Mock only at system boundaries (see [mocking.md](mocking.md)). A mock that returns, raises or writes something the real dependency never would makes the test pass against behavior that doesn't exist. For every mocked boundary keep one of:

- a **contract test** that runs the same cases against the real dependency (or its sandbox) and against the fake, so the two cannot diverge unnoticed;
- a **recorded fixture**: a real captured response, committed, from which the mock is built.

Where neither exists, take the mock's shape from the dependency's docs or types, and say so in the test name.

## Legacy code: characterise first

Before changing code that has no tests, write characterisation tests at its seam: feed it real inputs and pin what it does today, including odd results. They are not a spec of correct behavior; they make a behavior change visible. Change the code only after they are green, and update a pinned value only when the change is intended.
