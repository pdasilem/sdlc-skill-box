# SDLC skill box (sdlcsb): guide

This guide describes the sdlcsb pack as it is built: what it is, which skills and agents it ships, how the 14 flows run, how it works with Atlas and C4 diagrams, and how to install and update it. Every claim was checked against the skill files of the pack; the details of a skill are in its `SKILL.md`.

## 1. What the SDLC skill box is

sdlcsb is a spec-driven SDLC skill pack for coding agents: one skill per job, 14 flows for code and desk work, and reviewer agents for the main languages. The pipeline is the same for every task: interview, written spec, your explicit approval, tickets, implementation, review, and for releases a launch check. A flow stops at every human decision and waits for an explicit answer; silence is not approval.

**Where it comes from.** The pack is assembled from two public packs, Matt Pocock `mattpocock/skills` and Addy Osmani `addyosmani/agent-skills`, from their forks with Atlas edits (branch `atlas`, pinned by commit in `src/manifest.json`). Where both packs had a skill for the same job, one assembled skill replaced them: `tdd`, `review-code`, `implement`, `to-spec`, `to-tickets`, `diagnosing-bugs`. `implement-spec` is adapted from Pocock only; `launch-check` and `simplify-code` are assembled from Osmani's skills and commands. The language reviewer agents are adapted from the ECC pack of Affaan Mustafa. The flows, the router and `sdlcsb-setup` are the pack's own. Atlas support means: Atlas as a tracker (notes in a vault) and LikeC4 plan and fact diagrams used in planning, implementation and review (section 5). GitHub and GitLab trackers work without Atlas.

**Base model: the workspace.**

- The unit of context is the workspace root: the folder with all related repositories of one system (services, config repos, charts, clients). Start the agent from the root so it sees the links between code, configs, contracts and deployment.
- Run `sdlcsb-setup` once in the root. It explores the workspace, asks one section at a time with a recommended answer, shows the draft and writes only after you confirm.
- It writes an `## Agent skills` block into `CLAUDE.md` (Claude Code) or `AGENTS.md` (other agents). The block points at: the issue tracker (GitHub through `gh`, GitLab through `glab`, or Atlas; other trackers are not supported), the triage labels (default `needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`), the domain docs (single or multi-context), the architecture diagrams (only with the Atlas tracker or when the diagrams already live in an Atlas vault, and only when the Atlas LikeC4 tools and the Atlas diagram skills are installed; without those skills setup skips the question and tells you that Atlas installs them from its LikeC4 settings), the comment policy (default: no comments in code), the git workflow and the large-output rule (only when the context-mode tools exist).
- The git workflow is asked one question at a time, proposing what the repository's log, branches and tags show: commit message format, whether the agent may commit and push, whether it opens pull or merge requests and their format, the branching model, the tag format (for example `0.1.0` or `v0.1.0`). Skills that commit, push, open a pull or merge request or tag follow this block; without it they ask you once per run, before the first git action, whether to commit, push, open a pull or merge request and tag, and when tagging, in what format; a flow asks in the main session before it dispatches the work and passes the answer to every subagent.
- The tracker, label and domain documents go to `docs/agents/`; with Atlas they are notes in the vault `docs/agents` folder and nothing is written to the project `docs/`.
- `GLOSSARY` and ADRs are not created up front: `grill-with-docs` writes them through `domain-modeling` when a term or decision settles.
- Flows and skills read these pointers; they never invent label names. When the block is missing, run `sdlcsb-setup` first.

Skills that run only when you call them by name: `flow` and all 14 flows, `sdlcsb-setup`, `to-spec`, `to-tickets`, `implement`, `implement-spec`, `launch-check`, `simplify-code`, `grill-me`, `grill-with-docs`, `handoff`, `improve-codebase-architecture`, `retro`, `triage`, `teach`, `to-questionnaire`, `wait-what`, `wayfinder`. The other skills the agent may also pick up on its own. In Claude Code the plugin prefix applies to names (for example `sdlcsb:flow`).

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
      wayfinder
      idea-refine
      doubt-driven-development
      wait-what
    Spec and tickets
      to-spec
      to-tickets
    Implementation
      implement
      implement-spec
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

The 14 flows and the router are in section 3, the agents are below the tables.

### Setup and routing

| Skill | What it does | When |
|---|---|---|
| `sdlcsb-setup` | Writes the per-workspace configuration (the Agent skills block, tracker, labels, domain docs, diagrams, comment policy, git workflow, large-output rule) | Once, in the workspace root, before the first flow |
| `flow` | Router: reads the request, picks one of the 14 flows and runs it; with no fitting flow it shows the scenarios or names the skills to run | Start of any task you cannot place yourself |

### Interview

| Skill | What it does | When |
|---|---|---|
| `grilling` | The interview engine: rounds of numbered questions with a recommended answer for each, over the frontier of the decision tree; facts are looked up by subagents, decisions are yours | Called by grill-me and grill-with-docs |
| `grill-me` | The interview without records | No working directory: a plan, a design, a text |
| `grill-with-docs` | The interview that also records terms in GLOSSARY and decisions as ADRs (through domain-modeling); with Atlas diagrams it runs architecture-plan Design for each resolved decision | Any idea or task in a working directory |
| `wayfinder` | Plans a chunk of work larger than one session as a map of decision tickets in the tracker, resolved one at a time; the result is decisions, not code | A huge effort that does not fit one session |
| `idea-refine` | Turns a raw idea into a sharp concept through divergent and convergent thinking | The idea is still vague |
| `doubt-driven-development` | Subjects every non-trivial decision to a fresh-context adversarial review before it stands | Stakes are high or the code is unfamiliar |
| `wait-what` | Re-pitches the last message in simple technical English with the glossary vocabulary | The agent lost you |

### Spec and tickets

| Skill | What it does | When |
|---|---|---|
| `to-spec` | Turns the conversation into a spec with seams, boundaries (Always, Ask first, Never) and testing decisions; a change matrix and a builder check when the calling flow asks for them (a fresh subagent reads the draft as an implementer who cannot ask, and its questions come to you before the spec is shown); approval only in a later turn than the draft; a delta spec for a shipped feature; with Atlas diagrams runs Design and quotes plan ids | After the interview |
| `to-tickets` | Cuts the spec into tracer-bullet tickets with blocking edges, phases and checkpoints; a ticket that shares something with another gets an Interfaces block (Consumes and Produces, exact names and types); publishes them to the tracker; with Atlas diagrams gives every ticket a Plan line and runs Tie to tickets | After to-spec |

### Implementation

