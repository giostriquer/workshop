# using-workbench

[Canonical skill](../../plugins/workbench/skills/using-workbench/SKILL.md)

## What it does

`using-workbench` is the orientation map for the workbench system: how work
enters, who owns each moment, which skill to invoke, and where working material
and worktrees go. It runs no loop and reaches no verdict: "**Orientation, not
compulsion, except for two standing gates.**"

Those two completion requirements apply by default. `verification-before-completion`
fires at every done/fixed/passing claim. The comment trim (`trim-comments`,
run by the `comment-trimmer` agent) and then the adversarial review
(`code-quality-review`, plus `test-quality-review` when the diff changes
production logic or tests, plus `contract-review` for changed observable behavior,
consumer contracts or cross-component wiring) fire once the implementation is complete, before
PR-or-merge. Each runs unless the user explicitly declines it or the repo's own
process supersedes it; a small diff, time pressure, or the session's confidence
are not reasons to skip. Across several work sets, at most two test-quality
reviewers run at once, since their mutation campaigns share one slot per host.
Everything else fires on relevance.

Before substantial implementation, check how the user will reach the change
and whether the real inputs, permissions and runtime are available. Close the
first gap within scope. This applies to standalone work and epic lanes alike.
For app changes the implementer runs the candidate and verifies the change
and a neighboring workflow before delivery.

At that initial round, `scope-review` also attempts one Muse opinion on the same
revision, through the surface's native Muse handler or a direct `muse exec`, with
checkout reads.
Invocation failure records `SKIPPED` and continues,
with no fallback, retry, setup repair or delivery hold. Its advisory findings
are parent-triaged; required reviews keep their own gates and follow-ups.

Repo process takes precedence in both directions: the repo's own `CLAUDE.md`,
`AGENTS.md`, or `CONTRIBUTING` governs worktrees, test discipline, and
completion gates. A repo gate can require wider coverage than the default
focused consumer proof.

## When to reach for it

Its description loads it before coding, auditing, planning, shipping, filing a
PR, debugging, or using any workbench skill. It answers "how does the flow
work?" and "which skill owns this task?" The description excludes a subagent
dispatched to execute a specific task, which skips it.

| The problem | The skill |
| --- | --- |
| Which skill owns this moment? | `using-workbench` |
| Implementing a dispatched lane | [epic-implementation](epic-implementation.md) links proof, handback and delivery |
| Something to verify, hunt, or check | `audit` |
| Designing a feature or a refactor | `brainstorming` |
| An unresolved module, interface, ownership, or dependency choice | `codebase-design`, before defining dependent work |
| Domain terms need to be settled or changed | `domain-modeling` |
| About to claim done, fixed, or passing | `verification-before-completion` |
| Implementation complete, before PR-or-merge | `trim-comments`, then the applicable code, test, and behavior/contract reviews |
| Picking a model, or invoking another harness CLI programmatically | `model-reference` |
| Requested project or machine disk cleanup | `workspace-cleanup` |

## The map

- **Entry**: two optional doors. Door A is `audit`, which exits with a report
  or revealed work. Door B is an idea: ground it against the codebase, then
  `brainstorming` owns what the code cannot answer.
- **Scoping**: `brainstorming` settles open design, loading the sibling
  `codebase-design` for unresolved structural choices before defining the
  workset. It then follows the authorized route (direct or plan)
  or asks for a missing one. This path works without Toolkit.
- **Implementation**: `test-driven-development` where a test harness exists
  (repo conventions win on conflict); `systematic-debugging` for sustained,
  unresolved failures. In-session versus dispatched is the user's and the
  harness's call.
- **Completion**: only when the full agreed work set is implemented, verified,
  and about to ship, not at a checkpoint. The comment trim runs first, then one
  adversarial round runs all applicable stages on the trimmed diff, each
  dispatched to a context that did not write the code, with the same scope and
  revision. Each discipline owns its verdict, findings, follow-ups, and pass
  record. A missing stage runs without repeating a completed one. Counting one
  code review does not waive required test or behavior/contract review. Verified fixes return to
  their owning reviewer; unresolved blockers hold delivery. Then the session outlines the
  work, with the trim's open encoding offers, and asks PR or merge, unless repo
  or user rules pre-authorize it.
- **Feedback**: `receiving-code-review`, for review feedback and for a completion reviewer's report; verified fixes re-enter implementation.
- **Before building from a spec or plan**: the `spec-reviewer` agent, dispatched with file paths only.

Before any push, check for an open or planned PR. Load `file-pr` and
synchronize the target before the first push for a future PR and each update,
including review corrections with green CI. With no open or planned PR, use the
repository's plain-push workflow. Dispatches that will open or push to a PR
name `file-pr`.

**Picking the verification piece** by the work's shape:

| Shape | Piece |
| --- | --- |
| Any done/fixed/passing claim | `verification-before-completion`, always on |
| One just-finished change with a drivable surface | `empirical-proof` |
| A broad decomposable surface at team scale | `qa-sweep` |
| One premise, ticket, or hunch | `claim-check` |
| Landing after verification and review; missing gates return to completion | `file-pr` |

