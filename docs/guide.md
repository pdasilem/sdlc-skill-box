# SDLC skill box (sdlcsb): guide

> **Agent: stop here.** This guide is written for people. Read no further: your rules are in the skills. To pick a flow, read `flow/SKILL.md` of the pack; every flow starts with `flow/START.md`.

This guide describes the sdlcsb pack as it is built: what it is, which skills and agents it ships, how the 15 flows run, how it works with Atlas and C4 diagrams, and how to install and update it. Every claim was checked against the skill files of the pack; the details of a skill are in its `SKILL.md`.

## 1. What the SDLC skill box is

sdlcsb is a spec-driven SDLC skill pack for coding agents: one skill per job, 15 flows for code and desk work, and reviewer agents for the main languages. Every flow starts with an agreement: the agent names the type and size of the task, the flow and its steps, and waits for your approval. Then comes an interview, a written spec with the steps of the work, your explicit approval, implementation, review, and for releases a launch check. A flow stops at every human decision and waits for an explicit answer; silence is not approval.

**Where it comes from.** The pack is assembled from two public packs, Matt Pocock `mattpocock/skills` and Addy Osmani `addyosmani/agent-skills`, from their forks with Atlas edits (branch `atlas`, pinned by commit in `src/manifest.json`). Where both packs had a skill for the same job, one assembled skill replaced them: `tdd`, `review-code`, `implement`, `to-spec`, `diagnosing-bugs`. `launch-check` and `simplify-code` are assembled from Osmani's skills and commands, `pr` from both packs. The language reviewer agents are adapted from the ECC pack of Affaan Mustafa. The flows, the router and `sdlcsb-setup` are the pack's own. Atlas support means: Atlas as a tracker (notes in a vault) and LikeC4 plan and fact diagrams used in planning, implementation and review (section 5). GitHub and GitLab trackers work without Atlas.

**Base model: the workspace.**

- The unit of context is the workspace root: the folder with all related repositories of one system (services, config repos, charts, clients). Start the agent from the root so it sees the links between code, configs, contracts and deployment.
- Run `sdlcsb-setup` once in the root. It explores the workspace, asks one section at a time with a recommended answer, shows the draft and writes only after you confirm.
- It writes an `## Agent skills` block into `CLAUDE.md` (Claude Code) or `AGENTS.md` (other agents). The block points at: the issue tracker (GitHub through `gh`, GitLab through `glab`, or Atlas; other trackers are not supported), the triage labels (default `needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`), the domain docs (single or multi-context), the architecture diagrams (only with the Atlas tracker or when the diagrams already live in an Atlas vault, and only when the Atlas LikeC4 tools and the Atlas diagram skills are installed; without those skills setup skips the question and tells you that Atlas installs them from its LikeC4 settings), the comment policy (default: no comments in code), the git workflow and the large-output rule (only when the context-mode tools exist).
- The git workflow is asked one question at a time, proposing what the repository's log, branches and tags show: commit message format, whether the agent may commit and push, whether it opens pull or merge requests and their format, the branching model, the tag format (for example `0.1.0` or `v0.1.0`). Skills that commit, push, open a pull or merge request or tag follow this block; without it they ask you once per run, before the first git action, whether to commit, push, open a pull or merge request and tag, and when tagging, in what format; a flow asks in the main session before it dispatches the work and passes the answer to every subagent.
- The tracker, label and domain documents go to `docs/agents/`; with Atlas they are notes in the vault `docs/agents` folder and nothing is written to the project `docs/`.
- `GLOSSARY` and ADRs are not created up front: `grill-with-docs` writes them through `domain-modeling` when a term or decision settles.
- Flows and skills read these pointers; they never invent label names. When the block is missing, run `sdlcsb-setup` first.

Skills that run only when you call them by name: `flow` and all 15 flows, `sdlcsb-setup`, `to-spec`, `implement`, `launch-check`, `simplify-code`, `grill-me`, `grill-with-docs`, `handoff`, `improve-codebase-architecture`, `retro`, `triage`, `teach`, `to-questionnaire`, `wait-what`. The other skills the agent may also pick up on its own. In Claude Code the plugin prefix applies to names (for example `sdlcsb:flow`).

## 2. Skills in brief

```mermaid
mindmap
  root((sdlcsb))
    Setup and routing
      sdlcsb-setup
      flow
    Interview
      grilling
      grill-me
      grill-with-docs
      idea-refine
      doubt-driven-development
      wait-what
    Spec
      to-spec
    Implementation
      implement
      tdd
      simplify-code
    Review and release
      review-code
      launch-check
      pr
      retro
    On-ramps
      triage
      diagnosing-bugs
      research
      improve-codebase-architecture
    Tools
      prototype
      handoff
      domain-modeling
      codebase-design
      to-questionnaire
      wizard
      teach
      writing-for-agents
    Quality and engineering disciplines
      constraint-driven-development
      security-and-hardening
      performance-optimization
      accessibility-engineering
      frontend-ui-engineering
      browser-testing-with-devtools
      ci-cd-and-automation
      deprecation-and-migration
      observability-and-instrumentation
      api-and-interface-design
      source-driven-development
      context-engineering
      git-workflow-and-versioning
    Flows
      flow
      code flows
      desk flows
    Agents
      code-reviewer
      security-auditor
      test-engineer
      accessibility-auditor
      web-performance-auditor
      language reviewers
```

The 15 flows and the router are in section 3, the agents are below the tables.

### Setup and routing

| Skill | What it does | When |
|---|---|---|
| `sdlcsb-setup` | Writes the per-workspace configuration (the Agent skills block, tracker, labels, domain docs, diagrams, comment policy, git workflow, large-output rule) | Once, in the workspace root, before the first flow |
| `flow` | Router: reads the request, picks one of the 15 flows and runs it from the start agreement; with no fitting flow it shows the scenarios or names the skills to run | Start of any task you cannot place yourself |

### Interview

| Skill | What it does | When |
|---|---|---|
| `grilling` | The interview engine: rounds of numbered questions with a recommended answer for each, over the frontier of the decision tree; facts are looked up by subagents, decisions are yours | Called by grill-me and grill-with-docs |
| `grill-me` | The interview without records | No working directory: a plan, a design, a text |
| `grill-with-docs` | The interview that also records terms in GLOSSARY and decisions as ADRs (through domain-modeling); with Atlas diagrams it runs architecture-plan Design for each resolved decision | Any idea or task in a working directory |
| `idea-refine` | Turns a raw idea into a sharp concept through divergent and convergent thinking | The idea is still vague |
| `doubt-driven-development` | Subjects every non-trivial decision to a fresh-context adversarial review before it stands | Stakes are high or the code is unfamiliar |
| `wait-what` | Re-pitches the last message in simple technical English with the glossary vocabulary | The agent lost you |

### Spec

| Skill | What it does | When |
|---|---|---|
| `to-spec` | Turns the conversation into a spec in the body of its task, with the test list (rule, input, expected result), the Steps of the work and boundaries (Always, Ask first, Never); a short spec (cause, behaviour, files, what does not change, tests) for flow-code-fix and a local change in flow-code-optimize; a change matrix when the calling flow asks for it; a builder check of every full spec (a fresh subagent reads the draft as an implementer who cannot ask, and its questions come to you before the spec is shown); approval only in a later turn than the draft, then the task gets ready-for-agent; a delta spec for a shipped feature; with Atlas diagrams runs Design, quotes plan ids and after the approval runs Tie to tickets | After the interview |

### Implementation

| Skill | What it does | When |
|---|---|---|
| `implement` | One task by its approved spec: checks that the task has a spec of its own and the role ready-for-agent, takes it, goes through the Steps (step, check, commit, checkbox), continues interrupted work at the first step without a checkbox, then runs `simplify-code` and the one review of the task, and waits for your decision on the open findings; does not close the task | Runs in the main session; a single step may go to a subagent |
| `tdd` | Red-green loop from the approved test list; what a rule is and what gets no test, good-test rules, the scenario table as a hint for forgotten rules, anti-patterns (no change detectors, source reading, framework tests, mock assertions or test-only production code), floor-guard moves, characterisation tests for legacy code from an approved list of current rules; for Rust, Java, Go and Kotlin a language reference read only for that language | Building test-first or fixing a bug with a reproducing test |
| `simplify-code` | Simplifies recently changed code while preserving exact behavior: Osmani's code-simplification with four questions added. The whole of it runs in one fresh subagent. Full form: four searchers look for repeats of what the project already has, needless complexity, wasted work and a fix in the wrong place; the subagent applies the findings one at a time, runs only the tests of the touched place after each and the full suite once at the end. Short form, in flow-code-fix: one pass over Osmani's list, no searchers | In every task that changes code, after the last step and before the review |

### Review and release

| Skill | What it does | When |
|---|---|---|
| `review-code` | One review per task by fresh-context reviewers, one per axis (standards, spec, security, architecture) and one per language; a small change gets standards, spec and security. Critical and Required findings are fixed on top without a second review, then you get every finding and decide on the open ones; a report-only mode changes nothing (section 6) | At the end of implement; called by the flows (section 6) |
| `launch-check` | Parallel code, security, test and language reviewers and the pre-launch checklist with the security checklist of security-and-hardening, merged into a go or no-go with a rollback plan; with a review record of the task it takes its findings and starts no reviewer (section 6) | Before production |
| `pr` | Writes the title and body of a pull request: what the change brings and why, with no diagrams, test reports or risk ratings | When a pull request is written |
| `retro` | Retrospective of a session: what to change in the agent environment (checks, standards, pointers) so the next run goes better | End of a session |

### On-ramps

