<h1 align="center">sdlc-skill-box</h1>

<p align="center">
  Скиллы Matt Pocock и Addy Osmani в одном наборе и e2e flow для типовых сценариев работы разработчика.<br>
  Для Claude Code, Codex, Gemini CLI и любого агента с поддержкой Agent Skills.
</p>

<p align="center">
  <a href="#быстрый-старт">Установка</a> · <a href="docs/guide.ru.md">Руководство</a> · <a href="https://github.com/pdasilem/sdlc-skill-box/releases">Все релизы</a> · <a href="README.md">English</a>
</p>

<p align="center">
  <a href="https://github.com/pdasilem/sdlc-skill-box/releases/latest"><img src="https://img.shields.io/github/v/release/pdasilem/sdlc-skill-box?style=flat-square&label=Release&color=1471eb" alt="Latest release"></a>
  <a href="LICENSE"><img src="https://img.shields.io/github/license/pdasilem/sdlc-skill-box?style=flat-square&label=License&color=1471eb" alt="License"></a>
</p>

---

## Что это

- Попытка взять лучшее из двух хороших наборов скиллов и объединить их в один.
- E2E flow для разных сценариев работы разработчика. Свободный режим остаётся: любой скилл можно запускать вручную, по шагам.
- 15 flow проводят задачу одной командой: согласование flow, интервью, спецификация, реализация, ревью, релиз. Интервью, утверждения, код и документы остаются в основной сессии; субагенты делают ревью, исследования и проверки.
- Ревью по языкам: 9 языковых ревьюеров и 5 персон (код, безопасность, тесты, доступность, веб-производительность).
- Работает в Claude Code, Codex, Gemini CLI и в любом агенте с поддержкой Agent Skills. С [Atlas](https://github.com/pdasilem/elyvo-atlas/releases) задачи, документы и C4-диаграммы живут в хранилище заметок.

## Быстрый старт

1. Установите набор для своего агента (таблица ниже).
2. В корне проекта запустите `/sdlcsb-setup`: трекер (GitHub, GitLab или [Atlas](https://github.com/pdasilem/elyvo-atlas/releases)), метки, документы, диаграммы, политика комментариев, git-процесс.
3. Опишите задачу: `/flow <что нужно сделать>`. Роутер выберет flow, согласует его с вами и проведёт по шагам.

| Агент | Установка | Обновление |
|---|---|---|
| Claude Code | `/plugin marketplace add pdasilem/sdlc-skill-box`, затем `/plugin install sdlcsb@sdlc-skill-box`; из терминала то же через `claude plugin` | `/plugin`, вкладка Marketplaces, `sdlc-skill-box`, включить auto-update |
| Codex | `codex plugin marketplace add pdasilem/sdlc-skill-box`, затем `codex plugin add sdlcsb@sdlc-skill-box` | повторить установку |
| Gemini CLI | `gemini extensions install https://github.com/pdasilem/sdlc-skill-box --auto-update` | автоматически |
| Другие агенты | `npx skills add pdasilem/sdlc-skill-box -g` или `bunx skills add pdasilem/sdlc-skill-box -g` | повторить команду |

## Как это работает

```mermaid
flowchart LR
  S["/sdlcsb-setup"] --> F["/flow задача"]
  F --> G0{{"вы одобряете flow и его шаги"}} --> I["интервью и спецификация с шагами"] --> G1{{"вы утверждаете спецификацию"}}
  G1 --> M["реализация в основной сессии"]
  M --> Y["simplify-code"] --> R["одно ревью: свой ревьюер на каждую ось"] --> G4{{"вы решаете по открытым замечаниям"}} --> L["launch-check"] --> G3{{"вы решаете: go или no-go"}} --> P["pull request"] --> C["задача закрывается после слияния"]
```

Один запрос это одна задача с одной спецификацией. Работу с несколькими результатами, которые проверяются по отдельности, `flow-desk-decompose` разбивает на задачи эпика, список одобряете вы. После последнего шага код каждой задачи упрощается и проходит одно ревью: свежий ревьюер на каждую ось и каждый язык, для мелкой правки три. Вы получаете все замечания и решаете по открытым. Перед релизом - проверка перед запуском. Коммиты, пуши, PR и теги идут только так, как разрешает блок Git workflow, записанный при настройке. Любой скилл можно запустить и вручную, без flow.

## Flow

| Flow | Тип | Когда |
|---|---|---|
| [`flow-code-new-service`](skills/flow-code-new-service/SKILL.md) | code | каркас нового сервиса или системы в новом рабочем пространстве |
| [`flow-code-add-service`](skills/flow-code-add-service/SKILL.md) | code | ещё один сервис в уже настроенном рабочем пространстве |
| [`flow-code-feature`](skills/flow-code-feature/SKILL.md) | code | фича в существующем коде или задача из трекера по ключу |
| [`flow-code-port`](skills/flow-code-port/SKILL.md) | code | задача поэтапного переписывания на другом языке с тем же поведением |
| [`flow-code-fix`](skills/flow-code-fix/SKILL.md) | code | баг или небольшое изменение |
| [`flow-code-legacy`](skills/flow-code-legacy/SKILL.md) | code | код без тестов, где любая правка грозит регрессией |
| [`flow-code-refactor`](skills/flow-code-refactor/SKILL.md) | code | перестройка модуля без изменения внешнего поведения |
| [`flow-code-optimize`](skills/flow-code-optimize/SKILL.md) | code | работающая фича медленная, тяжёлая или перегружена ветвлениями |
| [`flow-code-release`](skills/flow-code-release/SKILL.md) | code | готовая работа уходит в pull request или релиз |
| [`flow-desk-decompose`](skills/flow-desk-decompose/SKILL.md) | desk | большая работа, разбитая на задачи эпика; новый сервис с нуля; перенос сервиса |
| [`flow-desk-onboard`](skills/flow-desk-onboard/SKILL.md) | desk | знакомство с проектом из одного или многих сервисов |
| [`flow-desk-audit`](skills/flow-desk-audit/SKILL.md) | desk | оценка качества кода, включая веб-производительность и доступность |
| [`flow-desk-review`](skills/flow-desk-review/SKILL.md) | desk | ревью уже написанного кода |
| [`flow-desk-triage`](skills/flow-desk-triage/SKILL.md) | desk | очередь входящих багов, запросов и чужих PR |
| [`flow-desk-document`](skills/flow-desk-document/SKILL.md) | desk | документация фичи, модуля или API |

Code-flow меняют код, desk-flow дают знания, решения или документы.

## Скиллы

56 скиллов: 41 по задачам ниже и 15 flow.

<details>
<summary><b>Настройка и маршрутизация</b> (2)</summary>

| Скилл | Что делает |
|---|---|
| [`sdlcsb-setup`](skills/sdlcsb-setup/SKILL.md) | Один раз настраивает проект: трекер, метки, документы, диаграммы, политику комментариев, git-процесс |
| [`flow`](skills/flow/SKILL.md) | Роутер: по запросу выбирает один из 15 flow и запускает его |

</details>

<details>
<summary><b>Интервью</b> (6)</summary>

| Скилл | Что делает |
|---|---|
| [`grilling`](skills/grilling/SKILL.md) | Движок интервью: раунды пронумерованных вопросов с рекомендуемыми ответами |
| [`grill-me`](skills/grill-me/SKILL.md) | То же интервью без записей |
| [`grill-with-docs`](skills/grill-with-docs/SKILL.md) | Интервью, которое пишет термины в GLOSSARY и решения в ADR |
| [`idea-refine`](skills/idea-refine/SKILL.md) | Превращает сырую идею в чёткую концепцию |
| [`doubt-driven-development`](skills/doubt-driven-development/SKILL.md) | Состязательная проверка каждого нетривиального решения в свежем контексте |
| [`wait-what`](skills/wait-what/SKILL.md) | Пересказывает последнее сообщение простым языком |

</details>

<details>
<summary><b>Спека</b> (1)</summary>

| Скилл | Что делает |
|---|---|
| [`to-spec`](skills/to-spec/SKILL.md) | Превращает разговор в спецификацию с шагами работы; утверждение только в следующем ходу |

</details>

<details>
<summary><b>Реализация</b> (3)</summary>

| Скилл | Что делает |
|---|---|
| [`implement`](skills/implement/SKILL.md) | Делает одну задачу по утверждённой спецификации, по шагам и через тесты, в конце ревью |
| [`tdd`](skills/tdd/SKILL.md) | Цикл red-green по утверждённому списку тестов: антипаттерны, floor-guard, правила хороших тестов, справочники по Rust, Java, Go и Kotlin |
| [`simplify-code`](skills/simplify-code/SKILL.md) | Упрощает недавно изменённый код без изменения поведения |

</details>

<details>
<summary><b>Ревью и релиз</b> (4)</summary>

| Скилл | Что делает |
|---|---|
| [`review-code`](skills/review-code/SKILL.md) | Одно ревью на задачу, свежий ревьюер на каждую ось и язык, меньший набор для мелкой правки, режим только отчёта |
| [`launch-check`](skills/launch-check/SKILL.md) | Параллельные ревьюеры или запись о ревью задачи, чек-лист безопасности, go или no-go и план отката |
| [`pr`](skills/pr/SKILL.md) | Пишет заголовок и описание pull request: что вносит изменение и почему |
| [`retro`](skills/retro/SKILL.md) | Ретроспектива сессии для окружения агента |

</details>

<details>
<summary><b>Входные точки</b> (4)</summary>

| Скилл | Что делает |
|---|---|
| [`triage`](skills/triage/SKILL.md) | Проводит входящие задачи и PR по ролям триажа |
| [`diagnosing-bugs`](skills/diagnosing-bugs/SKILL.md) | Цикл диагностики сложных багов и регрессий; останавливается после трёх неудачных исправлений |
| [`research`](skills/research/SKILL.md) | Фоновое исследование по первоисточникам, итог - заметка со ссылками |
| [`improve-codebase-architecture`](skills/improve-codebase-architecture/SKILL.md) | Ищет, где углубить модули, и прорабатывает выбранный вариант |

</details>

<details>
<summary><b>Инструменты</b> (8)</summary>

| Скилл | Что делает |
|---|---|
| [`prototype`](skills/prototype/SKILL.md) | Одноразовый прототип, отвечающий на вопрос дизайна |
| [`handoff`](skills/handoff/SKILL.md) | Документ передачи работы в другую сессию |
| [`domain-modeling`](skills/domain-modeling/SKILL.md) | Пишет термины в GLOSSARY и решения в ADR |
| [`codebase-design`](skills/codebase-design/SKILL.md) | Общий словарь для глубоких модулей |
| [`to-questionnaire`](skills/to-questionnaire/SKILL.md) | Превращает решение, которое нельзя принять одному, в опросник |
| [`wizard`](skills/wizard/SKILL.md) | Интерактивный bash-мастер для шагов, которые может сделать только человек |
| [`teach`](skills/teach/SKILL.md) | Учит навыку или понятию прямо в этом проекте |
| [`writing-for-agents`](skills/writing-for-agents/SKILL.md) | Правила стиля для документов, которые читают агенты |

</details>

<details>
<summary><b>Качество и инженерные дисциплины</b> (13)</summary>

| Скилл | Что делает |
|---|---|
| [`constraint-driven-development`](skills/constraint-driven-development/SKILL.md) | Записывает планку качества как договор и следит за ней |
| [`security-and-hardening`](skills/security-and-hardening/SKILL.md) | Защищает код от уязвимостей |
| [`performance-optimization`](skills/performance-optimization/SKILL.md) | Сначала измерение, потом оптимизация фронтенда, бэкенда и запросов |
| [`accessibility-engineering`](skills/accessibility-engineering/SKILL.md) | Аудит и исправления по WCAG 2.2 AA |
| [`frontend-ui-engineering`](skills/frontend-ui-engineering/SKILL.md) | Готовые к продакшену, доступные, адаптивные интерфейсы |
| [`browser-testing-with-devtools`](skills/browser-testing-with-devtools/SKILL.md) | Тесты в настоящем браузере через Chrome DevTools MCP |
| [`ci-cd-and-automation`](skills/ci-cd-and-automation/SKILL.md) | Пайплайны, quality gates, стратегии деплоя |
| [`deprecation-and-migration`](skills/deprecation-and-migration/SKILL.md) | Вывод из эксплуатации и миграции, expand and contract |
| [`observability-and-instrumentation`](skills/observability-and-instrumentation/SKILL.md) | Логи, метрики, трассировка и алерты |
| [`api-and-interface-design`](skills/api-and-interface-design/SKILL.md) | Публичные API и контракты между сервисами |
| [`source-driven-development`](skills/source-driven-development/SKILL.md) | Опирает решения на официальную документацию |
| [`context-engineering`](skills/context-engineering/SKILL.md) | Решает, что загрузить в контекст агента |
| [`git-workflow-and-versioning`](skills/git-workflow-and-versioning/SKILL.md) | Ветки, атомарные коммиты, pull request |

</details>

## Агенты

5 персон: `code-reviewer`, `security-auditor`, `test-engineer`, `accessibility-auditor`, `web-performance-auditor`. 9 языковых ревьюеров: Go, Java, Kotlin, Python, FastAPI, Rust, TypeScript, React, Flutter. SQL и миграции проверяет ревьюер языка, которому они принадлежат, по разделу «SQL and migrations» скилла `review-code`. Файлы агентов - в [agents/](agents).

## Atlas и C4 (необязательно)

С [Atlas](https://github.com/pdasilem/elyvo-atlas/releases) задачи, глоссарий, ADR и спецификации хранятся заметками в хранилище, а LikeC4-диаграммы ведутся в двух слоях: `fact/` - как устроен код сейчас, `plan/` - целевое состояние. Flow рисуют факт при знакомстве с проектом, проектируют изменения в плане, привязывают их к задачам и сверяют план с фактом на ревью и релизе. Скиллы диаграмм ставит сам [Atlas](https://github.com/pdasilem/elyvo-atlas/releases) в настройках LikeC4.

## Версии

Что изменилось - в [CHANGELOG.md](CHANGELOG.md), сборки - на странице [релизов](https://github.com/pdasilem/sdlc-skill-box/releases).

## Руководство

[docs/guide.ru.md](docs/guide.ru.md): все скиллы, каждый flow со схемой и контрольными точками, работа с [Atlas](https://github.com/pdasilem/elyvo-atlas/releases) и C4. На английском: [docs/guide.md](docs/guide.md).

## Авторы и лицензия

MIT, см. [LICENSE](LICENSE). Набор включает материалы [mattpocock/skills](https://github.com/mattpocock/skills) (Matt Pocock), [addyosmani/agent-skills](https://github.com/addyosmani/agent-skills) (Addy Osmani) и языковых ревьюеров из affaan-m/ECC. Все три проекта под MIT, тексты лицензий - в [NOTICE](NOTICE).