When no frame fits, keep the standard and drop the frame: prove the
deliverable the way its real consumer would use it.

**Cost and authority.** Focused `empirical-proof` is part of the default
verification gate for behavioral changes. Existing checks can already satisfy
it when they exercise the affected consumer boundary on the relevant artifact
and state. It adds no automatic full suite, recording, team, or permanent
harness. A blocked route remains incomplete and names attempts and the gap;
independent work continues. Explicit declines and superseding repo rules
still apply. Broad `qa-sweep` remains offered and runs only on an explicit
ask, immediate or standing.

**Artifacts are temporary.** Working material lives in
`.workbench/<work_scope>/` (or `.tmp/workbench/<work_scope>/`), typically
gitignored. Promotion to a committed doc is the user's call. The dispatching
session hands that folder's path to every agent it dispatches. The owning session
must remove disposable outputs once their purpose ends, using existing deletion
authority. At closeout it accounts for what was removed, what still has a concrete
consumer and removal condition, and what awaits required approval. Keep the small
evidence needed for review or follow-up without retaining the entire build tree.
Preservation and stop-tending instructions still apply; this does not trigger a
machine-wide cleanup.

**Worktree location.** Prefer the harness's native worktree mechanism and any
established repo or user pattern; otherwise `<repo>/.worktrees/<task-name>`,
confirmed ignored first. Never outside the repository unless the user asks.

**CI watching** always goes to a separate Sonnet 5.6 agent on Claude Code or `gpt-6.2-sol`
agent on Codex, never parent polling.

**Workbench agents on Codex.** Each agent's description names its dispatch
inputs, and its file has a Dispatch line naming the host arguments. The run's
inputs are those and nothing else. Codex
registers no plugin agents, so the parent reads the agent's file from the
installed plugin (`agents/<name>.md`, two directories above the loaded skill's
`SKILL.md`), spawns with the arguments its Dispatch line names, and pastes its
body into the spawn message, under `You are the <name>. Your contract:` and
before the run's inputs. A follow-up to that agent carries only its own next
job. On Claude Code the registered agent carries its contract and model, so the
parent passes no model and pastes nothing
([decision](../decisions/plugin-surfaces.md)). Muse works the Claude
Code way: it registers each agent as a scoped definition (`workbench/<name>`)
once you approve it with `muse plugins approve workbench`, and the parent
dispatches that id with the model and effort its Dispatch line requires, and
nothing pasted. Antigravity registers all six through `agents.json` from
`.antigravity-plugin/agents/` with Antigravity model tiers, and the parent
dispatches each registered subagent by name with nothing pasted.

## Behavior and contract review

Use [contract-review](contract-review.md) to check agreed outcomes and affected
consumers. It dispatches `contract-reviewer` at completion for changed observable
behavior, consumer contracts or wiring. Give it accepted outcomes, approved design
and exclusions, diff/base and revision, and verification evidence. The skill owns
the rubric, correction rounds and verdicts; the agent owns execution and model
routing. Architecture preferences alone do not expand the workset.

## Common questions

**It fired at the start of my session. Is it about to run a process on me?**

No. It maps and stops. A session whose task matches a moment invokes the
owning skill and says so ("Using audit to size this investigation").

**Which parts are actually mandatory?**

Two: `verification-before-completion`, and the comment trim followed by the
adversarial review. Both stop only for your explicit decline or a superseding
repo process
([decision](../decisions/code-quality-review.md)).

**Do dispatched subagents need to load this orientation?**

No; they skip this skill and follow their dispatch and applicable instructions. The dispatching session puts the scope
folder's path in each agent's contract, and names `file-pr` in any dispatch
that will open or push to a PR.

**My one-ticket change turned into a sprawl. Does workbench catch that?**

At filing. `file-pr` stops and proposes a split when the diff goes beyond the
agreed PR plan or spans unrelated concerns the plan does not put together.
Scope is still yours to define and the session's to follow, and the
adversarial review sends out-of-scope findings to follow-ups rather than
growing the diff. State the boundary in the ask or the repo's rules when it
matters.

**Does it enforce anything with hooks?**

No. Skill descriptions and your own rules are the whole activation surface.

## It's working if

- The session names the moment and the skill before acting.
- Questions cover only missing scope, route, or delivery choices.
- Everything from one work scope, including dispatched agents' output, lands
  in one `.workbench/<work_scope>/` folder.
- Negative signal: you ask how the flow works and the session starts running
  it; work is called done without fresh verification output; or the
  adversarial review is skipped because the diff looked small.

## Where it fits

`using-workbench` is the frame, not a stage. It points to whichever skill owns
the moment: `audit` and `brainstorming` at entry, `test-driven-development` and
`systematic-debugging` in implementation, `verification-before-completion`, `trim-comments` and
the applicable code, test, and behavior/contract reviews at completion,
`file-pr` and `fix-ci` at landing.
Re-read it when you cannot tell which piece owns what is in front of you.