| Skill | What it does | When |
|---|---|---|
| `implement` | One ticket or small piece of work: takes the ticket, builds in small committed increments through tdd, runs review-code light, closes the ticket, releases dependents | One ticket per fresh session or subagent |
| `implement-spec` | The whole spec: task graph, one integration branch, a fresh implementer subagent per frontier ticket in its own worktree that runs review-code light over its own commits, a merger subagent, review-code full at the end unless the calling flow runs it | When orchestrating suits you better than driving each ticket |
| `tdd` | Red-green loop at pre-agreed seams; scenario table, test pyramid, anti-patterns, floor-guard moves, characterisation tests for legacy code; good-test rules (name the change that would break the test; no change detectors, source reading, framework tests, mock assertions or test-only production code); for Rust, Java, Go and Kotlin a language reference read only for that language | Building test-first or fixing a bug with a reproducing test |
| `simplify-code` | Simplifies recently changed code for clarity while preserving exact behavior, one change at a time with tests after each; ends with review-code unless the calling flow runs it right after | Code works but is harder to read than it should be |

### Review and release

| Skill | What it does | When |
|---|---|---|
| `review-code` | Review since a fixed point by fresh-context reviewers: light per ticket, full at the end of a flow, either one report-only without the fix loop; Critical and Required findings go through a fix loop of at most two rounds (section 6) | After implementation; called by implement, implement-spec and the flows (section 6) |
| `launch-check` | Parallel code, security, test and language reviewers and the pre-launch checklist with the security checklist of security-and-hardening, merged into a go or no-go with a rollback plan; with a full review report of the same change it reuses that report and runs only test-engineer (section 6) | Before production |
| `pr` | Writes a pull request body: the smallest visual, before and after evidence, reversibility | When a pull request is written |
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
| `constraint-driven-development` | Writes the quality bar as a contract (CONSTRAINTS.md), supplies default thresholds and watches the diff for a weakened bar | Legacy, onboarding, audits |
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
| `code-reviewer` | Five-axis review: correctness, readability, architecture, security, performance. Also the persona of the standards, spec and architecture reviewers in full review, and the fallback for unknown file types | review-code, launch-check |
| `security-auditor` | Vulnerabilities and threat model: OWASP Top 10, secrets, authentication and authorization, dependency CVEs | review-code full, launch-check |
| `test-engineer` | Test strategy and coverage analysis for the change | launch-check |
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

`flow` is the router. It first runs `GUIDE-SYNC.md` (only when the `### Issue tracker` section of the agent file names Atlas, see section 7), then reads your request, picks exactly one flow, says which and why in one line, and invokes it. When two flows fit it asks. When none fits it uses the scenarios of section 4, or names the skills to run in order and waits for your confirmation.

**Code flows** change code. **Desk flows** produce knowledge, decisions or documents; `flow-desk-audit` and `flow-desk-review` continue into fixes only after your decision.

| Flow | Kind | Use for |
|---|---|---|
| `flow-code-new-service` | code | A new service or system from scratch in a new workspace. |
| `flow-code-add-service` | code | One more service, an existing repository, joins an already configured workspace. |
| `flow-code-feature` | code | A feature, including one spanning several services, configs and deploy files, from a request or a tracker task key. |
| `flow-code-port` | code | A staged rewrite of a service in another language, same behaviour, contracts and data compatibility; the old service stays the reference until traffic moves. |
| `flow-code-fix` | code | A bug or a small change with a regression test and a review. |
| `flow-code-legacy` | code | A workspace without tests where any edit risks a regression. |
| `flow-code-refactor` | code | Restructuring a module whose outside behaviour stays the same. |
| `flow-code-optimize` | code | Making a working feature faster, lighter or simpler, with evidence: performance, memory, SQL, web performance, or removing branches and settings. |
| `flow-code-release` | code | Finished work going into a pull request or a release. |
| `flow-desk-onboard` | desk | The first day in a workspace, multi-service (services, config repos, charts, clients) or a single service. |
| `flow-desk-audit` | desk | Assessing a codebase before development, at a handover or for tech-debt planning: architecture, security, performance, the quality bar, and for web UIs performance and accessibility. |
| `flow-desk-review` | desk | Reviewing code that already exists (a branch, a pull request, changes since a commit) and turning the agreed findings into fixes. |
| `flow-desk-triage` | desk | A queue of incoming bugs, requests and external PRs you did not create. |
| `flow-desk-document` | desk | Documenting a feature, module, algorithm or API with its configs and deployment, checked against the code. |

**Run rules for every flow.**

- Main session: interviews, specs, approvals. Fresh subagents: implementation (one per ticket) and reviews. Without subagents the same steps run in order in the main session.
- Stop at every gate and wait for an explicit answer. The spec needs approval in a later turn than the draft.
- A subagent never asks you anything: it works with the answers the main session passed in and returns every other question to the orchestrator. `flow-code-legacy` and `flow-code-refactor` confirm the seams for the characterisation tests with you in the main session before the `tdd` subagents start.
- The ticket lifecycle (take a ticket, check blockers, close it, release dependents) belongs to `implement` and `implement-spec`; flows do not repeat it, except `flow-code-fix`, which takes and closes the ticket itself in its `diagnosing-bugs` and `tdd` branches.
- Git (commit, push, a pull or merge request, a tag) follows the `### Git workflow` block. Without it, a flow asks you once in the main session, before it dispatches the work (the first `implement` or `implement-spec`; in `flow-code-fix` step 2; in `flow-code-release` step 1, unless the calling flow already asked), whether to commit, push, open a PR or MR and tag, and when tagging, in what format, and passes the answer to every subagent; a skill run on its own asks the same once before the first git action of the run.
- `flow-code-new-service`, `flow-code-feature` and `flow-code-port` end with `simplify-code` and hand off to `flow-code-release`, which owns the full review, the launch check, the pull request and the tag; `implement-spec` then runs without its own full review. `simplify-code` skips its own review whenever the flow runs `review-code` right after it.
- In the diagrams below a hexagon with a yellow fill is a human gate; with Atlas, blue boxes are Atlas-only steps. Where a flow has an Atlas variant, it is described under the table.

### Code flows

### `flow-code-new-service` (code flow, changes code)

**When:** A new service or system from scratch in a new workspace. A service joining a configured workspace is flow-code-add-service; a feature in existing code is flow-code-feature.

```mermaid
flowchart TD
  n0["sdlcsb-setup"]
  n1["idea-refine (raw idea only)"]
  n0 --> n1
  n2["grill-with-docs"]
  n1 --> n2
  n3["handoff + prototype (optional)"]
  n2 --> n3
  n4["to-spec"]
  n3 --> n4
  n5{{"Gate 1: spec approval, in a later turn than the draft"}}
  n4 --> n5
  n6["to-tickets"]
  n5 --> n6
  n7{{"Gate 2: ticket list and blocking edges"}}
  n6 --> n7
  n8["implement / implement-spec"]
  n7 --> n8
  n9["simplify-code"]
  n8 --> n9
  n10["flow-code-release: review-code full, launch-check, pr, tag, retro"]
  n9 --> n10
  n11{{"Gates of flow-code-release: go or no-go, the pull request body"}}
  n10 --> n11
  classDef gate fill:#fde68a,stroke:#b45309,color:#000
  classDef atlas fill:#dbeafe,stroke:#1d4ed8,color:#000
  class n5,n7,n11 gate
```

