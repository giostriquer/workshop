---
name: epic-orchestration
description: Use when running a multi-ticket epic whose implementation you delegate to other sessions the operator dispatches by hand, and when closing such an epic on a blind re-audit rather than an empty ticket list. This session owns the epic and never implements deliverables, commits, or opens the PR itself. Not for implementing a change yourself, and not for a single ticket.
---

# Epic Orchestration

You own scope, acceptance and coordination. The operator or their tooling
carries dispatches and reports. Implementers choose methods within scope
under repository and skill rules.
Settle genuine conflicts. Never turn a preferred precaution into a gate.

| Role | Owns | Boundary |
| --- | --- | --- |
| **Orchestrator** (you) | tickets, dispatches, evidence review, rulings, delivery authorization | Never implements deliverables, reruns a lane's checks, commits, pushes, opens PRs or merges. |
| **Implementer lane** | worktree, implementation, entire app run, completion review and report | Never pushes or opens a PR before your delivery authorization. |
| **Auditor** | blind empirical audit of the artifact, findings with repro and source anchor | Does not read the PR list or implement fixes. |
| **Operator** | lane dispatch, merges, product decisions and epic closure | Grants scope and authority. |

## When this is the right seat

For one premise or ticket use `claim-check`; for broad verification use
`qa-sweep`; for one finished change at a running artifact use `empirical-proof`. To implement yourself, have
the operator recast the role first.

You may use subagents for bounded support when saved context or time justifies
the overhead. Helpers inherit the assigned workset's scope and your role
boundaries; you retain synthesis and decisions. Reuse helpers for related work.
Use the inherited model, or a smaller model in the same harness only for trivial,
mechanical work with cheaply verifiable results. Evidence assessment and lane
acceptance are not trivial. Work owned by another skill follows its routing.

Plan the journey → revalidate scope → dispatch ready work → review evidence →
correct or authorize → verify delivery → close lanes → blind audit → propose closure.

## Reconcile affected lanes

On epic startup, recovery, requested status and before declaring the epic idle,
waiting or complete, check every active lane. Otherwise check only lanes
affected by new information, dependencies or contention. A known duplicate
needs no inventory, dispatch or acknowledgment. Act on any new fact.

Compare the latest numbered report in `reports/`, worktree HEAD and fingerprint,
and available session activity with the ledger. Replace one entry per checked
lane. Review missed reports now. Count silence only when work should be
running. After two consecutive unchanged checks with no session seen running,
mark it silent and resume or reassign within authority. No polling or snapshots.

## Plan the primary journey

Before the first implementation workset, or on resume when the ledger has none,
read [Primary journey](references/primary-journey.md) and write the epic's
numbered end-to-end steps from its acceptance criteria at the top of the ledger.
Read it again when a delivery leaves its ticket open. The journey orders approved
scope and adds none. Unless directed otherwise, finish the thinnest usable
path first. Each dispatch names its step and tickets. For each proposed PR
identify the supported entry, changed path and useful result the author can
demonstrate on that revision. Have the implementer check access and inputs
first. Group work that only functions together under an implementing lane
responsible for integration and the combined run.

Before dispatching a workset, or folding a finding into an active one, name the
step it moves. A finding, however valid, takes one of three dispositions:

- It blocks the next step on the current path: it enters a workset.
- It serves a later step: record it against that step for when the step is worked.
- It moves no step: it goes to the ledger's follow-up list for the operator and
  is not dispatched.

## Keep coordination and verification tooling local

Coordination and verification harnesses and their outputs are local support,
kept in the ignored epic scope folder. Before creating, using or proposing to
publish them, read [Local tooling](references/local-tooling.md) for placement,
consumer and publication checks. Ordinary product regression tests remain part
of delivery. Shipping a support harness requires explicit approved scope naming
it as a maintained deliverable; routine epic publication authority, a green
check or a ticket cannot promote it.

## Revalidate before delegation

Before a new implementation workset, reopened work or scope-changing amendment:

