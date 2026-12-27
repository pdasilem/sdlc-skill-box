# Rust

- **Runner**: `cargo test`, or `cargo nextest run` where the repository uses nextest. One test: `cargo test <name> -- --exact`, or `cargo nextest run -- --exact <name>`.
- **Parametrised**: `rstest`. One `#[rstest]` function with a `#[case(input, expected)]` line per row, literal expected values; each case runs and reports as its own test. Name a case with `#[case::empty(...)]`.
- **Property**: `proptest!` with `arg in strategy` parameters and `prop_assert!` / `prop_assert_eq!`; a failure shrinks to a minimal input. Assert an invariant of your own logic: an encode/decode pair you wrote, an ordering, a bound.
- **Time**: async code runs under `#[tokio::test(start_paused = true)]` or calls `tokio::time::pause()`; both need tokio's `test-util` feature. Paused time jumps to the next timer whenever the runtime is idle, and `tokio::time::advance(d)` moves it on by `d`. Only tokio timers and `tokio::time::Instant` follow the paused clock; `std::time::Instant` keeps real time, so the code under test reads time through tokio. Sync code takes the clock as a parameter or a trait only when the rule depends on time; production code passes it too, and the test passes a fixed one.
- **Coverage**: `cargo llvm-cov`; `--html` writes `target/llvm-cov/html`, and `cargo llvm-cov nextest` runs the suite through nextest.