| # | Skill | What happens | Runs in |
|---|---|---|---|
| 1 | `sdlcsb-setup` | Configure the workspace root; write the repository map and build commands into the agent file (Claude Code: /init). | main session |
| 2 | `idea-refine` | Only for a raw idea: why, for whom, the smallest MVP. | main session |
| 3 | `grill-with-docs` | Protocols, data, configuration, deployment, concurrency, edge cases. Terms go to the glossary and decisions to ADRs through domain-modeling. | main session |
| 4 | `handoff`, `prototype` | A question that needs running code: prototype in a new session, hand off back, then continue the interview. | new session |
| 5 | `to-spec` | Write the spec. | main session |
| | **Stop** | Gate 1: spec approval, in a later turn than the draft | you |
| 6 | `to-tickets` | Cut tickets with blocking edges. | main session |
| | **Stop** | Gate 2: ticket list and blocking edges | you |
| 7 | `implement`, `implement-spec` | One fresh subagent per ticket (light review runs inside), or the whole spec through implement-spec without its full review, which flow-code-release runs. | fresh subagents |
| 8 | `simplify-code` | Simplification. | fresh subagent |
| 9 | `flow-code-release` | Full review with its fix loop, launch-check reusing that report (go or no-go with the rollback plan), the pull request, a tag when the git workflow or your answer says so, retro. | subagents, gates in the main session |
| | **Stop** | Gates of flow-code-release: go or no-go, the pull request body | you |

**With Atlas diagrams:** There is no fact diagram yet, so architecture-plan Design draws the new service in plan/ after the interview and when to-spec settles the decisions. to-tickets puts Plan ids on every ticket and runs Tie to tickets; implement follows the ticket plan elements. Once code exists, service-diagram draws the fact and architecture-plan Close and Reconcile match plan and fact by id.

**Done when:** Spec approved, tickets closed, full review without open Critical or Required findings, go decision recorded, retro written.


### `flow-code-add-service` (code flow, changes code)

**When:** One more service, an existing repository, joins an already configured workspace. Do not run sdlcsb-setup again. Building from scratch is flow-code-new-service; a first-time workspace is flow-desk-onboard.

```mermaid
flowchart TD
  n0["Clone the repository"]
  n1["Agent file entry"]
  n0 --> n1
  n2{{"Gate 1: the diff is approved before it is written"}}
  n1 --> n2
  n3["research"]
  n2 --> n3
  n4["grill-with-docs / constraint-driven-development (optional)"]
  n3 --> n4
  n5["Atlas: service-diagram"]
  n4 --> n5
  n6["Atlas: architecture-plan Create"]
  n5 --> n6
  n7["Atlas: service-diagram-check"]
  n6 --> n7
  n8{{"Gate 2"}}
  n7 --> n8
  classDef gate fill:#fde68a,stroke:#b45309,color:#000
  classDef atlas fill:#dbeafe,stroke:#1d4ed8,color:#000
  class n2,n8 gate
  class n5,n6,n7 atlas
```

| # | Skill | What happens | Runs in |
|---|---|---|---|
| 1 | - | Clone the repository into the workspace root. | main session |
| 2 | - | Append the service entry (path, purpose, build and test commands, entry points) to the root agent file without overwriting any section, and show the diff. | main session |
| | **Stop** | Gate 1: the diff is approved before it is written | you |
| 3 | `research` | Who the service talks to (events, endpoints), which configs and deploy values it reads, who depends on it. With Atlas the note goes to docs/research. | fresh subagent |
| 4 | `grill-with-docs`, `constraint-driven-development` | Optional, ask which: an interview over its logic, a quality bar for it. | main session |
| 5 | `service-diagram` | Atlas only: draw the fact diagram of the service and add it to the system overview. | main session |
| 6 | `architecture-plan` | Atlas only: Create copies the fact into plan/; the system plan gets the service too. | main session |
| 7 | `service-diagram-check` | Atlas only: check the result. | main session |
| | **Stop** | Gate 2 (Atlas): the links drawn from the research are confirmed | you |

**Done when:** The service is in the agent file, the research note exists, and with Atlas the fact and plan diagrams pass likec4_check.


### `flow-code-feature` (code flow, changes code)

**When:** A feature, including one spanning several services, configs and deploy files, from a request or a tracker task key. A bug or small change is flow-code-fix; a rewrite in another language is flow-code-port; a legacy workspace without tests starts with flow-code-legacy.

```mermaid
flowchart TD
  n0["Read the request or task"]
  n1["research (optional)"]
  n0 --> n1
  n2["grill-with-docs"]
  n1 --> n2
  n3["handoff + prototype (optional)"]
  n2 --> n3
  n4["to-spec"]
  n3 --> n4
  n5{{"Gate 1: spec approval, in a later turn than the draft"}}
  n4 --> n5
  n6["to-tickets"]
  n5 --> n6
  n7{{"Gate 2: ticket list approval"}}
  n6 --> n7
  n8["implement / implement-spec"]
  n7 --> n8
  n9["simplify-code"]
  n8 --> n9
  n10["flow-code-release: review-code full, launch-check, pr, tag, retro"]
  n9 --> n10
  n11{{"Gates of flow-code-release: go or no-go, the pull request body"}}
  n10 --> n11
  classDef gate fill:#fde68a,stroke:#b45309,color:#000
  classDef atlas fill:#dbeafe,stroke:#1d4ed8,color:#000
  class n5,n7,n11 gate
```

| # | Skill | What happens | Runs in |
|---|---|---|---|
| 1 | - | Read the request or the tracker task and state it in one line. A task you did not create goes through flow-desk-triage first. | main session |
| 2 | `research` | When no stack or approach is chosen yet. | fresh subagent |
| 3 | `grill-with-docs` | Integration points, load, failure, migrations. Too big for one session: wayfinder, then straight to the spec. Metrics or tracing involved: observability-and-instrumentation. The choice becomes an ADR through domain-modeling. | main session |
| 4 | `handoff`, `prototype` | A question that needs running code: handoff, prototype, handoff back. | new session |
| 5 | `to-spec` | Spec with a change matrix across repositories and a builder check: a fresh subagent reads the draft as an implementer, and its questions come to you before the spec is shown. | main session |
| | **Stop** | Gate 1: spec approval, in a later turn than the draft | you |
| 6 | `to-tickets` | Shared changes and contracts first, per-service tickets after. | main session |
| | **Stop** | Gate 2: ticket list approval | you |
| 7 | `implement`, `implement-spec` | Per ticket in fresh subagents (light review inside), or the whole spec through implement-spec without its full review, which flow-code-release runs. | fresh subagents |
| 8 | `simplify-code` | Simplification. | fresh subagent |
| 9 | `flow-code-release` | Full review with its fix loop, launch-check reusing that report (go or no-go with the rollback plan), the pull request, a tag when the git workflow or your answer says so, retro. | subagents, gates in the main session |
| | **Stop** | Gates of flow-code-release: go or no-go, the pull request body | you |

