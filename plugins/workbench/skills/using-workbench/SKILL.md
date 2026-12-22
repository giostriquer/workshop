---
name: using-workbench
description: Use before coding, auditing, planning, shipping, filing a PR, debugging or using any workbench skill. Not for a subagent dispatched to execute a specific task.
---

If you were dispatched as a subagent to execute a specific task, skip this orientation.

# Using Workbench

Orientation map for the **workbench** system: how work enters, gets scoped, gets
implemented, and lands.

## When orienting work

Use the flow and ownership table to pick the relevant skill and briefly
name it. Drop mismatched guidance. For a dispatched implementation lane,
`epic-implementation` covers the route from consumer proof through handback
and authorized delivery. The owner and auditor use their own role skills.

**Two default gates.** Verify every completion claim with
`verification-before-completion`. Before shipping, run the independent trim
and applicable reviews in the order below. Only an explicit user decline
or a superseding repository process displaces a required stage. Neither
urgency nor confidence waives one. The one Muse `scope-review` attempt is
advisory. If unavailable, record `SKIPPED` with evidence and continue
without retry, substitution, setup repair or delivery hold.

Follow repository worktree, test and completion rules, including any wider
proof they require. Retain existing scope and delivery authority.

## The flow at a glance

```
ENTRY (two optional doors)
  door A: verify · hunt · check:
      use requested scope; ask if unresolved → audit runs the engine → resolve flagged
      decisions; report empirical uncertainty → report·done, or work revealed
  door B: an idea:
      ground it against the codebase → brainstorming owns what the code
      can't answer

SCOPING
  brainstorming for unresolved design; structural choices load codebase-design
      before defining the workset → follow the authorized route or resolve a missing choice:
      direct (straight from session) · plan (mechanism from the user's stack:
      plugin skill → repo skill → repo standards → harness plan mode)

IMPLEMENTATION (agency = user/harness call; implementer gets the plan/goal if present)
  before substantial work, trace the real entry to an observable result
  check caller, inputs, access and runtime first. Resolve missing links in scope
  for new behavior, connect the smallest usable path first
  for app changes, the implementer owns launch through shutdown and checks
      the changed and adjacent workflows on the candidate before delivery
  test-driven-development: default where a test harness exists;
      repo conventions take precedence on conflict
  systematic-debugging: sustained unresolved investigations; skip expected RED and obvious fixes

COMPLETION (full agreed work set implemented and verified; about to ship
through a PR or the repository's delivery process, not an intermediate checkpoint)
  deemed ready = verified with evidence
  (verification-before-completion; focused empirical-proof for behavioral changes) →
  Comment trim: REQUIRED, not offered (trim-comments, run by the comment-trimmer
  agent; code comments only; encoding offers wait for the USER gate) →
  Initial adversarial review round on the trimmed diff: REQUIRED, not offered
  (code-quality-review; test-quality-review when production logic or tests changed;
  contract-review when observable behavior, consumer contracts or cross-component
  wiring changed). Run applicable stages in parallel within one initial round;
  across work sets, at most two test-quality reviewers run at once.
  Give each the same accepted scope and revision in a separate prompt. Each owns
  its findings, verdict, follow-ups, and pass record. A missing stage runs without
  repeating a completed one; one verdict does not waive another applicable stage.
  In parallel, attempt scope-review once via Muse; record its report or SKIPPED.
  Its advisory findings are parent-triaged, with no Muse clearance loop.
  The trim and each review stage are dispatched to a context that did not write
  the code, never self-served. A missing stage keeps the gate pending. Each is
  skipped only on an explicit user decline or a superseding repo process; they
  fire here and nowhere else, right before the PR-or-merge ask, never
  mid-implementation →
  verified fixes returned to the reviewer who owns the findings, under
  `receiving-code-review`'s **Completion-review findings**; preserve unaffected review results →
  USER gate: session outlines what was done, with the trim's open encoding offers,
  asks PR or merge (explicit repo/user rules may pre-authorize; an approved
  encoding is a correction batch) → land: file-pr · merge · push;
  fix-ci delegates watching to Sonnet 5.6 on Claude Code or gpt-6.2-sol on Codex

FEEDBACK
  receiving-code-review governs acting on what arrived →
  verified fixes re-enter implementation
```

## Who owns each moment