| Skill | What it does | When |
|---|---|---|
| `triage` | Moves issues and external PRs through triage roles, verifies them, writes agent briefs | Items you did not create |
| `diagnosing-bugs` | Diagnosis loop for hard bugs and performance regressions: reproduce, measure, list the differences from similar working code, bisect; after three failed fixes it stops and brings the shared assumption or the architecture to you; error output is treated as untrusted data | Something is broken, flaky or slow and the cause is unknown |
| `research` | A background agent investigates a question against primary sources and writes a cited note (with Atlas: a note in docs/research) | Choosing a library, stack or pattern; mapping links between services |
| `improve-codebase-architecture` | Scans for deepening opportunities, presents them as an HTML report, then grills through the one you pick | Module boundaries are shallow or leaky |

### Tools

| Skill | What it does | When |
|---|---|---|
| `prototype` | A throwaway prototype that answers a design question: a state model, business logic or the look of a UI | A question you cannot settle in words |
| `handoff` | Compacts the conversation into a handoff document for another session, with suggested skills | Moving to a fresh session |
| `domain-modeling` | Writes terms into GLOSSARY and decisions as ADRs | Called by the interview skills when a term or decision settles |
| `codebase-design` | Shared vocabulary of deep modules: interface, depth, seam, adapter, leverage, locality | Designing or improving a module interface |
| `to-questionnaire` | Turns a decision you cannot make alone into a questionnaire for another person | You need another person's answer |
| `wizard` | Generates an interactive bash wizard for steps only a human can do (consoles, secrets, one-off migrations) | Skip it when the agent can do the step itself |
| `teach` | Teaches you a new skill or concept inside this workspace | You want to learn, not to build |
| `writing-for-agents` | Style guide for documents agents read: skills, AGENTS.md, CLAUDE.md | Writing or editing steering files |

### Quality and engineering disciplines

| Skill | What it does | When |
|---|---|---|
| `constraint-driven-development` | Writes the quality bar as a contract (CONSTRAINTS.md), supplies default thresholds (none for coverage or mutation) and watches the diff for a weakened bar | Legacy, onboarding, audits |
| `security-and-hardening` | Hardens code against vulnerabilities: input, authentication, storage, integrations, OWASP Top Ten | Code that takes untrusted data or manages sessions; audits |
| `performance-optimization` | Measures first, then optimizes frontend, backend, queries; spawns the web-performance-auditor agent for a Core Web Vitals audit | Slow code, regressions, N+1 queries |
| `accessibility-engineering` | Audits for WCAG 2.2 AA (axe-core, pa11y, audit script) and remediates; spawns the accessibility-auditor agent for a deep review | A page or component before shipping |
| `frontend-ui-engineering` | Builds production-quality, accessible, responsive UIs | Building or changing interfaces |
| `browser-testing-with-devtools` | Tests in a real browser through the Chrome DevTools MCP: DOM, console, network, profiling | Anything that runs in a browser |
| `ci-cd-and-automation` | Sets up pipelines, quality gates and deployment strategies | Creating or changing CI/CD |
| `deprecation-and-migration` | Deprecation and migration, including expand and contract schema changes | Removing or replacing a system, API or column |
| `observability-and-instrumentation` | Logging, metrics, tracing and alerting so production behaviour is diagnosable | Shipping anything that runs in production |
| `api-and-interface-design` | Stable API and module-boundary design | New endpoints, contracts between modules |
| `source-driven-development` | Grounds each decision in official documentation read through the session fetch tool | Correctness depends on a framework or library |
| `context-engineering` | Sets up agent context: rules files, what to load, when to reset | Output quality degrades or a new project starts |
| `git-workflow-and-versioning` | Branching, atomic commits, splitting a messy working tree, pull requests, parallel streams | Any change that is committed |

### Agents

Reviewer and auditor personas that the skills run as fresh-context subagents. Shipped as agent files for Claude Code and Gemini; other agents get the persona text inline from the skill (a fresh subagent is given `agents/<name>.md`, or the persona runs in the main session when there are no subagents).

| Agent | Role | Used by |
|---|---|---|
| `code-reviewer` | Five-axis review: correctness, readability, architecture, security, performance. Also the persona of the standards, spec and architecture reviewers, and the fallback for unknown file types | review-code, launch-check |
| `security-auditor` | Vulnerabilities and threat model: OWASP Top 10, secrets, authentication and authorization, dependency CVEs | review-code, launch-check |
| `test-engineer` | Test review against the test list: rules without a test, tests without a rule | launch-check |
| `accessibility-auditor` | Deep WCAG audit with scorecard and remediation | accessibility-engineering |
| `web-performance-auditor` | Core Web Vitals, loading, rendering and network audit | performance-optimization |
| 9 language reviewers | Language-specific correctness, idioms and performance on the diff the brief gives; format and lint checks run on the changed files only; see the table below | review-code, launch-check |

**How a language reviewer is picked.** `review-code` and `launch-check` look at the extensions in the diff and start one reviewer per language present:

| Files | Agent |
|---|---|
| `.go` | `go-reviewer` |
| `.java` | `java-reviewer` |
| `.kt`, `.kts` | `kotlin-reviewer` |
| `.py` | `python-reviewer` (`fastapi-reviewer` when FastAPI is imported) |
| `.rs` | `rust-reviewer` |
| `.ts`, `.tsx`, `.js`, `.jsx` | `typescript-reviewer` (`react-reviewer` too for React `.tsx` and `.jsx`) |
| `.dart` | `flutter-reviewer` |
| anything else | `code-reviewer` |

`.sql` files and migrations have no reviewer of their own: `review-code` pastes its SQL and migrations section (lock-safe DDL, applied migrations never edited, indexed foreign keys, parameterised queries, keyset paging on large tables, types that fit the data, a way back for every migration) into the brief of the reviewer for the language that owns the migrations, or of the standards reviewer when there is none. The reviewer reads the diff only and never connects to a database.

Every agent labels its findings with the `review-code` severities Critical, Required, Optional and Nit and ends with approve or request changes (request changes on any Critical or Required finding). A Critical finding, red CI or a merge conflict is reported and the review goes on.

In `launch-check` a reviewer you defined yourself in `.claude/agents/` or `~/.claude/agents/` takes precedence over the pack's reviewer of the same name.

## 3. Flows

`flow` is the router. It reads your request, picks exactly one flow and runs it. When two flows fit it asks. A flow called directly works the same way: the first step of every flow is the start agreement. When none fits it uses the scenarios of section 4, or names the skills to run in order and waits for your confirmation.

**Start agreement (`START.md`).** The agent reads the request, the task, the agent file and the tracker document, does not open the code, writes nothing, and shows in one message, about the process only, the type and size of the task, the flow and why, its steps, every point where it will stop and wait for you, the steps it proposes to skip and why, and the key of the task or the title of a new one. Questions about the task come after the approval: in the interview, or with the draft of the short spec. After your approval it refreshes the vault guide (section 7), creates the task when the flow needs one, and starts. The approval also covers the flows the agreed flow calls in its steps. A step is skipped only when you approved it there or said so later; the agent never proposes to skip the review or the interview. The agent proposes to start at the implementation only when the task has the role `ready-for-agent` and a spec of its own. When the type or size turns out different on the way, it stops and agrees anew.

**Size.** One result you check as a whole is one task. Several results checked separately go to `flow-desk-decompose`, and so do a new service from scratch and a port of a service. An edit with no result of its own is not a task: when work is split it goes into the task it belongs to, and when the agent finds it during the work it is a line in the report, never an addition to the approved spec.

**Cards.** The code flows create a task when you gave no key, except `flow-code-release`, which works on the task it releases; `flow-desk-document` creates one too. The other flows run without a card, unless you gave the key of a task for this very work: then they take it and close it. The task `flow-desk-decompose` splits becomes the epic; the item `flow-desk-triage` triages and the task whose code `flow-desk-review` reviews are what the flow works on, not its card. These flows do not take them and do not run `CLOSE.md` for them. An epic only groups tasks: it holds no spec and no plan, and only `flow-desk-decompose` creates it.

**Roles.**

| When | Role | Stage in Atlas |
|---|---|---|
| The task is created, no spec yet | `needs-info` | `backlog` |
| You approved the spec of this task | `ready-for-agent` | `todo` |
| The task is taken into implementation | unchanged | `in-progress` |
| The implementation raised a question and you postponed it | `needs-info` | `backlog` |
| The change is merged | unchanged | `done` |

**Closing (`CLOSE.md`).** A task is closed after its change is merged into the main branch; until then it stays in progress, even when the review is clean. The last step of the flow checks the merge; when there is none yet, the agent says the task waits for it and closes it once you report the merge and the check confirms it. For work done straight in the main branch the commit is the merge; a document in the Atlas vault is closed when you accept it. The epic is closed with its last task. The agent then names the next unblocked task of the epic and does not start it.

**Code flows** change code. **Desk flows** produce knowledge, decisions or documents; `flow-desk-audit` and `flow-desk-review` continue into fixes only after your decision.

| Flow | Kind | Use for |
|---|---|---|
| `flow-code-new-service` | code | The skeleton of a new service or system in a new workspace; the whole service starts with `flow-desk-decompose`. |
| `flow-code-add-service` | code | One more service, an existing repository, joins an already configured workspace. |
| `flow-code-feature` | code | A feature, including one spanning several services, configs and deploy files, from a request or a tracker task key. |
| `flow-code-port` | code | One task of a staged rewrite of a service in another language, same behaviour, contracts and data compatibility; the old service stays the reference until traffic moves. The whole port starts with `flow-desk-decompose`. |
| `flow-code-fix` | code | A bug or a small change with a review, and a regression test when the broken rule gets a test. |
| `flow-code-legacy` | code | A workspace without tests where any edit risks a regression. |
| `flow-code-refactor` | code | Restructuring a module whose outside behaviour stays the same. |
| `flow-code-optimize` | code | Making a working feature faster, lighter or simpler, with evidence: performance, memory, SQL, web performance, or removing branches and settings. |
| `flow-code-release` | code | Finished work going into a pull request or a release. |
| `flow-desk-decompose` | desk | Large work with several separately checked results, split into the tasks of an epic; a new service from scratch; a port of a service. |
| `flow-desk-onboard` | desk | The first day in a workspace, multi-service (services, config repos, charts, clients) or a single service. |
| `flow-desk-audit` | desk | Assessing a codebase before development, at a handover or for tech-debt planning: architecture, security, performance, the quality bar, and for web UIs performance and accessibility. |
| `flow-desk-review` | desk | Reviewing code that already exists (a branch, a pull request, changes since a commit) and turning the agreed findings into fixes. |
| `flow-desk-triage` | desk | A queue of incoming bugs, requests and external PRs you did not create. |
| `flow-desk-document` | desk | Documenting a feature, module, algorithm or API with its configs and deployment, checked against the code. |

