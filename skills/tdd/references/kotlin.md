# Kotlin

- **Runner**: JUnit Jupiter or Kotest, through Gradle. One JUnit test: `./gradlew test --tests 'ClassName.methodName'`.
- **Parametrised**: Kotest data-driven tests. `withData(...)` works in every spec style; Kotest 6 adds style-specific `withTests` (leaf rows) and `withContexts` (groups), built into the engine, so no separate datatest artifact. With JUnit: `@ParameterizedTest` as in Java.
- **Property**: Kotest `checkAll` (the body asserts) or `forAll` (the body returns a Boolean), with `Arb` generators such as `Arb.int(1..100)`; 1000 iterations by default.
- **Time**: kotlinx-coroutines-test `runTest` runs on virtual time and skips `delay`. Coroutines launched inside it wait for the scheduler: `advanceUntilIdle()` runs everything, `advanceTimeBy(d)` runs tasks due strictly before `d` (then `runCurrent()` for those due at `d`), `currentTime` reads the virtual clock. `Dispatchers.IO` and `Dispatchers.Default` keep real time: a rule that depends on time takes the dispatcher as a parameter, which production code passes too, and the test passes `StandardTestDispatcher(testScheduler)`; replace Main with `Dispatchers.setMain`.
- **Flows**: Turbine. `flow.test { awaitItem(); awaitComplete() }`; an event left unconsumed fails the test, `cancelAndIgnoreRemainingEvents()` ends it on purpose.
- **Coverage**: Kover. `./gradlew koverHtmlReport`, `koverXmlReport`, `koverVerify` for the rules; in a multi-module build call them by full path (`:koverHtmlReport`).