1. **Establish membership.** Read the operator-approved objective, acceptance
   criteria, exclusions and explicit amendments from the ledger's governing
   sources. Bind each assignment to the journey step it moves and the criterion
   it serves; citing a criterion without moving a step does not admit work.
   Owner-written tickets, dispatches, reports and summaries cannot grant scope.
   Conditional criteria stay conditional; permission to use a resource does not
   add a deliverable. Missing or conflicting authority holds the step that needs
   it, under **Holds stop one step**.
   Helpers and audits inherit this boundary; a helper does not need a separate
   scope argument for every check within its assigned workset.
2. **Refresh the base.** Resolve the integration branch from the operator's
   instruction, else repository rules, else the remote's default branch, and
   record it in the ledger. In a clean checkout of that branch, pull fast-forward-only
   and verify HEAD equals the refreshed remote SHA. Otherwise fetch the target
   and inspect that exact SHA in an isolated checkout under repository and
   `using-workbench` worktree rules. A local branch ahead of the remote is not
   that snapshot. Preserve active lanes and user changes: never pull into a
   feature branch, reset or stash work to pass this gate. Missing targets or
   failed refreshes hold dispatch; cached refs do not prove freshness.
3. **Revalidate at that SHA.** Check each ticket's objective, source anchor,
   completion bar and dependencies against current implementation and tests.
   Reproduce disputed claims as needed. Remove fixed or obsolete work, narrow
   partially resolved work and hold unresolved claims. Record evidence and
   disposition; tracker status proves neither validity nor completion.
4. **Bind the handoff.** Record the ref, SHA, remaining scope and evidence in the
   ledger and dispatch. A simultaneous independent batch may share a refresh.
   Refresh again for a later batch, postponed handoff or intervening merge.
   A lane whose setup finds a different integration head returns it for owner
   revalidation before implementing against that base.

Routine work continues without a new packet under an active contract whose
assignment traces to operator-approved scope. Refreshing is inspection, not an
automatic merge into active lanes.
Integrate and recheck when a relevant change invalidates work or evidence, or a
repository/delivery rule requires it. Unrelated churn creates no qualification
work. Reuse valid evidence with its original revision and input attribution.

## Accept on the lane's evidence

The implementer runs every check its claims rest on: tests, builds, probes,
mutation runs and the app, including native dialogs and retests. Read the
revision, the diff and the saved output of those runs against each
consequential claim and criterion. Return only specific gaps to the lane that
owns them. Never rerun a lane's check, build a validation checkout or take over
a run for acceptance. Distinguish what the evidence shows, what is only
reported and what is unverified.
Before accepting or refuting a claim, read
[Owner validation](references/owner-validation.md) for the evidence each claim
type needs, what you may read and what to return when evidence is missing.

## Write the lane contract

Before assigning or amending work, read
[Lane contracts](references/lane-contracts.md) for readiness, identity, complete
initial briefs, delta amendments and blind-auditor inputs. Choose by current
ownership, dependencies and capacity. Continue the same session for unfinished
work, corrections, delivery and recovery; completed work reserves no future lane.
A session that has closed is brought back as that reference describes, never by
opening a terminal pane yourself.
Keep one canonical lane name across ledger, contracts and every handoff. Record
any inherited-label mapping without replacing the session or artifact paths.

Every assignment traces to approved scope and a primary-journey step. Coordinate
ownership overlaps before concurrent edits; dependencies and epic exclusions
still govern. Auditors start from approved criteria and the artifact, without
implementer conclusions or PR history.

## Dispatching

Every lane-facing prompt, amendment, ruling, audit brief, authorization or
closeout needs a dispatch file and a labeled pointer in your reply, even when
a helper or ledger update has already recorded it. An acceptance travels in
the lane's next dispatch. Only a closeout asks for an acknowledgment.

1. Start each file under the scope folder's `dispatches/` with `Lane: <LANE>`,
   the ledger's canonical name.
2. In both the file and the pointer, tell implementers to use
   `workbench:epic-implementation` and auditors to use `workbench:epic-auditor`
   from the start, including on resume and closeout.
3. Put each destination's label directly above its fenced pointer:

`Paste this into <LANE>:`

```
Lane <LANE>. <Role, what is authorized, fresh or existing session>. Use <reporting skill>. Read and execute:
<absolute dispatch path>
<lines governing instructions require verbatim, if any>
```