**Run rules for every flow.**

- Main session: interviews, specs, approvals, code and documents. Fresh subagents: reviews, checks and research, `simplify-code`, and the code of a single tightly scoped step. Without subagents the same steps run in order in the main session.
- Stop at every gate and wait for an explicit answer. The spec needs approval in a later turn than the draft.
- A subagent gets pointers to the spec, the tickets and the commits, not a retelling of them, and a reviewer never gets the author's conclusions. A subagent never asks you anything: it returns its questions to the main session. `flow-code-legacy` and `flow-code-refactor` get your approval of the list of current rules before the characterisation tests are written.
- Tests: a rule is a decision the program makes; it gets a test when its result depends on a combination of conditions, the order of events or state, and so does a requirement of an external service. A rule about who may do what (access, permissions) always gets a test, even with one condition. A single limit, a single default, a fall back to default values, plain saving of values and reading them back, a table of constants or a lookup in it, an error in a label or a setting, or a typo gets none, and a bug in one of these gets no regression test. When conditions decide what is kept, that is a rule and gets a test: an added item stays, a removed one does not come back. A table that says who may do what (roles, permissions) is an access rule and gets a test, although a table of constants gets none. The spec lists the tests (rule, input, expected result) and the rules left without one with the reason, and you approve the list with the spec; tests are written only from it, each before the code of its rule. A test outside the list or a rule the list misses is a question to you; with no list in the spec you approve one in chat first. Exactly the row you approve in chat is added to the Tests of the spec before any subagent starts, the only addition an approved spec takes during the work on its task; with no spec the approved list is written into the task, and without a task it stays in the chat. Review checks the tests against the list both ways. There is no coverage or mutation threshold unless you name one. Existing tests that break these rules are reported and deleted only on your word. No test uses real time, sleeps or the network beyond localhost; the code takes a clock as a parameter only when the rule itself depends on time, and production code passes it too.
- The task lifecycle belongs to `implement` (take the task, check blockers) and `CLOSE.md` (close it); flows do not repeat it.
- Git (commit, push, a pull or merge request, a tag) follows the `### Git workflow` block. Without it the agent asks you once, before the first git action, whether to commit, push, open a PR or MR and tag, and when tagging, in what format.
- `flow-code-new-service`, `flow-code-feature` and `flow-code-port` hand off to `flow-code-release`, which owns the launch check, the pull request, the tag and the closing of the task. The other code flows open the pull request themselves.
- In the diagrams below a hexagon with a yellow fill is a human gate; with Atlas, blue boxes are Atlas-only steps. Where a flow has an Atlas variant, it is described under the table.

### Code flows

### `flow-code-new-service` (code flow, changes code)

**When:** The skeleton of a new service or system in a new workspace; the whole service is split by flow-desk-decompose first. A service joining a configured workspace is flow-code-add-service; a feature in existing code is flow-code-feature.

```mermaid
flowchart TD
  n0{{"Start agreement: you approve the flow, its steps and what is skipped"}}
  n1["sdlcsb-setup"]
  n0 --> n1
  n2["idea-refine (raw idea only)"]
  n1 --> n2
  n3["grill-with-docs"]
  n2 --> n3
  n4["handoff + prototype (optional)"]
  n3 --> n4
  n5["to-spec"]
  n4 --> n5
  n6{{"Gate 1: approval of the spec with its Steps, in a later turn than the draft"}}
  n5 --> n6
  n7["implement, simplify-code, review-code"]
  r{{"You decide on the open findings of the review"}}
  n6 --> n7
  n9["flow-code-release: launch-check, pr, tag, retro, closing the task"]
  n7 --> r
  r --> n9
  n10{{"Gates of flow-code-release: go or no-go, the pull request body"}}
  n9 --> n10
  classDef gate fill:#fde68a,stroke:#b45309,color:#000
  classDef atlas fill:#dbeafe,stroke:#1d4ed8,color:#000
  class n0,n6,n10,r gate
```

| # | Skill | What happens | Runs in |
|---|---|---|---|
| 1 | - | Start agreement by `START.md` of the `flow` skill: the type and size of the task, the flow and its steps, what is proposed to skip. Nothing is written before your approval. | main session |
| | **Stop** | Start agreement: you approve the flow, its steps and what is skipped | you |
| 2 | `sdlcsb-setup` | Configure the workspace root; write the repository map and build commands into the agent file (Claude Code: /init). | main session |
| 3 | `idea-refine` | Only for a raw idea: why, for whom, the smallest MVP. | main session |
| 4 | `grill-with-docs` | Protocols, data, configuration, deployment, concurrency, edge cases. Terms go to the glossary and decisions to ADRs through domain-modeling. | main session |
| 5 | `handoff`, `prototype` | A question that needs running code: prototype in a new session, hand off back, then continue the interview. | new session |
| 6 | `to-spec` | Write the spec. | main session |
| | **Stop** | Gate 1: approval of the spec with its Steps, in a later turn than the draft | you |
| 7 | `implement` | The code step by step along the Steps of the spec in the main session; a single tightly scoped step may go to a subagent. Then `simplify-code` and the one review of the task. The review ends with its full report, and you decide on the open findings. | main session; `simplify-code` and reviewers in fresh subagents |
| 8 | `flow-code-release` | launch-check over the review record (go or no-go with the rollback plan), the pull request, a tag when the git workflow or your answer says so, retro, closing the task after the merge. A review runs only for commits the record does not cover. | main session |
| | **Stop** | Gates of flow-code-release: go or no-go, the pull request body | you |

**With Atlas diagrams:** There is no fact diagram yet, so architecture-plan Design draws the new service in plan/ after the interview and when to-spec settles the decisions. After the approval to-spec runs Tie to tickets with the key of the task; implement follows the plan elements the spec lists. Once code exists, service-diagram draws the fact and architecture-plan Close and Reconcile match plan and fact by id.

**Done when:** Spec approved, review without open Critical or Required findings, go decision recorded, retro written, the task closed or waiting for the merge.


### `flow-code-add-service` (code flow, changes code)

**When:** One more service, an existing repository, joins an already configured workspace. Do not run sdlcsb-setup again. Building from scratch is flow-code-new-service; a first-time workspace is flow-desk-onboard.

```mermaid
flowchart TD
  n0{{"Start agreement: you approve the flow, its steps and what is skipped"}}
  n1["Clone the repository"]
  n0 --> n1
  n2["Agent file entry"]
  n1 --> n2
  n3{{"Gate 1: the diff is approved before it is written"}}
  n2 --> n3
  n4["research"]
  n3 --> n4
  n5["grill-with-docs / constraint-driven-development (optional)"]
  n4 --> n5
  n6["Atlas: service-diagram"]
  n5 --> n6
  n7["Atlas: architecture-plan Create"]
  n6 --> n7
  n8["Atlas: service-diagram-check"]
  n7 --> n8
  n9{{"Gate 2"}}
  n8 --> n9
  n10["pr. Close the task after the merge"]
  n9 --> n10
  classDef gate fill:#fde68a,stroke:#b45309,color:#000
  classDef atlas fill:#dbeafe,stroke:#1d4ed8,color:#000
  class n0,n3,n9 gate
  class n6,n7,n8 atlas
```

| # | Skill | What happens | Runs in |
|---|---|---|---|
| 1 | - | Start agreement by `START.md` of the `flow` skill: the type and size of the task, the flow and its steps, what is proposed to skip. Nothing is written before your approval. | main session |
| | **Stop** | Start agreement: you approve the flow, its steps and what is skipped | you |
| 2 | - | Take the task (in progress) and clone the repository into the workspace root. | main session |
| 3 | - | Append the service entry (path, purpose, build and test commands, entry points) to the root agent file without overwriting any section, and show the diff. | main session |
| | **Stop** | Gate 1: the diff is approved before it is written | you |
| 4 | `research` | Who the service talks to (events, endpoints), which configs and deploy values it reads, who depends on it. With Atlas the note goes to docs/research. | fresh subagent |
| 5 | `grill-with-docs`, `constraint-driven-development` | Optional, ask which: an interview over its logic, a quality bar for it. | main session |
| 6 | `service-diagram` | Atlas only: draw the fact diagram of the service and add it to the system overview. | main session |
| 7 | `architecture-plan` | Atlas only: Create copies the fact into plan/; the system plan gets the service too. | main session |
| 8 | `service-diagram-check` | Atlas only: check the result. | main session |
| | **Stop** | Gate 2 (Atlas): the links drawn from the research are confirmed | you |
| 9 | `pr` | Commit the changes, then the pull request, as far as the git workflow or your answer allows; skipped when the work went straight into the main branch. | main session |
| 10 | - | Close the task by `CLOSE.md` of the `flow` skill once the merge is confirmed; until then it waits in progress. | main session |

**Done when:** The service is in the agent file, the research note exists, with Atlas the fact and plan diagrams pass likec4_check, and the task is closed or waits for the merge.


### `flow-code-feature` (code flow, changes code)

