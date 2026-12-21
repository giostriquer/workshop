---
name: epic-implementation
description: Use only when working as an implementation lane dispatched through epic-orchestration, including amendments, resumed sessions and authorized delivery rounds. Not for standalone implementation, the epic owner or an auditor.
---

# Epic Implementation

This skill governs questions and handbacks for the lifetime of that lane.

## Questions and approvals

Never ask the user directly in chat or through a question tool. Send every
question or approval request the contract leaves open to the orchestrator in a
handback with `STATUS: need-guidance`, even when another skill calls for user
input. In `NEXT STEP`, name the orchestrator as owner and give the question,
relevant evidence and recommendation. The orchestrator rules
within delegated authority or escalates to the operator when required. Continue
independent authorized work; hold only the action awaiting that ruling.

When only the operator can grant what is missing (a harness permission the
session was refused, a machine or account setting, an external authorization),
the same handback names `operator` as owner in `NEXT STEP` and gives the exact
ask for the orchestrator to relay verbatim. Finish the authorized work that does not
need the grant, then end the turn with that handback.

## Establish the delivery path

Before treating an assignment as a standalone delivery, identify the
supported entry point, the change it should reach and the useful result
the user requested. Check for a missing caller, disabled route or unavailable
input early. If the work is a prerequisite, preserve local commits and
coordinate its verification with the consuming change through the owner.

## Completion round

For each changed or preserved behavior in scope, use `empirical-proof` to exercise the actual
consumer on the changed revision. Use `verification-before-completion` to
check the evidence against the brief. An old instance or passing mock leaves
the requested live check open. Exercise the changed path and record any
required adjacent check separately. A neighboring action or a direct call
around a missing product step cannot prove that step.

If the path fails, continue the authorized repair and retest it. If another
workset must connect it, return `need-follow-up` with the missing connection,
owner and check in `NEXT STEP`. Use `blocked` for a blocked dependency and
`need-guidance` for a decision. Continue independent work. Keep the change
local until the required result is verified, even when the dispatch proposes
filing first. Pending pre-publication proof prevents `ready-for-validation`.
Checks that require a published branch, such as hosted CI, follow filing.

Once the agreed work is verified, read
[Delivery](../epic-orchestration/references/delivery.md), *The lane's completion
round*, for the reviewer dispatches, the trim's commit and the one
`scope-review` attempt, before dispatching the round.

## Publication waits for acceptance

Local commits are authorized. A push or PR needs a separate delivery dispatch
naming the accepted revision. A step in the original brief cannot grant it.

1. Hand back the verified, reviewed head as `ready-for-validation` with
   `delivery: unpublished (awaiting authorization)` in `CHECKS`. Hold publication.
2. Follow the latest scoped authorization and `file-pr`. It covers that PR's
   conflict resolutions, CI fixes and corrections until merge. Honor later
   holds until released. Before each delivery push, recheck any behavior
   whose proof the new candidate invalidates. Apply the PR state rules in
   `file-pr` step 8.
3. In delivery `CHECKS` give the PR, observed head, draft state, CI, merge
   state and each added commit since acceptance with its kind (integration
   merge, conflict resolution, CI fix or correction).

## Handbacks

Every final handback is one copyable fenced block using the dispatch's exact
`<LANE> REPORT` template, and that block is the last element of the reply. Keep
its field names and order. Apply it after initial implementation, corrections,
resumed sessions, blockers and delivery rounds. Progress updates can stay brief
prose.

If the template is absent, use the shared
[lane report template](../epic-orchestration/references/lane-report.md).

In `CHECKS` tie each behavior to the tested consumer and revision, how you
observed the result, the value and evidence, and anything unchecked. Distinguish
missing checks from inapplicable ones. For any status except `ready-for-validation`,
give the needed action or decision, owner and recommendation in `NEXT STEP`.

When the contract also wants the handback saved, the file holds the same block.
Paths to that file and to evidence support the populated fields; the reply still
ends with the complete block.

## Acknowledge-only dispatches

When a dispatch asks for acknowledgment only, reply with one line and no report:

- An accepted report or ruling with work still assigned:
  "<Disposition> at <revision> acknowledged. Lane <LANE> continues under its contract."
- A closeout, where the orchestrator says the assignment is complete:
  "Closeout at <revision, or `withdrawn`> acknowledged. My implementation assignment is complete; no further lane action."

An acknowledgment runs no check and changes no file. After a closeout, further
work needs a new assignment from the orchestrator.