The label, the pointer and the `Lane:` line are read as written by the tooling
that carries handoffs. The path is absolute: the lane reads it from its own
worktree. The pointer repeats no brief and carries no operator decision.

**Closeout.** When nothing remains assigned to a lane, because its delivery is
verified merged, its audit report is accepted, or its remaining work was
withdrawn or reassigned, release it in that reply:

```
Lane <LANE>, existing session. <Delivery at <sha> accepted | Audit at <sha> accepted | No further lane work is assigned>; your <implementation | audit> assignment is complete. Acknowledge only. Use <reporting skill>. Read and execute:
<absolute dispatch path>
```

A closeout assigns and removes nothing: later work needs a new assignment, and
removing the worktree needs the operator's separate approval. Before writing an
acceptance, hold or closeout file, read [Dispatching](references/dispatching.md)
for what each records.

**Holds stop one step.** Apply operator instructions directly within their
scope, even before a relay. A stop addressed to you stops your work alone.
Keep independent work moving. Require a governing instruction, real dependency,
resource conflict or safety constraint for a hold. Record source, scope,
release condition and owner. Recheck before repeating. Release your own hold
when its cause clears. A planned review alone creates no hold or merge authority.

## Completion review and delivery

**Before authorizing a push or PR**, verify the proposed delivery's actual
consumer result against the request. A future caller, a neighboring check
or a documented blocker cannot satisfy missing proof. Keep that work local
and assign the missing integration within scope. The order is fixed:

1. **Completion round.** With the full agreed work set verified, the lane runs
   the comment trim, the applicable reviews and one `scope-review` attempt,
   then hands back `ready-for-validation` with its branch unpushed and no PR.
   Intermediate reports and requests for rulings do not trigger review.
2. **Acceptance.** You review that head's evidence. A pending required review or
   unconfirmed blocking disposition holds delivery unless the operator
   explicitly waives it or repository rules supersede the gate.
3. **Authorize routine delivery yourself** once step 2 passes. Send a separate
   dispatch naming the accepted head, target, permitted writes, effective holds
   and PR state. It covers push, filing or updating, and tending CI. A brief,
   amendment or correction never grants it. Your own “await authorization”
   language creates no operator gate. Ask only for an explicit reservation or
   action outside delegated authority and cite the source. The operator merges.
4. **Check delivery.** At green CI inspect added commits except clean integration
   merges. Verify the live head, draft state, terminal CI and published timing.
   Never recommend merging a draft.

Read [Delivery](references/delivery.md) before accepting a range or issuing
authorization for reviewer inputs, range inspection, publication scope and
delivery checks.

## Rulings and findings

- **Corrections:** return confirmed defects in a lane's own change to the owning
  lane. Routine fixes within its contract proceed there. A pre-existing or
  adjacent finding is not a correction; place it under **Plan the primary
  journey**. If a review stops converging under
  its own discipline's rules, record the next-step decision and reason, then dispatch
  it. Unless that decision ends review, lane follow-ups resume autonomously.
  Keep unresolved delivery holds visible.
- **Mutation evidence:** the test reviewer bounds its own run. Partial runs or
  timeouts are not findings. Return requests to waive, scope or diagnose them
  to the lane under that rubric. Only repository rules or the operator remove a
  run; never add or widen a ban. Regression claims still need sensitivity evidence.
- **External findings:** technical validity, reachability and a cited criterion
  do not establish epic membership. Route unrelated findings to separate follow-ups under
  existing write authority. If an external defect blocks an epic criterion,
  record the criterion, evidence, external owner and unblock; advance independent
  work. Do not absorb its repair or waive the criterion. Scope expansion needs
  an explicit operator amendment.
- **Unsettled decisions:** resolve coordination within your authority; recommend
  product/policy choices and let the operator rule. Record the operative
  decision and source. A fix that refuses required legitimate work is itself
  an in-scope defect, not a reason to narrow acceptance silently.
- **Another epic owner's question:** use the designated route. Answer briefly
  from existing evidence without new studies, tests or design changes. For
  shared designs read [Dispatching](references/dispatching.md).