**When:** A feature, including one spanning several services, configs and deploy files, from a request or a tracker task key. A bug or small change is flow-code-fix; a rewrite in another language is flow-code-port; a legacy workspace without tests starts with flow-code-legacy.

```mermaid
flowchart TD
  n0{{"Start agreement: you approve the flow, its steps and what is skipped"}}
  n1["Read the request or task"]
  n0 --> n1
  n2["research (optional)"]
  n1 --> n2
  n3["grill-with-docs"]
  n2 --> n3
  n4["handoff + prototype (optional)"]
  n3 --> n4
  n5["to-spec"]
  n4 --> n5
  n6{{"Gate 1: approval of the spec with its Steps, in a later turn than the draft"}}
  n5 --> n6
  n7["implement, simplify-code, review-code"]
  r{{"You decide on the open findings of the review"}}
  n6 --> n7
  n9["flow-code-release: launch-check, pr, tag, retro, closing the task"]
  n7 --> r
  r --> n9
  n10{{"Gates of flow-code-release: go or no-go, the pull request body"}}
  n9 --> n10
  classDef gate fill:#fde68a,stroke:#b45309,color:#000
  classDef atlas fill:#dbeafe,stroke:#1d4ed8,color:#000
  class n0,n6,n10,r gate
```

| # | Skill | What happens | Runs in |
|---|---|---|---|
| 1 | - | Start agreement by `START.md` of the `flow` skill: the type and size of the task, the flow and its steps, what is proposed to skip. Nothing is written before your approval. | main session |
| | **Stop** | Start agreement: you approve the flow, its steps and what is skipped | you |
| 2 | - | State the request or the tracker task in one line. | main session |
| 3 | `research` | When no stack or approach is chosen yet. | fresh subagent |
| 4 | `grill-with-docs` | Integration points, load, failure, migrations. Metrics or tracing involved: observability-and-instrumentation. The choice becomes an ADR through domain-modeling. | main session |
| 5 | `handoff`, `prototype` | A question that needs running code: handoff, prototype, handoff back. | new session |
| 6 | `to-spec` | Spec with a change matrix across repositories and a builder check: a fresh subagent reads the draft as an implementer, and its questions come to you before the spec is shown. Its Steps go shared changes and contracts first, then service by service. | main session |
| | **Stop** | Gate 1: approval of the spec with its Steps, in a later turn than the draft | you |
| 7 | `implement` | The code step by step along the Steps of the spec in the main session; a single tightly scoped step may go to a subagent. Then `simplify-code` and the one review of the task. The review ends with its full report, and you decide on the open findings. | main session; `simplify-code` and reviewers in fresh subagents |
| 8 | `flow-code-release` | launch-check over the review record (go or no-go with the rollback plan), the pull request, a tag when the git workflow or your answer says so, retro, closing the task after the merge. A review runs only for commits the record does not cover. | main session |
| | **Stop** | Gates of flow-code-release: go or no-go, the pull request body | you |

**With Atlas diagrams:** architecture-plan Design after the interview and when to-spec settles the decisions (the spec quotes the plan ids); Tie to tickets with the key of the task after the approval; implement reads the plan elements the spec lists as the target design and stops to ask on deviation; the review checks the diff against those ids; the end of the flow runs Reconcile.

**Done when:** The Steps of the spec all ticked, review clean of Critical and Required findings, go decision recorded, the task closed or waiting for the merge.


### `flow-code-port` (code flow, changes code)

**When:** A staged rewrite of a service in another language, same behaviour, contracts and data compatibility; the old service stays the reference until traffic moves. The flow runs one task of the port; the whole port is split by flow-desk-decompose first. New behaviour is flow-code-feature; restructuring in the same language is flow-code-refactor.

```mermaid
flowchart TD
  n0{{"Start agreement: you approve the flow, its steps and what is skipped"}}
  n1["Open the workspace root"]
  n0 --> n1
  n2["grill-with-docs"]
  n1 --> n2
  n3["to-spec"]
  n2 --> n3
  n4{{"Gate 1: approval of the spec with its Steps, in a later turn than the draft"}}
  n3 --> n4
  n5["implement + one-off comparison with the old service, simplify-code, review-code"]
  r{{"You decide on the open findings of the review"}}
  n4 --> n5
  n6["deprecation-and-migration (traffic switch or retirement)"]
  n5 --> r
  r --> n6
  n7{{"Gate 2: you decide the traffic switch and the retirement date"}}
  n6 --> n7
  n9["flow-code-release: launch-check, pr, tag, retro, closing the task"]
  n7 --> n9
  n10{{"Gates of flow-code-release: go or no-go, the pull request body"}}
  n9 --> n10
  classDef gate fill:#fde68a,stroke:#b45309,color:#000
  classDef atlas fill:#dbeafe,stroke:#1d4ed8,color:#000
  class n0,n4,n7,n10,r gate
```

| # | Skill | What happens | Runs in |
|---|---|---|---|
| 1 | - | Start agreement by `START.md` of the `flow` skill: the type and size of the task, the flow and its steps, what is proposed to skip. Nothing is written before your approval. | main session |
| | **Stop** | Start agreement: you approve the flow, its steps and what is skipped | you |
| 2 | - | Work from the workspace root where the old service, the new repository and the shared configs are visible. | main session |
| 3 | `grill-with-docs` | Hidden rules, transaction boundaries, port 1:1 or pay down debt, how to split data and switch traffic. Decisions go to ADRs. | main session |
| 4 | `to-spec` | API and broker contracts, error formats, data compatibility. | main session |
| | **Stop** | Gate 1: approval of the spec with its Steps, in a later turn than the draft | you |
| 5 | `implement` | The code step by step along the Steps of the spec in the main session; a single tightly scoped step may go to a subagent. Then `simplify-code` and the one review of the task. Before `simplify-code` it compares the new service with the old one once, on the same inputs: a check of the port, not part of the test suite. The review ends with its full report, and you decide on the open findings. | main session; `simplify-code` and reviewers in fresh subagents |
| 6 | `deprecation-and-migration` | Only for a task that switches traffic or retires the old API. | main session |
| | **Stop** | Gate 2: you decide the traffic switch and the retirement date | you |
| 7 | `flow-code-release` | launch-check over the review record (go or no-go with the rollback plan), the pull request, a tag when the git workflow or your answer says so, retro, closing the task after the merge. A review runs only for commits the record does not cover. | main session |
| | **Stop** | Gates of flow-code-release: go or no-go, the pull request body | you |

**With Atlas diagrams:** The same plan cycle as in flow-code-feature: Design, Tie to tickets with the key of the task, implement reading plan elements, Reconcile at the end.

**Done when:** The comparison with the old service shows no unagreed difference, traffic switched or the old API retired when that is the task, review without open Critical or Required findings, plan reconciled, the task closed or waiting for the merge.


### `flow-code-fix` (code flow, changes code)

**When:** A bug or a small change with a review, and a regression test when the broken rule gets a test. New behaviour is flow-code-feature; a slow feature is flow-code-optimize; a queue of reports is flow-desk-triage; a workspace without tests starts with flow-code-legacy.

```mermaid
flowchart TD
  n0{{"Start agreement: you approve the flow, its steps and what is skipped"}}
  n1["State the bug or the change"]
  n0 --> n1
  n2["Diagnosis, code unchanged"]
  n1 --> n2
  n3["to-spec, short spec"]
  n2 --> n3
  n4{{"Gate 1: approval of the short spec, always, in a later turn than the draft"}}
  n3 --> n4
  n5["implement: fix with its listed test, then simplify-code, review-code"]
  r{{"You decide on the open findings of the review"}}
  n4 --> n5
  n6["pr, retro"]
  n5 --> r
  r --> n6
  n7["Close the task after the merge"]
  n6 --> n7
  classDef gate fill:#fde68a,stroke:#b45309,color:#000
  classDef atlas fill:#dbeafe,stroke:#1d4ed8,color:#000
  class n0,n4,r gate
```

| # | Skill | What happens | Runs in |
|---|---|---|---|
| 1 | - | Start agreement by `START.md` of the `flow` skill: the type and size of the task, the flow and its steps, what is proposed to skip. Nothing is written before your approval. | main session |
| | **Stop** | Start agreement: you approve the flow, its steps and what is skipped | you |
| 2 | - | State the bug or the change in one line. | main session |
| 3 | `diagnosing-bugs` | Find the cause without changing code. Cause unknown (flaky, race, regression): diagnosing-bugs up to the proven cause, its probes removed. Symptom known (stack trace, wrong output): trace it to the cause. Small clear change: state what changes. | main session |
| 4 | `to-spec` | Short spec in the body of the task: the cause, what changes in the behaviour, which files, what does not change, and the test or "no test" with the reason. | main session |
| | **Stop** | Gate 1: approval of the short spec, always, in a later turn than the draft | you |
| 5 | `implement` | The test of the short spec first, red for the right reason, then the fix, or the fix alone when the spec says "no test"; the full test run once at the end; commit; then `simplify-code` in its short form and the one review of the task. The review ends with its full report, and you decide on the open findings. | main session; `simplify-code` and reviewers in fresh subagents |
| 6 | `pr` | The pull request, as far as the git workflow or your answer allows; skipped when the work went straight into the main branch. | main session |
| 7 | `retro` | What would have prevented the bug. | main session |
| 8 | - | Close the task by `CLOSE.md` of the `flow` skill once the merge is confirmed; until then it waits in progress. | main session |

**With Atlas diagrams:** A fix that adds or changes an element, link or flow is not a fix: stop and agree anew on flow-code-feature. service-diagram-update runs only if the fact drawing is now wrong.

**Done when:** The test of the short spec failed before and passes now, unless it says "no test"; the full suite green, review without open Critical or Required findings, the task closed or waiting for the merge.


### `flow-code-legacy` (code flow, changes code)

**When:** A workspace without tests where any edit risks a regression. With tests in place go straight to flow-code-feature or flow-code-fix.