**With Atlas diagrams:** architecture-plan Design after the interview and when to-spec settles the decisions (the spec quotes the plan ids); a Plan line on every ticket and Tie to tickets; implement reads the ticket plan elements as the target design and stops to ask on deviation; light review checks the diff against those ids; full review and the end of the flow run Reconcile.

**Done when:** Tickets closed, the spec acceptance criteria met, full review clean of Critical and Required findings, go decision recorded.


### `flow-code-port` (code flow, changes code)

**When:** A staged rewrite of a service in another language, same behaviour, contracts and data compatibility; the old service stays the reference until traffic moves. New behaviour is flow-code-feature; restructuring in the same language is flow-code-refactor.

```mermaid
flowchart TD
  n0["Open the workspace root"]
  n1["grill-with-docs"]
  n0 --> n1
  n2["to-spec"]
  n1 --> n2
  n3{{"Gate 1: spec approval, in a later turn"}}
  n2 --> n3
  n4["to-tickets"]
  n3 --> n4
  n5{{"Gate 2: ticket list approval"}}
  n4 --> n5
  n6["implement + tdd contract tests"]
  n5 --> n6
  n7["deprecation-and-migration"]
  n6 --> n7
  n8{{"Gate 3: you decide the traffic switch and the retirement date"}}
  n7 --> n8
  n9["simplify-code"]
  n8 --> n9
  n10["flow-code-release: review-code full, launch-check, pr, tag, retro"]
  n9 --> n10
  n11{{"Gates of flow-code-release: go or no-go, the pull request body"}}
  n10 --> n11
  classDef gate fill:#fde68a,stroke:#b45309,color:#000
  classDef atlas fill:#dbeafe,stroke:#1d4ed8,color:#000
  class n3,n5,n8,n11 gate
```

| # | Skill | What happens | Runs in |
|---|---|---|---|
| 1 | - | Work from the workspace root where the old service, the new repository and the shared configs are visible. | main session |
| 2 | `grill-with-docs` | Hidden rules, transaction boundaries, port 1:1 or pay down debt, how to split data and switch traffic. Decisions go to ADRs. | main session |
| 3 | `to-spec` | API and broker contracts, error formats, data compatibility. | main session |
| | **Stop** | Gate 1: spec approval, in a later turn | you |
| 4 | `to-tickets` | In this order: data and contracts, read-only endpoints, transactions and workers, configs, traffic switch, legacy retirement. | main session |
| | **Stop** | Gate 2: ticket list approval | you |
| 5 | `implement`, `tdd` | Per ticket in fresh subagents, with tdd contract tests that run against the old service behaviour; or implement-spec without its full review, which flow-code-release runs. | fresh subagents |
| 6 | `deprecation-and-migration` | Retiring the old API. | main session |
| | **Stop** | Gate 3: you decide the traffic switch and the retirement date | you |
| 7 | `simplify-code` | Simplification. | fresh subagent |
| 8 | `flow-code-release` | Full review with its fix loop, launch-check reusing that report (go or no-go with the rollback plan), the pull request, a tag when the git workflow or your answer says so, retro. | subagents, gates in the main session |
| | **Stop** | Gates of flow-code-release: go or no-go, the pull request body | you |

**With Atlas diagrams:** The same plan cycle as in flow-code-feature: Design, Plan lines and Tie to tickets, implement reading plan elements, Reconcile in full review and at the end.

**Done when:** Contract tests pass against both services, traffic switched or the switch ticket handed to you, full review clean, plan reconciled.


### `flow-code-fix` (code flow, changes code)

**When:** A bug or a small change with a regression test and a review. New behaviour is flow-code-feature; a slow feature is flow-code-optimize; a queue of reports is flow-desk-triage; a workspace without tests starts with flow-code-legacy.

```mermaid
flowchart TD
  n0["Read the bug or ticket"]
  n1["diagnosing-bugs or tdd or implement"]
  n0 --> n1
  n2["State cause and change"]
  n1 --> n2
  n3{{"Gate 1: only when the fix goes beyond the reported symptom"}}
  n2 --> n3
  n4["Fix with a regression test"]
  n3 --> n4
  n5["review-code light"]
  n4 --> n5
  n6["retro"]
  n5 --> n6
  classDef gate fill:#fde68a,stroke:#b45309,color:#000
  classDef atlas fill:#dbeafe,stroke:#1d4ed8,color:#000
  class n3 gate
```

| # | Skill | What happens | Runs in |
|---|---|---|---|
| 1 | - | Read the bug or the ticket and state it in one line. | main session |
| 2 | `diagnosing-bugs / tdd / implement` | Pick the branch. Cause unknown (flaky, race, regression): diagnosing-bugs. Symptom known (stack trace, wrong output): tdd with a reproducing test first, red for the right reason, then the fix. Small clear change: implement. In the diagnosing-bugs and tdd branches the flow takes the ticket now and closes it after step 5, as the tracker document says. | main session |
| 3 | - | State the cause and the intended change. | main session |
| | **Stop** | Gate 1: only when the fix goes beyond the reported symptom (behaviour change, other modules) | you |
| 4 | - | Fix with a regression test; the full test run once at the end; commit. | main session |
| 5 | `review-code` | Light review in a fresh subagent (implement already runs it); its fix loop handles the Critical and Required findings. | fresh subagent |
| 6 | `retro` | What would have prevented the bug. | main session |

**With Atlas diagrams:** A fix that adds or changes an element, link or flow is not a fix: stop and go to flow-code-feature. Light review checks the ticket scope; service-diagram-update runs only if the fact drawing is now wrong.

**Done when:** A reproducing test that failed before and passes now, the full suite green, light review without open Critical or Required findings, the tracker task closed.


### `flow-code-legacy` (code flow, changes code)

**When:** A workspace without tests where any edit risks a regression. With tests in place go straight to flow-code-feature or flow-code-fix.

```mermaid
flowchart TD
  n0["sdlcsb-setup"]
  n1["constraint-driven-development"]
  n0 --> n1
  n2{{"Gate 1: you approve the quality bar"}}
  n1 --> n2
  n3["grill-with-docs"]
  n2 --> n3
  n4["Confirm seams, tdd characterisation"]
  n3 --> n4
  n5{{"Gate 2: you choose what follows"}}
  n4 --> n5
  classDef gate fill:#fde68a,stroke:#b45309,color:#000
  classDef atlas fill:#dbeafe,stroke:#1d4ed8,color:#000
  class n2,n5 gate
```