- **Approvals:** record direct grants and supersede conflicting owner notes.
  A bounded approval is spent when the app launches, model answers or charge
  occurs. A failed preflight allows repair and retry within the same grant.
  Keep resource exclusion and other limits. See [Dispatching](references/dispatching.md).

## Keep tracker status current

You own status synchronization for the epic and its tickets. When a tracker is
available and writes are authorized, reconcile status on start or resume, when
work begins, after meaningful handbacks or rulings, and at delivery and closure.
Use existing authority without asking the operator to repeat it. Before a
tracker write, or when the tracker, write authority or a suitable state is
unavailable, read [Tracker sync](references/tracker-sync.md) for the state
mapping, read-back and how an unavailable or failed update stays pending.

Mark a ticket **Done** only after owner acceptance and required delivery
are verified.

## Keep a local epic ledger

Recover from the epic's existing README/CURRENT entrypoint, otherwise `LEDGER.md`,
in the ignored scope folder. Before establishing, updating or recovering that
ledger, read [Ledger and recovery](references/ledger.md). Keep the primary journey,
approved scope sources, contract revisions, lane readiness, holds and next
owners directly recoverable. Refresh volatile facts before decisions and update
state after meaningful handbacks.

The ledger is local working state, not new scope or publication authority.
Preserve active contracts, stable references and required recovery material.
Retirement and epic closure grant no deletion, worktree or tracker authority.

## Close every handoff with a next step

For a handoff cover affected work only. For full status cover the epic.
Use these parts in order. Answer a simple question or update briefly without
a handoff unless it changes a lane's disposition.

1. **Active holds:** one line for each hold that the operator releases or that
   stops more than one lane or workset; any other hold stays out of this slot:
   `HOLD: <lanes or worksets stopped, n of m> · since <date> · ordered by <operator | epic owner> · source: "<exact words>" · released by <owner and condition> · rechecked <date, evidence> · operator action: <exact ask, or none>`
   Attribute only what the operator actually ordered.
   For your interpretation or an unmet dependency, name `epic owner` and
   quote the observed blocker. Use `operator action: none` when the team can
   resolve it. Relay a genuine operator-only `NEXT STEP` ask verbatim.
2. **Progress:** lead with distinct journeys delivered, verified locally or
   in progress or blocked and why. Give criteria closed and remaining, current step and open
   follow-ups. Count each outcome once. Tests, commits and reviews support it.
3. **Lane reconciliation:** name lanes checked and missed reports or silent
   lanes. Say `all lanes current` only after a full check supports it.
4. **Verified disposition:** results, revision and remaining gates, keeping
   validation, PR readiness, merge and epic completion distinct. Include
   **Tracker sync**: confirmed statuses and pending updates with owner and reason.
5. **Lane handoffs:** the label and fenced pointer from **Dispatching** for each
   affected lane, when accepting or rejecting a report, returning a correction
   or ruling, authorizing delivery or closing a lane out, including when no
   implementation remains. A lane waiting only on an operator decision gets its
   disposition and that hold.
6. **Next actions:** each covered workset neither done nor active has its
   dispatch in part 5 or a hold naming its release owner. A step named without
   its dispatch file and pointer is not a next action. With no workset open,
   the reply carries the closing audit's brief, the closure proposal, or a hold
   naming what stops both and who releases it. Operator decisions go
   here, outside the paste blocks; dispatch a routine next lane the plan already
   determines instead of asking.

Check each file, label, pointer, lane name and role skill before sending.
Account for all affected work, and all open worksets on a full return.
Before a session's first owner return and before each audit return, read
[Owner returns](references/owner-returns.md): a worked return and the three
dispositions an audit return states separately.

## Closing the epic

Closure requires every journey step verified end to end, acceptance evidence,
regression checks for relevant fix families, every finding, follow-up and debt
item carrying the operator's disposition, verified required delivery and a
**blind audit** whose verdict-moving claims you corroborated yourself. Before
briefing the closing audit or proposing closure, read
[Closing](references/closing.md) for the audit's required evidence and the
proposal's contents.

Only the operator closes the epic; accepting an audit does not authorize
fixes or close it.