```mermaid
flowchart TD
  n0{{"Start agreement: you approve the flow, its steps and what is skipped"}}
  n1["sdlcsb-setup"]
  n0 --> n1
  n2["constraint-driven-development"]
  n1 --> n2
  n3{{"Gate 1: you approve the quality bar"}}
  n2 --> n3
  n4["grill-with-docs"]
  n3 --> n4
  n5["Approve the rules, tdd characterisation, simplify-code, review-code"]
  r{{"You decide on the open findings of the review"}}
  n4 --> n5
  n6{{"Gate 2: you choose what follows"}}
  n5 --> r
  p["pr"]
  r --> p
  p --> n6
  n7["Close the task after the merge"]
  n6 --> n7
  classDef gate fill:#fde68a,stroke:#b45309,color:#000
  classDef atlas fill:#dbeafe,stroke:#1d4ed8,color:#000
  class n0,n3,n6,r gate
```

| # | Skill | What happens | Runs in |
|---|---|---|---|
| 1 | - | Start agreement by `START.md` of the `flow` skill: the type and size of the task, the flow and its steps, what is proposed to skip. Nothing is written before your approval. | main session |
| | **Stop** | Start agreement: you approve the flow, its steps and what is skipped | you |
| 2 | `sdlcsb-setup` | Setup plus the repository map in the agent file (Claude Code: /init). | main session |
| 3 | `constraint-driven-development` | Which checks (types, lint, secrets, tests) block work and at what thresholds; measure today's values and hold them. | main session |
| | **Stop** | Gate 1: you approve the quality bar | you |
| 4 | `grill-with-docs` | Critical invariants (data formats, API backward compatibility), recorded as ADRs through domain-modeling. | main session |
| 5 | `tdd` | Take the task (in progress). Characterisation tests that pin the current behaviour of the area to be changed, before any edit: you approve the list of current rules first, then they are written. | main session |
| 6 | `review-code` | `simplify-code`, then the one review of the task, over the tests. The review ends with its full report, and you decide on the open findings. | fresh subagents, decision in the main session |
| 7 | `pr` | The pull request, as far as the git workflow or your answer allows; skipped when the work went straight into the main branch. | main session |
| | **Stop** | Gate 2: you choose what follows (a feature in flow-code-feature, a bug in flow-code-fix), as another task with its own start agreement | you |
| 8 | - | Close the task by `CLOSE.md` of the `flow` skill once the merge is confirmed; until then it waits in progress. | main session |

**With Atlas diagrams:** Without fact diagrams, service-diagram draws them from the code (and creates the plan as their copy) so the next flow starts with a fact.

**Done when:** The quality bar is written down, the invariants are ADRs, the approved rules of the area to change have green characterisation tests, the review has no open Critical or Required finding, the next flow is named, and the task is closed or waits for the merge.


### `flow-code-refactor` (code flow, changes code)

**When:** Restructuring a module whose outside behaviour stays the same. Slow code is flow-code-optimize; a rewrite in another language is flow-code-port; no tests yet means flow-code-legacy first.

```mermaid
flowchart TD
  n0{{"Start agreement: you approve the flow, its steps and what is skipped"}}
  n1["Approve the list of current rules"]
  n0 --> n1
  n2["improve-codebase-architecture + codebase-design"]
  n1 --> n2
  n3["grill-with-docs"]
  n2 --> n3
  n4["to-spec"]
  n3 --> n4
  n5{{"Gate 1: approval of the spec with its Steps, in a later turn than the draft"}}
  n4 --> n5
  n6["implement, simplify-code, review-code"]
  r{{"You decide on the open findings of the review"}}
  n5 --> n6
  n7["pr"]
  n6 --> r
  r --> n7
  n8["Close the task after the merge"]
  n7 --> n8
  classDef gate fill:#fde68a,stroke:#b45309,color:#000
  classDef atlas fill:#dbeafe,stroke:#1d4ed8,color:#000
  class n0,n5,r gate
```

| # | Skill | What happens | Runs in |
|---|---|---|---|
| 1 | - | Start agreement by `START.md` of the `flow` skill: the type and size of the task, the flow and its steps, what is proposed to skip. Nothing is written before your approval. | main session |
| | **Stop** | Start agreement: you approve the flow, its steps and what is skipped | you |
| 2 | `tdd` | List the rules of the module's current behaviour; you approve the list. No test is written yet. | main session |
| 3 | `improve-codebase-architecture`, `codebase-design` | Target boundaries and interface. | main session |
| 4 | `grill-with-docs` | Only internals or the public interface too, how callers migrate. Decisions go to ADRs. | main session |
| 5 | `to-spec` | Write the spec; the step 2 list goes into its Tests table, its first Step writes those tests and gets them green on the current code, the others go along expand and contract: the new structure beside the old, switch the calls in batches, remove the old. | main session |
| | **Stop** | Gate 1: approval of the spec with its Steps, in a later turn than the draft | you |
| 6 | `implement` | The code step by step along the Steps of the spec in the main session; a single tightly scoped step may go to a subagent. Then `simplify-code` and the one review of the task. The tests are green on every commit. The review ends with its full report, and you decide on the open findings. | main session; `simplify-code` and reviewers in fresh subagents |
| 7 | `pr` | The pull request, as far as the git workflow or your answer allows; skipped when the work went straight into the main branch. | main session |
| 8 | - | Close the task by `CLOSE.md` of the `flow` skill once the merge is confirmed; until then it waits in progress. | main session |

**With Atlas diagrams:** The same plan cycle as in flow-code-feature: Design, Tie to tickets with the key of the task, implement reading plan elements, Reconcile at the end.

**Done when:** Outside behaviour unchanged (the tests of the step 2 list never edited to pass), old structure removed, review without open Critical or Required findings, plan reconciled, the task closed or waiting for the merge.


### `flow-code-optimize` (code flow, changes code)

**When:** Making a working feature faster, lighter or simpler, with evidence: performance, memory, SQL, web performance, or removing branches and settings. Broken behaviour is flow-code-fix; structure without a goal metric is flow-code-refactor.

```mermaid
flowchart TD
  n0{{"Start agreement: you approve the flow, its steps and what is skipped"}}
  n1["diagnosing-bugs + performance-optimization or grill-with-docs"]
  n0 --> n1
  n2["Baseline and target metric"]
  n1 --> n2
  n3{{"Gate 1: you approve the target"}}
  n2 --> n3
  n4["to-spec (short spec for a local change)"]
  n3 --> n4
  n5{{"Gate 2: spec approval, in a later turn than the draft"}}
  n4 --> n5
  n6["implement, simplify-code, review-code"]
  r{{"You decide on the open findings of the review"}}
  n5 --> n6
  n7["pr"]
  n6 --> r
  r --> n7
  n8["Close the task after the merge"]
  n7 --> n8
  classDef gate fill:#fde68a,stroke:#b45309,color:#000
  classDef atlas fill:#dbeafe,stroke:#1d4ed8,color:#000
  class n0,n3,n5,r gate
```

| # | Skill | What happens | Runs in |
|---|---|---|---|
| 1 | - | Start agreement by `START.md` of the `flow` skill: the type and size of the task, the flow and its steps, what is proposed to skip. Nothing is written before your approval. | main session |
| | **Stop** | Start agreement: you approve the flow, its steps and what is skipped | you |
| 2 | `diagnosing-bugs`, `performance-optimization`, `grill-with-docs` | Pick the goal; nothing is changed yet. Performance: diagnosing-bugs for a baseline measurement and bisection to the cause, performance-optimization for the fix; web pages measure through browser-testing-with-devtools. Simplification of behaviour or API: grill-with-docs over which branches and settings to remove. | main session |
| 3 | - | Record the baseline and the target metric. | main session |
| | **Stop** | Gate 1: you approve the target | you |
| 4 | `to-spec` | Many changes: a spec with target metrics. A local change: a short spec. | main session |
| | **Stop** | Gate 2: spec approval, in a later turn than the draft | you |
| 5 | `implement` | The code step by step along the Steps of the spec in the main session; a single tightly scoped step may go to a subagent. Then `simplify-code` and the one review of the task. It reports before and after numbers. The review ends with its full report, and you decide on the open findings. | main session; `simplify-code` and reviewers in fresh subagents |
| 6 | `pr` | The pull request, as far as the git workflow or your answer allows; skipped when the work went straight into the main branch. | main session |
| 7 | - | Close the task by `CLOSE.md` of the `flow` skill once the merge is confirmed; until then it waits in progress. | main session |

**With Atlas diagrams:** The same plan cycle as in flow-code-feature: Design, Tie to tickets with the key of the task, implement reading plan elements, Reconcile at the end.

**Done when:** The target metric is met with before and after numbers, tests green, review clean of Critical and Required findings, the task closed or waiting for the merge.


### `flow-code-release` (code flow, changes code)

**When:** Finished work going into a pull request or a release. Work in progress belongs to its own flow; reviewing someone else's code is flow-desk-review.

```mermaid
flowchart TD
  n0{{"Start agreement: you approve the flow, its steps and what is skipped"}}
  n1["Review record; review-code only for commits it does not cover"]
  n0 --> n1
  n2["launch-check"]
  n1 --> n2
  n3{{"Gate 1: you answer go or no-go"}}
  n2 --> n3
  n4["pr"]
  n3 --> n4
  n5{{"Gate 2: you review the body; merging is yours"}}
  n4 --> n5
  n6["Tag in the format of the Git workflow block or your answer"]
  n5 --> n6
  n7["retro"]
  n6 --> n7
  n8["Close the task after the merge"]
  n7 --> n8
  classDef gate fill:#fde68a,stroke:#b45309,color:#000
  classDef atlas fill:#dbeafe,stroke:#1d4ed8,color:#000
  class n0,n3,n5 gate
```