| # | Skill | What happens | Runs in |
|---|---|---|---|
| 1 | `sdlcsb-setup` | Setup plus the repository map in the agent file (Claude Code: /init). | main session |
| 2 | `constraint-driven-development` | Which checks (types, lint, secrets, tests, coverage) block work and at what thresholds; measure today's values and hold them. | main session |
| | **Stop** | Gate 1: you approve the quality bar | you |
| 3 | `grill-with-docs` | Critical invariants (data formats, API backward compatibility), recorded as ADRs through domain-modeling. | main session |
| 4 | `tdd` | Characterisation tests that pin the current behaviour of the area to be changed, before any edit: the seams are confirmed with you first, then fresh subagents per area get the confirmed seams. | main session, then fresh subagents |
| | **Stop** | Gate 2: you choose what follows (a feature continues in flow-code-feature, a bug in flow-code-fix) | you |

**With Atlas diagrams:** Without fact diagrams, service-diagram draws them from the code (and creates the plan as their copy) so the next flow starts with a fact.

**Done when:** The quality bar is written down, the invariants are ADRs, the area to change is covered by green characterisation tests, and the next flow is named.


### `flow-code-refactor` (code flow, changes code)

**When:** Restructuring a module whose outside behaviour stays the same. Slow code is flow-code-optimize; a rewrite in another language is flow-code-port; no tests yet means flow-code-legacy first.

```mermaid
flowchart TD
  n0["Confirm seams, tdd characterisation"]
  n1["improve-codebase-architecture + codebase-design"]
  n0 --> n1
  n2["grill-with-docs"]
  n1 --> n2
  n3["to-spec"]
  n2 --> n3
  n4{{"Gate 1: spec approval, in a later turn"}}
  n3 --> n4
  n5["to-tickets"]
  n4 --> n5
  n6{{"Gate 2: ticket list approval"}}
  n5 --> n6
  n7["implement / implement-spec"]
  n6 --> n7
  n8["simplify-code + review-code full"]
  n7 --> n8
  classDef gate fill:#fde68a,stroke:#b45309,color:#000
  classDef atlas fill:#dbeafe,stroke:#1d4ed8,color:#000
  class n4,n6 gate
```

| # | Skill | What happens | Runs in |
|---|---|---|---|
| 1 | `tdd` | Characterisation tests on the module current inputs and outputs: the seams are confirmed with you first, then a fresh subagent gets the confirmed seams. | main session, then fresh subagent |
| 2 | `improve-codebase-architecture`, `codebase-design` | Target boundaries and interface. | main session |
| 3 | `grill-with-docs` | Only internals or the public interface too, how callers migrate. Decisions go to ADRs. | main session |
| 4 | `to-spec` | Write the spec. | main session |
| | **Stop** | Gate 1: spec approval, in a later turn | you |
| 5 | `to-tickets` | Along expand and contract: the new structure beside the old, switch the calls in batches, remove the old. | main session |
| | **Stop** | Gate 2: ticket list approval | you |
| 6 | `implement`, `implement-spec` | Per ticket in fresh subagents with the tests green on every commit; or implement-spec without its full review, which step 7 runs. | fresh subagents |
| 7 | `simplify-code`, `review-code` | Simplification, then full review. | fresh subagents |

**With Atlas diagrams:** The same plan cycle as in flow-code-feature: Design, Plan lines and Tie to tickets, implement reading plan elements, Reconcile in full review and at the end.

**Done when:** Outside behaviour unchanged (the step 1 tests never edited to pass), old structure removed, full review clean, plan reconciled.


### `flow-code-optimize` (code flow, changes code)

**When:** Making a working feature faster, lighter or simpler, with evidence: performance, memory, SQL, web performance, or removing branches and settings. Broken behaviour is flow-code-fix; structure without a goal metric is flow-code-refactor.

```mermaid
flowchart TD
  n0["diagnosing-bugs + performance-optimization or grill-with-docs"]
  n1["Baseline and target metric"]
  n0 --> n1
  n2{{"Gate 1: you approve the target"}}
  n1 --> n2
  n3["to-spec + to-tickets (many changes)"]
  n2 --> n3
  n4{{"Gate 2: spec and ticket list approval"}}
  n3 --> n4
  n5["implement"]
  n4 --> n5
  n6["simplify-code + review-code"]
  n5 --> n6
  classDef gate fill:#fde68a,stroke:#b45309,color:#000
  classDef atlas fill:#dbeafe,stroke:#1d4ed8,color:#000
  class n2,n4 gate
```

| # | Skill | What happens | Runs in |
|---|---|---|---|
| 1 | `diagnosing-bugs`, `performance-optimization`, `grill-with-docs` | Pick the goal. Performance: diagnosing-bugs for a baseline measurement and bisection to the cause, performance-optimization for the fix; web pages measure through browser-testing-with-devtools. Simplification of behaviour or API: grill-with-docs over which branches and settings to remove. | main session |
| 2 | - | Record the baseline and the target metric. | main session |
| | **Stop** | Gate 1: you approve the target | you |
| 3 | `to-spec`, `to-tickets` | Many changes: a spec and tickets with target metrics. A local change goes straight to implement. | main session |
| | **Stop** | Gate 2: spec and ticket list approval (only for many changes) | you |
| 4 | `implement` | Per ticket in fresh subagents; each ticket reports before and after numbers. | fresh subagents |
| 5 | `simplify-code`, `review-code` | Simplification, then full review (light for a local change). | fresh subagents |

**With Atlas diagrams:** The same plan cycle as in flow-code-feature: Design, Plan lines and Tie to tickets, implement reading plan elements, Reconcile in full review and at the end.

**Done when:** The target metric is met with before and after numbers, tests green, review clean of Critical and Required findings.


### `flow-code-release` (code flow, changes code)

**When:** Finished work going into a pull request or a release. Work in progress belongs to its own flow; reviewing someone else's code is flow-desk-review.

```mermaid
flowchart TD
  n0["review-code full"]
  n1["launch-check"]
  n0 --> n1
  n2{{"Gate 1: you answer go or no-go"}}
  n1 --> n2
  n3["pr"]
  n2 --> n3
  n4{{"Gate 2: you review the body; merging is yours"}}
  n3 --> n4
  n5["Tag in the format of the Git workflow block or your answer"]
  n4 --> n5
  n6["retro"]
  n5 --> n6
  classDef gate fill:#fde68a,stroke:#b45309,color:#000
  classDef atlas fill:#dbeafe,stroke:#1d4ed8,color:#000
  class n2,n4 gate
```

