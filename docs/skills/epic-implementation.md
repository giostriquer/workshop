# epic-implementation

[Canonical skill](../../plugins/workbench/skills/epic-implementation/SKILL.md)

## What it does

Keeps an implementation lane's final handbacks in the exact report format
provided by [epic-orchestration](epic-orchestration.md). Each final reply ends
with one copyable report block, including after amendments, session recovery,
blockers and authorized delivery. Progress updates can remain brief prose, and a
dispatch that asks only for acknowledgment gets one line.

## When to reach for it

Use it when executing an implementation dispatch from `epic-orchestration`.
The coordinator names `workbench:epic-implementation` in each implementation
dispatch, including corrections and delivery authorizations. It is not for
standalone implementation, the epic owner or a blind auditor.

## Common questions

**Who runs an app change?**

The implementing lane checks real access, inputs and the supported route
before substantial development. It starts with the smallest working connection
for a new flow. The same lane drives the app from setup through shutdown,
including native inputs, diagnosis, fixes and retests. When changes have to
land together, the developer connecting them runs the combined build.

Look for the driver, build, method, changed and adjacent results, any relevant
reopen or retry, evidence and shutdown in `CHECKS`. The PR carries the
shareable results. The coordinator reviews evidence and returns specific gaps.

**What if I gave permission directly?**

The lane uses your decision within its stated limits. A missing relay does
not invalidate it. New questions still go through the coordinator.

**What if the feature cannot run until another change lands?**

Keep the change local. Connect it and test it within scope, or return
`need-follow-up` with the missing integration, owner and check. A dependency
you cannot resolve is `blocked`. Continue independent work. Even with earlier
permission to publish, wait for the required result on the current change.
Checks that need a published branch, such as hosted CI, still follow filing.

**Does it add another implementation process?**

No. The dispatch and its amendments govern scope, outcomes and authority.
The lane chooses implementation and verification methods under repository rules
and the skills that own the work. This skill carries the reporting contract
through the lane's lifetime.

**Who answers a lane's questions?**

The lane sends every open question or approval request to the orchestrator in
its `need-guidance` report, even when another skill asks it to prompt you.
Only the orchestrator brings a lane's question to you. `NEXT STEP` names the
orchestrator as owner and gives the question, evidence and recommendation.
The orchestrator rules within delegated authority
or escalates to the operator. Continue independent authorized work while the
dependent action awaits a ruling.

**What if only I can approve something?**

A permission the session was refused, a machine or account setting, or an
external authorization goes in the same `need-guidance` report, with `operator`
as the owner in `NEXT STEP`. The orchestrator relays the exact ask to you.
The lane finishes any independent authorized work before returning that report.

**Where is the template?**

The initial contract includes or links the shared
[lane report template](../../plugins/workbench/skills/epic-orchestration/references/lane-report.md).
Amendments reference the active contract without copying its template. If a
dispatch omits it, the lane reads that reference directly.

**Does every change need RED evidence?**

Regression fixes need evidence that a check detects the intended defect.
Behavior-preserving work may use passing characterization or equivalence checks;
mark RED `not applicable` with the reason. Applicable checks that were not run
remain explicit evidence gaps.

**Can the lane just link its report file?**

No. The reply ends with the populated report block. When the contract also
wants the handback saved, the file holds the same block, and a path to it
supports the reply without replacing it. Evidence links support the populated
fields. Each check cites a saved record of its command, revision and output:
the coordinator accepts from that record and reruns nothing. Missing checks or evidence are marked explicitly; delivery state
(unpublished, or the PR, CI, merge and commits added since acceptance) goes in
`CHECKS`. `REVIEW` and `REVIEW CLOSURE` retain separate
code, test, and behavior/contract verdicts when applicable.
For `blocked`, `need-follow-up` and `need-guidance`, `NEXT STEP` names the needed
action or decision, owner and recommendation. Omit it for `ready-for-validation`.

**Does every dispatch need a full report back?**

No. When a dispatch asks for acknowledgment only, the lane replies with one
line and no report. For an accepted report or ruling with work still assigned:
"<Disposition> at <revision> acknowledged. Lane <LANE> continues under its
contract." For a closeout: "Closeout at <revision> acknowledged. My
implementation assignment is complete; no further lane action." Work after a
closeout needs a new assignment from the coordinator.

**What does the lane do at the completion round?**

It reads the coordinator skill's delivery reference for the reviewer
dispatches, the trim's commit and the one scope-review attempt, then runs the
round. The contract supplies the epic goal, the journey step and the trim's
commit subject.

**What proves the change reached the user?**

Look in `CHECKS` for the actual consumer, tested revision, observation
method and result, retained evidence and gaps. A working older build leaves
the changed build unverified. Once delivery is authorized, the same field
shows the live PR head and draft state. Later pauses still apply.

**When does the lane push or open its PR?**

Only after the coordinator's delivery authorization, a dispatch naming the
revision the coordinator accepted. After the completion round the lane hands
back `ready-for-validation` with its branch unpushed and no PR, with
`delivery: unpublished (awaiting authorization)` in `CHECKS`, and holds. Local
commits need no authorization. If a dispatch orders a push or a PR before that
authorization exists, the lane completes the steps before it and sends the same
handback first. Once authorized, the lane follows `file-pr`; conflict
resolutions, CI fixes and corrections push under the authorization until the PR
merges, and each delivery handback lists every commit added after the accepted
revision with its kind.

**Where does the scope review go?**

In the `REVIEW` field's `scope` slot: `REVIEWED` with the lane's triage,
`SKIPPED` with the reason, or `not run` before the completion round.

## It's working if

The operator can paste each complete handback directly to the coordinator,
with the same fields after multiple rounds and no need to open another file
to discover the current state. Acknowledge-only dispatches come back as one
line, and an approval only you can give reaches you as an exact ask while the
lane keeps working. No lane PR appears before the coordinator has accepted the
work.