| # | Skill | What happens | Runs in |
|---|---|---|---|
| 1 | - | Start agreement by `START.md` of the `flow` skill: the type and size of the task, the flow and its steps, what is proposed to skip. Nothing is written before your approval. Not repeated when another flow calls this one. | main session |
| | **Stop** | Start agreement: you approve the flow, its steps and what is skipped | you |
| 2 | `review-code` | Read the review record of the task. No record: `simplify-code` and the review since the commit before the first one of the task. Commits after it other than the fixes of its findings: review of those commits only. Otherwise no review runs. | main session, reviewers in fresh subagents |
| 3 | `launch-check` | Given the review record: its checklist and the go or no-go decision with a rollback plan. | main session |
| | **Stop** | Gate 1: you answer go or no-go | you |
| 4 | `pr` | The title and body of the pull request: what the change brings and why. Push it and open it only as far as the Git workflow block or your git answer allows. | main session |
| | **Stop** | Gate 2: you review the body; merging is yours | you |
| 5 | - | Tag the release in the format of the Tags line of the Git workflow block or of your git answer, only when the block or you say to tag. | main session |
| 6 | `retro` | What to change in the agent environment for the next task. | main session |
| 7 | - | Close the task by `CLOSE.md` of the `flow` skill once the merge is confirmed; until then it waits in progress. | main session |

**With Atlas diagrams:** architecture-plan Reconcile runs in launch-check: every plan tag must be gone or explained (the tags of the released task come off when it is closed), every #drift resolved or reported in the pull request.

**Done when:** Review without open Critical or Required findings, a go decision and rollback plan recorded, the pull request body written, retro written, the task closed or waiting for the merge.


### Desk flows

### `flow-desk-decompose` (desk flow, does not change code)

**When:** Large work with several separately checked results, a new service from scratch, a port of a service, or more tasks for an existing epic. One result is one task and goes to its own flow.

```mermaid
flowchart TD
  n0{{"Start agreement: you approve the flow, its steps and what is skipped"}}
  n1["grilling, breadth first"]
  n0 --> n1
  n2["Show the task list"]
  n1 --> n2
  n3{{"Gate 1: you approve the list, in a later turn"}}
  n2 --> n3
  n4["Create the epic and its tasks"]
  n3 --> n4
  n5["Report the list with keys"]
  n4 --> n5
  classDef gate fill:#fde68a,stroke:#b45309,color:#000
  classDef atlas fill:#dbeafe,stroke:#1d4ed8,color:#000
  class n0,n3 gate
```

| # | Skill | What happens | Runs in |
|---|---|---|---|
| 1 | - | Start agreement by `START.md` of the `flow` skill: the type and size of the task, the flow and its steps, what is proposed to skip. Nothing is written before your approval. | main session |
| | **Stop** | Start agreement: you approve the flow, its steps and what is skipped | you |
| 2 | `grilling` | Interview in breadth: which results are needed, where the boundaries between them are, what depends on what. Details of the tasks are not discussed. One result only: no epic, back to the start agreement. | main session |
| 3 | - | Show the title of the epic and, for each task, its title, its result, why it is separate and what blocks it. | main session |
| | **Stop** | Gate 1: you approve the list, in a later turn than the one that showed it | you |
| 4 | - | Create the epic with an empty body (a split task is already the epic) and the tasks linked to it, with their blockers and the role needs-info. The body of a task holds only the result and the boundaries from the interview; the tasks of a split task then get its content. | main session |
| 5 | - | Report the list with keys and the first unblocked task. Each task later runs its own flow from the start agreement. | main session |

**Cases:** An existing task that is split becomes the epic and keeps its key, and no second epic is created. The interview starts from its body, and the list says that its content moves into the new tasks. After you approved the list and the new tasks exist, each part of the old body moves into the body of the task it belongs to; a part that concerns several tasks is copied into each of them, and the agent asks you where a part that fits no task goes. Only when every part has its place, the body and role of the old task are emptied and its type becomes epic. Nothing is written into the epic. New tasks of a closed epic return it to in progress. A port goes contracts and data, reads, writes and workers, configs, traffic switch, retirement of the old service, by flow-code-port. A new service starts with the skeleton by flow-code-new-service, the other tasks run by flow-code-feature.

**Done when:** The epic and its tasks are on the board with their blocking edges, every task has the role needs-info, and the first unblocked task is named.


### `flow-desk-onboard` (desk flow, does not change code)

**When:** The first day in a workspace, multi-service (services, config repos, charts, clients) or a single service. One more service in a configured workspace is flow-code-add-service; judging quality is flow-desk-audit.

```mermaid
flowchart TD
  n0{{"Start agreement: you approve the flow, its steps and what is skipped"}}
  n1["sdlcsb-setup"]
  n0 --> n1
  n2["research"]
  n1 --> n2
  n3["grill-with-docs"]
  n2 --> n3
  n4["constraint-driven-development"]
  n3 --> n4
  n5{{"Gate 1: you approve the bar"}}
  n4 --> n5
  n6["Atlas: service-diagram + service-diagram-check"]
  n5 --> n6
  classDef gate fill:#fde68a,stroke:#b45309,color:#000
  classDef atlas fill:#dbeafe,stroke:#1d4ed8,color:#000
  class n0,n5 gate
  class n6 atlas
```

| # | Skill | What happens | Runs in |
|---|---|---|---|
| 1 | - | Start agreement by `START.md` of the `flow` skill: the type and size of the task, the flow and its steps, what is proposed to skip. Nothing is written before your approval. | main session |
| | **Stop** | Start agreement: you approve the flow, its steps and what is skipped | you |
| 2 | `sdlcsb-setup` | Setup in the root. Then the agent file gets the repository map: purpose, build and test commands, entry points (HTTP or gRPC, consumers, jobs) and links to configs and deploy files (Claude Code: /init). | main session |
| 3 | `research` | Multi-service: the links between repositories (who publishes which events, who calls which endpoints, how config and deploy values reach services), fresh subagents per service and one synthesis. Single service: only its critical paths, configs and deploy files. | fresh subagents |
| 4 | `grill-with-docs` | Cross-cutting scenarios: critical paths, tech debt, fragile dependencies. Terms to the glossary, decisions to ADRs. | main session |
| 5 | `constraint-driven-development` | The shared quality bar. | main session |
| | **Stop** | Gate 1: you approve the bar | you |
| 6 | `service-diagram`, `service-diagram-check` | Atlas only: the fact per service and a system overview for a multi-service workspace (the plan is created as their copy), then a check. | main session |

**Done when:** The agent file holds the map, the research note exists, glossary and ADRs record what was settled, the quality bar is approved, and with Atlas the fact diagrams pass likec4_check.


### `flow-desk-audit` (desk flow, does not change code)

**When:** Assessing a codebase before development, at a handover or for tech-debt planning: architecture, security, performance, the quality bar, and for web UIs performance and accessibility. Reviewing a change is flow-desk-review; fixing one known problem is flow-code-fix.

```mermaid
flowchart TD
  n0{{"Start agreement: you approve the flow, its steps and what is skipped"}}
  n1["Repository map"]
  n0 --> n1
  n2["parallel audits"]
  n1 --> n2
  n3["constraint-driven-development"]
  n2 --> n3
  n4["One report"]
  n3 --> n4
  n5{{"Gate 1: you choose which findings to fix; nothing is changed before the answer"}}
  n4 --> n5
  n6["Chosen debt: agree on its flow anew"]
  n5 --> n6
  classDef gate fill:#fde68a,stroke:#b45309,color:#000
  classDef atlas fill:#dbeafe,stroke:#1d4ed8,color:#000
  class n0,n5 gate
```

| # | Skill | What happens | Runs in |
|---|---|---|---|
| 1 | - | Start agreement by `START.md` of the `flow` skill: the type and size of the task, the flow and its steps, what is proposed to skip. Nothing is written before your approval. | main session |
| | **Stop** | Start agreement: you approve the flow, its steps and what is skipped | you |
| 2 | - | Repository map in the agent file if missing (Claude Code: /init). | main session |
| 3 | `improve-codebase-architecture`, `security-and-hardening`, `performance-optimization` | In parallel, each in a fresh subagent reporting findings only. Web UI adds accessibility-engineering (WCAG 2.2 AA), frontend-ui-engineering and measured web performance through browser-testing-with-devtools. | fresh subagents |
| 4 | `constraint-driven-development` | Only measure dependency vulnerabilities and other metrics; the bar is not written yet. | main session |
| 5 | - | One report, findings by severity, with the measured values proposed as the bar. It is recorded after your answer at Gate 1. | main session |
| | **Stop** | Gate 1: you choose which findings to fix; nothing is changed before the answer | you |
| 6 | - | Chosen debt: a new start agreement on the flow for it. One result goes to its code flow, several to flow-desk-decompose. | main session |

**With Atlas diagrams:** service-diagram-check on the fact diagrams, and architecture-plan Reconcile in report-only mode; findings join the report.

**Done when:** The report is delivered, you have chosen what to fix, and the bar is recorded.


### `flow-desk-review` (desk flow, does not change code)

**When:** Reviewing code that already exists (a branch, a pull request, changes since a commit) and turning the agreed findings into fixes. The last checks before shipping are flow-code-release.

```mermaid
flowchart TD
  n0{{"Start agreement: you approve the flow, its steps and what is skipped"}}
  n1["Fix the target"]
  n0 --> n1
  n2["review-code, report-only"]
  n1 --> n2
  n3["improve-codebase-architecture (optional)"]
  n2 --> n3
  n4["Present findings"]
  n3 --> n4
  n5{{"Gate 1: you decide which to fix; nothing is changed before the answer"}}
  n4 --> n5
  n6["implement, then simplify-code, review-code over the fixes"]
  n5 --> n6
  r{{"You decide on the open findings of the review"}}
  n6 --> r
  classDef gate fill:#fde68a,stroke:#b45309,color:#000
  classDef atlas fill:#dbeafe,stroke:#1d4ed8,color:#000
  class n0,n5,r gate
```