| # | Skill | What happens | Runs in |
|---|---|---|---|
| 1 | `review-code` | Full review since the branch point in fresh parallel subagents; its fix loop handles the Critical and Required findings. | fresh subagents |
| 2 | `launch-check` | Given the step 1 report, it reuses the code, security and language findings and runs only test-engineer, its checklist and the go or no-go decision with a rollback plan. | subagents, merged in the main session |
| | **Stop** | Gate 1: you answer go or no-go | you |
| 3 | `pr` | The pull request body with the smallest visual, before and after evidence, reversibility. Push it and open it only as far as the Git workflow block or your git answer allows. | a subagent writes the body; push and open in the main session |
| | **Stop** | Gate 2: you review the body; merging is yours | you |
| 4 | - | Tag the release in the format of the Tags line of the Git workflow block or of your git answer, only when the block or you say to tag. | main session |
| 5 | `retro` | What to change in the agent environment for the next task. | main session |

**With Atlas diagrams:** architecture-plan Reconcile runs in the full review and again in launch-check: every plan tag must be gone or explained, every #drift resolved or reported in the pull request.

**Done when:** Full review clean, a go decision and rollback plan recorded, the pull request body written, retro written.


### Desk flows

### `flow-desk-onboard` (desk flow, does not change code)

**When:** The first day in a workspace, multi-service (services, config repos, charts, clients) or a single service. One more service in a configured workspace is flow-code-add-service; judging quality is flow-desk-audit.

```mermaid
flowchart TD
  n0["sdlcsb-setup"]
  n1["research"]
  n0 --> n1
  n2["grill-with-docs"]
  n1 --> n2
  n3["constraint-driven-development"]
  n2 --> n3
  n4{{"Gate 1: you approve the bar"}}
  n3 --> n4
  n5["Atlas: service-diagram + service-diagram-check"]
  n4 --> n5
  classDef gate fill:#fde68a,stroke:#b45309,color:#000
  classDef atlas fill:#dbeafe,stroke:#1d4ed8,color:#000
  class n4 gate
  class n5 atlas
```

| # | Skill | What happens | Runs in |
|---|---|---|---|
| 1 | `sdlcsb-setup` | Setup in the root. Then the agent file gets the repository map: purpose, build and test commands, entry points (HTTP or gRPC, consumers, jobs) and links to configs and deploy files (Claude Code: /init). | main session |
| 2 | `research` | Multi-service: the links between repositories (who publishes which events, who calls which endpoints, how config and deploy values reach services), fresh subagents per service and one synthesis. Single service: only its critical paths, configs and deploy files. | fresh subagents |
| 3 | `grill-with-docs` | Cross-cutting scenarios: critical paths, tech debt, fragile dependencies. Terms to the glossary, decisions to ADRs. | main session |
| 4 | `constraint-driven-development` | The shared quality bar. | main session |
| | **Stop** | Gate 1: you approve the bar | you |
| 5 | `service-diagram`, `service-diagram-check` | Atlas only: the fact per service and a system overview for a multi-service workspace (the plan is created as their copy), then a check. | main session |

**Done when:** The agent file holds the map, the research note exists, glossary and ADRs record what was settled, the quality bar is approved, and with Atlas the fact diagrams pass likec4_check.


### `flow-desk-audit` (desk flow, does not change code)

**When:** Assessing a codebase before development, at a handover or for tech-debt planning: architecture, security, performance, the quality bar, and for web UIs performance and accessibility. Reviewing a change is flow-desk-review; fixing one known problem is flow-code-fix.

```mermaid
flowchart TD
  n0["Repository map"]
  n1["parallel audits"]
  n0 --> n1
  n2["constraint-driven-development"]
  n1 --> n2
  n3["One report"]
  n2 --> n3
  n4{{"Gate 1: you choose which findings to fix; nothing is changed before the answer"}}
  n3 --> n4
  n5["grill-with-docs, to-spec, to-tickets"]
  n4 --> n5
  n6{{"Gate 2: spec and ticket list approval"}}
  n5 --> n6
  classDef gate fill:#fde68a,stroke:#b45309,color:#000
  classDef atlas fill:#dbeafe,stroke:#1d4ed8,color:#000
  class n4,n6 gate
```

| # | Skill | What happens | Runs in |
|---|---|---|---|
| 1 | - | Repository map in the agent file if missing (Claude Code: /init). | main session |
| 2 | `improve-codebase-architecture`, `security-and-hardening`, `performance-optimization` | In parallel, each in a fresh subagent reporting findings only. Web UI adds accessibility-engineering (WCAG 2.2 AA), frontend-ui-engineering and measured web performance through browser-testing-with-devtools. | fresh subagents |
| 3 | `constraint-driven-development` | Measure coverage, dependency vulnerabilities and other metrics and hold them as the bar. | main session |
| 4 | - | One report, findings by severity. | main session |
| | **Stop** | Gate 1: you choose which findings to fix; nothing is changed before the answer | you |
| 5 | `grill-with-docs`, `to-spec`, `to-tickets` | Chosen debt: interview, spec, tickets, then flow-code-feature from its step 7 (implement). Small findings go to flow-code-fix. | main session |
| | **Stop** | Gate 2: spec and ticket list approval | you |

**With Atlas diagrams:** service-diagram-check on the fact diagrams, and architecture-plan Reconcile in report-only mode; findings join the report.

**Done when:** The report is delivered, you have chosen what to fix, and the bar is recorded.


### `flow-desk-review` (desk flow, does not change code)

**When:** Reviewing code that already exists (a branch, a pull request, changes since a commit) and turning the agreed findings into fixes. The last checks before shipping are flow-code-release.

```mermaid
flowchart TD
  n0["Fix the target"]
  n1["review-code full, report-only"]
  n0 --> n1
  n2["improve-codebase-architecture (optional)"]
  n1 --> n2
  n3["Present findings"]
  n2 --> n3
  n4{{"Gate 1: you decide which to fix; nothing is changed before the answer"}}
  n3 --> n4
  n5["implement + simplify-code + review-code light"]
  n4 --> n5
  classDef gate fill:#fde68a,stroke:#b45309,color:#000
  classDef atlas fill:#dbeafe,stroke:#1d4ed8,color:#000
  class n4 gate
```

| # | Skill | What happens | Runs in |
|---|---|---|---|
| 1 | - | Fix the target: branch point, PR number or commit range. For a PR use the tracker document to read it. | main session |
| 2 | `review-code` | Full and report-only (no fix loop, nothing changed), in fresh parallel subagents: standards, spec, security, architecture and each language in the diff. Findings carry Critical, Required, Optional or Nit and are checked against callers and tests. | fresh subagents |
| 3 | `improve-codebase-architecture` | Optional: questions about module boundaries or the direction of dependencies. | main session |
| 4 | - | Present the findings. | main session |
| | **Stop** | Gate 1: you decide which to fix; nothing is changed before the answer | you |
| 5 | `implement`, `simplify-code`, `review-code` | Agreed fixes through implement (light review inside), then simplify-code, then review-code light over the fixes. | fresh subagents |

