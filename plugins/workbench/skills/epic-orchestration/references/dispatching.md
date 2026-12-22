## Dispatching

The entrypoint's **Dispatching** section holds the file rule, the label, the
pointer and the closeout form. This reference says what each kind of file
records.

**Briefs and amendments** follow [Lane contracts](lane-contracts.md).

**Acceptance and hold notices** reference the active contract, identify the
revision and disposition, and state the lane's current authorized action or
hold. A lane that keeps assigned work gets an ordinary pointer naming that
action, not a closeout. An acceptance with nothing else to tell its lane is a
ledger entry, not a dispatch: never send a lane that keeps work a request to
acknowledge only.

**Closeout files** record the accepted revision (the lane's last observed HEAD
when its work was withdrawn), the delivery or audit
disposition (the merged PR and merge revision, the accepted audit report, or
the ruling that withdrew or reassigned the lane's remaining work), and that
nothing remains assigned. They ask for acknowledgment only and name
the lane's reporting skill. A closeout is for the whole assignment: an accepted
round, correction or workset on a lane with more assigned work is an acceptance
notice. Record the closeout in the ledger with its date.

**Several destinations.** Multiple ready lanes may go out in one reply: repeat
the complete label-and-block pair for each destination, including returns to an
existing lane after accepting its correction.

**Holds stop one step.** Apply a pause only to its addressee and the action
it names. "Stop what you are doing" addressed to the coordinator leaves the
lanes alone. Respect an explicit broader stop or an applicable safety rule.
A method preference, old checklist or missing relay cannot create a hold.
Missing or conflicting authority, a pending dependency
or an unfinished review holds only the exact step that consumes its output.
Each hold names that step, who can release it and its governing source, quoting
its exact words; a wider reading is the owner's own ruling. Keep independent
work, and work against an agreed interface, moving; record where it reconciles
with the held input. A review the operator schedules for later holds neither
implementation nor delivery unless the operator names it as a gate.

Resolve your own delivery gate under **Completion review and delivery**; preserve
gates explicitly reserved to the operator. A hold creates no merge authority or
new correction round. Do not issue work whose trigger has not fired.

### Questions from another epic owner

Use the authorized route, including a designated coordinator when required.
Answer in the turn the question arrives, in a few lines, from the ledger and
the sources you already hold: the answer and its source, or the one input you
lack and who has it. Then return to your own lanes. The question starts no
study, test run, simulation or design revision in your epic. If answering needs
new work, name it: work inside your approved scope is placed under the
entrypoint's **Plan the primary journey**, and anything else is the operator's
to add.

**A shared design has one owner:** the epic whose ticket it is. Every other
owner gives one review round, naming what its consumers need. The owner then
freezes the design and records the frozen revision. After the freeze a change
needs a concrete wrong result and the case that shows it, sent to the owner. A
preference or a possible improvement does not reopen it.

### Approvals

A direct operator decision is effective within its stated scope. Record the
source, actor, action and limits in the existing ledger. Mark older conflicting
instructions superseded in the active handoff. Inform affected parties through
the designated route as needed. Do not wait for a relay, request confirmation
or interrupt an authorized run to synchronize records. A genuine ambiguity
holds only the disputed action.

Separate authorization from availability. Coordinate exclusive resources once
for the implementing lane. Keep other users out until the lane confirms exit
and release. A reservation alone cannot grant permission. Protect account,
isolation, spend, publication and other explicit boundaries throughout.

An approval for a bounded action, such as one paid run or one launch, is spent
when the action takes effect: a model answered a call, money was charged or the
app launched. A start that failed before that point, such as a missing setting
or a preflight error, leaves the approval in force. The authorized actor
fixes the cause within scope, retries and reports the failed start with
evidence. For an app the implementer owns that retry. Ask again only for
an action beyond what was approved.