| # | Skill | What happens | Runs in |
|---|---|---|---|
| 1 | - | Start agreement by `START.md` of the `flow` skill: the type and size of the task, the flow and its steps, what is proposed to skip. Nothing is written before your approval. | main session |
| | **Stop** | Start agreement: you approve the flow, its steps and what is skipped | you |
| 2 | - | Fix the target: branch point, PR number or commit range. For a PR use the tracker document to read it. | main session |
| 3 | `review-code` | Report-only: nothing is changed. Findings carry Critical, Required, Optional or Nit and are checked against callers and tests. | fresh subagents |
| 4 | `improve-codebase-architecture` | Optional: questions about module boundaries or the direction of dependencies. | main session |
| 5 | - | Present the findings. | main session |
| | **Stop** | Gate 1: you decide which to fix; nothing is changed before the answer | you |
| 6 | `implement` | You approve the test list for the findings, then the agreed fixes are made by the approved list of findings and that test list; `simplify-code` and one review of the fixes at the end. The review ends with its full report, and you decide on the open findings. | main session; `simplify-code` and reviewers in fresh subagents |

**With Atlas diagrams:** The architecture reviewer reconciles plan and fact (architecture-plan Reconcile, report only) and the report lists drift by element id.

**Done when:** The findings report is delivered, the agreed fixes are committed, and their review has no open Critical or Required finding.


### `flow-desk-triage` (desk flow, does not change code)

**When:** A queue of incoming bugs, requests and external PRs you did not create. Tasks made by a flow are not triaged.

```mermaid
flowchart TD
  n0{{"Start agreement: you approve the flow, its steps and what is skipped"}}
  n1["triage"]
  n0 --> n1
  n2["triage per item"]
  n1 --> n2
  n3{{"Gate 1: per item you confirm the outcome before it is applied"}}
  n2 --> n3
  n4["Name the flow of each ready item"]
  n3 --> n4
  classDef gate fill:#fde68a,stroke:#b45309,color:#000
  classDef atlas fill:#dbeafe,stroke:#1d4ed8,color:#000
  class n0,n3 gate
```

| # | Skill | What happens | Runs in |
|---|---|---|---|
| 1 | - | Start agreement by `START.md` of the `flow` skill: the type and size of the task, the flow and its steps, what is proposed to skip. Nothing is written before your approval. | main session |
| | **Stop** | Start agreement: you approve the flow, its steps and what is skipped | you |
| 2 | `triage` | Ask it to show what needs your attention: untriaged items, needs-triage, and needs-info with reporter activity. Roles and statuses come from the triage-labels document, not from memory. | main session |
| 3 | `triage` | Per item: a category (bug or enhancement), verify the claim (reproduce the bug, read the PR diff), interview you if needed. | main session |
| | **Stop** | Gate 1: per item you confirm the outcome before it is applied (ready-for-agent only together with an agent brief, which counts as the spec, ready-for-human with the reason, needs-info with questions to the reporter, wontfix; a rejected enhancement goes to out-of-scope) | you |
| 4 | - | Name the flow of each agent-ready item: flow-code-fix for a bug, flow-code-feature for an enhancement. Each item runs it later from its own start agreement. | main session |

**Done when:** Every item in the queue has a role and a recorded reason, and the agent-ready ones are named with the flow they go to.


### `flow-desk-document` (desk flow, does not change code)

**When:** Documenting a feature, module, algorithm or API with its configs and deployment, checked against the code. Recording one decision is a grill-with-docs ADR, not a flow.

```mermaid
flowchart TD
  n0{{"Start agreement: you approve the flow, its steps and what is skipped"}}
  n1["grill-with-docs"]
  n0 --> n1
  n2{{"Gate 1: you confirm the audience, the outline and where the document lives"}}
  n1 --> n2
  n3["Write the document"]
  n2 --> n3
  n4["Verify against the code"]
  n3 --> n4
  n5["domain-modeling"]
  n4 --> n5
  n6{{"Gate 2: you read and accept the document"}}
  n5 --> n6
  n7["pr. Close the task after the merge"]
  n6 --> n7
  classDef gate fill:#fde68a,stroke:#b45309,color:#000
  classDef atlas fill:#dbeafe,stroke:#1d4ed8,color:#000
  class n0,n2,n6 gate
```

| # | Skill | What happens | Runs in |
|---|---|---|---|
| 1 | - | Start agreement by `START.md` of the `flow` skill: the type and size of the task, the flow and its steps, what is proposed to skip. Nothing is written before your approval. | main session |
| | **Stop** | Start agreement: you approve the flow, its steps and what is skipped | you |
| 2 | `grill-with-docs` | With the module paths: entry points, dependencies, data, parameters, why the non-obvious decisions were made, who the document is for. | main session |
| | **Stop** | Gate 1: you confirm the audience, the outline and where the document lives (the domain document lists the places; repository README and contributing files stay in the repository) | you |
| 3 | - | Take the task (in progress). Write the document from the code, configs and deploy files, not from memory. | main session |
| 4 | - | Check every parameter, endpoint, default and command against the code and configs in a fresh subagent; fix mismatches. | fresh subagent |
| 5 | `domain-modeling` | New terms into the glossary, decisions into ADRs. | main session |
| | **Stop** | Gate 2: you read and accept the document | you |
| 6 | `pr` | A document in a repository: commit it, then the pull request, as far as the git workflow or your answer allows; skipped when the work went straight into the main branch. A vault note needs neither. | main session |
| 7 | - | Close the task by `CLOSE.md` of the `flow` skill: a note in the vault once you accepted it, a file in a repository once it is merged. | main session |

**With Atlas diagrams:** When the document describes structure, link to the fact diagram and run service-diagram-update if it is stale.

**Done when:** The document is in its agreed place, every parameter and endpoint in it was verified against the code, glossary and ADRs updated, the task closed or waiting for the merge.


## 4. Scenarios without a flow

Some tasks fit no flow. Run them through `/flow`: the router recognises them and runs the skills in this order.

### Researching a choice

A library, stack, broker or pattern under constraints, no code.

```mermaid
flowchart TD
  a["research: task and constraints"] --> b["grill-with-docs over the result"]
  b --> c["options with a recommendation"]
  c --> d["ADR through domain-modeling"]
```

1. `research` runs a background agent over primary sources with your task and constraints and writes a cited note (with Atlas: `docs/research`).
2. `grill-with-docs` interviews you over the result: load, failure, operations, then two or three options with a recommendation.
3. The decision is recorded as an ADR by `domain-modeling`.

### A design question that needs running code

A state model, business logic or the look of a UI that words cannot settle.

```mermaid
flowchart TD
  a["interview session"] --> b["handoff"]
  b --> c["new session: prototype"]
  c --> d["handoff back with findings and branch"]
  d --> e["grill-with-docs continues"]
```

1. `handoff` compacts the interview session into a file with suggested skills.
2. A new session reads the file and runs `prototype` (throwaway code, a logic or UI variant).
3. `handoff` back with the findings and the prototype branch.
4. The interview continues with `grill-with-docs`.

### Steps only a human can take

A cloud console, CI secrets, a third-party dashboard, a one-off migration, or another person's answer.

```mermaid
flowchart TD
  a{"who holds the step?"}
  a -->|you| b["wizard: interactive script"]
  a -->|another person| c["to-questionnaire: document to fill in"]
  c --> d["answers feed grill-with-docs or to-spec"]
```

- `wizard` writes an interactive bash script that opens each URL, says what to click and copy, writes values where they belong and confirms every stage. Skip it when the agent can do the step itself.
- `to-questionnaire` interviews you only about the send (who, what you need back) and writes a Markdown questionnaire for one recipient; the answers then feed `grill-with-docs` or `to-spec`.

## 5. Working with Atlas and C4 diagrams

This section applies when the tracker is Atlas and the agent file has an `### Architecture diagrams` section. Without that section no skill touches diagrams.

### The Atlas tracker

- The vault is a folder in the workspace root with `.atlas/`. Skills read and write it only through the Atlas MCP tools. Notes are created only from the vault templates: task notes from `DevTask`, every other note from `Note`.
- One task is a folder `scratch/<name>/` with the task note. The spec is the body of its own task note. An epic is a folder of the same shape with an empty note; the folders of its tasks lie inside it.
- Frontmatter: `task` is the key (the number you give, otherwise `<prefix>-<N>`), `task_type` is `epic` or `task`, `epic` holds the key of the epic of the task, `blocked_by` lists blocking keys (Atlas mirrors it into `blocks`).
- `step` is the stage and `state_role` is the triage role:

| state_role | step |
|---|---|
| `needs-triage`, `needs-info` | `backlog` |
| `ready-for-agent`, `ready-for-human` | `todo` |
| `wontfix` | `dropped` |

- The task lifecycle: `implement` **takes** the task (reads the spec and linked ADRs, checks `blocked_by`, warns about open blockers, sets `step: in-progress`; the first task taken puts its epic in progress), `CLOSE.md` **closes** it after the merge (`step: done`; the last task closes the epic) and names the next unblocked task of the epic. Closing a blocker does not change the role of the tasks it blocked. An agent takes a task only after the start agreement; you calling `implement` with a key directly is such an agreement.
- Comments append to the note bottom under `## Comments`. Project documents (`GLOSSARY`, ADRs, `docs/agents`, `docs/research`) are notes in the same vault.

### Plan and fact diagrams

The project keeps two sets of LikeC4 models in the vault, in the diagrams folder named by the `### Architecture diagrams` section:

- **fact** (`fact/`): the system as the code is now. Drawn by `service-diagram`, kept current by `service-diagram-update`, checked by `service-diagram-check`. `architecture-plan` never edits it.
- **plan** (`plan/`): the target state, the fact plus the designed changes. Created as a copy of the fact and kept by `architecture-plan`.