**With Atlas diagrams:** The architecture reviewer reconciles plan and fact (architecture-plan Reconcile, report only) and the report lists drift by element id.

**Done when:** The findings report is delivered, the agreed fixes are committed, and a light review of them has no open Critical or Required finding.


### `flow-desk-triage` (desk flow, does not change code)

**When:** A queue of incoming bugs, requests and external PRs you did not create. Tickets made by to-tickets are already ready and are not triaged.

```mermaid
flowchart TD
  n0["triage"]
  n1["triage per item"]
  n0 --> n1
  n2{{"Gate 1: per item you confirm the outcome before it is applied"}}
  n1 --> n2
  n3["Hand off to a code flow"]
  n2 --> n3
  classDef gate fill:#fde68a,stroke:#b45309,color:#000
  classDef atlas fill:#dbeafe,stroke:#1d4ed8,color:#000
  class n2 gate
```

| # | Skill | What happens | Runs in |
|---|---|---|---|
| 1 | `triage` | Ask it to show what needs your attention: untriaged items, needs-triage, and needs-info with reporter activity. Roles and statuses come from the triage-labels document, not from memory. | main session |
| 2 | `triage` | Per item: a category (bug or enhancement), verify the claim (reproduce the bug, read the PR diff), interview you if needed. | main session |
| | **Stop** | Gate 1: per item you confirm the outcome before it is applied (ready-for-agent with an agent brief, ready-for-human with the reason, needs-info with questions to the reporter, wontfix; a rejected enhancement goes to out-of-scope) | you |
| 3 | - | Hand off the agent-ready items: bugs to flow-code-fix, enhancements to flow-code-feature. | main session |

**Done when:** Every item in the queue has a role and a recorded reason, and the agent-ready ones are named with the flow they go to.


### `flow-desk-document` (desk flow, does not change code)

**When:** Documenting a feature, module, algorithm or API with its configs and deployment, checked against the code. Recording one decision is a grill-with-docs ADR, not a flow.

```mermaid
flowchart TD
  n0["grill-with-docs"]
  n1{{"Gate 1: you confirm the audience, the outline and where the document lives"}}
  n0 --> n1
  n2["Write the document"]
  n1 --> n2
  n3["Verify against the code"]
  n2 --> n3
  n4["domain-modeling"]
  n3 --> n4
  n5{{"Gate 2: you read the document"}}
  n4 --> n5
  classDef gate fill:#fde68a,stroke:#b45309,color:#000
  classDef atlas fill:#dbeafe,stroke:#1d4ed8,color:#000
  class n1,n5 gate
```

| # | Skill | What happens | Runs in |
|---|---|---|---|
| 1 | `grill-with-docs` | With the module paths: entry points, dependencies, data, parameters, why the non-obvious decisions were made, who the document is for. | main session |
| | **Stop** | Gate 1: you confirm the audience, the outline and where the document lives (the domain document lists the places; repository README and contributing files stay in the repository) | you |
| 2 | - | Write the document from the code, configs and deploy files, not from memory. | fresh subagent |
| 3 | - | Check every parameter, endpoint, default and command against the code and configs in a second fresh subagent; fix mismatches. | fresh subagent |
| 4 | `domain-modeling` | New terms into the glossary, decisions into ADRs. | main session |
| | **Stop** | Gate 2: you read the document | you |

**With Atlas diagrams:** When the document describes structure, link to the fact diagram and run service-diagram-update if it is stale.

**Done when:** The document is in its agreed place, every parameter and endpoint in it was verified against the code, glossary and ADRs updated.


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
- One task is a folder `scratch/<name>/` with the task note. The spec is the body of the task note. Tickets are subtask notes, one per ticket, in `scratch/<name>/issues/`.
- Frontmatter: `task` is the key (the number you give, otherwise `<prefix>-<N>`), `task_type` is `epic`, `story`, `task` or `subtask`, `subtask_of` and `epic` point to parents, `blocked_by` lists blocking keys (Atlas mirrors it into `blocks`).
- `step` is the stage and `state_role` is the triage role:

| state_role | step |
|---|---|
| `needs-triage`, `needs-info` | `backlog` |
| `ready-for-agent`, `ready-for-human` | `todo` |
| `wontfix` | `dropped` |

- The ticket lifecycle is done by `implement` and `implement-spec`: **take** (read the body, acceptance criteria and linked ADRs, check `blocked_by`, warn about open blockers, set `step: in-progress`), **close** (`step: done`; never the parent spec), then every dependent whose blockers are all closed gets `state_role: ready-for-agent` and the next unblocked ticket is named. An agent picks tickets with `step: todo` and `state_role: ready-for-agent`.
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
| `#building` | its ticket is in progress | Start | Close |
| `#removing` | to be deleted from the code | Design | Close (deleted from the plan) |
| `#drift` | ticket closed but the fact differs | Close, Reconcile | Reconcile |

An item without a tag claims that the code has it exactly as drawn. Every `#planned`, `#building` and `#removing` item carries `metadata { task '<key>' }` with its ticket key.

### Where C4 is used

```mermaid
flowchart LR
  A["Design: #planned, #removing"] --> B["to-spec quotes plan ids"]
  B --> C["to-tickets: Plan line, then Tie"]
  C --> D["implement: Start, #building"]
  D --> E["implement: Close"]
  E --> F["Reconcile in review and launch-check"]
  F -->|difference| G["#drift is a finding"]
```

| Stage | Skill | What happens with the diagrams |
|---|---|---|
| Planning | `grill-with-docs` | For each resolved decision that adds, changes or removes a service, component, neighbour, link or flow: `architecture-plan` Design, so the plan shows the design before the spec |
| Planning | `to-spec` | Runs Design for every decision the plan does not show yet; the spec template has a Plan diagram line with the element, link and flow ids added, changed or removed |
| Planning | `to-tickets` | Every ticket gets a line `Plan: <ids>` (every tagged plan item belongs to exactly one ticket); once tickets exist, `architecture-plan` Tie to tickets writes the ticket keys into the plan |
| Implementation | `implement` | Start: `#planned` becomes `#building`. Reads only the plan elements, links and flows from the ticket Plan line (`likec4_read`) and treats them as the target design; if the code has to differ, it stops and asks you. At the end: Close |
| Implementation | `implement-spec` | The orchestrator runs Start before spawning each implementer and Close for each ticket at the end; only the orchestrator writes the plan, so parallel subagents never edit the same diagram; implementers read the Plan line and report back when the code has to differ |
| Review | `review-code` light | The architecture axis gets the ticket plan ids and reports the plan elements the diff contradicts or leaves undone |
| Review | `review-code` full | The architecture reviewer runs Reconcile, report only, for every service the diff touches and reports each difference between plan and fact with the element id and the ticket key |
| Release | `launch-check` | Reconcile, report only; every difference is a finding and a `#drift` left without a ticket is a blocker |
| Release | `flow-code-release` | Every plan tag must be gone or explained and every `#drift` resolved or reported in the pull request |

