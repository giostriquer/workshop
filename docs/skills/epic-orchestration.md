# epic-orchestration

At the completion round, the lane also attempts the optional Muse `scope-review`
once through its host invocation directions, with the epic goal and journey step
from its dispatch, the accepted increment and exclusions, relevant source paths,
and what it claims against what it verified. It records the outcome in its
report's `REVIEW` scope slot. A failed invocation records `SKIPPED` without
fallback or a delivery hold; the lane triages findings without a Muse rerun.

[Canonical skill](../../plugins/workbench/skills/epic-orchestration/SKILL.md)

## What it does

`epic-orchestration` makes the session the **epic owner**: it holds the tickets,
writes the prompts other sessions execute, verifies what comes back against the
repository, rules on open questions, and authorizes lanes to push, open or update
PRs, and monitor/fix CI. It never implements deliverables, commits, pushes, or
merges. You carry prompts out and reports back, and retain merge decisions.

| Role | Owns |
| --- | --- |
| Orchestrator (this session) | tickets, lane prompts, evidence review, rulings, authorization |
| Implementer lane | worktree, full app run, completion review and report |
| Auditor | a blind empirical audit, with repro and anchor per finding |
| Operator (you) | lane dispatch, merges, product rulings |

## When to reach for it

Ask Claude Code or Codex to coordinate a multi-ticket epic while you dispatch
the implementation sessions, or to verify the finished epic before closure.
Both hosts can select the skill automatically. You can also invoke it directly
with `/workbench:epic-orchestration` in Claude Code or
`$workbench:epic-orchestration` in Codex.

| The problem | The skill |
| --- | --- |
| A multi-ticket epic, lanes dispatched by hand | `epic-orchestration` |
| A broad surface to cover at team scale | [qa-sweep](qa-sweep.md) |
| One premise, ticket, or hunch | [claim-check](claim-check.md) |
| One finished change to prove | [empirical-proof](empirical-proof.md) |

Not for implementing a change yourself, and not for a single ticket.

## Common questions

**What does it produce?**

Dispatch files and paste-ready pointer blocks. Each lane prompt, acceptance,
ruling, audit brief or authorization is its own file under the epic's scope
folder. The initial lane contract carries scope, setup, tickets with anchors and
behavioral bars, required reading, outcomes, evidence, rules and authority. It
includes or links the shared report template. Amendments state only what changed
and reference the active contract. Every handback of implementation or audit work
still contains the complete populated report. Each dispatch file sits under the
scope folder's `dispatches/` and opens with `Lane: <LANE>`. Each destination gets
its own `Paste this into <LANE>:` label immediately above a fenced pointer naming
the same lane, role, authority, fresh or existing session, and the file's absolute
path. Both the file and the pointer tell the recipient which skill to use
before acting. When several lanes are ready, the owner repeats that complete label-and-block
pair for each lane in one reply. Returns to existing lanes after corrections use
the same format. A lane whose delivery is merged, or whose audit is accepted,
and that has nothing left assigned gets a closeout pointer in the same shape.
Session Orchestrator, when installed, files those handoffs from the owner's
text, so the labels, pointers and `Lane:` lines are worth writing exactly.

Everything is dispatchable the moment it is written. A prompt whose trigger has
not fired is not written yet; the session watches for the trigger.

**How much freedom does the implementation lane have?**

It chooses design, sequencing and verification methods within the agreed scope,
repository rules and the skills that own the work. The owner specifies outcomes,
affected contracts and required evidence without repeating those skills'
procedures. Lanes return decisions their existing contract does not settle.

**How does it keep the epic moving end to end?**

Before the first implementation workset, the owner writes the epic's **primary
journey**: numbered steps from your acceptance criteria, from the user's first
action to the goal holding, at the top of the ledger. An epic with no user-facing
flow uses its ordered outcomes. Every criterion belongs to a step, so the journey
orders the approved scope without adding any.

Worksets complete the thinnest end-to-end path first, then widen it, unless you
set another order. Each implementation dispatch names the step it moves and the
tickets its delivery closes. Each PR delivers a useful result through a
supported caller. Keep a change with no caller local and assign the missing
integration. Before the first partial delivery, name the remaining work and
the workset that closes it. Replan if that workset goes stale.
Progress counts each user journey once. You can see what is delivered,
verified locally, in progress or blocked, with the missing input or owner.
A merge without required evidence stays unverified. When diagnosing delay,
the owner uses available times for first app verification and coordination
waits, and identifies repeated decisions. Unknown times stay unknown.