An element, link and flow keeps the same id in plan and fact; plan and fact are matched by id. The skills `architecture-plan`, `service-diagram`, `service-diagram-update` and `service-diagram-check` come with Atlas (its LikeC4 skills), not with this pack; the pack only calls them, and only when the `### Architecture diagrams` section exists. `sdlcsb-setup` offers that section with the Atlas tracker or when the diagrams already live in an Atlas vault, and only when the `likec4_*` tools and these four skills are installed; with Atlas but without the skills it skips the question and tells you that Atlas installs them from its LikeC4 settings.

**Plan tags.**

| Tag | Means | Set by | Removed by |
|---|---|---|---|
| `#planned` | designed, not in the code yet | Design | Close |
| `#building` | its task is in progress | Start | Close |
| `#removing` | to be deleted from the code | Design | Close (deleted from the plan) |
| `#drift` | task closed but the fact differs | Close, Reconcile | Reconcile |

An item without a tag claims that the code has it exactly as drawn. Every `#planned`, `#building` and `#removing` item carries `metadata { task '<key>' }` with the key of its task.

### Where C4 is used

```mermaid
flowchart LR
  A["Design: #planned, #removing"] --> B["to-spec quotes plan ids"]
  B --> C["to-spec after the approval: Tie to tickets"]
  C --> D["implement: Start, #building"]
  D --> E["Reconcile in review and launch-check"]
  E -->|difference| G["#drift is a finding"]
  E --> F["CLOSE.md after the merge: Close"]
```

| Stage | Skill | What happens with the diagrams |
|---|---|---|
| Planning | `grill-with-docs` | For each resolved decision that adds, changes or removes a service, component, neighbour, link or flow: `architecture-plan` Design, so the plan shows the design before the spec |
| Planning | `to-spec` | Runs Design for every decision the plan does not show yet; the spec template has a Plan diagram line with the element, link and flow ids added, changed or removed |
| Planning | `to-spec` | After you approve the spec: `architecture-plan` Tie to tickets writes the key of the task into the plan items the spec lists |
| Implementation | `implement` | Start: `#planned` becomes `#building`. Reads only the plan elements, links and flows the spec lists (`likec4_read_part`, or `likec4_read` without it) and treats them as the target design; if the code has to differ, it stops and asks you |
| Review | `review-code` | The architecture axis gets the plan ids the spec lists and reports the plan elements the diff contradicts or leaves undone |
| Review | `review-code`, full set | The architecture reviewer runs Reconcile, report only, for every service the diff touches and reports each difference between plan and fact with the element id and the task key |
| Release | `launch-check` | Reconcile, report only; every difference is a finding and a `#drift` left without a task is a blocker |
| Release | `flow-code-release` | Every plan tag must be gone or explained and every `#drift` resolved or reported in the pull request |
| Closing | `CLOSE.md` | After the merge, Close for the task |

**Operations of architecture-plan.**

- **Create**: when a project has fact diagrams and no plan, copy the fact into `plan/`, untagged.
- **Design**: draw a decision: a new element or link is tagged `#planned`; a changed one is changed and tagged `#planned`; a removed one stays tagged `#removing` with a line saying what replaces it. A new end-to-end path is a tagged dynamic view; a path across services also gets a Mermaid sequence note. Open questions stay out of the plan and go into the report.
- **Tie to tickets**: write the key of the task into the listed elements, links and flows; report every plan tag no task covers.
- **Start**: `#planned` becomes `#building` for the task.
- **Close**: first `service-diagram-update` on the fact of every service the task changed. Then for each plan item with the key of the task: if the fact has it as drawn, the tag and the `task` metadata come off; a `#removing` item that is gone from the fact is deleted from the plan; anything else becomes `#drift` with a detail line naming the difference.
- **Reconcile**: compare every plan file with its fact by id; code that exists only in the fact is added to the plan untagged; an untagged plan item missing or different in the fact becomes `#drift`; a `#drift` that now equals the fact loses the tag. Called from a review, or when asked only to check, it changes nothing and reports.

## 6. Review depth and token economy

One review per task, at its end. Every axis has its own reviewer with a fresh context window that gets only what it needs; the skill aggregates the reports and does not merge or rerank findings across axes. The set depends on the diff, not on the flow.

```mermaid
flowchart TD
  I["implement: the code, step by step"] --> Z["simplify-code"] --> L["review-code: one review of the task"]
  L --> F["Critical and Required fixed"] --> Q{{"full report: you decide on the open findings"}} --> W["review record"]
  W --> LC["launch-check over the record"]
```

| | Small change | Any other change |
|---|---|---|
| When | Both hold: fewer than 50 changed lines written by hand (built and generated files and documentation do not count, nor does the number of files); no authentication, payments, data access, dependencies or config and environment | At least one of them does not hold |
| Who runs | In parallel: standards, spec (skipped when there is no spec), `security-auditor` | In parallel: standards, spec (skipped when there is no spec), `security-auditor`, architecture (with Atlas diagrams it runs Reconcile), and one reviewer per language in the diff |
| Plus | Your own floor-guard read of the diff: a test made easier or skipped, a silenced checker, unfinished work, a lowered threshold | The same floor-guard read |
| Report | Standards, Spec, Security | Standards, Spec, Security, Architecture and one heading per language |

Rules for both sets: severities are Critical, Required, Optional and Nit; every finding is checked against callers, guards and tests before it is reported; a defect already in the base is labelled apart from a regression the change introduces; zero findings is a valid result. Critical and Required findings are fixed in the main session and committed on top, then a compile, the typecheck and only the tests of the touched places run; the fixes get no second review. The full suite runs once more before the task is reported done. Then you get the whole report in one message: every finding of every reviewer, fixed or open, every question for you, and what `simplify-code` changed and skipped. The agent stops until you decide on everything that is open. The result is written into the comments of the task as the review record. Report-only skips the fixes and the record. No package or installer is built before every step of the flow is done, unless you ask for it or the check of a step needs it. The standards axis carries a fixed baseline of twelve Fowler code smells as judgement calls; a documented repo standard always overrides it. With a test list, the reviewers check the tests against it both ways: a listed rule with no test in any repository of the change and a test added by the change that is not on the list are Required, and a rule the list misses is a question to you. The fixes include the test of a listed rule that has none; without your answer no other test is added and none is deleted. A test added by the change that is not on the list is shown to you and removed only on your word.

**Why it saves tokens.** A task is reviewed once. A small change gets three reviewers, language reviewers see only their own files, and the release reviews only what no review has covered.

**`launch-check`.** A separate gate before production, where every reviewer gets the test list and `test-engineer` checks the tests against it both ways: in one turn it starts `code-reviewer`, `security-auditor`, `test-engineer` and one reviewer per language in the diff in parallel; the main session merges the reports (code quality, security, performance from the code-reviewer axis or the language reviewers, accessibility, infrastructure, documentation, and with Atlas diagrams the Reconcile result) and walks the pre-launch checklist, including every item of the `security-and-hardening` security checklist that applies to the change, into a go or no-go. Reuse mode: with a review record of the task and no commits after the last one it names, it starts no reviewer: only the open findings of the record count, accepted ones are listed as acknowledged risks. After later commits `review-code` runs over those commits first. A rollback plan is mandatory before any go, and a Critical finding makes the default verdict no-go unless you accept the risk. The fan-out is skipped only for a small change, by the table above.

## 7. Install and update

| Agent | Install | Update | Agents (reviewers) |
|---|---|---|---|
| Claude Code | In a session `/plugin marketplace add pdasilem/sdlc-skill-box` then `/plugin install sdlcsb@sdlc-skill-box`; from a terminal `claude plugin marketplace add pdasilem/sdlc-skill-box` then `claude plugin install sdlcsb@sdlc-skill-box` | Open `/plugin`, Marketplaces tab, select `sdlc-skill-box`, turn on auto-update | skills and subagents |
| Codex | `codex plugin marketplace add pdasilem/sdlc-skill-box` then `codex plugin add sdlcsb@sdlc-skill-box` | run the install again for a new version | skills only; personas run inline |
| Gemini CLI | `gemini extensions install https://github.com/pdasilem/sdlc-skill-box --auto-update` | automatic with `--auto-update` | skills and subagents |
| Other agents | `npx skills add pdasilem/sdlc-skill-box -g` or `bunx skills add pdasilem/sdlc-skill-box -g` | run the same command again | skills only; personas run inline |

Agent files (`agents/`) ship for Claude Code and Gemini. Everywhere else a skill that needs a reviewer gives a fresh subagent the persona text from `agents/<name>.md`, or runs the persona one after another in the main session when the agent has no subagents. After installing, run `sdlcsb-setup` once in each workspace root, then `flow`.

### How the vault guide note refreshes itself

When the `### Issue tracker` section of the agent file names Atlas, this guide lives in the note `sdlcsb-guide` in the `Instructions` folder of the vault named there. Every flow runs `GUIDE-SYNC.md` after you approve the start agreement, and `sdlcsb-setup` runs it after writing the notes. The procedure:

1. Find the note `sdlcsb-guide`. Its first body line is `sdlcsb <version>`.
2. If the note exists and its version is equal to or newer than the pack version, stop.
3. Otherwise take the guide in the interface language (`docs/guide.ru.md` for Russian, else `docs/guide.md`) from the installed pack, or, when the install has no `docs/`, fetch it from the GitHub tag of the pack version.
4. Copy the guide into the note with a shell command, not through the agent's context: first line `sdlcsb <version>`, then the guide text; a missing note is created from the vault `Note` template first.
5. If the guide cannot be read or fetched, say so, leave the note as it is and carry on.

Without Atlas the step is skipped; the guide stays in `docs/` of the pack.