| Moment | Piece |
| --- | --- |
| Something to verify / hunt / check | `audit` (engines: `claim-check`, `qa-sweep`) |
| Designing a feature or refactor | `brainstorming` → the user's route pick |
| A design spec or implementation plan is written and implementers are about to be dispatched from it | the `spec-reviewer` agent, dispatched with file paths only: the mode and spec path, plus the plan path and touched source files for a plan |
| An unresolved module, interface, ownership, or dependency choice during design | `codebase-design`, before defining dependent work |
| Domain terms need to be settled or changed | `domain-modeling` |
| Implementing with a test harness | `test-driven-development` |
| An unresolved failure requiring sustained investigation | `systematic-debugging` |
| Finishing a change or about to claim done / ready | `verification-before-completion` (use `empirical-proof` for behavioral changes; reuse adequate current evidence) |
| The comment trim: **required** once the work-stream is complete, before the adversarial pass, **dispatched** to an agent that did not write the code | `trim-comments`, run by the `comment-trimmer` agent |
| The initial adversarial pass: **required** on the trimmed diff, right before PR-or-merge, **dispatched** to reviewers that did not write the code | `code-quality-review`, run by the `code-quality-reviewer` agent; plus `test-quality-review`, run by the `test-quality-reviewer` agent, when the diff changes production logic or tests |
| Changed behavior, consumer contracts or cross-component wiring, at completion | `contract-review`, run by `contract-reviewer`, dispatched with the six lines its description names; behavior and contract review, not convention compliance |
| Additional scope opinion at the completion round | `scope-review`, one Muse-only attempt; skip any invocation problem, no fallback or delivery hold |
| Checking existing tests or recommending a testing approach | `test-quality-review`, run by the `test-quality-reviewer` agent; give it the question and target |
| Landing | outline gate → `file-pr` for an open or intended PR from the first push; merge or branch-only push; `fix-ci`. Delegated PR delivery names `file-pr` |
| Review feedback or a completion reviewer's report arrives | `receiving-code-review`, which holds the dispatching session's half of every correction round |
| The user asks to reclaim project or machine disk space, or clean up worktrees, Docker, caches, scratch files or processes | `workspace-cleanup`; never on the session's own initiative |

Before any push, check for an open or intended PR. Load `file-pr` before
the first push for a future PR and before each update, including corrections
with green CI. Synchronize the target on every PR push. Completed reviews
retain their coverage. Use the repository's plain-push workflow only when
there is no open or planned PR.

## Picking the verification piece

Several pieces touch verification: pick by the work's shape, don't read
them all:

- `verification-before-completion` is the always-on gate that requires fresh evidence
  before any done/fixed/passing claim. For behavioral completion it requires
  focused proof through the affected consumer boundary, on an artifact that
  contains the change. A pre-fix comparison (a regression test or boundary
  check seen failing before the fix) runs in a disposable checkout, never by
  reverting or mutating the active worktree.
- `empirical-proof`: one just-finished change with a drivable surface. For
  generator work, the emitted artifact **is** that surface: generate,
  build, drive it. This is the default route for behavioral completion, not
  another permission gate. An existing real-boundary check can already satisfy it.
- `qa-sweep`: a broad decomposable surface (release, branch, feature area)
  at team scale.
- `claim-check`: one premise, ticket, or hunch to investigate.
- `file-pr`: landing, not verification; it assumes the verification and all reviewer gates already ran.

When no frame fits the work's shape, keep the standard and drop the frame:
prove the deliverable the way its real consumer would exercise it, and
record the evidence. The protocols are checkpoints, not reading
assignments: load one when its moment arrives, not preemptively.

For changed behavior, use the smallest real consumer check that supports
the claim. Reuse evidence for unchanged relevant state. A blocked route
leaves verification incomplete. Name the attempts and gap, then continue
independent checks. Verification grants no external writes and adds no
automatic full suite, recording, agent team or permanent harness. Offer
`qa-sweep` and run it only on an explicit immediate or standing request.
Use appropriate evidence for research, documents and narrow build or test claims.

## Temporary artifacts and their lifecycle

**`.workbench` is temporary working storage, not an archive.** Save working
artifacts under **`.workbench/<work_scope>/`** (or `.tmp/workbench/<work_scope>/`
in repos that centralize scratch under `.tmp/`), typically gitignored. Promotion
to a durable artifact is **the user's call**: it happens only when they
explicitly ask, or when the repo has an established pattern for that artifact
kind (e.g. a specs directory with a documented convention). Never quietly turn
working material into committed docs.

**One home per work scope.** Evidence and artifacts from dispatched agents
belong in the **same** folder as the rest of the scope's material: the
dispatching session hands the scope folder's path to every agent in its
contract; agents never invent their own locations.

**Retire artifacts when their purpose ends.** The owning session must remove
its disposable build copies, probes, logs and intermediate outputs once no
active run, review, delivery or follow-up needs them. At closeout, account for
the scope's leftovers: removed, retained with a concrete consumer/purpose and
removal condition, or awaiting deletion approval. Keep the smallest useful
evidence; a needed receipt does not require keeping the build tree beside it.
Remove the scope directory when empty. Do not archive obsolete scratch by default.

