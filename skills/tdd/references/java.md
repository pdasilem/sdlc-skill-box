# Java

- **Runner**: JUnit Jupiter. Gradle: `./gradlew test --tests 'ClassName.methodName'`. Maven: `mvn test -Dtest='ClassName#methodName'`.
- **Parametrised**: `@ParameterizedTest` with `@CsvSource` for literal rows, or `@MethodSource` naming a static factory that returns `Arguments`.
- **Property**: jqwik on the JUnit Platform: a `@Property` method whose parameters carry `@ForAll`; `@Provide` supplies a custom `Arbitrary`.
- **Time**: only a rule that depends on time takes a `java.time.Clock` parameter, which production code passes too (`Clock.systemUTC()`); the test passes `Clock.fixed(instant, zone)` and builds a new fixed clock to move time on.
- **Spring slices**: `@WebMvcTest(SomeController.class)` starts only the web layer for that controller, driven through `MockMvcTester`; `@DataJpaTest` starts only JPA. Give a slice a real database with a Testcontainers field annotated `@Container` and `@ServiceConnection` (module `spring-boot-testcontainers`), and keep it on `@DataJpaTest` with `@AutoConfigureTestDatabase(replace = Replace.NONE)`. Replace a boundary bean with a mock through Spring Framework's `@MockitoBean`, the current annotation for bean mocks in a test context.
- **Coverage**: JaCoCo. Gradle: the `jacoco` plugin, `./gradlew test jacocoTestReport`. Maven: `jacoco-maven-plugin` with its `report` goal.