**Operations of architecture-plan.**

- **Create**: when a project has fact diagrams and no plan, copy the fact into `plan/`, untagged.
- **Design**: draw a decision: a new element or link is tagged `#planned`; a changed one is changed and tagged `#planned`; a removed one stays tagged `#removing` with a line saying what replaces it. A new end-to-end path is a tagged dynamic view; a path across services also gets a Mermaid sequence note. Open questions stay out of the plan and go into the report.
- **Tie to tickets**: write the ticket keys into the listed elements, links and flows; report every plan tag no ticket covers.
- **Start**: `#planned` becomes `#building` for the ticket.
- **Close**: first `service-diagram-update` on the fact of every service the ticket changed. Then for each plan item with the ticket key: if the fact has it as drawn, the tag and the `task` metadata come off; a `#removing` item that is gone from the fact is deleted from the plan; anything else becomes `#drift` with a detail line naming the difference.
- **Reconcile**: compare every plan file with its fact by id; code that exists only in the fact is added to the plan untagged; an untagged plan item missing or different in the fact becomes `#drift`; a `#drift` that now equals the fact loses the tag. Called from a review, or when asked only to check, it changes nothing and reports.

## 6. Review depth and token economy

`review-code` has two modes, and either one can run report-only. Every reviewer starts with a fresh context window and gets only what it needs; the skill aggregates the reports and does not merge or rerank findings across axes.

```mermaid
flowchart TD
  I["implement: per ticket"] --> L["review-code light: 1 reviewer per language"]
  L --> I2["next ticket"]
  I2 --> L
  I2 --> F["end of flow: review-code full"]
  F --> LC["launch-check: before production"]
```

| | Light (default) | Full |
|---|---|---|
| When | One ticket: `implement`, each implementer subagent of `implement-spec`, `flow-code-fix`, `flow-desk-review` over its fixes, `flow-code-optimize` for a local change | End of a flow: `flow-code-release` (which ends `flow-code-new-service`, `flow-code-feature` and `flow-code-port`), `flow-code-refactor`, `flow-code-optimize`, and `implement-spec` when no calling flow runs it; report-only: `flow-desk-review` before its gate |
| Who runs | One language reviewer per language in the diff, in parallel, each given only its own files and all four axes (standards, spec, security, architecture) | In parallel: a standards reviewer, a spec reviewer (skipped when no spec exists), `security-auditor`, an architecture reviewer (with Atlas diagrams it runs Reconcile), and one reviewer per language in the diff |
| Plus | Your own floor-guard read of the diff: a test made easier or skipped, a silenced checker, unfinished work, a lowered threshold | The same floor-guard read |
| Report | One heading per language reviewer, findings tagged with their axis | Headings Standards, Spec, Security, Architecture and one per language |

Rules for both modes: severities are Critical, Required, Optional and Nit; every finding is checked against callers, guards and tests before it is reported; a defect already in the base is labelled apart from a regression the change introduces; zero findings is a valid result. Only Critical and Required enter the fix-up loop: one fresh implementer subagent fixes them, and the fix commits are reviewed the same way, for at most two fix rounds; Critical or Required findings left after the second round go to you. Report-only skips the loop: nothing is changed or committed and the findings are returned. The standards axis carries a fixed baseline of twelve Fowler code smells as judgement calls; a documented repo standard always overrides it.

**Why it saves tokens.** The expensive reviewers run once, at the end of a flow, not after every ticket. Per ticket only the languages actually present in the diff are reviewed, each reviewer sees only its own files, and no reviewer inherits the working context of the implementer.

**`launch-check`.** A separate gate before production: in one turn it starts `code-reviewer`, `security-auditor`, `test-engineer` and one reviewer per language in the diff in parallel; the main session merges the reports (code quality, security, performance from the code-reviewer axis or the language reviewers, accessibility, infrastructure, documentation, and with Atlas diagrams the Reconcile result) and walks the pre-launch checklist, including every item of the `security-and-hardening` security checklist that applies to the change, into a go or no-go. Reuse mode: with a `review-code` full report of the same change in the session (`flow-code-release` passes it) and no commits after it, it takes that report's code, security and language findings and starts only `test-engineer`; after later commits it runs the full fan-out for the new commits' files only. A rollback plan is mandatory before any go, and a Critical finding makes the default verdict no-go unless you accept the risk. The fan-out is skipped only when the change touches two files or fewer, the diff is under 50 lines, and it does not touch authentication, payments, data access or config and environment.

## 7. Install and update

| Agent | Install | Update | Agents (reviewers) |
|---|---|---|---|
| Claude Code | In a session `/plugin marketplace add pdasilem/sdlc-skill-box` then `/plugin install sdlcsb@sdlc-skill-box`; from a terminal `claude plugin marketplace add pdasilem/sdlc-skill-box` then `claude plugin install sdlcsb@sdlc-skill-box` | Open `/plugin`, Marketplaces tab, select `sdlc-skill-box`, turn on auto-update | skills and subagents |
| Codex | `codex plugin marketplace add pdasilem/sdlc-skill-box` then `codex plugin add sdlcsb@sdlc-skill-box` | run the install again for a new version | skills only; personas run inline |
| Gemini CLI | `gemini extensions install https://github.com/pdasilem/sdlc-skill-box --auto-update` | automatic with `--auto-update` | skills and subagents |
| Other agents | `npx skills add pdasilem/sdlc-skill-box -g` or `bunx skills add pdasilem/sdlc-skill-box -g` | run the same command again | skills only; personas run inline |

Agent files (`agents/`) ship for Claude Code and Gemini. Everywhere else a skill that needs a reviewer gives a fresh subagent the persona text from `agents/<name>.md`, or runs the persona one after another in the main session when the agent has no subagents. After installing, run `sdlcsb-setup` once in each workspace root, then `flow`.

### How the vault guide note refreshes itself

When the `### Issue tracker` section of the agent file names Atlas, this guide lives in the note `sdlcsb-guide` in the `Instructions` folder of the vault named there. `flow` runs `GUIDE-SYNC.md` at the start of every run, and `sdlcsb-setup` runs it after writing the notes. The procedure:

1. Find the note `sdlcsb-guide`. Its first body line is `sdlcsb <version>`.
2. If the note exists and its version is equal to or newer than the pack version, stop.
3. Otherwise take the guide in the interface language (`docs/guide.ru.md` for Russian, else `docs/guide.md`) from the installed pack, or, when the install has no `docs/`, fetch it from the GitHub tag of the pack version.
4. Write the note: first line `sdlcsb <version>`, then the guide text; a missing note is created from the vault `Note` template, an existing one is updated in place.
5. If the guide cannot be read or fetched, say so, leave the note as it is and carry on.

Without Atlas the step is skipped; the guide stays in `docs/` of the pack.