**Does it check that a ticket is still valid before assigning it?**

Yes. It first ties each assignment to a journey step and the approved epic's
acceptance criteria and scope sources, including explicit amendments and
exclusions. It then refreshes
the integration branch (the one you name, else the one repository rules name,
else the remote's default branch)
without disturbing active lanes or your changes, then checks each ticket at that
SHA. Fixed or obsolete work leaves the dispatch,
partly resolved work is narrowed, and unresolved claims or a failed refresh
hold it.

**What stops qualification from growing into unrelated work?**

Every dispatch states its scope basis and finish line. A discovered defect,
reachable dependency, or coordinator-written backlog does not expand the epic.
Neither does a finding that merely cites a criterion: a valid finding enters a
workset only when it blocks the next step on the current path. One that serves a
later step waits against that step; one that moves no step goes to the ledger's
follow-up list for you. Defects in a lane's own change are still corrections.
Permission to use a credential or fixture does not add a deliverable, and a
conditional readiness check stays conditional. Helpers and closing audits use
the same scope boundary.

Unrelated findings get separate follow-ups. If one blocks a required epic check,
that check stays visibly blocked until the dependency is resolved or you amend
the scope. The owner continues independent work without claiming the missing
proof passed.

**Can sessions build tooling to organize and verify the epic?**

Yes. The owner, implementation lanes, helpers and auditors may create local
scripts and harnesses for inventories, migration progress and required checks.
Keep them, their inputs and their results in the shared epic scope folder,
verified to be ignored or locally excluded and untracked. Creating and using
these tools needs no separate approval.

This tooling stays out of commits, pushes and PRs to the integration branch,
including CI jobs, package commands and shared dependencies added only
to run it. Passing checks or making evidence reproducible does not turn the
harness into a required merge. Its creation does not count as migration progress.
Normal reusable product regression tests still ship under repository rules;
renaming a qualification harness as a test does not change its purpose.

Each dispatch carries the local tooling boundary. Before delivery, the owner
checks the full proposed range and returns accidental inclusion to the lane,
preserving the tools and evidence locally. The ledger keeps that boundary for
recovery. Publishing maintained tooling requires an explicit deliverable in your
approved scope or amendment; an existing authorization remains valid. Routine
epic delivery authority alone does not grant that promotion.

The coordinator replaces the latest ledger entry for each lane it checks.
It keeps no snapshot files of lane state and runs no polling script. When nothing is ready it ends the turn, and the next handback
starts the next one.

**Does every handback require another merge and dispatch?**

No. A lane continues work and routine corrections under an active contract whose
assignment traces to operator-approved scope. Before new dispatches, the owner
still refreshes and inspects the integration branch. The lane merges and rechecks
when a relevant change invalidates the work or evidence, or a repository/delivery
rule requires it. Unrelated upstream changes do not create new qualification
tasks. Valid evidence keeps
its original revision and input attribution.

**What does a hold stop?**

Only the exact step that consumes the missing input. A pending ruling, a
dependency or an unfinished review names that step, who can release it and
the governing source. Independent work, and work against an agreed interface,
keeps moving, with the reconciliation point recorded. A review you schedule for
later holds nothing unless you name it as a gate.

A hold that only you can release, or that stops more than one lane or workset,
opens a full status report or a handoff affecting that work. The line gives what it
stops, since when, who ordered it, the exact words or observed blocker it rests
on, what releases it, when the coordinator last rechecked that condition and
with what evidence, and the exact action it needs from you. The coordinator
re-observes the release condition before repeating a hold, and a condition that
no longer holds releases it in that reply. When the coordinator's reading goes
wider than your words, or nobody ordered the hold (a dependency, missing
access), the line identifies the coordinator's reasoning. The coordinator
resolves what it can and asks you only for a decision or access you control.

**How does it notice a stalled lane or a report that never arrived?**

On startup, recovery, a status request and before declaring the epic idle,
waiting or complete, the coordinator checks every active lane. A routine
handback needs only the affected lanes and dependencies. A known duplicate
needs no inventory or acknowledgment.

For each checked lane the owner compares the latest numbered report,
worktree HEAD and fingerprint and available session activity to its ledger.
It validates a missed report right away. Two unchanged observations with
no running session count as silence only when work should be underway.
The owner resumes or reassigns ready work within authority and reports the
limits of a partial check.

**What if I already approved an action directly?**

Your decision takes effect for that action within its limits. An earlier
coordinator instruction cannot require you to repeat it. The coordinator
updates the record and protects shared resources against competing use.
A stop addressed to the coordinator applies to that coordinator alone.

**How does it group work into lanes?**

By **current file ownership, dependencies and available capacity**. Concurrent
assignments must not compete over shared files or depend on unavailable outputs.
The owner coordinates an overlap before concurrent edits and records readiness
conditions. A lane's past work in an area does not reserve its future work.

**When does it reuse a lane or start a new one?**

Unfinished assigned work, corrections, delivery and recovery continue in the
existing session. For a new revalidated workset, the owner chooses an available
existing or fresh lane. An idle lane with useful context can be reused through
an explicit new assignment; completed work stays completed. If that lane's
session has closed and Session Orchestrator is installed, the owner brings it
back with `so spawn <epic> <lane> --resume`, which opens it in the epic's
terminal tab. This needs a version of `so` that has `--resume`. When nothing
is left assigned to a lane (its delivery is verified merged, its audit is
accepted, or its remaining work was withdrawn or reassigned), the coordinator
sends a closeout: the accepted revision, "your implementation assignment is
complete", the reporting skill, and a request to acknowledge only. A closeout removes nothing;
deleting the lane's worktree is a separate decision of yours. An acceptance
with nothing else to tell a lane that keeps work goes in the ledger and is not
sent: only a closeout asks for an acknowledgment. The brief states
whether the session is fresh or reused and why. The ledger tracks each workset's
state, dependencies and next action separately from the lane's history.

Independent ready worksets go out together under the primary journey and the
current epic's governing limits. A lane waiting for PR checks keeps its delivery
responsibility while independent implementation can proceed. Limits from another
program apply only within the scope their governing source sets. Setup reuse
follows the repository's supported facilities.

**How are lanes named?**

Each lane has one short alphanumeric name, unique within the epic, such as `L3`,
`Parser` or `A2`. The ledger and contract record it, and every handoff reuses it
exactly: `Paste this into Parser:`. The copied pointer also names `Parser`.
Worksets, tickets, role, correction round and delivery phase are separate
details, so a lane's name stays the same through delivery and recovery. A lane
covering several worksets still has one name; separate lanes get separate names
and paste blocks.

Reused lanes keep their simple names; new lanes get their own. If an older label
combined several names or phase details, the owner records its mapping to one
canonical name in the ledger and uses that name from then on. The existing
session, artifact paths and references are preserved.

**How does it connect to the rest of the workbench?**

Every auditor brief, follow-up, amendment, acceptance, closeout and recovery prompt requires
[epic-auditor](epic-auditor.md). Its initial contract supplies approved criteria,
the artifact revision, setup, neutral fix-family targets and required evidence,
and includes or links the shared
[audit report template](../../plugins/workbench/skills/epic-orchestration/references/audit-report.md).
Auditors start without PR history or implementer conclusions. Each audit result
contains the complete audit report for owner corroboration, including blockers.

From the first assignment through corrections, recovery, delivery and closeout,
the owner directs the lane to use `workbench:epic-implementation`.
The skill routes questions and requires a populated report for work or a one-line
acknowledgment when the dispatch asks for acknowledgment only. See the
[implementation skill](epic-implementation.md) and [lane report template](../../plugins/workbench/skills/epic-orchestration/references/lane-report.md).
When the full agreed work set is ready to ship, the lane runs
[trim-comments](trim-comments.md), committing its edits inside the lane's
range, then [code-quality-review](code-quality-review.md), plus
`test-quality-review` when production logic or tests changed and `contract-review`
when observable behavior, consumer contracts or cross-component wiring changed.
Applicable reviews run in parallel on the same range and revision. The behavior
reviewer receives accepted outcomes, approved design and exclusions, and existing
verification evidence. Dispatch uses each agent's contract, never a pinned cache path. Authorization
sends the lane to [file-pr](file-pr.md), states whether that review has run,
and carries the trim's open encoding offers to you; one you approve goes back
to the lane as a correction.

**When does the owner step into a lane's review?**

Only when it stops converging. Corrections and owner validation are not review
passes, and the lane's focused follow-ups run without the owner. When a lane
reports that its owning review skill stopped further follow-ups, the owner
decides and records the next step, and unless that decision ends review the
lane's follow-ups run on their own again. Delivery waits until independent
reviewers close the blockers or you explicitly waive them.

**Who authorizes a ready lane to push and open its PR?**

The coordinator does, after owner acceptance and required pre-publication
gates. It sends the authorization file and copyable pointer without asking you
to repeat that decision. "Await delivery authorization" in its own dispatch is
the coordinator's gate to release. Holds name their decision owner and source.

**Does a PR exist before the coordinator has validated the work?**

No. The order is fixed. The lane finishes its completion round and hands back
with its branch unpushed and no PR. The coordinator validates that head, then
sends a separate delivery authorization naming the accepted revision. A brief,
amendment or correction never carries that authorization, so nobody reviews or
merges work the coordinator has not accepted. A correction moves the head, and
the corrected head is validated before it is authorized.

The ledger tracks the latest pause or release, its owner and what it covers.
A delivery dispatch names the accepted revision, target, permitted writes and
intended PR state. Routine new PRs open ready. An existing draft stays a
draft unless you authorize promotion. Green CI alone cannot make it ready
for a merge recommendation.

**What does the coordinator check after CI is green?**

Only what was added since the revision it accepted. The lane's delivery
handback lists each added commit with its kind: integration merge, conflict
resolution, CI fix or correction. The coordinator reads every one that is not
a clean merge of the integration branch and confirms the terminal CI result.
For a head that ran Actions jobs, it also reads the PR description and checks
that the `file-pr` comparison covers that head and every slowdown has a
disposition. Missing or stale timings go back to the lane before the coordinator
reports the PR ready for your merge. If a lane reports a PR at a head the
coordinator never accepted, it validates that head at once and asks you, in a
hold line, not to merge until it reports.

An operator or repository instruction can explicitly reserve a publication
decision for you. The coordinator identifies that instruction when asking; its
own dispatch or ledger cannot invent the reservation. Publication stays within
approved scope, and merge decisions remain yours.

**Can it use subagents?**

Yes, for bounded support such as checking evidence. Helpers inherit the
session's model; a smaller one in the same harness takes only trivial, cheaply
verifiable work.

**Does it trust the reports?**

Not on a summary. The owner reads the reported revision, the diff and the
saved output of the lane's runs against each consequential claim. It runs
nothing itself: no test, build, mutation or revert probe, and no checkout of
its own. The lane and the reviewers it dispatched ran those checks and saved
each command, revision and output.
Regression fixes need a record of the check failing on the old code or a
controlled mutation and passing on the fix.
Behavior-preserving work can use equivalence and passing characterization.
New interfaces, docs and configuration need runs suited to their contracts.
A durability or recovery claim names the faults its evidence covers, including
an effect that lands before its call fails or panics, and shows the next
operation after each fault.
The implementing lane sets up, launches, drives, repairs, retests and closes
the actual app. It handles native dialogs and exercises both the changed
flow and a neighboring workflow.
A ban on full end-to-end suites still permits an otherwise authorized
focused app check.
Missing imports or broken setup never count as a regression RED.

When evidence is missing, stale or inconsistent with the diff, the owner names
the claim and the one check that would settle it and returns that to the lane.
It also checks applicable diff rules, infrastructure design and actual producer
output where required, by reading. It states what remains unverified.
Completion review does not replace this acceptance check.

Every owner check starts from something a lane reported and names the claim
and the criterion it tests. The coordinator does not run simulations, policy
studies or comparisons of a design no lane is building. A design question that
blocks the next step becomes a workset. Otherwise it is recorded against its
step or as a follow-up.

**What does it do when another epic's coordinator asks it something?**

It follows your routing instructions, including any designated intermediary.
It answers in that turn, in a few lines, from what it already holds, or names
the one input it lacks. The question starts no study, test run or design
revision. A design that several epics share has one owner, the epic whose
ticket it is. The other coordinators give one review round and the owner
freezes the design. A later change needs a concrete wrong result and the case
that shows it.

**When is one of your approvals used up?**

When the approved action takes effect: a model answered, money was charged or
the app launched. A start that failed before that point, such as a missing
setting, used nothing. The authorized actor makes the permitted repair,
retries under the same approval and reports the failed start. Only the
implementer retries an app launch. Another launch after the first took
effect needs authority covering that additional use.

**Does the owner choose PR titles or resolve every merge conflict?**

The lane chooses the title under repository conventions and `file-pr`. It can
resolve merge conflicts within settled contracts. Changed behavior still needs
affected validation and review before delivery; a new scope, policy, product or
authority decision returns for a ruling. Valid prior authorization and review
evidence continue to apply.

**Where do debt, follow-ups, and validation details go?**

Into a local epic ledger, with detailed records beside it.
`DEBT + FOLLOW-UPS` is a required report slot, so a lane cannot silently skip
it. Separately assignable work gets a deduplicated ticket; corrections stay in
the lane's contract; unconfirmed claims keep their evidence and disposition.
Each follow-up and debt item carries your disposition (do before close, separate
ticket accepted, or drop) or shows as awaiting it. Full status reports
include the count still open.

**What should a new coordinator read?**

The ledger: the epic's existing README or CURRENT entry point, or `LEDGER.md` if
none exists. It indexes the approved goal, closure bar, exclusions and amendment
sources separately from discovered follow-ups, plus lanes and revisions,
dependencies, holds, decisions, owners, and next actions. Its tracker backlog
indexes work; governing scope sources determine membership. Read the ledger,
then the brief and governing sources needed for the next action. Finished
instructions leave that path once no active lane, held delivery, or outstanding
work needs them
([using-workbench's artifact guidance](using-workbench.md)); evidence stays
addressable.

**Does it keep ticket and epic statuses updated?**

Yes. With tracker access and write authority, the owner reconciles statuses on
start or resume, when work begins, after meaningful handbacks or rulings, and at
delivery and closure. Active tickets and their epic move to In Progress or the
workflow's equivalent; queued tickets stay unchanged. Review, blockers and
resumed work use the available states. A blocked ticket does not block an epic
whose other work can continue.

The owner reads back changes and records confirmed statuses in the ledger and
owner returns. Unavailable or failed updates remain explicitly pending, with a
reason and responsible owner, while independent work continues. Tickets become
Done after owner acceptance and required delivery; epic closure still
needs its closure gates and your decision.

**How does each reply end?**

A simple update can be brief. A handoff covers the affected work. A full
status report covers the epic. Both use six parts in order: active holds;
progress (criteria closed and remaining, the journey step in work, open
follow-ups); lane reconciliation; the verified result and revision with tracker
sync; the copyable handoff for each affected lane; and next actions. Accepting
or rejecting a report, issuing a ruling, authorizing delivery and closing a lane
out all require the file and fenced pointer. A prose recap or ledger update
alone does not complete the handoff.

Next actions account for the open worksets covered by the return: each one is active in a lane,
dispatched in that reply, or held with the owner who releases it. "Next is X"
without X's dispatch file and pointer does not count. With no workset open, the
reply carries the closing audit's brief, the closure proposal, or a hold on
both.

**Does an accepted correction still need a lane handoff?**

Yes, even when no more implementation is needed. The return file names the
accepted revision, references the active contract and states the lane's current
authorized action or hold. The coordinator resolves its own delivery gate. If a
governing instruction reserves approval for you, or a merge decision remains,
the lane receives the acceptance and that specific hold. That creates no new
correction work or merge authority.

**When is the epic done?**

On a **blind re-audit**, not an empty ticket list. The auditor starts from the
artifact, never the PR list, probes the epic's declared surfaces against its
acceptance criteria, and attacks prior fixes. The owner corroborates the audit
from its saved repro output and source anchors, without rerunning it,
and checks acceptance evidence, regression families, finding dispositions and
required delivery before proposing closure. You decide. Another round needs an
unresolved finding, changed behavior or missing evidence; the number of rounds
does not establish completion.

Before proposing closure, the coordinator gives you every open follow-up and
debt item on its own line and asks for a disposition on each: do before close,
separate ticket accepted, or drop. An item you mark "do before close" enters a
workset and the epic stays open. Closure is proposed only once every line has
your ruling, and the proposal lists them; an open item is never presented as an
accepted limit.

**What does an accepted audit mean for the auditor?**

The owner's return states three things: whether the report is accepted, whether
the auditor's assignment is complete or has specific remaining work, and whether
the epic is open, proposed for closure or closed by your decision. It names the
audit contract and artifact revision. A completed assignment gets the same
closeout pointer an implementation lane gets, reading "your audit assignment is
complete. Acknowledge only."
The auditor acknowledges it without repeating the audit or submitting another
report for validation. Findings and gaps keep their recorded dispositions.
Fixes can remain with implementation lanes, and epic closure remains your decision.

**A lane asks me to waive, scope or diagnose mutation timeouts.**
Not your call, and not a ruling. The test reviewer bounds its own run; a partial run or a timeout is not a finding. Send the request back to the lane with the rubric's bounds. Only a repository rule or the operator removes a run.

**Will the PR mention the process?**

No. PR text describes the change and its stakes, never lanes, the epic, or
review mechanics.

## It's working if

- Every prompt you receive is dispatchable as-is.
- Every acceptance, correction, ruling and delivery return includes its own
  lane-specific paste label and copyable pointer, including in a batch and when
  approval is the only next step.
- Every implementation dispatch names a freshly validated revision and only work
  remaining at it, tied to a journey step and an approved epic criterion, plus
  the tickets its delivery closes.
- Full status distinguishes delivered journeys from local proof and names
  the remaining criteria and blockers.
- Every lane PR opens at or after a revision the coordinator accepted, under a
  delivery authorization that names it.
- Negative signal: a lane brief whose steps include opening the PR.
- A hold names the one step it stops; the rest of the epic keeps moving.
- A full return accounts for every open workset. A targeted handoff names
  only the lanes checked and any missed report or unexpected silence.
- Relevant multi-lane holds and holds only you can release appear first,
  with the last check and the action needed.
- A lane with nothing left assigned receives a closeout: its delivery merged, its audit was accepted, or its remaining work was withdrawn or reassigned.
- A closure proposal lists every follow-up with the disposition you gave it.
- User-reachable changes are accepted on the running app.
- Every auditor dispatch requires `epic-auditor`; audit handbacks remain complete
  copyable reports across follow-ups and recovery.
- Amendments reference the active contract; lanes can make decisions it already settles.
- Reports come back validated against the repo, with unverified parts stated.
- Active tickets and their epic have current tracker statuses; unavailable
  updates stay visible with an owner and reason.
- Coordination and verification tooling stays local unless explicitly scoped for
  delivery; required evidence and normal product regression tests remain intact.
- New work is assigned by current readiness and capacity; past lane ownership
  does not queue independent ready work behind a completed assignment.
- Concurrent assignments have coordinated file ownership and satisfied dependencies.
- Negative signal: a lane report accepted because it looked complete.
- Negative signal: side worksets merging while the ledger still says the
  journey's first steps do not work.
- A question from another coordinator gets a short answer in the same turn.
- An approved action that failed before it took effect is retried under the
  same approval and reported.
- Negative signal: snapshot files or a polling script for lane state.
- Negative signal: an owner study or simulation of a design no lane is building.

## Where it fits

Above the workbench flow, and made of it: it coordinates several sessions across
an epic and owns the judgment none can make alone.

## Recovery and detailed procedures

The main skill keeps scope, authority, lane reconciliation, the dispatch label and pointer, the closeout form, the owner return's order, delivery gates and closure rules visible. Its conditional references supply journey planning, lane contracts, notice contents, owner validation, local tooling, delivery details, tracker mapping, ledger recovery, audit returns and the closing audit. A saved file or recap alone is not a handoff.

A long-lived coordinator session can keep the version of the skill it loaded when it started. After a workbench release, type `/epic-orchestration` again in that session so it reads the current instructions.