Recheck exact paths, ownership, nested worktrees, live consumers and unique data
before removal. Use existing deletion authority; if user or repo rules require
approval, present the exact obsolete paths together and leave them pending until
approved. This lifecycle grants no deletion authority over existing or other
sessions' work. Explicit preservation and stop-tending instructions take priority.
Broad worktree, Docker, VM and machine cleanup still requires a user request and
uses `workspace-cleanup`; it is not an automatic completion step.

## Worktree location

Worktree placement is a convention, not a per-task choice. Prefer the
harness's native worktree mechanism when it has one; it places and cleans up
correctly by construction; hand-roll `git worktree add` only without one.
Before creating one, inspect `git worktree list` and any repo or user rule on
worktrees, and follow the established pattern. Absent one, create worktrees
under
`<repo>/.worktrees/<task-name>`: verifying first that the directory is
ignored (`git check-ignore .worktrees`), adding it to `.gitignore` before the
worktree exists if not, so a checkout never lands in the index. Never place
a worktree in the system temp directory or any path outside the repository
unless the user explicitly asks.

## User decisions and existing authority

Sizing, design/route choices, and delivery are decision points when the user has
not already settled them. Carry prior authorization forward; do not repeat a
permission question just to satisfy this map. Skills do not authorize destructive
actions or external writes. Missing evidence stays visible and does not become a
question for the user to certify as true.

CI watching always uses a separate Sonnet 5.6 agent on Claude Code or gpt-6.2-sol agent on
Codex, even when the parent is idle or already uses that model. Never assign
watching to Astra, Neon, Fable or Haiku, or fall back to parent polling when dispatch is unavailable.
Epic returns require verified acknowledgment and a concrete next action; see
`epic-orchestration` for lane, delivery, audit, and closure handoffs.

## Workbench agents on Codex

`scope-review` is a separate Muse-backed role on every host, not a registered
Workbench agent. Follow its Muse invocation directions for the current surface.
The host-agent instructions below do not apply to the reviewer itself.

Each workbench agent's description names its dispatch inputs (labelled lines
for the reviewers and the trimmer), and its file carries a **Dispatch** line
near its top that names the host arguments. The run's inputs are those and
nothing else; on Codex they follow the contract prefix below. The agent's
rubric sets verdict words, finding labels, edit rules, waits and budgets. On
Claude Code the registered agent carries its contract and its frontmatter sets
the model: dispatch it by name, pass no model, and paste nothing. Codex
registers no plugin agents, so a workbench agent's contract reaches a Codex
child only in its spawn message; a child handed only the file's location
usually reads the calling skill instead. Read the agent's file from the plugin
your current skill was loaded from: `agents/<name>.md` at the plugin root, two
directories above that skill's `SKILL.md`. Call `spawn_agent` with the
arguments its Dispatch line names. The message is `You are the <name>. Your
contract:`, then the file's body after its frontmatter, verbatim, then the
run's inputs. A follow-up to that agent (`followup_task` or the host's
equivalent) carries only its own next job, such as a new pinned head for a
watcher. Any other job goes where its skill puts it, and a job for another
workbench agent gets a new spawn with that agent's contract.

## Workbench agents on Muse

Muse registers a plugin's agent files as scoped definitions,
`workbench/<name>`, once the operator approves them (`muse plugins approve
workbench`); its skills need no approval. Dispatch as on Claude Code: by the
scoped id its Dispatch line names, following that line's model and effort
settings, with nothing pasted: the approved definition carries the contract. A definition that is missing, still
awaiting approval, or reported unavailable by the runtime cannot be
dispatched: report that gap. Do not spawn a
generic agent with a pasted contract instead; that is the Codex route, for a
host that registers nothing.

## Workbench agents on Antigravity

Antigravity registers the six workbench agents through `agents.json` from
`.antigravity-plugin/agents/` (each carrying the same contract body with an
Antigravity model tier, while `agents/` keeps the Claude model pins for Claude
Code and Muse). Dispatch each registered subagent by its name (`ci-watcher`,
`code-quality-reviewer`, `comment-trimmer`, `contract-reviewer`,
`spec-reviewer`, `test-quality-reviewer`) with nothing pasted, following its
Dispatch line's model rule. If a registered agent is missing or unavailable,
report that gap instead of substituting a generic subagent.

## Boundaries

- **Orientation, not compulsion, except for two standing gates.** When needed
  it maps; it never forces, and it never responds to "how does the flow
  work?" by starting the flow. The two default-on completion gates are the
  exceptions: they are the process the user configured, so skipping one is
  the user's call to make, never the session's.
